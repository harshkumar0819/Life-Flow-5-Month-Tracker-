import {
  getAllDayPlans,
  getDayPlan,
  getMonthPlans,
  getWeekPlans,
  MONTH_ROADMAP,
  PROJECT_DEFINITIONS,
  SUBJECT_META,
  SUBJECT_ORDER,
} from '../data/curriculum';
import { formatShortDate, PROGRAM_END_DATE } from '../data/dates';
import { JournalState, SubjectKey } from '../types/journal';
import {
  getDayProgress,
  getDayRecordedMinutes,
  getDayTasks,
  getProjectProgress,
} from './analytics';
import { getOverdueTasks } from './growth';
import { calculateStreakSummary } from './streaks';

export function getDailyAnalytics(state: JournalState, date: string) {
  const plan = getDayPlan(date);
  const tasks = getDayTasks(date, state);
  const entry = state.dayEntries[date];
  const completedTasks = tasks.filter((t) => Boolean(state.completedTasks[t.id]));
  const partiallyCompletedTasks = tasks.filter(
    (t) => !state.completedTasks[t.id] && entry?.taskConfirmations?.[t.id] === 'partial'
  );
  const remainingTasks = tasks.filter((t) => !state.completedTasks[t.id]);
  const overdueTasks = getOverdueTasks(state, date);
  const recordedMinutes = getDayRecordedMinutes(date, state);
  const percent = tasks.length === 0 ? 0 : Math.round((completedTasks.length / tasks.length) * 100);

  const bySubject = SUBJECT_ORDER.map((key) => {
    const sTasks = tasks.filter((t) => t.subject === key);
    const done = sTasks.filter((t) => Boolean(state.completedTasks[t.id])).length;
    return {
      key,
      name: SUBJECT_META[key].shortLabel,
      fullName: SUBJECT_META[key].label,
      completed: done,
      total: sTasks.length,
      percent: sTasks.length === 0 ? 0 : Math.round((done / sTasks.length) * 100),
      fill: SUBJECT_META[key].accent,
    };
  });

  return {
    plan,
    total: tasks.length,
    completed: completedTasks.length,
    partiallyCompleted: partiallyCompletedTasks.length,
    remaining: remainingTasks.length,
    overdue: overdueTasks.length,
    percent,
    plannedMinutes: plan.totalPlannedMinutes,
    recordedMinutes,
    bySubject,
    completedTasks,
    remainingTasks,
  };
}

export function getWeeklyAnalytics(
  state: JournalState,
  weekNumber: number,
  referenceDate?: string
) {
  const clampedWeek = Math.min(19, Math.max(1, weekNumber));
  const plans = getWeekPlans(clampedWeek);
  const weekStart = plans[0]?.date ?? '2027-01-04';
  const weekEnd = plans[plans.length - 1]?.date ?? weekStart;
  const streakRef =
    referenceDate && referenceDate >= weekStart && referenceDate <= weekEnd
      ? referenceDate
      : referenceDate ?? weekEnd;
  const streak = calculateStreakSummary(state, streakRef);

  let completed = 0;
  let total = 0;
  let recordedMinutes = 0;
  let qualifyingDays = 0;

  const subjCounts: Record<SubjectKey, { done: number; total: number }> = {
    python: { done: 0, total: 0 },
    dsa: { done: 0, total: 0 },
    project: { done: 0, total: 0 },
    english: { done: 0, total: 0 },
    blender: { done: 0, total: 0 },
    revision: { done: 0, total: 0 },
  };

  const incompleteTasks: { id: string; date: string; dayNumber: number; title: string; subject: SubjectKey }[] = [];

  const dailyBars = plans.map((p) => {
    const dp = getDayProgress(p.date, state);
    completed += dp.completed;
    total += dp.total;
    if (dp.percent >= 70) qualifyingDays += 1;
    recordedMinutes += getDayRecordedMinutes(p.date, state);

    for (const t of getDayTasks(p.date, state)) {
      subjCounts[t.subject].total += 1;
      if (state.completedTasks[t.id]) {
        subjCounts[t.subject].done += 1;
      } else {
        incompleteTasks.push({
          id: t.id,
          date: p.date,
          dayNumber: p.dayNumber,
          title: t.title,
          subject: t.subject,
        });
      }
    }

    return {
      day: p.weekdayShort,
      label: `Day ${p.dayNumber} · ${formatShortDate(p.date)}`,
      completed: dp.completed,
      total: dp.total,
      date: p.date,
    };
  });

  const subjects = SUBJECT_ORDER.map((key) => {
    const c = subjCounts[key];
    return {
      key,
      name: SUBJECT_META[key].shortLabel,
      fullName: SUBJECT_META[key].label,
      completed: c.done,
      total: c.total,
      percent: c.total === 0 ? 0 : Math.round((c.done / c.total) * 100),
      fill: SUBJECT_META[key].accent,
    };
  });

  const ranked = [...subjects].sort((a, b) => b.percent - a.percent);
  const bestSubject = completed > 0 ? `${ranked[0].fullName} (${ranked[0].percent}%)` : 'No data yet';
  const attentionSubject =
    completed > 0 ? `${ranked[ranked.length - 1].fullName} (${ranked[ranked.length - 1].percent}%)` : 'No data yet';

  const dateSet = new Set(plans.map((p) => p.date));
  const dsaSolvedThisWeek = state.dsaProblems.filter(
    (p) => p.status === 'Solved' && dateSet.has(p.date)
  ).length;
  const weeklyQuiz = state.assessments?.[`week:${clampedWeek}`];

  const achievements: string[] = [];
  if (qualifyingDays > 0) achievements.push(`Hit ≥70% completion on ${qualifyingDays} day(s)`);
  if (dsaSolvedThisWeek > 0) achievements.push(`Solved ${dsaSolvedThisWeek} DSA problem(s)`);
  if (weeklyQuiz) achievements.push(`Completed Week ${clampedWeek} test (${weeklyQuiz.score}%)`);
  if (recordedMinutes >= 60) achievements.push(`Logged ${(recordedMinutes / 60).toFixed(1)} hrs of study time`);
  if (completed === total && total > 0) achievements.push('Finished every single task this week!');

  return {
    weekNumber: clampedWeek,
    rangeLabel:
      plans.length > 0
        ? `${formatShortDate(plans[0].date)} – ${formatShortDate(plans[plans.length - 1].date)}`
        : '',
    completed,
    remaining: Math.max(0, total - completed),
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    recordedMinutes,
    currentStreak: streak.currentStreak,
    bestSubject,
    attentionSubject,
    dailyBars,
    subjects,
    achievements,
    incompleteTasks,
  };
}

