import { getAllDayPlans, getWeekPlans } from '../data/curriculum';
import { addDays, getProgramWeekNumber, PROGRAM_END_DATE, PROGRAM_START_DATE } from '../data/dates';
import { JournalState } from '../types/journal';
import { getDayProgress } from './analytics';

export const STREAK_QUALIFY_PERCENT = 70;
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100] as const;

export interface StreakDayStatus {
  date: string;
  dayNumber: number;
  weekdayShort: string;
  percent: number;
  completed: number;
  total: number;
  qualified: boolean; // >= 70% completion
}

export interface StreakMilestoneStatus {
  days: number;
  achieved: boolean;
  progressPercent: number;
}

export interface StreakSummary {
  qualifyThreshold: number;
  currentStreak: number;
  longestStreak: number;
  totalQualifyingDays: number;
  nextMilestone: number | null;
  milestones: StreakMilestoneStatus[];
  weeklyCalendar: StreakDayStatus[];
  qualifiedDates: string[];
}

/**
 * PW-style deterministic streak engine.
 * Rules:
 * 1. A day qualifies ONLY when >= 70% of that day's tasks are checked off.
 * 2. Opening the app or checking < 70% NEVER counts as a streak day.
 * 3. Missing a day breaks the consecutive current streak back to 0.
 * 4. Computed purely from saved completedTasks so it stays exact across refreshes and devices.
 */
export function calculateStreakSummary(
  state: JournalState,
  referenceDate: string
): StreakSummary {
  const plans = getAllDayPlans();
  const clampedRef =
    referenceDate < PROGRAM_START_DATE
      ? PROGRAM_START_DATE
      : referenceDate > PROGRAM_END_DATE
        ? PROGRAM_END_DATE
        : referenceDate;

  const qualifiedSet = new Set<string>();
  const qualifiedDates: string[] = [];
  let running = 0;
  let longestStreak = 0;

  for (const plan of plans) {
    const dp = getDayProgress(plan.date, state);
    const qualified = dp.total > 0 && dp.percent >= STREAK_QUALIFY_PERCENT;
    if (qualified) {
      qualifiedSet.add(plan.date);
      qualifiedDates.push(plan.date);
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Current streak: counts consecutive qualifying days ending on referenceDate
  // (or ending on yesterday if referenceDate hasn't hit 70% yet, so today still shows your live streak to protect!).
  let currentStreak = 0;
  const startCursor = qualifiedSet.has(clampedRef)
    ? clampedRef
    : addDays(clampedRef, -1);

  if (startCursor >= PROGRAM_START_DATE && qualifiedSet.has(startCursor)) {
    let cursor = startCursor;
    while (cursor >= PROGRAM_START_DATE && qualifiedSet.has(cursor)) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }
  }

  const weekNum = getProgramWeekNumber(clampedRef);
  const weeklyCalendar: StreakDayStatus[] = getWeekPlans(weekNum).map((p) => {
    const dp = getDayProgress(p.date, state);
    return {
      date: p.date,
      dayNumber: p.dayNumber,
      weekdayShort: p.weekdayShort,
      percent: dp.percent,
      completed: dp.completed,
      total: dp.total,
      qualified: dp.total > 0 && dp.percent >= STREAK_QUALIFY_PERCENT,
    };
  });

  const maxForMilestone = Math.max(longestStreak, currentStreak);
  const milestones: StreakMilestoneStatus[] = STREAK_MILESTONES.map((days) => ({
    days,
    achieved: maxForMilestone >= days,
    progressPercent: Math.min(100, Math.round((maxForMilestone / days) * 100)),
  }));

  const nextMilestone = STREAK_MILESTONES.find((m) => maxForMilestone < m) ?? null;

  return {
    qualifyThreshold: STREAK_QUALIFY_PERCENT,
    currentStreak,
    longestStreak,
    totalQualifyingDays: qualifiedDates.length,
    nextMilestone,
    milestones,
    weeklyCalendar,
    qualifiedDates,
  };
}
