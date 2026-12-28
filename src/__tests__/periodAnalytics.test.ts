import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import {
  getDailyAnalytics,
  getMonthlyAnalytics,
  getWeeklyAnalytics,
} from '../lib/periodAnalytics';
import { createInitialState } from '../lib/storage';

describe('Simplified Daily / Weekly / Monthly analytics', () => {
  it('starts strictly honest at zero with friendly empty achievements', () => {
    const state = createInitialState();
    const d = getDailyAnalytics(state, '2027-01-04');
    expect(d.completed).toBe(0);
    expect(d.remaining).toBe(d.total);
    expect(d.percent).toBe(0);
    expect(d.recordedMinutes).toBe(0);
    expect(d.bySubject).toHaveLength(6);

    const w = getWeeklyAnalytics(state, 1);
    expect(w.dailyBars).toHaveLength(7);
    expect(w.dailyBars[0].day).toBe('Mon');
    expect(w.dailyBars[6].day).toBe('Sun');
    expect(w.bestSubject).toBe('No data yet');
    expect(w.achievements).toHaveLength(0);

    const m = getMonthlyAnalytics(state, 1);
    expect(m.totalDays).toBe(28); // Jan 4..31
    expect(m.completedDays).toBe(0);
    expect(m.weeklyLine.length).toBeGreaterThanOrEqual(4);
    expect(m.priorities).toHaveLength(3);
  });

  it('recalculates daily, weekly and monthly immediately on tick/untick & study time', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();
    const day1 = plans[0];

    for (const t of day1.tasks) state.completedTasks[t.id] = true;
    state.dayEntries[day1.date] = {
      notes: '',
      reflection: '',
      recordedMinutes: 180,
      updatedAt: '2027-01-04T19:00:00Z',
    };

    expect(getDailyAnalytics(state, day1.date).percent).toBe(100);
    expect(getDailyAnalytics(state, day1.date).recordedMinutes).toBe(180);
    expect(getDailyAnalytics(state, plans[1].date).overdue).toBe(0);

    const w1 = getWeeklyAnalytics(state, 1, day1.date);
    expect(w1.completed).toBe(day1.tasks.length);
    expect(w1.recordedMinutes).toBe(180);
    expect(w1.currentStreak).toBe(1);
    expect(w1.achievements.length).toBeGreaterThanOrEqual(2);

    const m1 = getMonthlyAnalytics(state, 1);
    expect(m1.completedDays).toBe(1);
    expect(m1.recordedMinutes).toBe(180);

    // Unticking a task immediately drops daily, weekly & monthly stats
    delete state.completedTasks[day1.tasks[0].id];
    expect(getDailyAnalytics(state, day1.date).completed).toBe(day1.tasks.length - 1);
    expect(getDailyAnalytics(state, plans[1].date).overdue).toBe(1);
    expect(getMonthlyAnalytics(state, 1).completedDays).toBe(0);
  });

  it('clamps week and month navigation safely to program bounds', () => {
    const state = createInitialState();
    expect(getWeeklyAnalytics(state, 0).weekNumber).toBe(1);
    expect(getWeeklyAnalytics(state, 99).weekNumber).toBe(19);
    expect(getMonthlyAnalytics(state, 0).monthIndex).toBe(1);
    expect(getMonthlyAnalytics(state, 9).monthIndex).toBe(5);
  });
});
