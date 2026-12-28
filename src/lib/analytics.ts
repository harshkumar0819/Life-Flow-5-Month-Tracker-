import {
  BLENDER_MILESTONES,
  getAllDayPlans,
  getDayPlan,
  getMonthPlans,
  getWeekPlans,
  PROJECT_DEFINITIONS,
  SUBJECT_ORDER,
} from '../data/curriculum';
import {
  DailyTask,
  JournalState,
  ProgressCounts,
  ProjectState,
  SubjectKey,
} from '../types/journal';

function toProgress(completed: number, total: number): ProgressCounts {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completed));
  return {
    completed: safeCompleted,
    total: safeTotal,
    percent: safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100),
  };
}

/** Return planned curriculum tasks plus any user-added custom tasks for a day. */
export function getDayTasks(date: string, state: JournalState): DailyTask[] {
  const plan = getDayPlan(date);
  const custom = state.dayEntries[date]?.customTasks ?? [];
  return [...plan.tasks, ...custom];
}

export function getDayProgress(date: string, state: JournalState): ProgressCounts {
  const tasks = getDayTasks(date, state);
  const completed = tasks.filter((t) => Boolean(state.completedTasks[t.id])).length;
  return toProgress(completed, tasks.length);
}

export function getWeekProgress(weekNumber: number, state: JournalState): ProgressCounts {
  const plans = getWeekPlans(weekNumber);
  let completed = 0;
  let total = 0;
  for (const plan of plans) {
    const p = getDayProgress(plan.date, state);
    completed += p.completed;
    total += p.total;
  }
  return toProgress(completed, total);
}

export function getMonthProgress(monthIndex: number, state: JournalState): ProgressCounts {
  const plans = getMonthPlans(monthIndex);
  let completed = 0;
  let total = 0;
  for (const plan of plans) {
    const p = getDayProgress(plan.date, state);
    completed += p.completed;
    total += p.total;
  }
  return toProgress(completed, total);
}

export function getOverallProgress(state: JournalState): ProgressCounts {
  const plans = getAllDayPlans();
  let completed = 0;
  let total = 0;
  for (const plan of plans) {
    const p = getDayProgress(plan.date, state);
    completed += p.completed;
    total += p.total;
  }
  return toProgress(completed, total);
}

export function getSubjectProgress(state: JournalState): Record<SubjectKey, ProgressCounts> {
  const counts: Record<SubjectKey, { completed: number; total: number }> = {
    python: { completed: 0, total: 0 },
    dsa: { completed: 0, total: 0 },
    project: { completed: 0, total: 0 },
    english: { completed: 0, total: 0 },
    blender: { completed: 0, total: 0 },
    revision: { completed: 0, total: 0 },
  };

  for (const plan of getAllDayPlans()) {
    const tasks = getDayTasks(plan.date, state);
    for (const task of tasks) {
      counts[task.subject].total += 1;
      if (state.completedTasks[task.id]) {
        counts[task.subject].completed += 1;
      }
    }
  }

  const result = {} as Record<SubjectKey, ProgressCounts>;
  for (const key of SUBJECT_ORDER) {
    result[key] = toProgress(counts[key].completed, counts[key].total);
  }
  return result;
}

export function getDayRecordedMinutes(date: string, state: JournalState): number {
  const entry = state.dayEntries[date];
  if (!entry) return 0;
  const logs = entry.sectionLogs;
  if (logs) {
    const sectionSum = Object.values(logs).reduce(
      (sum, log) => sum + Math.max(0, Number(log?.actualMinutes) || 0),
      0
    );
    if (sectionSum > 0) return Math.max(sectionSum, Math.max(0, Number(entry.recordedMinutes) || 0));
  }
  return Math.max(0, Number(entry.recordedMinutes) || 0);
}

export function getTotalRecordedMinutes(state: JournalState): number {
  let total = 0;
  for (const date of Object.keys(state.dayEntries)) {
    total += getDayRecordedMinutes(date, state);
  }
  return total;
}

export function getTotalPlannedMinutes(): number {
  return getAllDayPlans().reduce((sum, p) => sum + p.totalPlannedMinutes, 0);
}

export function getPlannedMinutesThroughDate(date: string): number {
  return getAllDayPlans()
    .filter((p) => p.date <= date)
    .reduce((sum, p) => sum + p.totalPlannedMinutes, 0);
}

