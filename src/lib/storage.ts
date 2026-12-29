import { BLENDER_MILESTONES, PROJECT_DEFINITIONS } from '../data/curriculum';
import { DAILY_STUDY_LIMIT_MINUTES, getAllProgramDates } from '../data/dates';
import { DayEntry, JournalState, ProjectChecklistItem, ProjectState } from '../types/journal';
import { validateSavedConversationUrl } from './aiHelp';
import { mergeJournalStates } from './syncMerge';

export { mergeJournalStates } from './syncMerge';

export const STORAGE_KEY = 'level_up_journal_2027_v1';

function toChecklist(prefix: string, items: string[]): ProjectChecklistItem[] {
  return items.map((text, idx) => ({
    id: `${prefix}-${idx + 1}`,
    text,
    completed: false,
  }));
}

export function createInitialProjectState(projectId: string): ProjectState {
  const def = PROJECT_DEFINITIONS.find((p) => p.id === projectId);
  return {
    deliverables: toChecklist(`${projectId}-del`, def?.defaultDeliverables ?? []),
    features: toChecklist(`${projectId}-feat`, def?.defaultFeatures ?? []),
    tests: toChecklist(`${projectId}-test`, def?.defaultTests ?? []),
    bugs: [],
    githubUrl: '',
    deploymentUrl: '',
    commitsCount: 0,
    commitNotes: '',
    readmeDone: false,
    screenshotsDone: false,
    deployedDone: false,
    notes: '',
  };
}

export function createEmptyDayEntry(): DayEntry {
  return {
    notes: '',
    reflection: '',
    recordedMinutes: 0,
    customTasks: [],
    customTargets: '',
    updatedAt: new Date(0).toISOString(),
  };
}

export function createInitialState(): JournalState {
  const projects: Record<string, ProjectState> = {};
  for (const def of PROJECT_DEFINITIONS) {
    projects[def.id] = createInitialProjectState(def.id);
  }

  const blenderMilestones: Record<string, { completed: boolean; notes: string; referenceUrl?: string }> = {};
  for (const m of BLENDER_MILESTONES) {
    blenderMilestones[m.id] = { completed: false, notes: '' };
  }

  return {
    version: 1,
    updatedAt: new Date(0).toISOString(),
    completedTasks: {},
    dayEntries: {},
    dsaProblems: [],
    englishVocab: [],
    englishPhrases: [],
    englishWeekly: {},
    blenderMilestones,
    blenderCustomMilestones: [],
    projects,
    preferences: {
      ownerName: '',
      dailyLimitMinutes: DAILY_STUDY_LIMIT_MINUTES,
    },
  };
}

