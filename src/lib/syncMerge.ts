import { PROJECT_DEFINITIONS } from '../data/curriculum';
import {
  AssessmentRecord,
  BlenderMilestone,
  ChapterMastery,
  DailyTask,
  DayEntry,
  DSAProblem,
  EnglishRubricState,
  FutureSelfJournal,
  JobApplication,
  JournalState,
  NotebookChecklistState,
  ProjectBug,
  ProjectChecklistItem,
  ProjectState,
  QuestionAttemptState,
  SectionLog,
  SpacedRevisionState,
  SubjectKey,
  SyncMeta,
  SyncTombstones,
  TaskConfirmation,
  TaskStatusFlag,
  TeacherCheckIn,
  WeeklyEnglishEntry,
} from '../types/journal';

function parseTime(iso: string | undefined): number {
  if (!iso) return 0;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function maxIso(a: string | undefined, b: string | undefined): string {
  const ta = parseTime(a);
  const tb = parseTime(b);
  if (ta >= tb) return a || new Date(0).toISOString();
  return b || new Date(0).toISOString();
}

/** Prefer newer string when non-empty; otherwise keep older non-empty text (never wipe notes blindly). */
function pickText(newer: string | undefined, older: string | undefined): string | undefined {
  if (newer && newer.trim().length > 0) return newer;
  if (older && older.trim().length > 0) return older;
  return newer ?? older;
}

const DSA_STATUS_RANK: Record<DSAProblem['status'], number> = {
  Attempted: 1,
  'Needs Revision': 2,
  Solved: 3,
};

function mergeDSAProblem(newer: DSAProblem, older: DSAProblem): DSAProblem {
  const status =
    DSA_STATUS_RANK[newer.status] >= DSA_STATUS_RANK[older.status]
      ? newer.status
      : older.status;
  return {
    ...older,
    ...newer,
    status,
    revisions: Math.max(older.revisions || 0, newer.revisions || 0),
    mistakes: pickText(newer.mistakes, older.mistakes) ?? '',
    link: pickText(newer.link, older.link),
    lastRevisedAt:
      parseTime(newer.lastRevisedAt) >= parseTime(older.lastRevisedAt)
        ? newer.lastRevisedAt ?? older.lastRevisedAt
        : older.lastRevisedAt,
  };
}

function mergeSectionLogs(
  newerLogs: Partial<Record<SubjectKey, SectionLog>> | undefined,
  olderLogs: Partial<Record<SubjectKey, SectionLog>> | undefined
): Partial<Record<SubjectKey, SectionLog>> | undefined {
  if (!newerLogs && !olderLogs) return undefined;
  const keys = new Set<SubjectKey>([
    ...(Object.keys(olderLogs ?? {}) as SubjectKey[]),
    ...(Object.keys(newerLogs ?? {}) as SubjectKey[]),
  ]);
  const out: Partial<Record<SubjectKey, SectionLog>> = {};
  for (const k of keys) {
    const n = newerLogs?.[k];
    const o = olderLogs?.[k];
    if (!n && !o) continue;
    out[k] = {
      notes: pickText(n?.notes, o?.notes),
      understood: pickText(n?.understood, o?.understood),
      revise: pickText(n?.revise, o?.revise),
      actualMinutes:
        n?.actualMinutes !== undefined && n.actualMinutes > 0
          ? n.actualMinutes
          : o?.actualMinutes ?? n?.actualMinutes,
    };
  }
  return out;
}

function mergeChapterMastery(
  a: Partial<Record<SubjectKey, ChapterMastery>> | undefined,
  b: Partial<Record<SubjectKey, ChapterMastery>> | undefined
): Partial<Record<SubjectKey, ChapterMastery>> | undefined {
  if (!a && !b) return undefined;
  const keys = new Set<SubjectKey>([
    ...(Object.keys(a ?? {}) as SubjectKey[]),
    ...(Object.keys(b ?? {}) as SubjectKey[]),
  ]);
  const out: Partial<Record<SubjectKey, ChapterMastery>> = {};
  for (const k of keys) {
    const merged: ChapterMastery = {
      theory: Boolean(a?.[k]?.theory || b?.[k]?.theory),
      practical: Boolean(a?.[k]?.practical || b?.[k]?.practical),
      independent: Boolean(a?.[k]?.independent || b?.[k]?.independent),
      testPassed: Boolean(a?.[k]?.testPassed || b?.[k]?.testPassed),
    };
    if (a?.[k]?.notebook || b?.[k]?.notebook) merged.notebook = true;
    if (a?.[k]?.practiceQuestions || b?.[k]?.practiceQuestions) merged.practiceQuestions = true;
    if (a?.[k]?.revisionDone || b?.[k]?.revisionDone) merged.revisionDone = true;
    if (a?.[k]?.githubSaved || b?.[k]?.githubSaved) merged.githubSaved = true;
    out[k] = merged;
  }
  return out;
}

function mergeTimestampMap(
  a: Record<string, string> | undefined,
  b: Record<string, string> | undefined
): Record<string, string> | undefined {
  if (!a && !b) return undefined;
  const out: Record<string, string> = {};
  for (const key of new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])) {
    const ta = parseTime(a?.[key]);
    const tb = parseTime(b?.[key]);
    if (ta === 0 && tb === 0) continue;
    out[key] = ta >= tb ? a![key] : b![key];
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function mergeSyncMeta(
  localMeta: SyncMeta | undefined,
  remoteMeta: SyncMeta | undefined
): SyncMeta | undefined {
  if (!localMeta && !remoteMeta) return undefined;

  const taskToggles = mergeTimestampMap(localMeta?.taskToggles, remoteMeta?.taskToggles);
  const boolToggles = mergeTimestampMap(localMeta?.boolToggles, remoteMeta?.boolToggles);
  const itemUpdatedAt = mergeTimestampMap(localMeta?.itemUpdatedAt, remoteMeta?.itemUpdatedAt);

  let tombstones: SyncTombstones | undefined;
  if (localMeta?.tombstones || remoteMeta?.tombstones) {
    const keys: (keyof SyncTombstones)[] = [
      'dsaProblems',
      'englishVocab',
      'englishPhrases',
      'customTasks',
      'blenderCustomMilestones',
      'projectBugs',
      'jobApplications',
      'assessments',
    ];
    const out: SyncTombstones = {};
    for (const k of keys) {
      const m = mergeTimestampMap(localMeta?.tombstones?.[k], remoteMeta?.tombstones?.[k]);
      if (m) out[k] = m;
    }
    if (Object.keys(out).length > 0) tombstones = out;
  }

  const merged: SyncMeta = {};
  if (taskToggles) merged.taskToggles = taskToggles;
  if (boolToggles) merged.boolToggles = boolToggles;
  if (tombstones) merged.tombstones = tombstones;
  if (itemUpdatedAt) merged.itemUpdatedAt = itemUpdatedAt;
  return Object.keys(merged).length > 0 ? merged : undefined;
}

/**
 * Resolves a boolean toggle between local and remote.
 * - If both sides have toggle timestamps → latest toggle wins (supports unchecking!).
 * - If neither side has a toggle timestamp → legacy OR union (never wipes old data).
 * - If only one side has a toggle timestamp → compare it against the legacy side's
 *   snapshot updatedAt so an OLDER uncheck can NEVER silently erase a newer or legacy
 *   completed task while both devices falsely show "Synced".
 * - On an exact millisecond tie → preserve true (never lose completed progress).
 */
function mergeBoolWithMeta(
  localVal: boolean | undefined,
  remoteVal: boolean | undefined,
  localTs: string | undefined,
  remoteTs: string | undefined,
  localFallbackUpdatedAt?: string,
  remoteFallbackUpdatedAt?: string
): boolean {
  const lt = parseTime(localTs);
  const rt = parseTime(remoteTs);
  if (lt === 0 && rt === 0) return Boolean(localVal || remoteVal);
  if (lt > 0 && rt > 0) {
    if (lt > rt) return Boolean(localVal);
    if (rt > lt) return Boolean(remoteVal);
    return Boolean(localVal || remoteVal);
  }
  const localFallback = parseTime(localFallbackUpdatedAt);
  const remoteFallback = parseTime(remoteFallbackUpdatedAt);
  if (lt > 0 && rt === 0) {
    if (remoteVal && !localVal && lt <= remoteFallback) return true;
    return Boolean(localVal);
  }
  // rt > 0 && lt === 0
  if (localVal && !remoteVal && rt <= localFallback) return true;
  return Boolean(remoteVal);
}

/**
 * Merges arrays of records by ID while honoring deletion tombstones and per-item timestamps.
 * Legacy records without tombstones are always preserved.
 */
function mergeByIdWithTombstones<T extends { id: string }>(
  localList: T[] | undefined,
  remoteList: T[] | undefined,
  collectionKey: keyof SyncTombstones,
  mergedTombstones: Record<string, string> | undefined,
  localItemTs: Record<string, string> | undefined,
  remoteItemTs: Record<string, string> | undefined,
  localIsNewerGlobal: boolean,
  mergeItem?: (newer: T, older: T) => T
): T[] {
  const localMap = new Map<string, T>();
  for (const item of localList ?? []) {
    if (item?.id) localMap.set(item.id, item);
  }
  const remoteMap = new Map<string, T>();
  for (const item of remoteList ?? []) {
    if (item?.id) remoteMap.set(item.id, item);
  }

  const allIds = new Set([...remoteMap.keys(), ...localMap.keys()]);
  const out: T[] = [];

  for (const id of allIds) {
    const l = localMap.get(id);
    const r = remoteMap.get(id);
    const tsKey = `${collectionKey}:${id}`;
    const lt = parseTime(localItemTs?.[tsKey]);
    const rt = parseTime(remoteItemTs?.[tsKey]);
    const itemT = Math.max(lt, rt);
    const delT = parseTime(mergedTombstones?.[id]);

    // Deleted at or after the latest known update to this record → keep deleted!
    if (delT > 0 && delT >= itemT) {
      continue;
    }

    if (l && r) {
      const lWins = lt !== rt ? lt > rt : localIsNewerGlobal;
      const newer = lWins ? l : r;
      const older = lWins ? r : l;
      out.push(mergeItem ? mergeItem(newer, older) : newer);
    } else if (l) {
      out.push(l);
    } else if (r) {
      out.push(r);
    }
  }
  return out;
}

function mergeNotebookChecklist(
  date: string,
  localMap: Partial<Record<SubjectKey, NotebookChecklistState>> | undefined,
  remoteMap: Partial<Record<SubjectKey, NotebookChecklistState>> | undefined,
  localBoolTs: Record<string, string> | undefined,
  remoteBoolTs: Record<string, string> | undefined,
  localFallbackUpdatedAt?: string,
  remoteFallbackUpdatedAt?: string
): Partial<Record<SubjectKey, NotebookChecklistState>> | undefined {
  if (!localMap && !remoteMap) return undefined;
  const itemKeys: (keyof NotebookChecklistState)[] = [
    'definition',
    'importantPoints',
    'example',
    'understood',
    'ownExample',
    'revisionQuestions',
  ];
  const subjects = new Set<SubjectKey>([
    ...(Object.keys(localMap ?? {}) as SubjectKey[]),
    ...(Object.keys(remoteMap ?? {}) as SubjectKey[]),
  ]);
  const out: Partial<Record<SubjectKey, NotebookChecklistState>> = {};
  for (const subj of subjects) {
    const merged: NotebookChecklistState = {};
    let hasAny = false;
    for (const k of itemKeys) {
      const tsKey = `nb:${date}:${subj}:${k}`;
      const val = mergeBoolWithMeta(
        localMap?.[subj]?.[k],
        remoteMap?.[subj]?.[k],
        localBoolTs?.[tsKey],
        remoteBoolTs?.[tsKey],
        localFallbackUpdatedAt,
        remoteFallbackUpdatedAt
      );
      if (val) {
        merged[k] = true;
        hasAny = true;
      }
    }
    if (hasAny) out[subj] = merged;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function mergeDayEntry(
  date: string,
  localEntry: DayEntry,
  remoteEntry: DayEntry,
  mergedCompletedTasks: Record<string, boolean>,
  mergedTaskToggles: Record<string, string> | undefined,
  mergedMeta: SyncMeta | undefined,
  localMeta: SyncMeta | undefined,
  remoteMeta: SyncMeta | undefined,
  localIsNewerGlobal: boolean
): DayEntry {
  const localIsNewer = parseTime(localEntry.updatedAt) >= parseTime(remoteEntry.updatedAt);
  const newer = localIsNewer ? localEntry : remoteEntry;
  const older = localIsNewer ? remoteEntry : localEntry;

  const taskStatuses: Record<string, TaskStatusFlag> = {
    ...(older.taskStatuses ?? {}),
    ...(newer.taskStatuses ?? {}),
  };

  const taskConfirmations: Record<string, TaskConfirmation> = {
    ...(older.taskConfirmations ?? {}),
    ...(newer.taskConfirmations ?? {}),
  };
  for (const taskId of Object.keys(taskConfirmations)) {
    if (mergedCompletedTasks[taskId]) {
      taskConfirmations[taskId] = 'completed';
    } else if (mergedTaskToggles?.[taskId] && taskConfirmations[taskId] === 'completed') {
      taskConfirmations[taskId] = 'not-completed';
    }
  }

  const teacherCheckIns: Partial<Record<SubjectKey, TeacherCheckIn>> = {
    ...(older.teacherCheckIns ?? {}),
    ...(newer.teacherCheckIns ?? {}),
  };

  const outputConfirmed: Partial<Record<SubjectKey, boolean>> = {};
  for (const k of new Set<SubjectKey>([
    ...(Object.keys(older.outputConfirmed ?? {}) as SubjectKey[]),
    ...(Object.keys(newer.outputConfirmed ?? {}) as SubjectKey[]),
  ])) {
    if (older.outputConfirmed?.[k] || newer.outputConfirmed?.[k]) {
      outputConfirmed[k] = true;
    }
  }

  const customTasks = mergeByIdWithTombstones<DailyTask>(
    localEntry.customTasks,
    remoteEntry.customTasks,
    'customTasks',
    mergedMeta?.tombstones?.customTasks,
    localMeta?.itemUpdatedAt,
    remoteMeta?.itemUpdatedAt,
    localIsNewerGlobal
  );

  let questionAttempts: Record<string, QuestionAttemptState> | undefined;
  if (older.questionAttempts || newer.questionAttempts) {
    questionAttempts = {};
    for (const qk of new Set([
      ...Object.keys(older.questionAttempts ?? {}),
      ...Object.keys(newer.questionAttempts ?? {}),
    ])) {
      const o = older.questionAttempts?.[qk];
      const n = newer.questionAttempts?.[qk];
      const merged: QuestionAttemptState = {};
      const retry = n?.needsRetry !== undefined ? n.needsRetry : o?.needsRetry;
      if (retry) merged.needsRetry = true;
      const mistake = pickText(n?.mistake, o?.mistake);
      if (mistake !== undefined && mistake.length > 0) merged.mistake = mistake;
      if (Object.keys(merged).length > 0) questionAttempts[qk] = merged;
    }
    if (Object.keys(questionAttempts).length === 0) questionAttempts = undefined;
  }

  let spacedRevisions: Record<string, SpacedRevisionState> | undefined;
  if (older.spacedRevisions || newer.spacedRevisions) {
    spacedRevisions = {};
    for (const sk of new Set([
      ...Object.keys(older.spacedRevisions ?? {}),
      ...Object.keys(newer.spacedRevisions ?? {}),
    ])) {
      const o = older.spacedRevisions?.[sk];
      const n = newer.spacedRevisions?.[sk];
      const merged: SpacedRevisionState = {};
      if (o?.done || n?.done) merged.done = true;
      const retry = n?.needsRetry !== undefined ? n.needsRetry : o?.needsRetry;
      if (retry) merged.needsRetry = true;
      const note = pickText(n?.note, o?.note);
      if (note !== undefined && note.length > 0) merged.note = note;
      if (Object.keys(merged).length > 0) spacedRevisions[sk] = merged;
    }
    if (Object.keys(spacedRevisions).length === 0) spacedRevisions = undefined;
  }

  let englishRubric: EnglishRubricState | undefined;
  if (older.englishRubric || newer.englishRubric) {
    const outRubric: EnglishRubricState = {};
    for (const k of ['grammar', 'fluency', 'pronunciation', 'confidence', 'clarity'] as const) {
      const nv = newer.englishRubric?.[k];
      const ov = older.englishRubric?.[k];
      const val = typeof nv === 'number' && nv > 0 ? nv : ov;
      if (typeof val === 'number' && val > 0) outRubric[k] = val;
    }
    if (Object.keys(outRubric).length > 0) englishRubric = outRubric;
  }

  let deferredTasks: string[] | undefined;
  if (older.deferredTasks?.length || newer.deferredTasks?.length) {
    const mergedSet = new Set<string>([
      ...(older.deferredTasks ?? []),
      ...(newer.deferredTasks ?? []),
    ]);
    // Do not keep tasks already completed in mergedCompletedTasks
    const remaining = Array.from(mergedSet).filter((id) => !mergedCompletedTasks[id]);
    if (remaining.length > 0) deferredTasks = remaining;
  }

  return {
    notes: pickText(newer.notes, older.notes) ?? '',
    doubts: pickText(newer.doubts, older.doubts),
    reflection: pickText(newer.reflection, older.reflection) ?? '',
    importantConcepts: pickText(newer.importantConcepts, older.importantConcepts),
    builtToday: pickText(newer.builtToday, older.builtToday),
    howSolved: pickText(newer.howSolved, older.howSolved),
    toImprove: pickText(newer.toImprove, older.toImprove),
    tomorrowPriorities: pickText(newer.tomorrowPriorities, older.tomorrowPriorities),
    producedToday: pickText(newer.producedToday, older.producedToday),
    questionsSolved: pickText(newer.questionsSolved, older.questionsSolved),
    mistakesMade: pickText(newer.mistakesMade, older.mistakesMade),
    selfRating: newer.selfRating ?? older.selfRating,
    energy: newer.energy ?? older.energy,
    recordedMinutes: Math.max(older.recordedMinutes || 0, newer.recordedMinutes || 0),
    customTargets: pickText(newer.customTargets, older.customTargets),
    customTasks: customTasks.length > 0 ? customTasks : undefined,
    sectionLogs: mergeSectionLogs(newer.sectionLogs, older.sectionLogs),
    taskStatuses: Object.keys(taskStatuses).length > 0 ? taskStatuses : undefined,
    taskConfirmations: Object.keys(taskConfirmations).length > 0 ? taskConfirmations : undefined,
    teacherCheckIns: Object.keys(teacherCheckIns).length > 0 ? teacherCheckIns : undefined,
    outputConfirmed: Object.keys(outputConfirmed).length > 0 ? outputConfirmed : undefined,
    chapterMastery: mergeChapterMastery(newer.chapterMastery, older.chapterMastery),
    collegeReport: (() => {
      const l = localEntry.collegeReport;
      const r = remoteEntry.collegeReport;
      if (!l && !r) return undefined;
      if (!l) return r;
      if (!r) return l;
      const lTime = parseTime(l.updatedAt || localEntry.updatedAt);
      const rTime = parseTime(r.updatedAt || remoteEntry.updatedAt);
      const repNewer = lTime >= rTime ? l : r;
      const repOlder = lTime >= rTime ? r : l;
      return {
        todaysWork: pickText(repNewer.todaysWork, repOlder.todaysWork),
        topicsLearned: pickText(repNewer.topicsLearned, repOlder.topicsLearned),
        practicalWork: pickText(repNewer.practicalWork, repOlder.practicalWork),
        tasksCompleted: pickText(repNewer.tasksCompleted, repOlder.tasksCompleted),
        projectWork: pickText(repNewer.projectWork, repOlder.projectWork),
        whatILearned: pickText(repNewer.whatILearned, repOlder.whatILearned),
        totalHours: pickText(repNewer.totalHours, repOlder.totalHours),
        tomorrowPlan: pickText(repNewer.tomorrowPlan, repOlder.tomorrowPlan),
        updatedAt: maxIso(repNewer.updatedAt, repOlder.updatedAt) || undefined,
      };
    })(),
    notebookChecklist: mergeNotebookChecklist(
      date,
      localEntry.notebookChecklist,
      remoteEntry.notebookChecklist,
      localMeta?.boolToggles,
      remoteMeta?.boolToggles,
      localEntry.updatedAt,
      remoteEntry.updatedAt
    ),
    questionAttempts,
    spacedRevisions,
    englishRubric,
    deferredTasks,
    mentorReportConfirmed:
      older.mentorReportConfirmed || newer.mentorReportConfirmed ? true : undefined,
    updatedAt: maxIso(localEntry.updatedAt, remoteEntry.updatedAt),
  };
}

function mergeProjectChecklist(
  projectId: string,
  bucket: 'del' | 'feat' | 'test',
  localList: ProjectChecklistItem[],
  remoteList: ProjectChecklistItem[],
  localBoolTs: Record<string, string> | undefined,
  remoteBoolTs: Record<string, string> | undefined,
  localIsNewerGlobal: boolean,
  localUpdatedAt?: string,
  remoteUpdatedAt?: string
): ProjectChecklistItem[] {
  const localMap = new Map(localList.map((item) => [item.id, item]));
  const remoteMap = new Map(remoteList.map((item) => [item.id, item]));
  const out: ProjectChecklistItem[] = [];
  for (const id of new Set([...remoteMap.keys(), ...localMap.keys()])) {
    const l = localMap.get(id);
    const r = remoteMap.get(id);
    if (l && r) {
      const tsKey = `proj:${projectId}:${bucket}:${id}`;
      const completed = mergeBoolWithMeta(
        l.completed,
        r.completed,
        localBoolTs?.[tsKey],
        remoteBoolTs?.[tsKey],
        localUpdatedAt,
        remoteUpdatedAt
      );
      out.push({ ...(localIsNewerGlobal ? r : l), ...(localIsNewerGlobal ? l : r), completed });
    } else if (l || r) {
      out.push((l ?? r)!);
    }
  }
  return out;
}

function mergeProjectBugs(
  projectId: string,
  localBugs: ProjectBug[],
  remoteBugs: ProjectBug[],
  mergedMeta: SyncMeta | undefined,
  localMeta: SyncMeta | undefined,
  remoteMeta: SyncMeta | undefined,
  localIsNewerGlobal: boolean,
  localUpdatedAt?: string,
  remoteUpdatedAt?: string
): ProjectBug[] {
  return mergeByIdWithTombstones(
    localBugs,
    remoteBugs,
    'projectBugs',
    mergedMeta?.tombstones?.projectBugs,
    localMeta?.itemUpdatedAt,
    remoteMeta?.itemUpdatedAt,
    localIsNewerGlobal,
    (n, o) => {
      const lBug = localBugs.find((b) => b.id === n.id);
      const rBug = remoteBugs.find((b) => b.id === n.id);
      const tsKey = `proj:${projectId}:bug:${n.id}`;
      const fixed = mergeBoolWithMeta(
        lBug?.status === 'fixed',
        rBug?.status === 'fixed',
        localMeta?.boolToggles?.[tsKey],
        remoteMeta?.boolToggles?.[tsKey],
        localUpdatedAt,
        remoteUpdatedAt
      );
      return {
        ...o,
        ...n,
        status: fixed ? 'fixed' : 'open',
        note: pickText(n.note, o.note),
      };
    }
  );
}

function mergeProjectState(
  projectId: string,
  localProj: ProjectState,
  remoteProj: ProjectState,
  mergedMeta: SyncMeta | undefined,
  localMeta: SyncMeta | undefined,
  remoteMeta: SyncMeta | undefined,
  localIsNewerGlobal: boolean,
  localUpdatedAt?: string,
  remoteUpdatedAt?: string
): ProjectState {
  const newer = localIsNewerGlobal ? localProj : remoteProj;
  const older = localIsNewerGlobal ? remoteProj : localProj;
  const lb = localMeta?.boolToggles;
  const rb = remoteMeta?.boolToggles;
  return {
    deliverables: mergeProjectChecklist(
      projectId,
      'del',
      localProj.deliverables,
      remoteProj.deliverables,
      lb,
      rb,
      localIsNewerGlobal,
      localUpdatedAt,
      remoteUpdatedAt
    ),
    features: mergeProjectChecklist(
      projectId,
      'feat',
      localProj.features,
      remoteProj.features,
      lb,
      rb,
      localIsNewerGlobal,
      localUpdatedAt,
      remoteUpdatedAt
    ),
    tests: mergeProjectChecklist(
      projectId,
      'test',
      localProj.tests,
      remoteProj.tests,
      lb,
      rb,
      localIsNewerGlobal,
      localUpdatedAt,
      remoteUpdatedAt
    ),
    bugs: mergeProjectBugs(
      projectId,
      localProj.bugs,
      remoteProj.bugs,
      mergedMeta,
      localMeta,
      remoteMeta,
      localIsNewerGlobal,
      localUpdatedAt,
      remoteUpdatedAt
    ),
    githubUrl: pickText(newer.githubUrl, older.githubUrl) ?? '',
    deploymentUrl: pickText(newer.deploymentUrl, older.deploymentUrl) ?? '',
    commitsCount: Math.max(older.commitsCount || 0, newer.commitsCount || 0),
    commitNotes: pickText(newer.commitNotes, older.commitNotes) ?? '',
    readmeDone: mergeBoolWithMeta(
      localProj.readmeDone,
      remoteProj.readmeDone,
      lb?.[`proj:${projectId}:flag:readmeDone`],
      rb?.[`proj:${projectId}:flag:readmeDone`],
      localUpdatedAt,
      remoteUpdatedAt
    ),
    screenshotsDone: mergeBoolWithMeta(
      localProj.screenshotsDone,
      remoteProj.screenshotsDone,
      lb?.[`proj:${projectId}:flag:screenshotsDone`],
      rb?.[`proj:${projectId}:flag:screenshotsDone`],
      localUpdatedAt,
      remoteUpdatedAt
    ),
    deployedDone: mergeBoolWithMeta(
      localProj.deployedDone,
      remoteProj.deployedDone,
      lb?.[`proj:${projectId}:flag:deployedDone`],
      rb?.[`proj:${projectId}:flag:deployedDone`],
      localUpdatedAt,
      remoteUpdatedAt
    ),
    notes: pickText(newer.notes, older.notes) ?? '',
  };
}

/**
 * Deterministic recursive canonical serializer.
 * Sorts object keys recursively while preserving array order and omitting undefined object fields,
 * so PostgreSQL jsonb key reordering never registers as a false change.
 */
export function canonicalSerialize(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => (item === undefined ? 'null' : canonicalSerialize(item))).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const sortedKeys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  const entries = sortedKeys.map((k) => `${JSON.stringify(k)}:${canonicalSerialize(obj[k])}`);
  return `{${entries.join(',')}}`;
}

export interface MergeResult {
  merged: JournalState;
  localNeedsPush: boolean;
  remoteHadNewData: boolean;
}

/**
 * Safe, deterministic field-level merge between local and remote JournalState snapshots.
 * Guarantees offline changes on one device are never silently erased by the other device.
 */
export function mergeJournalStates(
  local: JournalState,
  remote: JournalState | null
): MergeResult {
  if (!remote) {
    return {
      merged: local,
      localNeedsPush: parseTime(local.updatedAt) > 0,
      remoteHadNewData: false,
    };
  }

  const localIsNewer = parseTime(local.updatedAt) >= parseTime(remote.updatedAt);
  const newer = localIsNewer ? local : remote;
  const older = localIsNewer ? remote : local;
  const syncMeta = mergeSyncMeta(local.syncMeta, remote.syncMeta);

  // 1. completedTasks: timestamp-aware toggle merge (supports unchecking!),
  // falling back to snapshot updatedAt / legacy OR union so an older uncheck
  // can NEVER silently wipe a newer or legacy completed task.
  const completedTasks: Record<string, boolean> = {};
  const healedTaskToggles: Record<string, string> = { ...(syncMeta?.taskToggles ?? {}) };
  let taskTogglesHealed = false;
  for (const key of new Set([
    ...Object.keys(local.completedTasks ?? {}),
    ...Object.keys(remote.completedTasks ?? {}),
    ...Object.keys(syncMeta?.taskToggles ?? {}),
  ])) {
    const lVal = Boolean(local.completedTasks?.[key]);
    const rVal = Boolean(remote.completedTasks?.[key]);
    const lTs = local.syncMeta?.taskToggles?.[key];
    const rTs = remote.syncMeta?.taskToggles?.[key];
    const isDone = mergeBoolWithMeta(
      lVal,
      rVal,
      lTs,
      rTs,
      local.updatedAt,
      remote.updatedAt
    );
    if (isDone) {
      completedTasks[key] = true;
      // Self-heal missing toggle timestamp when a newer/legacy checked task beats an older uncheck
      if (lVal && !rVal && !lTs && rTs) {
        healedTaskToggles[key] = maxIso(local.updatedAt, rTs);
        taskTogglesHealed = true;
      } else if (rVal && !lVal && !rTs && lTs) {
        healedTaskToggles[key] = maxIso(remote.updatedAt, lTs);
        taskTogglesHealed = true;
      }
    }
  }
  const effectiveSyncMeta: SyncMeta | undefined = taskTogglesHealed
    ? { ...(syncMeta ?? {}), taskToggles: healedTaskToggles }
    : syncMeta;

  // 2. dayEntries: per-date field-level merge using entry updatedAt timestamps
  const dayEntries: Record<string, DayEntry> = {};
  const allDates = new Set([
    ...Object.keys(local.dayEntries ?? {}),
    ...Object.keys(remote.dayEntries ?? {}),
  ]);
  for (const date of allDates) {
    const l = local.dayEntries?.[date];
    const r = remote.dayEntries?.[date];
    if (l && r) {
      dayEntries[date] = mergeDayEntry(
        date,
        l,
        r,
        completedTasks,
        effectiveSyncMeta?.taskToggles,
        effectiveSyncMeta,
        local.syncMeta,
        remote.syncMeta,
        localIsNewer
      );
    } else if (l || r) {
      const only = (l ?? r)!;
      const filteredCustomTasks = mergeByIdWithTombstones<DailyTask>(
        l?.customTasks,
        r?.customTasks,
        'customTasks',
        syncMeta?.tombstones?.customTasks,
        local.syncMeta?.itemUpdatedAt,
        remote.syncMeta?.itemUpdatedAt,
        localIsNewer
      );
      let nextConfirmations = only.taskConfirmations;
      if (only.taskConfirmations) {
        nextConfirmations = { ...only.taskConfirmations };
        for (const taskId of Object.keys(nextConfirmations)) {
          if (completedTasks[taskId]) {
            nextConfirmations[taskId] = 'completed';
          } else if (syncMeta?.taskToggles?.[taskId] && nextConfirmations[taskId] === 'completed') {
            nextConfirmations[taskId] = 'not-completed';
          }
        }
      }
      dayEntries[date] = {
        ...only,
        customTasks: filteredCustomTasks.length > 0 ? filteredCustomTasks : undefined,
        taskConfirmations: nextConfirmations,
      };
    }
  }

  // 3. DSA, English, Blender (with deletion tombstones!)
  const dsaProblems = mergeByIdWithTombstones(
    local.dsaProblems,
    remote.dsaProblems,
    'dsaProblems',
    syncMeta?.tombstones?.dsaProblems,
    local.syncMeta?.itemUpdatedAt,
    remote.syncMeta?.itemUpdatedAt,
    localIsNewer,
    mergeDSAProblem
  );
  const englishVocab = mergeByIdWithTombstones(
    local.englishVocab,
    remote.englishVocab,
    'englishVocab',
    syncMeta?.tombstones?.englishVocab,
    local.syncMeta?.itemUpdatedAt,
    remote.syncMeta?.itemUpdatedAt,
    localIsNewer
  );
  const englishPhrases = mergeByIdWithTombstones(
    local.englishPhrases,
    remote.englishPhrases,
    'englishPhrases',
    syncMeta?.tombstones?.englishPhrases,
    local.syncMeta?.itemUpdatedAt,
    remote.syncMeta?.itemUpdatedAt,
    localIsNewer
  );

  const englishWeekly: Record<string, WeeklyEnglishEntry> = {};
  for (const weekKey of new Set([
    ...Object.keys(older.englishWeekly ?? {}),
    ...Object.keys(newer.englishWeekly ?? {}),
  ])) {
    const o = older.englishWeekly?.[weekKey];
    const n = newer.englishWeekly?.[weekKey];
    if (n && o) {
      englishWeekly[weekKey] = {
        weekNumber: n.weekNumber ?? o.weekNumber,
        speakingCompleted: Boolean(n.speakingCompleted || o.speakingCompleted),
        mockInterviewCompleted: Boolean(n.mockInterviewCompleted || o.mockInterviewCompleted),
        promptUsed: pickText(n.promptUsed, o.promptUsed) ?? '',
        notes: pickText(n.notes, o.notes) ?? '',
        confidence:
          n.confidence !== undefined && o.confidence !== undefined
            ? Math.max(n.confidence, o.confidence)
            : n.confidence ?? o.confidence,
      };
    } else {
      englishWeekly[weekKey] = (n ?? o)!;
    }
  }

  const blenderMilestones: JournalState['blenderMilestones'] = {};
  for (const mKey of new Set([
    ...Object.keys(local.blenderMilestones ?? {}),
    ...Object.keys(remote.blenderMilestones ?? {}),
  ])) {
    const l = local.blenderMilestones?.[mKey];
    const r = remote.blenderMilestones?.[mKey];
    if (l && r) {
      const tsKey = `blender:${mKey}`;
      blenderMilestones[mKey] = {
        completed: mergeBoolWithMeta(
          l.completed,
          r.completed,
          local.syncMeta?.boolToggles?.[tsKey],
          remote.syncMeta?.boolToggles?.[tsKey],
          local.updatedAt,
          remote.updatedAt
        ),
        notes: pickText(localIsNewer ? l.notes : r.notes, localIsNewer ? r.notes : l.notes) ?? '',
        referenceUrl: pickText(
          localIsNewer ? l.referenceUrl : r.referenceUrl,
          localIsNewer ? r.referenceUrl : l.referenceUrl
        ),
      };
    } else {
      blenderMilestones[mKey] = (l ?? r)!;
    }
  }

  const blenderCustomMilestones = mergeByIdWithTombstones<BlenderMilestone>(
    local.blenderCustomMilestones,
    remote.blenderCustomMilestones,
    'blenderCustomMilestones',
    syncMeta?.tombstones?.blenderCustomMilestones,
    local.syncMeta?.itemUpdatedAt,
    remote.syncMeta?.itemUpdatedAt,
    localIsNewer
  );

  // 4. Projects (timestamp-aware checklists + bug tombstones)
  const projects: Record<string, ProjectState> = {};
  const projectIds = new Set([
    ...PROJECT_DEFINITIONS.map((p) => p.id),
    ...Object.keys(local.projects ?? {}),
    ...Object.keys(remote.projects ?? {}),
  ]);
  for (const pid of projectIds) {
    const l = local.projects?.[pid];
    const r = remote.projects?.[pid];
    if (l && r) {
      projects[pid] = mergeProjectState(
        pid,
        l,
        r,
        effectiveSyncMeta,
        local.syncMeta,
        remote.syncMeta,
        localIsNewer,
        local.updatedAt,
        remote.updatedAt
      );
    } else if (l || r) {
      projects[pid] = (l ?? r)!;
    }
  }

  // 5. Assessments: keep newer record per assessment ID, honoring deletion tombstones
  const assessments: Record<string, AssessmentRecord> = {};
  for (const id of new Set([
    ...Object.keys(local.assessments ?? {}),
    ...Object.keys(remote.assessments ?? {}),
  ])) {
    const l = local.assessments?.[id];
    const r = remote.assessments?.[id];
    const maxItemT = Math.max(parseTime(l?.completedAt), parseTime(r?.completedAt));
    const delT = parseTime(syncMeta?.tombstones?.assessments?.[id]);
    if (delT > 0 && delT >= maxItemT) continue;
    if (l && r) {
      assessments[id] = parseTime(l.completedAt) >= parseTime(r.completedAt) ? l : r;
    } else {
      assessments[id] = (l ?? r)!;
    }
  }

  // 6. Job applications & career checklist
  const jobApplications = mergeByIdWithTombstones<JobApplication>(
    local.jobApplications,
    remote.jobApplications,
    'jobApplications',
    syncMeta?.tombstones?.jobApplications,
    local.syncMeta?.itemUpdatedAt,
    remote.syncMeta?.itemUpdatedAt,
    localIsNewer
  );

  const careerChecklist: Record<string, boolean> = {};
  for (const k of new Set([
    ...Object.keys(local.careerChecklist ?? {}),
    ...Object.keys(remote.careerChecklist ?? {}),
    ...Object.keys(local.syncMeta?.boolToggles ?? {})
      .filter((bk) => bk.startsWith('career:'))
      .map((bk) => bk.slice('career:'.length)),
    ...Object.keys(remote.syncMeta?.boolToggles ?? {})
      .filter((bk) => bk.startsWith('career:'))
      .map((bk) => bk.slice('career:'.length)),
  ])) {
    const tsKey = `career:${k}`;
    const checked = mergeBoolWithMeta(
      Boolean(local.careerChecklist?.[k]),
      Boolean(remote.careerChecklist?.[k]),
      local.syncMeta?.boolToggles?.[tsKey],
      remote.syncMeta?.boolToggles?.[tsKey],
      local.updatedAt,
      remote.updatedAt
    );
    if (checked) {
      careerChecklist[k] = true;
    }
  }

  // 6b. Optional handwritten goal journal ("My Future Self")
  let futureSelf: FutureSelfJournal | undefined;
  if (local.futureSelf || remote.futureSelf) {
    const lf = local.futureSelf ?? {};
    const rf = remote.futureSelf ?? {};
    const lNewer = parseTime(lf.updatedAt) >= parseTime(rf.updatedAt);
    const nf = lNewer ? lf : rf;
    const of = lNewer ? rf : lf;
    const mergedFuture: FutureSelfJournal = {};
    for (const k of [
      'whyStudying',
      'oneYearVision',
      'careerAmbition',
      'habitsToBuild',
      'progressLetter',
    ] as const) {
      const val = pickText(nf[k], of[k]);
      if (val && val.length > 0) mergedFuture[k] = val;
    }
    if (nf.updatedAt || of.updatedAt) mergedFuture.updatedAt = maxIso(lf.updatedAt, rf.updatedAt);
    if (Object.keys(mergedFuture).length > 0) futureSelf = mergedFuture;
  }

  // 7. Preferences (keep local lastOpenedDate so page navigation never jumps unexpectedly)
  const preferences: JournalState['preferences'] = {
    ownerName: pickText(newer.preferences?.ownerName, older.preferences?.ownerName) ?? '',
    dailyLimitMinutes:
      newer.preferences?.dailyLimitMinutes || older.preferences?.dailyLimitMinutes || 330,
    lastOpenedDate: local.preferences?.lastOpenedDate ?? remote.preferences?.lastOpenedDate,
    mainGoal: pickText(newer.preferences?.mainGoal, older.preferences?.mainGoal),
    startDateNote: pickText(newer.preferences?.startDateNote, older.preferences?.startDateNote),
    targetDateNote: pickText(newer.preferences?.targetDateNote, older.preferences?.targetDateNote),
    dailyCommitmentNote: pickText(
      newer.preferences?.dailyCommitmentNote,
      older.preferences?.dailyCommitmentNote
    ),
    pageTurnSound:
      typeof newer.preferences?.pageTurnSound === 'boolean'
        ? newer.preferences.pageTurnSound
        : older.preferences?.pageTurnSound,
    aiChatLinks: (() => {
      const mergedLinks: Partial<Record<'chatgpt' | 'claude' | 'gemini', string>> = {
        ...(older.preferences?.aiChatLinks ?? {}),
        ...(newer.preferences?.aiChatLinks ?? {}),
      };
      return Object.keys(mergedLinks).length > 0 ? mergedLinks : undefined;
    })(),
  };

  const merged: JournalState = {
    version: 1,
    updatedAt: maxIso(local.updatedAt, remote.updatedAt),
    completedTasks,
    dayEntries,
    dsaProblems,
    englishVocab,
    englishPhrases,
    englishWeekly,
    blenderMilestones,
    blenderCustomMilestones,
    projects,
    assessments,
    jobApplications,
    careerChecklist,
    futureSelf,
    syncMeta: effectiveSyncMeta,
    preferences,
  };

  // Detect whether either side contributed something missing from the other
  // using canonical sorted-key serialization (immune to PostgreSQL jsonb key reordering).
  const comparable = (s: JournalState) =>
    canonicalSerialize({ ...s, preferences: { ...s.preferences, lastOpenedDate: undefined } });
  const localNeedsPush = comparable(merged) !== comparable(remote);
  const remoteHadNewData = comparable(merged) !== comparable(local);

  return { merged, localNeedsPush, remoteHadNewData };
}
