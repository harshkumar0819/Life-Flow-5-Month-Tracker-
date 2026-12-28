import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AssessmentRecord,
  BlenderMilestone,
  DailyTask,
  DayEntry,
  DSAProblem,
  JournalState,
  PhraseEntry,
  ProjectState,
  SyncStatus,
  VocabEntry,
  WeeklyEnglishEntry,
} from '../types/journal';
import {
  createEmptyDayEntry,
  generateId,
  loadLocalState,
  mergeJournalStates,
  normalizeJournalState,
  saveLocalState,
} from '../lib/storage';
import { createSerialQueue } from '../lib/syncQueue';
import {
  getSupabaseClient,
  isSupabaseConfigured,
  pullRemoteState,
  pushRemoteState,
  supabaseConfigIssue,
} from '../lib/supabase';

export function useJournal() {
  const [state, setState] = useState<JournalState>(() => loadLocalState());
  const [user, setUser] = useState<User | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() => {
    if (!isSupabaseConfigured) return 'local';
    if (typeof navigator !== 'undefined' && !navigator.onLine) return 'offline';
    return 'idle';
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>('Saved locally');

  const stateRef = useRef<JournalState>(state);
  const pushTimerRef = useRef<number | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const pendingPushRef = useRef(false);
  const pendingReplaceRef = useRef(false);
  const retryCountRef = useRef(0);
  const syncQueueRef = useRef(createSerialQueue());
  const lastHydratedUpdatedAtRef = useRef<string | null>(null);

  const RETRY_DELAYS_MS = [5000, 15000, 45000];

  const clearTimers = useCallback(() => {
    if (pushTimerRef.current) {
      window.clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  stateRef.current = state;

  // Always persist immediately to localStorage
  useEffect(() => {
    saveLocalState(state);
  }, [state]);

  // Helper to commit a state mutation with fresh updatedAt timestamp
  const updateState = useCallback((updater: (prev: JournalState) => JournalState) => {
    const now = new Date().toISOString();
    // Clearing lastHydratedUpdatedAtRef ensures even an edit made immediately after
    // a remote pull is ALWAYS scheduled for upload (no fragile hydration timer!).
    lastHydratedUpdatedAtRef.current = null;
    pendingPushRef.current = true;
    retryCountRef.current = 0;
    setState((prev) => {
      const next = updater(prev);
      return { ...next, version: 1, updatedAt: now };
    });
    setLastSavedLabel('Saved just now');
  }, []);

  // Serialized pull → field-level merge → push (with explicit replace path for reset/restore)
  const syncNow = useCallback(
    async (explicitUser?: User | null) => {
      const targetUser = explicitUser ?? user;
      if (!isSupabaseConfigured || !targetUser) return;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setSyncStatus('offline');
        setLastSavedLabel('Saved offline');
        return;
      }

      if (retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }

      const scheduleBoundedRetry = () => {
        const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
        if (!isOff && retryCountRef.current < RETRY_DELAYS_MS.length) {
          const delay = RETRY_DELAYS_MS[retryCountRef.current];
          retryCountRef.current += 1;
          retryTimerRef.current = window.setTimeout(() => {
            retryTimerRef.current = null;
            void syncNow(targetUser);
          }, delay);
        }
      };

      return syncQueueRef.current.enqueue(async () => {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setSyncStatus('offline');
          setLastSavedLabel('Saved offline');
          return;
        }

        setSyncStatus('syncing');
        setSyncError(null);

        try {
          // Explicit destructive replacement path (only set by confirmed reset or full backup import)
          if (pendingReplaceRef.current) {
            const snapshotToPush = stateRef.current;
            const { error: replaceError, updatedAt } = await pushRemoteState(
              targetUser.id,
              snapshotToPush
            );
            if (replaceError) {
              pendingReplaceRef.current = true;
              pendingPushRef.current = true;
              const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
              setSyncStatus(isOff ? 'offline' : 'error');
              setSyncError(replaceError);
              setLastSavedLabel('Local change saved · Cloud replace failed');
              scheduleBoundedRetry();
              return;
            }
            if (stateRef.current.updatedAt === snapshotToPush.updatedAt) {
              pendingReplaceRef.current = false;
              pendingPushRef.current = false;
            }
            retryCountRef.current = 0;
            setLastSyncedAt(updatedAt ?? new Date().toISOString());
            setSyncStatus('synced');
            setLastSavedLabel('Synced replacement');
            return;
          }

          // Standard safe path: pull → field-level merge → push if needed
          const { state: remote, error: pullError } = await pullRemoteState(targetUser.id);
          if (pullError) {
            const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
            setSyncStatus(isOff ? 'offline' : 'error');
            setSyncError(pullError);
            scheduleBoundedRetry();
            return;
          }

          // Re-read the LATEST local state AFTER the pull completes so concurrent edits are never lost!
          const latestLocal = stateRef.current;
          const { merged, localNeedsPush, remoteHadNewData } = mergeJournalStates(
            latestLocal,
            remote
          );

          if (remoteHadNewData) {
            lastHydratedUpdatedAtRef.current = merged.updatedAt;
            stateRef.current = merged;
            setState(merged);
            saveLocalState(merged);
          }

          if (localNeedsPush || pendingPushRef.current || !remote) {
            const snapshotToPush = stateRef.current;
            const { error: pushError, updatedAt } = await pushRemoteState(
              targetUser.id,
              snapshotToPush
            );
            if (pushError) {
              pendingPushRef.current = true;
              const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
              setSyncStatus(isOff ? 'offline' : 'error');
              setSyncError(pushError);
              scheduleBoundedRetry();
              return;
            }

            // Only clear pendingPushRef if no newer local edit happened while push was in flight!
            if (stateRef.current.updatedAt === snapshotToPush.updatedAt) {
              pendingPushRef.current = false;
            }
            retryCountRef.current = 0;
            setLastSyncedAt(updatedAt ?? new Date().toISOString());
          } else {
            pendingPushRef.current = false;
            retryCountRef.current = 0;
            setLastSyncedAt(new Date().toISOString());
          }

          setSyncStatus('synced');
          setLastSavedLabel(remoteHadNewData ? 'Merged & synced' : 'Synced');
        } catch (err) {
          // Never leave sync status stuck on 'syncing' if pull/push throws unexpectedly
          const message = err instanceof Error ? err.message : 'Unexpected synchronization error.';
          const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
          setSyncStatus(isOff ? 'offline' : 'error');
          setSyncError(message);
          setLastSavedLabel('Saved locally · Sync error');
          scheduleBoundedRetry();
        }
      });
    },
    [user]
  );

  // Schedule debounced serialized push on local changes while authenticated
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    if (state.updatedAt === new Date(0).toISOString()) return;
    if (
      lastHydratedUpdatedAtRef.current !== null &&
      state.updatedAt === lastHydratedUpdatedAtRef.current
    ) {
      return;
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      pendingPushRef.current = true;
      setSyncStatus('offline');
      setLastSavedLabel('Saved offline — will sync online');
      return;
    }

    if (pushTimerRef.current) {
      window.clearTimeout(pushTimerRef.current);
    }

    pushTimerRef.current = window.setTimeout(() => {
      pushTimerRef.current = null;
      void syncNow(user);
    }, 900);

    return () => {
      if (pushTimerRef.current) {
        window.clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
    };
  }, [state.updatedAt, user, syncNow]);

  // Track browser online / offline state and auto-sync on reconnect
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      retryCountRef.current = 0;
      if (isSupabaseConfigured && user) {
        void syncNow(user);
      } else if (isSupabaseConfigured) {
        setSyncStatus('idle');
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      if (retryTimerRef.current) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      if (isSupabaseConfigured) {
        setSyncStatus('offline');
        setLastSavedLabel('Saved offline');
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user, syncNow]);

  // Automatically pull & merge newer cloud changes when returning to this tab or mobile app
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void syncNow(user);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user, syncNow]);

  // Listen to Supabase auth state changes
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        syncNow(sessionUser);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        syncNow(nextUser);
      } else {
        setSyncStatus('idle');
        setLastSyncedAt(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Domain Actions ----------

  const toggleTask = useCallback(
    (taskId: string) => {
      updateState((prev) => {
        const nextCompleted = { ...prev.completedTasks };
        if (nextCompleted[taskId]) {
          delete nextCompleted[taskId];
        } else {
          nextCompleted[taskId] = true;
        }
        return { ...prev, completedTasks: nextCompleted };
      });
    },
    [updateState]
  );

  const updateDayEntry = useCallback(
    (date: string, patch: Partial<DayEntry>) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.dayEntries[date] ?? createEmptyDayEntry();
        return {
          ...prev,
          dayEntries: {
            ...prev.dayEntries,
            [date]: {
              ...current,
              ...patch,
              updatedAt: now,
            },
          },
        };
      });
    },
    [updateState]
  );

  const addRecordedMinutes = useCallback(
    (date: string, deltaMinutes: number) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.dayEntries[date] ?? createEmptyDayEntry();
        const nextMinutes = Math.max(0, (current.recordedMinutes || 0) + deltaMinutes);
        return {
          ...prev,
          dayEntries: {
            ...prev.dayEntries,
            [date]: { ...current, recordedMinutes: nextMinutes, updatedAt: now },
          },
        };
      });
    },
    [updateState]
  );

  const addCustomTask = useCallback(
    (date: string, task: Omit<DailyTask, 'id' | 'date' | 'isCustom'>) => {
      const now = new Date().toISOString();
      const newTask: DailyTask = {
        ...task,
        id: generateId(`${date}:custom`),
        date,
        isCustom: true,
      };
      updateState((prev) => {
        const current = prev.dayEntries[date] ?? createEmptyDayEntry();
        return {
          ...prev,
          dayEntries: {
            ...prev.dayEntries,
            [date]: {
              ...current,
              customTasks: [...(current.customTasks ?? []), newTask],
              updatedAt: now,
            },
          },
        };
      });
    },
    [updateState]
  );

  const removeCustomTask = useCallback(
    (date: string, taskId: string) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.dayEntries[date] ?? createEmptyDayEntry();
        const nextCompleted = { ...prev.completedTasks };
        delete nextCompleted[taskId];
        return {
          ...prev,
          completedTasks: nextCompleted,
          dayEntries: {
            ...prev.dayEntries,
            [date]: {
              ...current,
              customTasks: (current.customTasks ?? []).filter((t) => t.id !== taskId),
              updatedAt: now,
            },
          },
        };
      });
    },
    [updateState]
  );

  // DSA
  const addDSAProblem = useCallback(
    (problem: Omit<DSAProblem, 'id'>) => {
      updateState((prev) => ({
        ...prev,
        dsaProblems: [{ ...problem, id: generateId('dsa') }, ...prev.dsaProblems],
      }));
    },
    [updateState]
  );

  const updateDSAProblem = useCallback(
    (id: string, patch: Partial<DSAProblem>) => {
      updateState((prev) => ({
        ...prev,
        dsaProblems: prev.dsaProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
    },
    [updateState]
  );

  const deleteDSAProblem = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
      }));
    },
    [updateState]
  );

  // English
  const addVocab = useCallback(
    (entry: Omit<VocabEntry, 'id'>) => {
      updateState((prev) => ({
        ...prev,
        englishVocab: [{ ...entry, id: generateId('vocab') }, ...prev.englishVocab],
      }));
    },
    [updateState]
  );

  const deleteVocab = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        englishVocab: prev.englishVocab.filter((v) => v.id !== id),
      }));
    },
    [updateState]
  );

  const addPhrase = useCallback(
    (entry: Omit<PhraseEntry, 'id'>) => {
      updateState((prev) => ({
        ...prev,
        englishPhrases: [{ ...entry, id: generateId('phrase') }, ...prev.englishPhrases],
      }));
    },
    [updateState]
  );

  const deletePhrase = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        englishPhrases: prev.englishPhrases.filter((p) => p.id !== id),
      }));
    },
    [updateState]
  );

  const updateWeeklyEnglish = useCallback(
    (weekNumber: number, patch: Partial<WeeklyEnglishEntry>) => {
      const key = String(weekNumber);
      updateState((prev) => {
        const existing = prev.englishWeekly[key] ?? {
          weekNumber,
          speakingCompleted: false,
          mockInterviewCompleted: false,
          promptUsed: '',
          notes: '',
        };
        return {
          ...prev,
          englishWeekly: {
            ...prev.englishWeekly,
            [key]: { ...existing, ...patch },
          },
        };
      });
    },
    [updateState]
  );

  // Blender
  const toggleBlenderMilestone = useCallback(
    (milestoneId: string) => {
      updateState((prev) => {
        const current = prev.blenderMilestones[milestoneId] ?? { completed: false, notes: '' };
        return {
          ...prev,
          blenderMilestones: {
            ...prev.blenderMilestones,
            [milestoneId]: { ...current, completed: !current.completed },
          },
        };
      });
    },
    [updateState]
  );

  const updateBlenderMilestone = useCallback(
    (milestoneId: string, patch: { notes?: string; referenceUrl?: string; completed?: boolean }) => {
      updateState((prev) => {
        const current = prev.blenderMilestones[milestoneId] ?? { completed: false, notes: '' };
        return {
          ...prev,
          blenderMilestones: {
            ...prev.blenderMilestones,
            [milestoneId]: { ...current, ...patch },
          },
        };
      });
    },
    [updateState]
  );

  const addBlenderMilestone = useCallback(
    (milestone: Omit<BlenderMilestone, 'id'>) => {
      const id = generateId('bl-custom');
      updateState((prev) => ({
        ...prev,
        blenderCustomMilestones: [...prev.blenderCustomMilestones, { ...milestone, id }],
        blenderMilestones: {
          ...prev.blenderMilestones,
          [id]: { completed: false, notes: '' },
        },
      }));
    },
    [updateState]
  );

  // Projects
  const updateProject = useCallback(
    (projectId: string, updater: (current: ProjectState) => ProjectState) => {
      updateState((prev) => {
        const current = prev.projects[projectId];
        if (!current) return prev;
        return {
          ...prev,
          projects: {
            ...prev.projects,
            [projectId]: updater(current),
          },
        };
      });
    },
    [updateState]
  );

  // Assessments & Practice Scores
  const saveAssessment = useCallback(
    (record: AssessmentRecord) => {
      updateState((prev) => ({
        ...prev,
        assessments: {
          ...(prev.assessments ?? {}),
          [record.id]: record,
        },
      }));
    },
    [updateState]
  );

  const deleteAssessment = useCallback(
    (id: string) => {
      updateState((prev) => {
        const next = { ...(prev.assessments ?? {}) };
        delete next[id];
        return { ...prev, assessments: next };
      });
    },
    [updateState]
  );

  const addJobApplication = useCallback(
    (app: Omit<NonNullable<JournalState['jobApplications']>[number], 'id'>) => {
      updateState((prev) => ({
        ...prev,
        jobApplications: [
          { ...app, id: generateId('job') },
          ...(prev.jobApplications ?? []),
        ],
      }));
    },
    [updateState]
  );

  const updateJobApplication = useCallback(
    (id: string, patch: Partial<NonNullable<JournalState['jobApplications']>[number]>) => {
      updateState((prev) => ({
        ...prev,
        jobApplications: (prev.jobApplications ?? []).map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
      }));
    },
    [updateState]
  );

  const deleteJobApplication = useCallback(
    (id: string) => {
      updateState((prev) => ({
        ...prev,
        jobApplications: (prev.jobApplications ?? []).filter((a) => a.id !== id),
      }));
    },
    [updateState]
  );

  const toggleCareerCheck = useCallback(
    (key: string) => {
      updateState((prev) => {
        const next = { ...(prev.careerChecklist ?? {}) };
        if (next[key]) delete next[key];
        else next[key] = true;
        return { ...prev, careerChecklist: next };
      });
    },
    [updateState]
  );

  const updateFutureSelf = useCallback(
    (patch: Partial<NonNullable<JournalState['futureSelf']>>) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        futureSelf: {
          ...(prev.futureSelf ?? {}),
          ...patch,
          updatedAt: now,
        },
      }));
    },
    [updateState]
  );

  // Preferences & Import
  // Note: changing only lastOpenedDate stays local and does NOT bump updatedAt,
  // preventing simple page navigation from overwriting newer cloud progress on another device.
  const updatePreferences = useCallback(
    (patch: Partial<JournalState['preferences']>) => {
      const hasSyncedChange =
        patch.ownerName !== undefined ||
        patch.dailyLimitMinutes !== undefined ||
        patch.mainGoal !== undefined ||
        patch.startDateNote !== undefined ||
        patch.targetDateNote !== undefined ||
        patch.dailyCommitmentNote !== undefined;
      if (!hasSyncedChange) {
        setState((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, ...patch },
        }));
        return;
      }
      updateState((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      }));
    },
    [updateState]
  );

  const importStateJson = useCallback((raw: unknown) => {
    const hydrated = normalizeJournalState(raw);
    hydrated.updatedAt = new Date().toISOString();
    lastHydratedUpdatedAtRef.current = null;
    pendingReplaceRef.current = true;
    pendingPushRef.current = true;
    retryCountRef.current = 0;
    stateRef.current = hydrated;
    setState(hydrated);
    saveLocalState(hydrated);
    setLastSavedLabel('Backup imported (pending cloud sync)');
  }, []);

  const resetAllData = useCallback(() => {
    const fresh = normalizeJournalState(null);
    fresh.updatedAt = new Date().toISOString();
    lastHydratedUpdatedAtRef.current = null;
    pendingReplaceRef.current = true;
    pendingPushRef.current = true;
    retryCountRef.current = 0;
    stateRef.current = fresh;
    setState(fresh);
    saveLocalState(fresh);
    setLastSavedLabel('Journal reset (pending cloud sync)');
  }, []);

  return {
    state,
    user,
    isOnline,
    syncStatus,
    syncError,
    lastSyncedAt,
    lastSavedLabel,
    isSupabaseConfigured,
    supabaseConfigIssue,
    syncNow,
    toggleTask,
    updateDayEntry,
    addRecordedMinutes,
    addCustomTask,
    removeCustomTask,
    addDSAProblem,
    updateDSAProblem,
    deleteDSAProblem,
    addVocab,
    deleteVocab,
    addPhrase,
    deletePhrase,
    updateWeeklyEnglish,
    toggleBlenderMilestone,
    updateBlenderMilestone,
    addBlenderMilestone,
    updateProject,
    saveAssessment,
    deleteAssessment,
    addJobApplication,
    updateJobApplication,
    deleteJobApplication,
    toggleCareerCheck,
    updateFutureSelf,
    updatePreferences,
    importStateJson,
    resetAllData,
  };
}
