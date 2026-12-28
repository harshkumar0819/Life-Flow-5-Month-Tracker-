import { getAllDayPlans, getDayPlan, getWeekPlans, SUBJECT_META } from '../data/curriculum';
import { SubjectMissionCard } from '../data/curriculum/subjectCards';
import { addDays, PROGRAM_START_DATE } from '../data/dates';
import { DayEntry, JournalState, SubjectKey } from '../types/journal';
import { getDayProgress, getDayTasks } from './analytics';
import { getChapterMasterySummary } from './mastery';

export const DAILY_MENTOR_MESSAGES: readonly string[] = [
  "Your future skills are built by today's effort.",
  'One small step today!',
  'You are getting better every day.',
  "Don't aim for perfect. Aim for progress.",
  'Your future self will thank you.',
  'Understand the concept. Solve it yourself. Then move forward.',
  'One completed lesson is better than ten saved tutorials.',
  "Don't chase perfect days. Build consistent learning habits.",
  'Small honest progress every day beats rushed cramming.',
  'Trace one tiny example on paper before writing code.',
];

export function getDailyMentorMessage(dayNumber: number): string {
  const idx = Math.max(0, dayNumber - 1) % DAILY_MENTOR_MESSAGES.length;
  return DAILY_MENTOR_MESSAGES[idx];
}

export function getCompletionEncouragement(subject: SubjectKey): string {
  switch (subject) {
    case 'dsa':
      return 'Solid problem-solving rep — understanding one pattern deeply beats rushing five.';
    case 'project':
      return 'Real code shipped today. Your portfolio grew by one honest step.';
    case 'python':
      return 'Strong core step! Try explaining today’s concept aloud once to lock it in.';
    case 'english':
      return 'Every spoken minute builds calmer, clearer communication.';
    case 'blender':
      return 'Nice visual craft — small daily scenes add up into a real short film.';
    case 'revision':
      return 'Active recall and clean commits keep earlier lessons fresh.';
  }
}

export interface JourneyStage {
  id: 'learn' | 'understand' | 'practise' | 'build' | 'test' | 'revise';
  label: string;
  done: boolean;
}

/**
 * Maps a subject lesson card strictly to its real saved 6-stage learning progress.
 * Never invents completion — uses only existing mastery, confirmation, and task flags.
 */
export function getSubjectJourneyStages(
  card: SubjectMissionCard,
  entry: DayEntry | undefined,
  completedTasks: Record<string, boolean>,
  activeDate: string
): JourneyStage[] {
  const m = getChapterMasterySummary(entry?.chapterMastery?.[card.subject]);
  const allSubjectTasksDone = card.taskSuffixes.every((suf) =>
    Boolean(completedTasks[`${activeDate}:${suf}`])
  );
  const checkInUnderstood = entry?.teacherCheckIns?.[card.subject] === 'understood';
  const outputOk = Boolean(entry?.outputConfirmed?.[card.subject]);

  return [
    { id: 'learn', label: 'LEARN', done: m.theory },
    { id: 'understand', label: 'UNDERSTAND', done: m.notebook || checkInUnderstood },
    { id: 'practise', label: 'PRACTISE', done: m.practiceQuestions || m.independent },
    { id: 'build', label: 'BUILD', done: m.practical || outputOk || allSubjectTasksDone },
    { id: 'test', label: 'TEST', done: m.testPassed },
    { id: 'revise', label: 'REVISE', done: m.revisionDone },
  ];
}

export interface MissedTaskItem {
  id: string;
  date: string;
  dayNumber: number;
  subject: SubjectKey;
  title: string;
  plannedMinutes: number;
  isDeferred: boolean;
}

export interface MissedDayRecoverySummary {
  missedDaysCount: number;
  totalUnfinished: number;
  activeUnfinished: MissedTaskItem[];
  deferredCount: number;
  gentleMessage: string;
}

/**
 * Scans up to 7 preceding scheduled days for unfinished tasks on started days.
 * Never auto-completes tasks and never alters the original 132-day schedule.
 */
