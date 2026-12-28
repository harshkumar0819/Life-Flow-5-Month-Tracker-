import { getDayPlan } from '../data/curriculum';
import { addDays, PROGRAM_START_DATE } from '../data/dates';
import { ChapterMastery, JournalState, SubjectKey } from '../types/journal';

export type ChapterStatusLabel = 'Not started' | 'In progress' | 'Needs revision' | 'Completed';

export interface ChapterMasterySummary {
  count: number;
  status: ChapterStatusLabel;
  theory: boolean;
  practical: boolean;
  independent: boolean;
  testPassed: boolean;
  notebook: boolean;
  practiceQuestions: boolean;
  revisionDone: boolean;
  githubSaved: boolean;
}

/**
 * Computes honest chapter mastery status strictly from the 4 separate requirements:
 * 1. Theory understood, 2. Practical completed, 3. Independent exercise solved, 4. Self-test passed.
 * Reading/watching alone NEVER marks a chapter Completed!
 */
export function getChapterMasterySummary(
  mastery: ChapterMastery | undefined
): ChapterMasterySummary {
  const theory = Boolean(mastery?.theory);
  const practical = Boolean(mastery?.practical);
  const independent = Boolean(mastery?.independent);
  const testPassed = Boolean(mastery?.testPassed);
  const notebook = Boolean(mastery?.notebook);
  const practiceQuestions = Boolean(mastery?.practiceQuestions);
  const revisionDone = Boolean(mastery?.revisionDone);
  const githubSaved = Boolean(mastery?.githubSaved);
  const count = Number(theory) + Number(practical) + Number(independent) + Number(testPassed);

  let status: ChapterStatusLabel = 'Not started';
  if (count === 4) {
    status = 'Completed';
  } else if (count === 3 && !testPassed) {
    status = 'Needs revision';
  } else if (count > 0) {
    status = 'In progress';
  }

  return {
    count,
    status,
    theory,
    practical,
    independent,
    testPassed,
    notebook,
    practiceQuestions,
    revisionDone,
    githubSaved,
  };
}

export interface UnfinishedCarryover {
  prevDate: string;
  prevDayNumber: number;
  prevTheme: string;
  unfinishedTasks: { id: string; title: string; subject: SubjectKey; plannedMinutes: number }[];
}

/**
 * Surfaces unfinished tasks from the immediately preceding scheduled day so
 * nothing is silently skipped while preserving today's 5h 10m schedule.
 */
export function getPreviousDayUnfinished(
  activeDate: string,
  state: JournalState
): UnfinishedCarryover | null {
  if (activeDate <= PROGRAM_START_DATE) return null;
  const prevDate = addDays(activeDate, -1);
  const prevPlan = getDayPlan(prevDate);

  // Only show carryover if the student has started working or opened that day,
  // or if any task on the previous day was explicitly marked in-progress/unfinished.
  const prevEntry = state.dayEntries[prevDate];
  const anyStartedInPrev = prevPlan.tasks.some((t) => Boolean(state.completedTasks[t.id]));
  const hasPrevNotesOrStatus = Boolean(
    prevEntry &&
      (prevEntry.notes.trim() ||
        Object.keys(prevEntry.taskStatuses ?? {}).length > 0 ||
        Object.keys(prevEntry.chapterMastery ?? {}).length > 0)
  );
  if (!anyStartedInPrev && !hasPrevNotesOrStatus) return null;

  const unfinishedTasks = prevPlan.tasks
    .filter((t) => !state.completedTasks[t.id])
    .map((t) => ({
      id: t.id,
      title: t.title,
      subject: t.subject,
      plannedMinutes: t.plannedMinutes,
    }));

  if (unfinishedTasks.length === 0) return null;
  return {
    prevDate,
    prevDayNumber: prevPlan.dayNumber,
    prevTheme: prevPlan.theme,
    unfinishedTasks,
  };
}