export function getMonthlyAnalytics(state: JournalState, monthIndex: number) {
  const clampedMonth = Math.min(5, Math.max(1, monthIndex));
  const monthInfo = MONTH_ROADMAP.find((m) => m.monthIndex === clampedMonth) ?? MONTH_ROADMAP[0];
  const plans = getMonthPlans(clampedMonth);
  const allPlans = getAllDayPlans();
  const streak = calculateStreakSummary(state, plans[plans.length - 1]?.date ?? allPlans[0].date);

  let completed = 0;
  let total = 0;
  let recordedMinutes = 0;
  let completedDays = 0;

  const subjCounts: Record<SubjectKey, { done: number; total: number }> = {
    python: { done: 0, total: 0 },
    dsa: { done: 0, total: 0 },
    project: { done: 0, total: 0 },
    english: { done: 0, total: 0 },
    blender: { done: 0, total: 0 },
    revision: { done: 0, total: 0 },
  };

  const weekBuckets = new Map<number, { done: number; total: number }>();

  for (const p of plans) {
    const dp = getDayProgress(p.date, state);
    completed += dp.completed;
    total += dp.total;
    if (dp.total > 0 && dp.completed === dp.total) completedDays += 1;
    recordedMinutes += getDayRecordedMinutes(p.date, state);

    const wb = weekBuckets.get(p.weekNumber) ?? { done: 0, total: 0 };
    wb.done += dp.completed;
    wb.total += dp.total;
    weekBuckets.set(p.weekNumber, wb);

    for (const t of getDayTasks(p.date, state)) {
      subjCounts[t.subject].total += 1;
      if (state.completedTasks[t.id]) subjCounts[t.subject].done += 1;
    }
  }

  const weeklyLine = Array.from(weekBuckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([wk, val]) => ({
      week: `W${wk}`,
      percent: val.total === 0 ? 0 : Math.round((val.done / val.total) * 100),
      completed: val.done,
      total: val.total,
    }));

  const subjects = SUBJECT_ORDER.map((key) => {
    const c = subjCounts[key];
    return {
      key,
      name: SUBJECT_META[key].shortLabel,
      fullName: SUBJECT_META[key].label,
      completed: c.done,
      total: c.total,
      percent: c.total === 0 ? 0 : Math.round((c.done / c.total) * 100),
      fill: SUBJECT_META[key].accent,
    };
  });

  const ranked = [...subjects].sort((a, b) => a.percent - b.percent);

  const projectsSummary = PROJECT_DEFINITIONS.map((def) => {
    const prog = getProjectProgress(state.projects[def.id]);
    return {
      id: def.id,
      monthIndex: def.monthIndex,
      title: def.title,
      ...prog,
      isComplete: prog.total > 0 && prog.completed === prog.total,
    };
  });

  const projectsCompletedCount = projectsSummary.filter((p) => p.isComplete).length;
  const monthProject = projectsSummary.find((p) => p.monthIndex === clampedMonth);
  const monthlyQuiz = state.assessments?.[`month:${clampedMonth}`];

  const achievements: string[] = [];
  if (completedDays > 0) achievements.push(`Finished ${completedDays} complete diary page(s)`);
  if (streak.longestStreak >= 3) achievements.push(`Reached a ${streak.longestStreak}-day longest streak`);
  if (monthlyQuiz) achievements.push(`Completed Month ${clampedMonth} assessment (${monthlyQuiz.score}%)`);
  if (monthProject?.isComplete) achievements.push(`Shipped ${monthProject.title}!`);
  if (recordedMinutes >= 300) achievements.push(`Logged ${(recordedMinutes / 60).toFixed(1)} hrs of study time`);

  const nextMonthInfo = MONTH_ROADMAP.find((m) => m.monthIndex === clampedMonth + 1);
  const priorities: string[] = [];
  if (ranked[0]) {
    priorities.push(
      completed > 0
        ? `Give extra steady focus to ${ranked[0].fullName} (${ranked[0].percent}%).`
        : `Start Month ${clampedMonth} gently by completing Day 1 of this month.`
    );
  }
  if (monthProject && !monthProject.isComplete) {
    priorities.push(`Finish remaining milestones on ${monthProject.title} (${monthProject.total - monthProject.completed} left).`);
  }
  priorities.push(
    nextMonthInfo
      ? `Prepare calmly for ${nextMonthInfo.title} (${nextMonthInfo.projectTitle}).`
      : 'Export your permanent JSON backup and polish all 5 portfolio READMEs.'
  );

  return {
    monthIndex: clampedMonth,
    label: monthInfo.label,
    dateRangeLabel: monthInfo.dateRangeLabel,
    totalDays: plans.length,
    completedDays,
    completed,
    remaining: Math.max(0, total - completed),
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    recordedMinutes,
    longestStreak: streak.longestStreak,
    weeklyLine,
    subjects,
    projectsCompletedCount,
    projectsPendingCount: projectsSummary.length - projectsCompletedCount,
    monthProject,
    achievements,
    priorities: priorities.slice(0, 3),
  };
}