export function getMissedDayRecovery(
  activeDate: string,
  state: JournalState
): MissedDayRecoverySummary | null {
  if (activeDate <= PROGRAM_START_DATE) return null;

  const activeEntry = state.dayEntries[activeDate];
  const deferredSet = new Set<string>(activeEntry?.deferredTasks ?? []);
  const items: MissedTaskItem[] = [];
  const daysWithGaps = new Set<string>();

  for (let offset = 1; offset <= 7; offset++) {
    const d = addDays(activeDate, -offset);
    if (d < PROGRAM_START_DATE) break;
    const plan = getDayPlan(d);
    const e = state.dayEntries[d];
    const started =
      plan.tasks.some((t) => Boolean(state.completedTasks[t.id])) ||
      Boolean(
        e &&
          (e.notes.trim() ||
            Object.keys(e.chapterMastery ?? {}).length > 0 ||
            Object.keys(e.taskConfirmations ?? {}).length > 0)
      );
    if (!started) continue;

    for (const t of plan.tasks) {
      if (!state.completedTasks[t.id]) {
        daysWithGaps.add(d);
        items.push({
          id: t.id,
          date: d,
          dayNumber: plan.dayNumber,
          subject: t.subject,
          title: t.title,
          plannedMinutes: t.plannedMinutes,
          isDeferred: deferredSet.has(t.id),
        });
      }
    }
  }

  if (items.length === 0) return null;

  const deferredCount = items.filter((i) => i.isDeferred).length;
  const activeUnfinished = items.filter((i) => !i.isDeferred);
  const gentleMessage =
    daysWithGaps.size === 1
      ? "Missing one step happens to every engineer. Take a breath, keep today's lesson steady, and revisit unfinished items calmly when you have room."
      : `You have unfinished tasks from ${daysWithGaps.size} recent day(s). No guilt and no rushing — continue today's plan first and schedule leftovers for later.`;

  return {
    missedDaysCount: daysWithGaps.size,
    totalUnfinished: items.length,
    activeUnfinished,
    deferredCount,
    gentleMessage,
  };
}

export interface MasteryVerificationBreakdown {
  tasksMarkedComplete: number;
  practiceCompleted: number;
  conceptsUnderstood: number;
  testsPassed: number;
  skillsMastered: number;
  pythonChaptersMastered: number;
  dsaProblemsSolved: number;
  englishSessionsDone: number;
  blenderSessionsDone: number;
  revisionCompleted: number;
}

/**
 * Strictly separates superficial checkbox clicks from verified understanding and mastery.
 * A skill counts as "Skill mastered" ONLY when all 4 core mastery checks are confirmed:
 * theory + practical + independent + testPassed.
 */
export function getMasteryVerificationBreakdown(
  state: JournalState
): MasteryVerificationBreakdown {
  const plans = getAllDayPlans();
  let tasksMarkedComplete = 0;
  let practiceCompleted = 0;
  let conceptsUnderstood = 0;
  let testsPassed = 0;
  let skillsMastered = 0;
  let pythonChaptersMastered = 0;
  let englishSessionsDone = 0;
  let blenderSessionsDone = 0;
  let revisionCompleted = 0;

  for (const plan of plans) {
    for (const t of getDayTasks(plan.date, state)) {
      if (state.completedTasks[t.id]) {
        tasksMarkedComplete += 1;
        if (t.subject === 'english') englishSessionsDone += 1;
        if (t.subject === 'blender') blenderSessionsDone += 1;
      }
    }

    const entry = state.dayEntries[plan.date];
    const masteryMap = entry?.chapterMastery ?? {};
    for (const key of Object.keys(masteryMap) as SubjectKey[]) {
      const m = getChapterMasterySummary(masteryMap[key]);
      if (m.practical || m.independent || m.practiceQuestions) practiceCompleted += 1;
      if (m.theory || entry?.teacherCheckIns?.[key] === 'understood') conceptsUnderstood += 1;
      if (m.testPassed) testsPassed += 1;
      if (m.revisionDone) revisionCompleted += 1;
      if (m.status === 'Completed') {
        skillsMastered += 1;
        if (key === 'python') pythonChaptersMastered += 1;
      }
    }
  }

  const dsaProblemsSolved = state.dsaProblems.filter((p) => p.status === 'Solved').length;

  return {
    tasksMarkedComplete,
    practiceCompleted,
    conceptsUnderstood,
    testsPassed,
    skillsMastered,
    pythonChaptersMastered,
    dsaProblemsSolved,
    englishSessionsDone,
    blenderSessionsDone,
    revisionCompleted,
  };
}

export interface WeeklyLearningReview {
  weekNumber: number;
  learned: string[];
  practised: string[];
  built: string[];
  completedSummary: string;
  mistakes: string[];
  needsRevision: string[];
  nextWeekFocus: string[];
}

/**
 * Generates an honest end-of-week learning review strictly from saved user records.
 * Never fabricates statistics or accomplishments.
 */
