import { useCallback, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import {
  AssessmentRecord,
  BlenderMilestone,
  DailyTask,
  DayEntry,
  DSAProblem,
  JournalState,
  NotebookChecklistState,
  PhraseEntry,
  ProjectState,
  SubjectKey,
  SyncMeta,
  SyncStatus,
  SyncTombstones,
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
  const userRef = useRef<User | null>(user);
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
  userRef.current = user;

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
    if (isSupabaseConfigured && userRef.current) {
      const isOff = typeof navigator !== 'undefined' && !navigator.onLine;
      setSyncStatus(isOff ? 'offline' : 'syncing');
    }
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
    }, 400);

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

  // Automatically pull & merge newer cloud changes when returning to this tab/app,
  // and flush any pending local edit before the tab is hidden or unloaded.
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' || pendingPushRef.current) {
        void syncNow(user);
      }
    };
    const handleFocus = () => {
      void syncNow(user);
    };
    const handlePageHide = () => {
      if (pendingPushRef.current) {
        void syncNow(user);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pageshow', handleFocus);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('pageshow', handleFocus);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, [user, syncNow]);

  // Listen to Supabase auth state changes WITHOUT calling async DB operations inside the callback!
  // Syncing is deferred to the separate useEffect below so Supabase's auth lock can never deadlock.
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setSyncStatus('error');
          setSyncError(error.message);
          return;
        }
        setUser(data.session?.user ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setSyncStatus('error');
        setSyncError(err instanceof Error ? err.message : 'Unable to check authentication session.');
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (!nextUser) {
        setSyncStatus((prev) => (prev === 'offline' ? 'offline' : 'idle'));
        setLastSyncedAt(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Defer initial / post-auth sync until AFTER the auth callback has returned safely.
  const lastAuthSyncedUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isSupabaseConfigured || !user) {
      lastAuthSyncedUserIdRef.current = null;
      return;
    }
    if (lastAuthSyncedUserIdRef.current === user.id) return;
    lastAuthSyncedUserIdRef.current = user.id;

    const timer = window.setTimeout(() => {
      void syncNow(user);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [user, syncNow]);

  // Helper utilities for backward-compatible timestamped toggle/deletion sync metadata
  const withTaskToggleMeta = (meta: SyncMeta | undefined, taskId: string, now: string): SyncMeta => ({
    ...meta,
    taskToggles: { ...(meta?.taskToggles ?? {}), [taskId]: now },
  });

  const withBoolToggleMeta = (meta: SyncMeta | undefined, key: string, now: string): SyncMeta => ({
    ...meta,
    boolToggles: { ...(meta?.boolToggles ?? {}), [key]: now },
  });

  const withItemUpdatedMeta = (
    meta: SyncMeta | undefined,
    collection: keyof SyncTombstones,
    id: string,
    now: string
  ): SyncMeta => ({
    ...meta,
    itemUpdatedAt: { ...(meta?.itemUpdatedAt ?? {}), [`${collection}:${id}`]: now },
  });

  const withTombstoneMeta = (
    meta: SyncMeta | undefined,
    collection: keyof SyncTombstones,
    id: string,
    now: string
  ): SyncMeta => ({
    ...meta,
    tombstones: {
      ...(meta?.tombstones ?? {}),
      [collection]: { ...(meta?.tombstones?.[collection] ?? {}), [id]: now },
    },
  });

  // ---------- Domain Actions ----------

  const toggleTask = useCallback(
    (taskId: string) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const nextCompleted = { ...prev.completedTasks };
        if (nextCompleted[taskId]) {
          delete nextCompleted[taskId];
        } else {
          nextCompleted[taskId] = true;
        }
        return {
          ...prev,
          completedTasks: nextCompleted,
          syncMeta: withTaskToggleMeta(prev.syncMeta, taskId, now),
        };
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
          syncMeta: withItemUpdatedMeta(prev.syncMeta, 'customTasks', newTask.id, now),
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
          syncMeta: withTombstoneMeta(
            withTaskToggleMeta(prev.syncMeta, taskId, now),
            'customTasks',
            taskId,
            now
          ),
        };
      });
    },
    [updateState]
  );

  // DSA
  const addDSAProblem = useCallback(
    (problem: Omit<DSAProblem, 'id'>) => {
      const now = new Date().toISOString();
      const id = generateId('dsa');
      updateState((prev) => ({
        ...prev,
        dsaProblems: [{ ...problem, id }, ...prev.dsaProblems],
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'dsaProblems', id, now),
      }));
    },
    [updateState]
  );

  const updateDSAProblem = useCallback(
    (id: string, patch: Partial<DSAProblem>) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        dsaProblems: prev.dsaProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'dsaProblems', id, now),
      }));
    },
    [updateState]
  );

  const deleteDSAProblem = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        dsaProblems: prev.dsaProblems.filter((p) => p.id !== id),
        syncMeta: withTombstoneMeta(prev.syncMeta, 'dsaProblems', id, now),
      }));
    },
    [updateState]
  );

  // English
  const addVocab = useCallback(
    (entry: Omit<VocabEntry, 'id'>) => {
      const now = new Date().toISOString();
      const id = generateId('vocab');
      updateState((prev) => ({
        ...prev,
        englishVocab: [{ ...entry, id }, ...prev.englishVocab],
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'englishVocab', id, now),
      }));
    },
    [updateState]
  );

  const deleteVocab = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        englishVocab: prev.englishVocab.filter((v) => v.id !== id),
        syncMeta: withTombstoneMeta(prev.syncMeta, 'englishVocab', id, now),
      }));
    },
    [updateState]
  );

  const addPhrase = useCallback(
    (entry: Omit<PhraseEntry, 'id'>) => {
      const now = new Date().toISOString();
      const id = generateId('phrase');
      updateState((prev) => ({
        ...prev,
        englishPhrases: [{ ...entry, id }, ...prev.englishPhrases],
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'englishPhrases', id, now),
      }));
    },
    [updateState]
  );

  const deletePhrase = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        englishPhrases: prev.englishPhrases.filter((p) => p.id !== id),
        syncMeta: withTombstoneMeta(prev.syncMeta, 'englishPhrases', id, now),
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
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.blenderMilestones[milestoneId] ?? { completed: false, notes: '' };
        return {
          ...prev,
          blenderMilestones: {
            ...prev.blenderMilestones,
            [milestoneId]: { ...current, completed: !current.completed },
          },
          syncMeta: withBoolToggleMeta(prev.syncMeta, `blender:${milestoneId}`, now),
        };
      });
    },
    [updateState]
  );

  const updateBlenderMilestone = useCallback(
    (milestoneId: string, patch: { notes?: string; referenceUrl?: string; completed?: boolean }) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.blenderMilestones[milestoneId] ?? { completed: false, notes: '' };
        const nextMeta =
          patch.completed !== undefined
            ? withBoolToggleMeta(prev.syncMeta, `blender:${milestoneId}`, now)
            : prev.syncMeta;
        return {
          ...prev,
          blenderMilestones: {
            ...prev.blenderMilestones,
            [milestoneId]: { ...current, ...patch },
          },
          syncMeta: nextMeta,
        };
      });
    },
    [updateState]
  );

  const addBlenderMilestone = useCallback(
    (milestone: Omit<BlenderMilestone, 'id'>) => {
      const now = new Date().toISOString();
      const id = generateId('bl-custom');
      updateState((prev) => ({
        ...prev,
        blenderCustomMilestones: [...prev.blenderCustomMilestones, { ...milestone, id }],
        blenderMilestones: {
          ...prev.blenderMilestones,
          [id]: { completed: false, notes: '' },
        },
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'blenderCustomMilestones', id, now),
      }));
    },
    [updateState]
  );

  // Projects (auto-diffs checklists, flags & bugs to stamp syncMeta cleanly!)
  const updateProject = useCallback(
    (projectId: string, updater: (current: ProjectState) => ProjectState) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.projects[projectId];
        if (!current) return prev;
        const next = updater(current);
        let meta = prev.syncMeta;

        const diffBucket = (
          bucket: 'del' | 'feat' | 'test',
          prevItems: ProjectState['deliverables'],
          nextItems: ProjectState['deliverables']
        ) => {
          const prevMap = new Map(prevItems.map((item) => [item.id, item.completed]));
          for (const item of nextItems) {
            if (prevMap.get(item.id) !== item.completed) {
              meta = withBoolToggleMeta(meta, `proj:${projectId}:${bucket}:${item.id}`, now);
            }
          }
        };
        diffBucket('del', current.deliverables, next.deliverables);
        diffBucket('feat', current.features, next.features);
        diffBucket('test', current.tests, next.tests);

        for (const flag of ['readmeDone', 'screenshotsDone', 'deployedDone'] as const) {
          if (current[flag] !== next[flag]) {
            meta = withBoolToggleMeta(meta, `proj:${projectId}:flag:${flag}`, now);
          }
        }

        const prevBugMap = new Map(current.bugs.map((b) => [b.id, b]));
        const nextBugIds = new Set(next.bugs.map((b) => b.id));
        for (const b of current.bugs) {
          if (!nextBugIds.has(b.id)) {
            meta = withTombstoneMeta(meta, 'projectBugs', b.id, now);
          }
        }
        for (const b of next.bugs) {
          const old = prevBugMap.get(b.id);
          if (!old || old.title !== b.title || old.note !== b.note) {
            meta = withItemUpdatedMeta(meta, 'projectBugs', b.id, now);
          }
          if (!old || old.status !== b.status) {
            meta = withBoolToggleMeta(meta, `proj:${projectId}:bug:${b.id}`, now);
          }
        }

        return {
          ...prev,
          projects: {
            ...prev.projects,
            [projectId]: next,
          },
          syncMeta: meta,
        };
      });
    },
    [updateState]
  );

  // Assessments & Practice Scores
  const saveAssessment = useCallback(
    (record: AssessmentRecord) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        assessments: {
          ...(prev.assessments ?? {}),
          [record.id]: record,
        },
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'assessments', record.id, now),
      }));
    },
    [updateState]
  );

  const deleteAssessment = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const next = { ...(prev.assessments ?? {}) };
        delete next[id];
        return {
          ...prev,
          assessments: next,
          syncMeta: withTombstoneMeta(prev.syncMeta, 'assessments', id, now),
        };
      });
    },
    [updateState]
  );

  const addJobApplication = useCallback(
    (app: Omit<NonNullable<JournalState['jobApplications']>[number], 'id'>) => {
      const now = new Date().toISOString();
      const id = generateId('job');
      updateState((prev) => ({
        ...prev,
        jobApplications: [{ ...app, id }, ...(prev.jobApplications ?? [])],
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'jobApplications', id, now),
      }));
    },
    [updateState]
  );

  const updateJobApplication = useCallback(
    (id: string, patch: Partial<NonNullable<JournalState['jobApplications']>[number]>) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        jobApplications: (prev.jobApplications ?? []).map((a) =>
          a.id === id ? { ...a, ...patch } : a
        ),
        syncMeta: withItemUpdatedMeta(prev.syncMeta, 'jobApplications', id, now),
      }));
    },
    [updateState]
  );

  const deleteJobApplication = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      updateState((prev) => ({
        ...prev,
        jobApplications: (prev.jobApplications ?? []).filter((a) => a.id !== id),
        syncMeta: withTombstoneMeta(prev.syncMeta, 'jobApplications', id, now),
      }));
    },
    [updateState]
  );

  const toggleCareerCheck = useCallback(
    (key: string) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const next = { ...(prev.careerChecklist ?? {}) };
        if (next[key]) delete next[key];
        else next[key] = true;
        return {
          ...prev,
          careerChecklist: next,
          syncMeta: withBoolToggleMeta(prev.syncMeta, `career:${key}`, now),
        };
      });
    },
    [updateState]
  );

  const toggleNotebookCheck = useCallback(
    (date: string, subject: SubjectKey, item: keyof NotebookChecklistState) => {
      const now = new Date().toISOString();
      updateState((prev) => {
        const current = prev.dayEntries[date] ?? createEmptyDayEntry();
        const map = current.notebookChecklist ?? {};
        const subjState = map[subject] ?? {};
        const nextVal = !subjState[item];
        const nextSubj: NotebookChecklistState = { ...subjState };
        if (nextVal) nextSubj[item] = true;
        else delete nextSubj[item];
        return {
          ...prev,
          dayEntries: {
            ...prev.dayEntries,
            [date]: {
              ...current,
              notebookChecklist: { ...map, [subject]: nextSubj },
              updatedAt: now,
            },
          },
          syncMeta: withBoolToggleMeta(prev.syncMeta, `nb:${date}:${subject}:${item}`, now),
        };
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
    toggleNotebookCheck,
    updateFutureSelf,
    updatePreferences,
    importStateJson,
    resetAllData,
  };
}
