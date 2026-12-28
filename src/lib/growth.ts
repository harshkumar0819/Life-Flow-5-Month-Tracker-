import {
  getAllDayPlans,
  getMonthPlans,
  getWeekPlans,
  MONTH_ROADMAP,
  PROJECT_DEFINITIONS,
  SUBJECT_META,
  SUBJECT_ORDER,
} from '../data/curriculum';
import {
  diffDays,
  getLocalTodayISO,
  getProgramMonthIndex,
  getProgramWeekNumber,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
} from '../data/dates';
import { JournalState, SubjectKey } from '../types/journal';
import {
  getDayProgress,
  getDayRecordedMinutes,
  getDayTasks,
  getOverallProgress,
  getProjectProgress,
  getSubjectProgress,
} from './analytics';
import { calculateStreakSummary } from './streaks';

export type MasteryLevel = 'Beginner' | 'Learning' | 'Practicing' | 'Good' | 'Strong';

export interface SkillMasteryItem {
  id: string;
  label: string;
  level: MasteryLevel;
  levelIndex: number; // 0..4
  lessonsPercent: number;
  hasPractice: boolean;
  hasAssessment: boolean;
  hasDeliverable: boolean;
  nextStep: string;
}

export function getCompletedDaysCount(state: JournalState): number {
  return getAllDayPlans().filter((p) => {
    const dp = getDayProgress(p.date, state);
    return dp.total > 0 && dp.completed === dp.total;
  }).length;
}

/** Remaining calendar days from reference date until 15 May 2027 inclusive (0 after end). */
export function getRemainingDaysUntilEnd(todayISO: string = getLocalTodayISO()): number {
  if (todayISO > PROGRAM_END_DATE) return 0;
  if (todayISO < PROGRAM_START_DATE) return 132;
  return diffDays(PROGRAM_END_DATE, todayISO) + 1;
}

/** Tasks from days strictly BEFORE `throughDate` that are still unchecked. */
export function getOverdueTasks(state: JournalState, throughDate: string) {
  const overdue: { date: string; dayNumber: number; title: string; subject: SubjectKey }[] = [];
  for (const plan of getAllDayPlans()) {
    if (plan.date >= throughDate) break;
    for (const task of getDayTasks(plan.date, state)) {
      if (!state.completedTasks[task.id]) {
        overdue.push({
          date: plan.date,
          dayNumber: plan.dayNumber,
          title: task.title,
          subject: task.subject,
        });
      }
    }
  }
  return overdue;
}

export function getRemainingTodayTasks(state: JournalState, activeDate: string) {
  return getDayTasks(activeDate, state).filter((t) => !state.completedTasks[t.id]);
}

export function getWeeklyCompletedSeries(state: JournalState) {
  const weeks: {
    weekNumber: number;
    label: string;
    completed: number;
    total: number;
    percent: number;
  }[] = [];
  for (let w = 1; w <= 19; w++) {
    const plans = getWeekPlans(w);
    let completed = 0;
    let total = 0;
    for (const p of plans) {
      const dp = getDayProgress(p.date, state);
      completed += dp.completed;
      total += dp.total;
    }
    weeks.push({
      weekNumber: w,
      label: `W${w}`,
      completed,
      total,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    });
  }
  return weeks;
}

export function getMonthlySeries(state: JournalState) {
  return MONTH_ROADMAP.map((m) => {
    const plans = getMonthPlans(m.monthIndex);
    let completed = 0;
    let total = 0;
    for (const p of plans) {
      const dp = getDayProgress(p.date, state);
      completed += dp.completed;
      total += dp.total;
    }
    return {
      monthIndex: m.monthIndex,
      label: m.shortLabel,
      fullLabel: m.label,
      completed,
      total,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    };
  });
}

export function getDailyStudyTimeSeries(
  state: JournalState,
  anchorDate: string,
  windowDays = 14
) {
  const plans = getAllDayPlans();
  const anchorIdx = Math.max(
    0,
    plans.findIndex((p) => p.date === anchorDate)
  );
  const startIdx = Math.max(0, anchorIdx - windowDays + 1);
  return plans.slice(startIdx, Math.min(plans.length, startIdx + windowDays)).map((p) => ({
    date: p.date,
    dayNumber: p.dayNumber,
    label: `D${p.dayNumber}`,
    actualMinutes: getDayRecordedMinutes(p.date, state),
    plannedMinutes: p.totalPlannedMinutes,
  }));
}