export function getWeeklyLearningReview(
  state: JournalState,
  weekNumber: number
): WeeklyLearningReview {
  const clamped = Math.min(19, Math.max(1, weekNumber));
  const plans = getWeekPlans(clamped);
  const dateSet = new Set(plans.map((p) => p.date));

  const learnedSet = new Set<string>();
  const built: string[] = [];
  const mistakes: string[] = [];
  const needsRevision: string[] = [];
  let completedCount = 0;
  let totalCount = 0;
  let qualifyingDays = 0;
  let englishDone = 0;
  let blenderDone = 0;

  for (const plan of plans) {
    const dp = getDayProgress(plan.date, state);
    completedCount += dp.completed;
    totalCount += dp.total;
    if (dp.percent >= 70) qualifyingDays += 1;

    const e = state.dayEntries[plan.date];
    const anyPyDone =
      Boolean(state.completedTasks[`${plan.date}:python`]) ||
      Boolean(state.completedTasks[`${plan.date}:exercise`]);
    if (anyPyDone) learnedSet.add(`Day ${plan.dayNumber}: ${plan.theme}`);

    if (state.completedTasks[`${plan.date}:project`]) {
      built.push(`Day ${plan.dayNumber}: ${plan.projectAssignment}`);
    }
    if (e?.producedToday?.trim()) {
      built.push(`Day ${plan.dayNumber} output: ${e.producedToday.trim()}`);
    }
    if (state.completedTasks[`${plan.date}:english`]) englishDone += 1;
    if (state.completedTasks[`${plan.date}:blender`]) blenderDone += 1;

    if (e?.mistakesMade?.trim()) {
      mistakes.push(`Day ${plan.dayNumber}: ${e.mistakesMade.trim()}`);
    }
    for (const [qk, qa] of Object.entries(e?.questionAttempts ?? {})) {
      if (qa.needsRetry || qa.mistake?.trim()) {
        mistakes.push(
          `Day ${plan.dayNumber} (${qk}): ${qa.mistake?.trim() || 'Marked for retry'}`
        );
      }
    }
    for (const [sk, sr] of Object.entries(e?.spacedRevisions ?? {})) {
      if (sr.needsRetry) {
        needsRevision.push(
          `Day ${plan.dayNumber} spaced recall (${sk}): ${sr.note?.trim() || 'Needs another cold try'}`
        );
      }
    }
    for (const [subj, ci] of Object.entries(e?.teacherCheckIns ?? {})) {
      if (ci === 'more-practice' || ci === 'not-understood') {
        needsRevision.push(
          `Day ${plan.dayNumber} ${SUBJECT_META[subj as SubjectKey]?.shortLabel ?? subj}: flagged "${ci === 'more-practice' ? 'Needs more practice' : 'Didn’t understand'}"`
        );
      }
    }
  }

  const dsaSolved = state.dsaProblems.filter(
    (p) => p.status === 'Solved' && dateSet.has(p.date)
  );
  const dsaRevision = state.dsaProblems.filter(
    (p) => p.status === 'Needs Revision' && dateSet.has(p.date)
  );
  for (const p of dsaRevision) {
    needsRevision.push(`DSA: ${p.title} (${p.topic})`);
  }

  const practised: string[] = [];
  if (dsaSolved.length > 0) practised.push(`Solved ${dsaSolved.length} DSA problem(s): ${dsaSolved.map((p) => p.title).join(', ')}`);
  if (englishDone > 0) practised.push(`Completed ${englishDone} English practice session(s)`);
  if (blenderDone > 0) practised.push(`Completed ${blenderDone} Blender practice session(s)`);

  const nextWeekFocus: string[] = [];
  if (needsRevision.length > 0) {
    nextWeekFocus.push(`Revisit ${Math.min(3, needsRevision.length)} flagged concept(s) during your 25-min Revision blocks.`);
  }
  if (mistakes.length > 0) {
    nextWeekFocus.push('Re-try logged mistakes cold before moving into new topics.');
  }
  if (qualifyingDays < 5) {
    nextWeekFocus.push('Aim for steady ≥70% days rather than chasing perfection on one day.');
  } else {
    nextWeekFocus.push('Keep your calm consistency rhythm — protect your daily focus blocks.');
  }
  if (clamped < 19) {
    const nextPlan = getWeekPlans(clamped + 1)[0];
    if (nextPlan) {
      nextWeekFocus.push(`Preview Week ${clamped + 1}: ${nextPlan.theme}.`);
    }
  }

  return {
    weekNumber: clamped,
    learned: Array.from(learnedSet),
    practised,
    built,
    completedSummary: `${completedCount} / ${totalCount} tasks completed · ${qualifyingDays} qualifying day(s) (≥70%)`,
    mistakes,
    needsRevision,
    nextWeekFocus: nextWeekFocus.slice(0, 3),
  };
}
