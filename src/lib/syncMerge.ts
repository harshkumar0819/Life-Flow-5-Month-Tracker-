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
  ProjectBug,
  ProjectChecklistItem,
  ProjectState,
  QuestionAttemptState,
  SectionLog,
  SpacedRevisionState,
  SubjectKey,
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

function mergeById<T extends { id: string }>(
  newerList: T[] | undefined,
  olderList: T[] | undefined,
  mergeItem?: (newer: T, older: T) => T
): T[] {
  const map = new Map<string, T>();
  for (const item of olderList ?? []) {
    if (item && item.id) map.set(item.id, item);
  }
  for (const item of newerList ?? []) {
    if (!item || !item.id) continue;
    const prev = map.get(item.id);
    map.set(item.id, prev && mergeItem ? mergeItem(item, prev) : item);
  }
  return Array.from(map.values());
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

function mergeDayEntry(
  localEntry: DayEntry,
  remoteEntry: DayEntry,
  mergedCompletedTasks: Record<string, boolean>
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

  const customTasks = mergeById<DailyTask>(newer.customTasks, older.customTasks);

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
  newer: ProjectChecklistItem[],
  older: ProjectChecklistItem[]
): ProjectChecklistItem[] {
  return mergeById(newer, older, (n, o) => ({
    ...o,
    ...n,
    completed: Boolean(n.completed || o.completed),
  }));
}

function mergeProjectBugs(newer: ProjectBug[], older: ProjectBug[]): ProjectBug[] {
  return mergeById(newer, older, (n, o) => ({
    ...o,
    ...n,
    status: n.status === 'fixed' || o.status === 'fixed' ? 'fixed' : 'open',
    note: pickText(n.note, o.note),
  }));
}

function mergeProjectState(newer: ProjectState, older: ProjectState): ProjectState {
  return {
    deliverables: mergeProjectChecklist(newer.deliverables, older.deliverables),
    features: mergeProjectChecklist(newer.features, older.features),
    tests: mergeProjectChecklist(newer.tests, older.tests),
    bugs: mergeProjectBugs(newer.bugs, older.bugs),
    githubUrl: pickText(newer.githubUrl, older.githubUrl) ?? '',
    deploymentUrl: pickText(newer.deploymentUrl, older.deploymentUrl) ?? '',
    commitsCount: Math.max(older.commitsCount || 0, newer.commitsCount || 0),
    commitNotes: pickText(newer.commitNotes, older.commitNotes) ?? '',
    readmeDone: Boolean(older.readmeDone || newer.readmeDone),
    screenshotsDone: Boolean(older.screenshotsDone || newer.screenshotsDone),
    deployedDone: Boolean(older.deployedDone || newer.deployedDone),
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

  // 1. completedTasks: union — if either device completed a task, preserve it.
  const completedTasks: Record<string, boolean> = {};
  for (const key of new Set([
    ...Object.keys(local.completedTasks ?? {}),
    ...Object.keys(remote.completedTasks ?? {}),
  ])) {
    if (local.completedTasks?.[key] || remote.completedTasks?.[key]) {
      completedTasks[key] = true;
    }
  }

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
      dayEntries[date] = mergeDayEntry(l, r, completedTasks);
    } else if (l) {
      dayEntries[date] = l;
    } else if (r) {
      dayEntries[date] = r;
    }
  }

  // 3. DSA, English, Blender
  const dsaProblems = mergeById(newer.dsaProblems, older.dsaProblems, mergeDSAProblem);
  const englishVocab = mergeById(newer.englishVocab, older.englishVocab);
  const englishPhrases = mergeById(newer.englishPhrases, older.englishPhrases);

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
    ...Object.keys(older.blenderMilestones ?? {}),
    ...Object.keys(newer.blenderMilestones ?? {}),
  ])) {
    const o = older.blenderMilestones?.[mKey];
    const n = newer.blenderMilestones?.[mKey];
    if (n && o) {
      blenderMilestones[mKey] = {
        completed: Boolean(n.completed || o.completed),
        notes: pickText(n.notes, o.notes) ?? '',
        referenceUrl: pickText(n.referenceUrl, o.referenceUrl),
      };
    } else {
      blenderMilestones[mKey] = (n ?? o)!;
    }
  }

  const blenderCustomMilestones = mergeById<BlenderMilestone>(
    newer.blenderCustomMilestones,
    older.blenderCustomMilestones
  );

  // 4. Projects
  const projects: Record<string, ProjectState> = {};
  const projectIds = new Set([
    ...PROJECT_DEFINITIONS.map((p) => p.id),
    ...Object.keys(older.projects ?? {}),
    ...Object.keys(newer.projects ?? {}),
  ]);
  for (const pid of projectIds) {
    const o = older.projects?.[pid];
    const n = newer.projects?.[pid];
    if (n && o) projects[pid] = mergeProjectState(n, o);
    else if (n || o) projects[pid] = (n ?? o)!;
  }

  // 5. Assessments: keep newer record per assessment ID
  const assessments: Record<string, AssessmentRecord> = {};
  for (const id of new Set([
    ...Object.keys(local.assessments ?? {}),
    ...Object.keys(remote.assessments ?? {}),
  ])) {
    const l = local.assessments?.[id];
    const r = remote.assessments?.[id];
    if (l && r) {
      assessments[id] = parseTime(l.completedAt) >= parseTime(r.completedAt) ? l : r;
    } else {
      assessments[id] = (l ?? r)!;
    }
  }

  // 6. Job applications & career checklist
  const jobApplications = mergeById<JobApplication>(
    newer.jobApplications,
    older.jobApplications
  );

  const careerChecklist: Record<string, boolean> = {};
  for (const k of new Set([
    ...Object.keys(local.careerChecklist ?? {}),
    ...Object.keys(remote.careerChecklist ?? {}),
  ])) {
    if (local.careerChecklist?.[k] || remote.careerChecklist?.[k]) {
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