/** Safely hydrate a saved or imported partial object into a full JournalState. */
export function normalizeJournalState(raw: unknown): JournalState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;

  const input = raw as Partial<JournalState>;

  const mergedProjects: Record<string, ProjectState> = { ...base.projects };
  if (input.projects && typeof input.projects === 'object') {
    for (const def of PROJECT_DEFINITIONS) {
      const existing = input.projects[def.id];
      if (existing && typeof existing === 'object') {
        mergedProjects[def.id] = {
          ...base.projects[def.id],
          ...existing,
          deliverables: Array.isArray(existing.deliverables)
            ? existing.deliverables
            : base.projects[def.id].deliverables,
          features: Array.isArray(existing.features)
            ? existing.features
            : base.projects[def.id].features,
          tests: Array.isArray(existing.tests) ? existing.tests : base.projects[def.id].tests,
          bugs: Array.isArray(existing.bugs) ? existing.bugs : [],
        };
      }
    }
  }

  const mergedBlenderMilestones = { ...base.blenderMilestones };
  if (input.blenderMilestones && typeof input.blenderMilestones === 'object') {
    for (const [key, val] of Object.entries(input.blenderMilestones)) {
      if (val && typeof val === 'object') {
        mergedBlenderMilestones[key] = {
          completed: Boolean(val.completed),
          notes: typeof val.notes === 'string' ? val.notes : '',
          referenceUrl: typeof val.referenceUrl === 'string' ? val.referenceUrl : '',
        };
      }
    }
  }

  return {
    version: 1,
    updatedAt: typeof input.updatedAt === 'string' ? input.updatedAt : new Date().toISOString(),
    completedTasks:
      input.completedTasks && typeof input.completedTasks === 'object' ? { ...input.completedTasks } : {},
    dayEntries: input.dayEntries && typeof input.dayEntries === 'object' ? { ...input.dayEntries } : {},
    dsaProblems: Array.isArray(input.dsaProblems) ? input.dsaProblems : [],
    englishVocab: Array.isArray(input.englishVocab) ? input.englishVocab : [],
    englishPhrases: Array.isArray(input.englishPhrases) ? input.englishPhrases : [],
    englishWeekly:
      input.englishWeekly && typeof input.englishWeekly === 'object' ? { ...input.englishWeekly } : {},
    blenderMilestones: mergedBlenderMilestones,
    blenderCustomMilestones: Array.isArray(input.blenderCustomMilestones)
      ? input.blenderCustomMilestones
      : [],
    projects: mergedProjects,
    assessments:
      input.assessments && typeof input.assessments === 'object' ? { ...input.assessments } : {},
    jobApplications: Array.isArray(input.jobApplications) ? input.jobApplications : [],
    careerChecklist:
      input.careerChecklist && typeof input.careerChecklist === 'object'
        ? { ...input.careerChecklist }
        : {},
    futureSelf:
      input.futureSelf && typeof input.futureSelf === 'object'
        ? { ...input.futureSelf }
        : undefined,
    syncMeta:
      input.syncMeta && typeof input.syncMeta === 'object'
        ? {
            taskToggles:
              input.syncMeta.taskToggles && typeof input.syncMeta.taskToggles === 'object'
                ? { ...input.syncMeta.taskToggles }
                : undefined,
            boolToggles:
              input.syncMeta.boolToggles && typeof input.syncMeta.boolToggles === 'object'
                ? { ...input.syncMeta.boolToggles }
                : undefined,
            tombstones:
              input.syncMeta.tombstones && typeof input.syncMeta.tombstones === 'object'
                ? { ...input.syncMeta.tombstones }
                : undefined,
            itemUpdatedAt:
              input.syncMeta.itemUpdatedAt && typeof input.syncMeta.itemUpdatedAt === 'object'
                ? { ...input.syncMeta.itemUpdatedAt }
                : undefined,
          }
        : undefined,
    preferences: {
      ownerName:
        typeof input.preferences?.ownerName === 'string' ? input.preferences.ownerName : '',
      dailyLimitMinutes:
        typeof input.preferences?.dailyLimitMinutes === 'number' &&
        input.preferences.dailyLimitMinutes > 0
          ? input.preferences.dailyLimitMinutes
          : DAILY_STUDY_LIMIT_MINUTES,
      lastOpenedDate:
        typeof input.preferences?.lastOpenedDate === 'string' &&
        getAllProgramDates().includes(input.preferences.lastOpenedDate)
          ? input.preferences.lastOpenedDate
          : undefined,
      mainGoal:
        typeof input.preferences?.mainGoal === 'string' ? input.preferences.mainGoal : undefined,
      startDateNote:
        typeof input.preferences?.startDateNote === 'string'
          ? input.preferences.startDateNote
          : undefined,
      targetDateNote:
        typeof input.preferences?.targetDateNote === 'string'
          ? input.preferences.targetDateNote
          : undefined,
      dailyCommitmentNote:
        typeof input.preferences?.dailyCommitmentNote === 'string'
          ? input.preferences.dailyCommitmentNote
          : undefined,
      pageTurnSound:
        typeof input.preferences?.pageTurnSound === 'boolean'
          ? input.preferences.pageTurnSound
          : undefined,
      aiChatLinks: (() => {
        const rawLinks = input.preferences?.aiChatLinks;
        if (!rawLinks || typeof rawLinks !== 'object') return undefined;
        const cleaned: Partial<Record<'chatgpt' | 'claude' | 'gemini', string>> = {};
        for (const id of ['chatgpt', 'claude', 'gemini'] as const) {
          const val = rawLinks[id];
          if (typeof val === 'string' && val.trim()) {
            const check = validateSavedConversationUrl(id, val);
            if (check.valid && check.normalizedUrl) {
              cleaned[id] = check.normalizedUrl;
            }
          }
        }
        return Object.keys(cleaned).length > 0 ? cleaned : undefined;
      })(),
    },
  };
}

export function loadLocalState(): JournalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return normalizeJournalState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveLocalState(state: JournalState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors in restricted browsing modes
  }
}

export function exportJournalJson(state: JournalState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `level-up-journal-2027-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Safe deterministic merge: delegates to field-level merge so offline edits
 * on one device are preserved alongside changes made on another device.
 */
export function pickNewerState(local: JournalState, remote: JournalState | null): JournalState {
  if (!remote) return local;
  return mergeJournalStates(local, normalizeJournalState(remote)).merged;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
