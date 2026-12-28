import { getAllDayPlans, PROJECT_DEFINITIONS } from '../data/curriculum';
import { PROGRAM_END_DATE } from '../data/dates';
import { getProjectProgress } from './analytics';
import { calculateStreakSummary } from './streaks';
import { JournalState, SubjectKey } from '../types/journal';

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: 'star' | 'flame' | 'code' | 'award' | 'trophy' | 'book';
  earned: boolean;
  progressLabel: string;
}

export interface RewardsSummary {
  totalXP: number;
  level: number;
  levelTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  levelPercent: number;
  earnedBadges: AchievementBadge[];
  allBadges: AchievementBadge[];
  breakdown: {
    completedTasksXP: number;
    partialTasksXP: number;
    masteryBonusXP: number;
    dailyBonusXP: number;
    assessmentsXP: number;
    dsaXP: number;
    mentorReportsXP: number;
    projectsXP: number;
  };
}

const LEVEL_TITLES = [
  'Starting Apprentice',
  'Curious Learner',
  'Consistent Builder',
  'Focused Coder',
  'Backend Crafter',
  'System Thinker',
  'Interview Contender',
  'Independent Engineer',
];

export const XP_PER_LEVEL = 250;

export function getLevelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.max(0, level - 1))];
}

/**
 * Pure deterministic XP calculator for a single day.
 * Because XP is computed strictly from saved confirmations & checks,
 * duplicate rewards on page refresh or cross-device sync are mathematically impossible.
 */
export function getDayEarnedXP(date: string, state: JournalState): number {
  const plans = getAllDayPlans();
  const plan = plans.find((p) => p.date === date);
  if (!plan) return 0;

  const entry = state.dayEntries[date];
  let xp = 0;

  let completedCount = 0;
  for (const task of plan.tasks) {
    if (state.completedTasks[task.id]) {
      xp += 20;
      completedCount += 1;
    } else if (entry?.taskConfirmations?.[task.id] === 'partial') {
      xp += 8;
    }
  }

  // Bonus XP for independent practice & self-test mastery flags
  const masteryMap = entry?.chapterMastery ?? {};
  for (const key of Object.keys(masteryMap) as SubjectKey[]) {
    if (masteryMap[key]?.independent) xp += 10;
    if (masteryMap[key]?.testPassed) xp += 10;
  }

  // Daily completion rewards
  const ratio = plan.tasks.length > 0 ? completedCount / plan.tasks.length : 0;
  if (ratio >= 1) xp += 40;
  else if (ratio >= 0.7) xp += 25;

  // Mentor report confirmation
  if (entry?.mentorReportConfirmed) xp += 15;

  return xp;
}

/**
 * Computes full Rewards, XP, Level & Badge Collection strictly from actual saved confirmations.
 * Never awards completion badges for unconfirmed or partial tasks.
 */