export function getAllTimeAnalytics(state: JournalState, referenceDate?: string) {
  const plans = getAllDayPlans();
  const streak = calculateStreakSummary(state, referenceDate ?? PROGRAM_END_DATE);

  let total = 0;
  let completed = 0;
  let partiallyCompleted = 0;
  let recordedMinutes = 0;
  let plannedMinutes = 0;
  let englishDays = 0;
  let blenderDays = 0;
  let qualifyingDays = 0;

  const subjCounts: Record<SubjectKey, { done: number; total: number }> = {
    python: { done: 0, total: 0 },
    dsa: { done: 0, total: 0 },
    project: { done: 0, total: 0 },
    english: { done: 0, total: 0 },
    blender: { done: 0, total: 0 },
    revision: { done: 0, total: 0 },
  };

  for (const plan of plans) {
    const tasks = getDayTasks(plan.date, state);
    const entry = state.dayEntries[plan.date];
    const dp = getDayProgress(plan.date, state);
    if (dp.percent >= 70) qualifyingDays += 1;
    total += tasks.length;
    plannedMinutes += plan.totalPlannedMinutes;
    recordedMinutes += getDayRecordedMinutes(plan.date, state);

    for (const t of tasks) {
      subjCounts[t.subject].total += 1;
      if (state.completedTasks[t.id]) {
        completed += 1;
        subjCounts[t.subject].done += 1;
        if (t.subject === 'english') englishDays += 1;
        if (t.subject === 'blender') blenderDays += 1;
      } else if (entry?.taskConfirmations?.[t.id] === 'partial') {
        partiallyCompleted += 1;
      }
    }
  }

  const subjects = SUBJECT_ORDER.map((key) => {
    const s = subjCounts[key];
    return {
      key,
      name: SUBJECT_META[key].shortLabel,
      fullName: SUBJECT_META[key].label,
      completed: s.done,
      total: s.total,
      percent: s.total === 0 ? 0 : Math.round((s.done / s.total) * 100),
      fill: SUBJECT_META[key].accent,
    };
  });

  const dsaSolved = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const projectsDone = PROJECT_DEFINITIONS.filter(
    (def) => getProjectProgress(state.projects[def.id]).percent >= 100
  ).length;
  const assessmentsList = Object.values(state.assessments ?? {});
  const avgQuizScore =
    assessmentsList.length === 0
      ? null
      : Math.round(assessmentsList.reduce((s, a) => s + a.score, 0) / assessmentsList.length);

  return {
    total,
    completed,
    partiallyCompleted,
    remaining: Math.max(0, total - completed),
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    qualifyingDays,
    recordedMinutes,
    plannedMinutes,
    englishDays,
    blenderDays,
    dsaSolved,
    projectsDone,
    assessmentsCount: assessmentsList.length,
    avgQuizScore,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    subjects,
  };
}