export function getRecordedMinutesThroughDate(date: string, state: JournalState): number {
  let total = 0;
  for (const d of Object.keys(state.dayEntries)) {
    if (d <= date) {
      total += getDayRecordedMinutes(d, state);
    }
  }
  return total;
}

export function getProjectProgress(project: ProjectState | undefined): ProgressCounts {
  if (!project) return toProgress(0, 0);
  const deliverableDone = project.deliverables.filter((i) => i.completed).length;
  const featureDone = project.features.filter((i) => i.completed).length;
  const testDone = project.tests.filter((i) => i.completed).length;
  const metaDone =
    (project.readmeDone ? 1 : 0) +
    (project.screenshotsDone ? 1 : 0) +
    (project.deployedDone ? 1 : 0);

  const completed = deliverableDone + featureDone + testDone + metaDone;
  const total = project.deliverables.length + project.features.length + project.tests.length + 3;
  return toProgress(completed, total);
}

export function getProjectMilestonesSummary(state: JournalState): {
  completed: number;
  total: number;
  projectsStarted: number;
  totalProjects: number;
} {
  let completed = 0;
  let total = 0;
  let projectsStarted = 0;

  for (const def of PROJECT_DEFINITIONS) {
    const project = state.projects[def.id];
    const progress = getProjectProgress(project);
    completed += progress.completed;
    total += progress.total;
    if (progress.completed > 0 || (project?.commitsCount ?? 0) > 0) {
      projectsStarted += 1;
    }
  }

  return {
    completed,
    total,
    projectsStarted,
    totalProjects: PROJECT_DEFINITIONS.length,
  };
}

export function getDSASummary(state: JournalState) {
  const problems = state.dsaProblems;
  const solved = problems.filter((p) => p.status === 'Solved').length;
  const attempted = problems.filter((p) => p.status === 'Attempted').length;
  const needsRevision = problems.filter((p) => p.status === 'Needs Revision').length;

  const byDifficulty = {
    Easy: problems.filter((p) => p.difficulty === 'Easy' && p.status === 'Solved').length,
    Medium: problems.filter((p) => p.difficulty === 'Medium' && p.status === 'Solved').length,
    Hard: problems.filter((p) => p.difficulty === 'Hard' && p.status === 'Solved').length,
  };

  const byTopic: Record<string, { solved: number; total: number }> = {};
  for (const p of problems) {
    if (!byTopic[p.topic]) byTopic[p.topic] = { solved: 0, total: 0 };
    byTopic[p.topic].total += 1;
    if (p.status === 'Solved') byTopic[p.topic].solved += 1;
  }

  return {
    totalLogged: problems.length,
    solved,
    attempted,
    needsRevision,
    byDifficulty,
    byTopic,
  };
}

export function getBlenderMilestonesSummary(state: JournalState): ProgressCounts {
  const all = [...BLENDER_MILESTONES, ...state.blenderCustomMilestones];
  const completed = all.filter((m) => state.blenderMilestones[m.id]?.completed).length;
  return toProgress(completed, all.length);
}

/**
 * Compute active days, fully completed days, longest streak, and current streak.
 * Strict & honest: returns 0 when no tasks have been completed.
 */