export function computeRewardsSummary(state: JournalState, referenceDate?: string): RewardsSummary {
  const plans = getAllDayPlans();

  let completedTasksCount = 0;
  let partialTasksCount = 0;
  let masteryBonusXP = 0;
  let dailyBonusXP = 0;
  let hundredPercentDays = 0;
  let mentorReportsCount = 0;

  for (const plan of plans) {
    const entry = state.dayEntries[plan.date];
    let dayDone = 0;
    for (const task of plan.tasks) {
      if (state.completedTasks[task.id]) {
        completedTasksCount += 1;
        dayDone += 1;
      } else if (entry?.taskConfirmations?.[task.id] === 'partial') {
        partialTasksCount += 1;
      }
    }

    const masteryMap = entry?.chapterMastery ?? {};
    for (const key of Object.keys(masteryMap) as SubjectKey[]) {
      if (masteryMap[key]?.independent) masteryBonusXP += 10;
      if (masteryMap[key]?.testPassed) masteryBonusXP += 10;
    }

    const ratio = plan.tasks.length > 0 ? dayDone / plan.tasks.length : 0;
    if (ratio >= 1) {
      dailyBonusXP += 40;
      hundredPercentDays += 1;
    } else if (ratio >= 0.7) {
      dailyBonusXP += 25;
    }

    if (entry?.mentorReportConfirmed) mentorReportsCount += 1;
  }

  const completedTasksXP = completedTasksCount * 20;
  const partialTasksXP = partialTasksCount * 8;
  const mentorReportsXP = mentorReportsCount * 15;

  const passedAssessments = Object.values(state.assessments ?? {}).filter((a) => a.score >= 70).length;
  const assessmentsXP = passedAssessments * 30;

  const solvedDSA = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const dsaXP = solvedDSA * 15;

  const completedProjects = PROJECT_DEFINITIONS.filter(
    (def) => getProjectProgress(state.projects[def.id]).percent >= 100
  ).length;
  const projectsXP = completedProjects * 150;

  const totalXP =
    completedTasksXP +
    partialTasksXP +
    masteryBonusXP +
    dailyBonusXP +
    assessmentsXP +
    dsaXP +
    mentorReportsXP +
    projectsXP;

  const level = Math.floor(totalXP / XP_PER_LEVEL) + 1;
  const xpIntoLevel = totalXP % XP_PER_LEVEL;
  const levelPercent = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100);

  const streak = calculateStreakSummary(state, referenceDate ?? PROGRAM_END_DATE);
  const bestStreak = Math.max(streak.currentStreak, streak.longestStreak);

  const month1Done = getProjectProgress(state.projects['expense-tracker']).percent >= 100;

  const allBadges: AchievementBadge[] = [
    {
      id: 'first-step',
      title: 'First Step',
      description: 'Confirm your first completed task.',
      icon: 'star',
      earned: completedTasksCount >= 1,
      progressLabel: `${Math.min(completedTasksCount, 1)}/1 task`,
    },
    {
      id: 'daily-finisher',
      title: 'Daily Finisher',
      description: 'Complete 100% of a daily diary page.',
      icon: 'award',
      earned: hundredPercentDays >= 1,
      progressLabel: `${hundredPercentDays} full day(s)`,
    },
    {
      id: 'streak-3',
      title: '3-Day Spark',
      description: 'Reach a 3-day study streak (≥70%/day).',
      icon: 'flame',
      earned: bestStreak >= 3,
      progressLabel: `Best ${bestStreak}/3d`,
    },
    {
      id: 'streak-7',
      title: '7-Day Rhythm',
      description: 'Reach a 7-day study streak (≥70%/day).',
      icon: 'flame',
      earned: bestStreak >= 7,
      progressLabel: `Best ${bestStreak}/7d`,
    },
    {
      id: 'streak-14',
      title: '14-Day Builder',
      description: 'Reach a 14-day study streak (≥70%/day).',
      icon: 'flame',
      earned: bestStreak >= 14,
      progressLabel: `Best ${bestStreak}/14d`,
    },
    {
      id: 'streak-30',
      title: '30-Day Engineer',
      description: 'Reach a 30-day study streak (≥70%/day).',
      icon: 'flame',
      earned: bestStreak >= 30,
      progressLabel: `Best ${bestStreak}/30d`,
    },
    {
      id: 'streak-60',
      title: '60-Day Craft',
      description: 'Reach a 60-day study streak (≥70%/day).',
      icon: 'trophy',
      earned: bestStreak >= 60,
      progressLabel: `Best ${bestStreak}/60d`,
    },
    {
      id: 'streak-100',
      title: '100-Day Mastery',
      description: 'Reach a 100-day study streak (≥70%/day).',
      icon: 'trophy',
      earned: bestStreak >= 100,
      progressLabel: `Best ${bestStreak}/100d`,
    },
    {
      id: 'dsa-10',
      title: 'DSA Thinker',
      description: 'Solve 10 logged DSA problems.',
      icon: 'code',
      earned: solvedDSA >= 10,
      progressLabel: `${solvedDSA}/10 solved`,
    },
    {
      id: 'dsa-50',
      title: 'DSA Problem Solver',
      description: 'Solve 50 logged DSA problems.',
      icon: 'code',
      earned: solvedDSA >= 50,
      progressLabel: `${solvedDSA}/50 solved`,
    },
    {
      id: 'first-test',
      title: 'First Test Passed',
      description: 'Pass a quiz or practical assessment with ≥70%.',
      icon: 'book',
      earned: passedAssessments >= 1,
      progressLabel: `${passedAssessments} passed`,
    },
    {
      id: 'mentor-habit',
      title: 'Mentor Habit',
      description: 'Confirm 7 Daily Mentor Reports.',
      icon: 'book',
      earned: mentorReportsCount >= 7,
      progressLabel: `${mentorReportsCount}/7 reports`,
    },
    {
      id: 'project-1',
      title: 'First Project Shipped',
      description: 'Complete CLI Expense Tracker to 100%.',
      icon: 'trophy',
      earned: month1Done,
      progressLabel: `${getProjectProgress(state.projects['expense-tracker']).percent}%`,
    },
    {
      id: 'all-projects',
      title: 'Portfolio Complete',
      description: 'Complete all 5 real-world portfolio projects.',
      icon: 'trophy',
      earned: completedProjects >= 5,
      progressLabel: `${completedProjects}/5 projects`,
    },
  ];

  return {
    totalXP,
    level,
    levelTitle: getLevelTitle(level),
    xpIntoLevel,
    xpForNextLevel: XP_PER_LEVEL,
    levelPercent,
    earnedBadges: allBadges.filter((b) => b.earned),
    allBadges,
    breakdown: {
      completedTasksXP,
      partialTasksXP,
      masteryBonusXP,
      dailyBonusXP,
      assessmentsXP,
      dsaXP,
      mentorReportsXP,
      projectsXP,
    },
  };
}