export function getQuizScoreSeries(state: JournalState) {
  const list = Object.values(state.assessments ?? {}).sort((a, b) =>
    a.completedAt.localeCompare(b.completedAt)
  );
  return list.map((r, idx) => ({
    id: r.id,
    label: r.kind === 'daily' ? r.label.split('·')[0].trim() : r.kind === 'weekly' ? r.label.split('·')[0].trim() : `M${r.id.split(':')[1] ?? idx + 1}`,
    fullLabel: r.label,
    kind: r.kind,
    score: r.score,
    date: r.completedAt.slice(0, 10),
  }));
}

export function getWeakAreasAnalysis(state: JournalState, activeDate: string) {
  const remainingToday = getRemainingTodayTasks(state, activeDate);
  const overdue = getOverdueTasks(state, activeDate);
  const subjectProg = getSubjectProgress(state);
  const sortedSubjects = SUBJECT_ORDER.map((k) => ({
    key: k,
    label: SUBJECT_META[k].label,
    ...subjectProg[k],
  })).sort((a, b) => a.percent - b.percent);

  const weakQuizzes = Object.values(state.assessments ?? {})
    .filter((a) => a.score < 75)
    .sort((a, b) => a.score - b.score);

  const pendingProjects = PROJECT_DEFINITIONS.map((def) => ({
    id: def.id,
    title: def.title,
    monthIndex: def.monthIndex,
    ...getProjectProgress(state.projects[def.id]),
  })).filter((p) => p.completed < p.total);

  const dsaNeedsRevision = state.dsaProblems.filter((p) => p.status === 'Needs Revision');

  const suggestions: string[] = [];
  if (getOverallProgress(state).completed === 0) {
    suggestions.push('Start gently with Day 1: finish 1 small Python step and check it off to activate your live growth charts.');
  } else {
    if (remainingToday.length > 0) {
      suggestions.push(`Finish ${remainingToday.length} remaining task(s) on today’s page to push toward the 70% streak goal.`);
    }
    if (overdue.length > 0) {
      suggestions.push(`Pick just 2 overdue tasks from earlier days rather than trying to catch up everything at once.`);
    }
    if (dsaNeedsRevision.length > 0) {
      suggestions.push(`Re-solve "${dsaNeedsRevision[0].title}" without hints — it is currently marked Needs Revision.`);
    }
    if (weakQuizzes.length > 0) {
      suggestions.push(`Review "${weakQuizzes[0].label}" (${weakQuizzes[0].score}%) and write 3 simple recall bullets before re-testing.`);
    }
    if (suggestions.length < 3 && sortedSubjects[0]) {
      suggestions.push(`Give 15 extra focused minutes to ${sortedSubjects[0].label} (${sortedSubjects[0].percent}% overall) tomorrow.`);
    }
  }

  return {
    remainingToday,
    overdue,
    lowestSubjects: sortedSubjects.slice(0, 3),
    weakQuizzes,
    pendingProjects,
    dsaNeedsRevision,
    suggestions: suggestions.slice(0, 4),
  };
}

export interface PeriodReport {
  title: string;
  rangeLabel: string;
  completed: number;
  missed: number;
  total: number;
  percent: number;
  strongestSubject: string;
  weakestSubject: string;
  quizCount: number;
  quizAverage: number | null;
  activeDays: number;
  totalDays: number;
  recordedMinutes: number;
  projectDoneCount: number;
  nextPriorities: string[];
}

