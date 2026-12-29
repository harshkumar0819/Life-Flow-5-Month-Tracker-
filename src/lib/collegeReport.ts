import { getDayPlan, SUBJECT_META } from '../data/curriculum';
import {
  addDays,
  formatJournalDateHeading,
  formatMinutes,
  formatShortDate,
  PROGRAM_END_DATE,
} from '../data/dates';
import { getDayProgress, getDayRecordedMinutes } from './analytics';
import { CollegeDailyReport, JournalState } from '../types/journal';

export interface GeneratedCollegeReport extends Required<Omit<CollegeDailyReport, 'updatedAt'>> {
  date: string;
  dayNumber: number;
  dateHeading: string;
  completedCount: number;
  totalCount: number;
}

/**
 * Generates an honest, concise, one-page-A4-friendly daily College Training Diary report
 * from the learner's existing curriculum plan, notes, and ONLY completed tasks.
 * Never marks an incomplete task as completed.
 */
export function buildSuggestedCollegeReport(
  date: string,
  state: JournalState
): GeneratedCollegeReport {
  const plan = getDayPlan(date);
  const entry = state.dayEntries[date];
  const progress = getDayProgress(date, state);
  const recordedMinutes = getDayRecordedMinutes(date, state);

  const completedTasks = plan.tasks.filter((t) => Boolean(state.completedTasks[t.id]));
  const completedMinutes = completedTasks.reduce((sum, t) => sum + t.plannedMinutes, 0);

  // 2. Today's Topics Learned (compact bullet list)
  const topicsLearned = [
    plan.theme,
    ...plan.subtopics.slice(0, 4).map((s) => `• ${s}`),
  ].join('\n');

  // 3. Practical Work / Coding Practice (honestly separates completed vs not yet done)
  const practicalCompleted = completedTasks.filter(
    (t) => t.subject === 'python' || t.subject === 'dsa' || t.kind === 'exercise'
  );
  const practicalLines: string[] = [];
  if (practicalCompleted.length > 0) {
    for (const t of practicalCompleted) {
      practicalLines.push(`• ${t.title} (${t.plannedMinutes} min)`);
    }
  } else {
    practicalLines.push('No coding/DSA practical tasks marked completed yet.');
  }
  if (entry?.questionsSolved?.trim()) {
    practicalLines.push(`Solved: ${entry.questionsSolved.trim()}`);
  } else if (plan.dsaQuestions[0]) {
    const dq = plan.dsaQuestions[0];
    const dsaDone = completedTasks.some((t) => t.subject === 'dsa');
    practicalLines.push(
      `DSA: ${dq.title} (${dq.difficulty})${dsaDone ? '' : ' — pending'}`
    );
  }
  const practicalWork = practicalLines.slice(0, 5).join('\n');

  // 4. Tasks Completed (STRICTLY from actually completed tasks — zero fabrication!)
  const tasksCompleted =
    completedTasks.length > 0
      ? completedTasks
          .map((t) => `• [${SUBJECT_META[t.subject].shortLabel}] ${t.title} (${t.plannedMinutes}m)`)
          .join('\n')
      : 'None marked completed yet today.';

  // 5. Project Work Done
  const projectTaskDone = completedTasks.some((t) => t.subject === 'project');
  const projectParts: string[] = [];
  if (entry?.builtToday?.trim()) projectParts.push(entry.builtToday.trim());
  if (entry?.producedToday?.trim() && entry.producedToday.trim() !== entry.builtToday?.trim()) {
    projectParts.push(entry.producedToday.trim());
  }
  const projectWork =
    projectParts.length > 0
      ? projectParts.join(' — ')
      : projectTaskDone
        ? plan.projectAssignment
        : `Not marked completed yet (Planned: ${plan.projectAssignment})`;

  // 6. What I Learned Today
  const learnedParts: string[] = [];
  if (entry?.importantConcepts?.trim()) learnedParts.push(entry.importantConcepts.trim());
  if (entry?.notes?.trim()) learnedParts.push(entry.notes.trim());
  if (entry?.reflection?.trim()) learnedParts.push(entry.reflection.trim());
  const whatILearned =
    learnedParts.length > 0
      ? learnedParts.join(' ').slice(0, 420)
      : plan.objective;

  // 7. Total Training Hours (honest: logged time first, else completed tasks' minutes, never full planned if undone!)
  let totalHours: string;
  if (recordedMinutes > 0) {
    totalHours = `${formatMinutes(recordedMinutes)} (logged)`;
  } else if (completedMinutes > 0) {
    totalHours = `${formatMinutes(completedMinutes)} (from completed tasks)`;
  } else {
    totalHours = `0h 00m completed (planned: ${formatMinutes(plan.totalPlannedMinutes)})`;
  }

  // 8. Tomorrow's Plan
  let tomorrowPlan: string;
  if (entry?.tomorrowPriorities?.trim()) {
    tomorrowPlan = entry.tomorrowPriorities.trim();
  } else if (date < PROGRAM_END_DATE) {
    const nextPlan = getDayPlan(addDays(date, 1));
    const nextSub = nextPlan.subtopics[0] ? ` — ${nextPlan.subtopics[0]}` : '';
    tomorrowPlan = `Day ${nextPlan.dayNumber} (${formatShortDate(nextPlan.date)}): ${nextPlan.theme}${nextSub}`;
  } else {
    tomorrowPlan = 'Final Day (Day 132) reached — complete final project review and portfolio summary.';
  }

  return {
    date,
    dayNumber: plan.dayNumber,
    dateHeading: `${plan.weekday}, ${formatJournalDateHeading(date)}`,
    completedCount: progress.completed,
    totalCount: progress.total,
    topicsLearned,
    practicalWork,
    tasksCompleted,
    projectWork,
    whatILearned,
    totalHours,
    tomorrowPlan,
  };
}

export function hasSavedCollegeReportContent(report: CollegeDailyReport | undefined): boolean {
  if (!report) return false;
  return Boolean(
    report.topicsLearned?.trim() ||
      report.practicalWork?.trim() ||
      report.tasksCompleted?.trim() ||
      report.projectWork?.trim() ||
      report.whatILearned?.trim() ||
      report.totalHours?.trim() ||
      report.tomorrowPlan?.trim()
  );
}