export function getActiveDaysStats(state: JournalState): {
  activeDays: number;
  fullyCompletedDays: number;
  bestStreak: number;
  currentStreak: number;
} {
  const plans = getAllDayPlans();
  let activeDays = 0;
  let fullyCompletedDays = 0;
  let runningStreak = 0;
  let bestStreak = 0;
  let lastActiveIdx = -1;

  for (let i = 0; i < plans.length; i++) {
    const prog = getDayProgress(plans[i].date, state);
    if (prog.completed > 0) {
      activeDays += 1;
      runningStreak += 1;
      lastActiveIdx = i;
      if (runningStreak > bestStreak) bestStreak = runningStreak;
    } else {
      runningStreak = 0;
    }
    if (prog.total > 0 && prog.completed === prog.total) {
      fullyCompletedDays += 1;
    }
  }

  let currentStreak = 0;
  if (lastActiveIdx >= 0) {
    for (let i = lastActiveIdx; i >= 0; i--) {
      if (getDayProgress(plans[i].date, state).completed > 0) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { activeDays, fullyCompletedDays, bestStreak, currentStreak };
}

export interface LearningTrackProgress {
  id: string;
  label: string;
  description: string;
  completed: number;
  total: number;
  percent: number;
  accent: string;
}

/**
 * Compute progress across all 12 core engineering & creative tracks
 * strictly from actual saved checkboxes inside the 132-day curriculum.
 */
export function getTwelveTracksProgress(state: JournalState): LearningTrackProgress[] {
  const plans = getAllDayPlans();
  const buckets: {
    id: string;
    label: string;
    description: string;
    accent: string;
    match: (dayNumber: number, subject: SubjectKey) => boolean;
  }[] = [
    { id: 'python', label: 'Python Backend', description: 'Days 1–35 · Core, OOP & Advanced Python', accent: '#5F7A61', match: (d, s) => d <= 35 && s === 'python' },
    { id: 'dsa', label: 'DSA in Python', description: 'All 132 days · Patterns & problem solving', accent: '#8C6B4F', match: (_d, s) => s === 'dsa' },
    { id: 'sql', label: 'PostgreSQL & SQL', description: 'Days 36–49 · Schema, JOINs, indexes & ACID', accent: '#4C6B73', match: (d, s) => d >= 36 && d <= 49 && s === 'python' },
    { id: 'fastapi', label: 'FastAPI & REST APIs', description: 'Days 50–87 · HTTP, Pydantic, ORM & Auth', accent: '#556B7A', match: (d, s) => d >= 50 && d <= 87 && s === 'python' },
    { id: 'devops', label: 'Testing, Docker & CI/CD', description: 'Days 88–101 & 110–117 · Pytest, Compose, Actions', accent: '#62735B', match: (d, s) => ((d >= 88 && d <= 101) || (d >= 110 && d <= 117)) && s === 'python' },
    { id: 'aws', label: 'AWS Cloud & Linux', description: 'Days 102–109 · Linux ops, IAM, S3, RDS & EC2', accent: '#9B754E', match: (d, s) => d >= 102 && d <= 109 && s === 'python' },
    { id: 'genai', label: 'GenAI & RAG', description: 'Days 118–125 · Structured outputs, tools & pgvector', accent: '#75617A', match: (d, s) => d >= 118 && d <= 125 && s === 'python' },
    { id: 'cs', label: 'System Design & CS Core', description: 'Days 126–132 · Scaling, DBMS, OS & Networks', accent: '#5D6E7A', match: (d, s) => d >= 126 && s === 'python' },
    { id: 'english', label: 'English Communication', description: 'All 132 days · Vocab, listening, speaking & fixes', accent: '#7A6855', match: (_d, s) => s === 'english' },
    { id: 'blender', label: 'Blender 3D Animation', description: 'All 132 days · Modelling to final animated short', accent: '#9A6B5D', match: (_d, s) => s === 'blender' },
    { id: 'projects', label: 'Real-World Projects', description: 'All 132 days · 5 progressive portfolio builds', accent: '#485E6D', match: (_d, s) => s === 'project' },
    { id: 'revision', label: 'Revision & GitHub', description: 'All 132 days · Recall questions & daily commits', accent: '#6E7559', match: (_d, s) => s === 'revision' },
  ];

  return buckets.map((b) => {
    let completed = 0;
    let total = 0;
    for (const plan of plans) {
      for (const task of plan.tasks) {
        if (b.match(plan.dayNumber, task.subject)) {
          total += 1;
          if (state.completedTasks[task.id]) completed += 1;
        }
      }
    }
    return {
      id: b.id,
      label: b.label,
      description: b.description,
      completed,
      total,
      percent: total === 0 ? 0 : Math.round((completed / total) * 100),
      accent: b.accent,
    };
  });
}

/** Collect incomplete tasks up to and including `throughDate` (most recent first, capped). */
export function getMissedTasks(
  state: JournalState,
  throughDate: string,
  lookbackDays = 7
): { date: string; dayNumber: number; title: string; subject: SubjectKey }[] {
  const plans = getAllDayPlans();
  const endIdx = plans.findIndex((p) => p.date === throughDate);
  if (endIdx < 0) return [];
  const startIdx = Math.max(0, endIdx - lookbackDays + 1);

  const missed: { date: string; dayNumber: number; title: string; subject: SubjectKey }[] = [];
  for (let i = startIdx; i <= endIdx; i++) {
    const plan = plans[i];
    const tasks = getDayTasks(plan.date, state);
    for (const task of tasks) {
      if (!state.completedTasks[task.id]) {
        missed.push({
          date: plan.date,
          dayNumber: plan.dayNumber,
          title: task.title,
          subject: task.subject,
        });
      }
    }
  }
  return missed;
}