export function getPeriodReport(
  state: JournalState,
  activeDate: string,
  mode: 'week' | 'month'
): PeriodReport {
  const weekNum = getProgramWeekNumber(activeDate);
  const monthIdx = getProgramMonthIndex(activeDate);
  const plans = mode === 'week' ? getWeekPlans(weekNum) : getMonthPlans(monthIdx);
  const monthInfo = MONTH_ROADMAP.find((m) => m.monthIndex === monthIdx) ?? MONTH_ROADMAP[0];

  let completed = 0;
  let total = 0;
  let activeDays = 0;
  let recordedMinutes = 0;
  const subjCounts: Record<SubjectKey, { c: number; t: number }> = {
    python: { c: 0, t: 0 },
    dsa: { c: 0, t: 0 },
    project: { c: 0, t: 0 },
    english: { c: 0, t: 0 },
    blender: { c: 0, t: 0 },
    revision: { c: 0, t: 0 },
  };

  for (const p of plans) {
    const dp = getDayProgress(p.date, state);
    completed += dp.completed;
    total += dp.total;
    if (dp.completed > 0) activeDays += 1;
    recordedMinutes += getDayRecordedMinutes(p.date, state);
    for (const task of getDayTasks(p.date, state)) {
      subjCounts[task.subject].t += 1;
      if (state.completedTasks[task.id]) subjCounts[task.subject].c += 1;
    }
  }

  const ranked = SUBJECT_ORDER.map((k) => ({
    label: SUBJECT_META[k].label,
    pct: subjCounts[k].t === 0 ? 0 : Math.round((subjCounts[k].c / subjCounts[k].t) * 100),
    c: subjCounts[k].c,
  })).sort((a, b) => b.pct - a.pct);

  const hasAny = completed > 0;
  const strongestSubject = hasAny ? `${ranked[0].label} (${ranked[0].pct}%)` : 'No data yet';
  const weakestSubject = hasAny
    ? `${ranked[ranked.length - 1].label} (${ranked[ranked.length - 1].pct}%)`
    : 'No data yet';

  const dateSet = new Set(plans.map((p) => p.date));
  const matchingQuizzes = Object.values(state.assessments ?? {}).filter((a) => {
    if (mode === 'week' && a.id === `week:${weekNum}`) return true;
    if (mode === 'month' && a.id === `month:${monthIdx}`) return true;
    return a.kind === 'daily' && dateSet.has(a.id.replace('daily:', ''));
  });
  const quizAverage =
    matchingQuizzes.length === 0
      ? null
      : Math.round(matchingQuizzes.reduce((s, q) => s + q.score, 0) / matchingQuizzes.length);

  const monthProject = state.projects[monthInfo.projectId];
  const projectDoneCount = getProjectProgress(monthProject).completed;

  const nextPriorities: string[] = [];
  if (hasAny) {
    nextPriorities.push(`Strengthen ${ranked[ranked.length - 1].label} (lowest completion this ${mode}).`);
  } else {
    nextPriorities.push('Complete at least 70% of Day 1 to start your streak.');
  }
  if (matchingQuizzes.length === 0) {
    nextPriorities.push(`Save your ${mode === 'week' ? `Week ${weekNum}` : `Month ${monthIdx}`} assessment score in Practice & Tests.`);
  } else if (quizAverage !== null && quizAverage < 80) {
    nextPriorities.push('Revisit quiz questions you missed before moving to new topics.');
  } else {
    nextPriorities.push(`Keep steady ${monthInfo.projectTitle} commits on GitHub.`);
  }
  nextPriorities.push(
    recordedMinutes === 0
      ? 'Log your actual study time so Planned vs. Actual tracks accurately.'
      : `Stay consistent on at least 5 of 7 days next week.`
  );

  return {
    title: mode === 'week' ? `Week ${weekNum} Report` : `${monthInfo.label} Report`,
    rangeLabel:
      plans.length > 0 ? `${plans[0].date} → ${plans[plans.length - 1].date}` : '',
    completed,
    missed: Math.max(0, total - completed),
    total,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    strongestSubject,
    weakestSubject,
    quizCount: matchingQuizzes.length,
    quizAverage,
    activeDays,
    totalDays: plans.length,
    recordedMinutes,
    projectDoneCount,
    nextPriorities: nextPriorities.slice(0, 3),
  };
}

/**
 * Skill Mastery System: Beginner -> Learning -> Practicing -> Good -> Strong.
 * Strict rule: A skill can NEVER reach "Strong" without practice + assessment (>=75%) + deliverable.
 */
export function getSkillMasteryList(state: JournalState): SkillMasteryItem[] {
  const plans = getAllDayPlans();
  const assessments = Object.values(state.assessments ?? {});

  const calc = (
    id: string,
    label: string,
    dayMin: number,
    dayMax: number,
    subject: SubjectKey,
    hasDeliverable: boolean,
    assessmentMatch: (aId: string) => boolean,
    extraPractice = false
  ): SkillMasteryItem => {
    let done = 0;
    let total = 0;
    let practiceDone = extraPractice;
    for (const p of plans) {
      if (p.dayNumber < dayMin || p.dayNumber > dayMax) continue;
      for (const t of p.tasks) {
        if (t.subject === subject) {
          total += 1;
          if (state.completedTasks[t.id]) {
            done += 1;
            if (t.kind === 'exercise' || t.kind === 'dsa' || t.kind === 'project' || t.kind === 'blender') {
              practiceDone = true;
            }
          }
        }
      }
    }
    const lessonsPercent = total === 0 ? 0 : Math.round((done / total) * 100);
    const hasAssessment = assessments.some((a) => assessmentMatch(a.id) && a.score >= 75);

    let level: MasteryLevel = 'Beginner';
    let levelIndex = 0;
    let nextStep = 'Start today’s lesson and tick your first task.';

    if (done === 0 && !practiceDone && !hasDeliverable) {
      level = 'Beginner';
      levelIndex = 0;
    } else if (!practiceDone) {
      level = 'Learning';
      levelIndex = 1;
      nextStep = 'Finish a hands-on coding/practice exercise (reading alone does not level up!).';
    } else if (practiceDone && !hasAssessment && !hasDeliverable) {
      level = 'Practicing';
      levelIndex = 2;
      nextStep = 'Record a passing assessment (≥75%) OR complete a project deliverable.';
    } else if (practiceDone && (hasAssessment || hasDeliverable) && !(hasAssessment && hasDeliverable && lessonsPercent >= 60)) {
      level = 'Good';
      levelIndex = 3;
      nextStep = !hasAssessment
        ? 'Pass an assessment (≥75%) in Practice & Tests to unlock Strong.'
        : !hasDeliverable
          ? 'Complete a real project deliverable to unlock Strong.'
          : 'Reach ≥60% completion on this skill’s practice tasks to unlock Strong.';
    } else {
      level = 'Strong';
      levelIndex = 4;
      nextStep = 'Solid! Maintain through revision and real projects.';
    }

    return {
      id,
      label,
      level,
      levelIndex,
      lessonsPercent,
      hasPractice: practiceDone,
      hasAssessment,
      hasDeliverable,
      nextStep,
    };
  };

  const p1 = getProjectProgress(state.projects['cli-expense-tracker']).completed >= 3;
  const p2 = getProjectProgress(state.projects['inventory-management']).completed >= 3;
  const p3 = getProjectProgress(state.projects['production-rest-api']).completed >= 3;
  const p4 = getProjectProgress(state.projects['deployed-backend-app']).completed >= 3;
  const p5 = getProjectProgress(state.projects['ai-powered-app']).completed >= 3;
  const solvedCount = state.dsaProblems.filter((p) => p.status === 'Solved').length;

  return [
    calc('py-core', 'Python & OOP', 1, 35, 'python', p1, (id) => id === 'month:1' || id.startsWith('week:1') || id.startsWith('week:2') || id.startsWith('week:3') || id.startsWith('week:4')),
    calc('dsa', 'DSA in Python', 1, 132, 'dsa', solvedCount >= 10, (id) => id.startsWith('daily:') || id.startsWith('week:'), solvedCount >= 1),
    calc('sql', 'PostgreSQL & SQL', 36, 49, 'python', p2, (id) => id === 'month:2' || id === 'week:6' || id === 'week:7'),
    calc('fastapi', 'FastAPI & Auth', 50, 87, 'python', p3, (id) => id === 'month:3' || id === 'week:9' || id === 'week:10' || id === 'week:11'),
    calc('cloud', 'Testing, Docker & AWS', 88, 117, 'python', p4, (id) => id === 'month:4' || id === 'week:13' || id === 'week:14' || id === 'week:16'),
    calc('genai', 'GenAI, RAG & Design', 118, 132, 'python', p5, (id) => id === 'month:5' || id === 'week:18' || id === 'week:19'),
    calc('english', 'English Communication', 1, 132, 'english', Object.values(state.englishWeekly).some((w) => w.mockInterviewCompleted), (id) => id.startsWith('week:'), state.englishVocab.length >= 5),
    calc('blender', 'Blender 3D Animation', 1, 132, 'blender', Object.values(state.blenderMilestones).filter((m) => m.completed).length >= 2, (id) => id.startsWith('month:')),
  ];
}

export function getStreakForGrowth(state: JournalState, activeDate: string) {
  return calculateStreakSummary(state, activeDate);
}

/** Chart A: Exact Monday-to-Sunday bar series for the active week. */
export function getWeekDaysBarData(state: JournalState, activeDate: string) {
  const weekNum = getProgramWeekNumber(activeDate);
  return getWeekPlans(weekNum).map((p) => {
    const dp = getDayProgress(p.date, state);
    return {
      date: p.date,
      dayNumber: p.dayNumber,
      day: p.weekdayShort,
      label: `Day ${p.dayNumber} · ${p.weekdayShort}`,
      completed: dp.completed,
      remaining: dp.total - dp.completed,
      total: dp.total,
      percent: dp.percent,
    };
  });
}

/** Scoped stats for This Week / This Month / All Time + optional Subject filter. */
export function getFilteredScopeStats(
  state: JournalState,
  activeDate: string,
  scope: 'week' | 'month' | 'all',
  subjectFilter: 'ALL' | SubjectKey
) {
  const plans =
    scope === 'week'
      ? getWeekPlans(getProgramWeekNumber(activeDate))
      : scope === 'month'
        ? getMonthPlans(getProgramMonthIndex(activeDate))
        : getAllDayPlans();

  let completed = 0;
  let missed = 0;
  let remaining = 0;
  let plannedMinutes = 0;
  let recordedMinutes = 0;

  for (const p of plans) {
    if (subjectFilter === 'ALL') {
      plannedMinutes += p.totalPlannedMinutes;
      recordedMinutes += getDayRecordedMinutes(p.date, state);
    }
    const tasks = getDayTasks(p.date, state).filter(
      (t) => subjectFilter === 'ALL' || t.subject === subjectFilter
    );
    for (const t of tasks) {
      if (subjectFilter !== 'ALL') {
        plannedMinutes += t.plannedMinutes;
      }
      if (state.completedTasks[t.id]) {
        completed += 1;
      } else if (p.date < activeDate) {
        missed += 1;
      } else {
        remaining += 1;
      }
    }
    if (subjectFilter !== 'ALL') {
      recordedMinutes += Math.max(
        0,
        Number(state.dayEntries[p.date]?.sectionLogs?.[subjectFilter]?.actualMinutes) || 0
      );
    }
  }

  const total = completed + remaining + missed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    completed,
    remaining,
    missed,
    total,
    percent,
    plannedMinutes,
    recordedMinutes,
    plans,
  };
}

/** Chart E: Planned vs. Actual study time series for Daily or Weekly toggle. */
export function getStudyTimeSeriesByMode(
  state: JournalState,
  activeDate: string,
  mode: 'daily' | 'weekly'
) {
  if (mode === 'daily') {
    return getDailyStudyTimeSeries(state, activeDate, 14).map((d) => ({
      label: d.label,
      date: d.date,
      planned: Number((d.plannedMinutes / 60).toFixed(2)),
      actual: Number((d.actualMinutes / 60).toFixed(2)),
    }));
  }

  const out: { label: string; planned: number; actual: number }[] = [];
  for (let w = 1; w <= 19; w++) {
    const wPlans = getWeekPlans(w);
    const plannedMin = wPlans.reduce((s, p) => s + p.totalPlannedMinutes, 0);
    const actualMin = wPlans.reduce((s, p) => s + getDayRecordedMinutes(p.date, state), 0);
    out.push({
      label: `W${w}`,
      planned: Number((plannedMin / 60).toFixed(1)),
      actual: Number((actualMin / 60).toFixed(1)),
    });
  }
  return out;
}

/** Clickable Completed & Remaining activity breakdown for the active scope. */
export function getActivityBreakdown(
  state: JournalState,
  activeDate: string,
  scope: 'week' | 'month' | 'all',
  subjectFilter: 'ALL' | SubjectKey
) {
  const { plans } = getFilteredScopeStats(state, activeDate, scope, subjectFilter);

  const completedItems: { id: string; date: string; dayNumber: number; label: string; subject: SubjectKey }[] = [];
  const remainingItems: { id: string; date: string; dayNumber: number; label: string; subject: SubjectKey; overdue: boolean }[] = [];

  for (const p of plans) {
    const tasks = getDayTasks(p.date, state).filter(
      (t) => subjectFilter === 'ALL' || t.subject === subjectFilter
    );
    for (const t of tasks) {
      if (state.completedTasks[t.id]) {
        completedItems.push({
          id: t.id,
          date: p.date,
          dayNumber: p.dayNumber,
          label: t.title,
          subject: t.subject,
        });
      } else {
        remainingItems.push({
          id: t.id,
          date: p.date,
          dayNumber: p.dayNumber,
          label: t.title,
          subject: t.subject,
          overdue: p.date < activeDate,
        });
      }
    }
  }

  const solvedDSA = state.dsaProblems.filter((p) => p.status === 'Solved');
  const revisionDSA = state.dsaProblems.filter((p) => p.status === 'Needs Revision');
  const pendingProjects = PROJECT_DEFINITIONS.map((def) => ({
    id: def.id,
    title: def.title,
    ...getProjectProgress(state.projects[def.id]),
  })).filter((p) => p.completed < p.total);

  return {
    completedItems,
    remainingItems,
    solvedDSA,
    revisionDSA,
    pendingProjects,
  };
}
