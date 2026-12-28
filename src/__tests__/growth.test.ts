import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import {
  getActivityBreakdown,
  getCompletedDaysCount,
  getDailyStudyTimeSeries,
  getFilteredScopeStats,
  getMonthlySeries,
  getOverdueTasks,
  getPeriodReport,
  getQuizScoreSeries,
  getRemainingDaysUntilEnd,
  getSkillMasteryList,
  getStudyTimeSeriesByMode,
  getWeakAreasAnalysis,
  getWeekDaysBarData,
  getWeeklyCompletedSeries,
} from '../lib/growth';
import { createInitialState } from '../lib/storage';

describe('Graphical Analytics & Personal Growth Tracker', () => {
  it('starts strictly honest at zero with 132 remaining days before 2027-01-04', () => {
    const state = createInitialState();
    expect(getCompletedDaysCount(state)).toBe(0);
    expect(getRemainingDaysUntilEnd('2026-12-27')).toBe(132);
    expect(getRemainingDaysUntilEnd('2027-05-15')).toBe(1);
    expect(getRemainingDaysUntilEnd('2027-05-16')).toBe(0);
    expect(getWeeklyCompletedSeries(state)).toHaveLength(19);
    expect(getMonthlySeries(state)).toHaveLength(5);
    expect(getQuizScoreSeries(state)).toHaveLength(0);
    expect(getPeriodReport(state, '2027-01-04', 'week').strongestSubject).toBe('No data yet');
  });

  it('updates weekly, monthly, study-time, overdue and quiz series dynamically on tick/untick', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();
    const day1 = plans[0];

    // Tick all tasks on Day 1
    for (const t of day1.tasks) state.completedTasks[t.id] = true;
    state.dayEntries[day1.date] = {
      notes: 'Good day',
      reflection: 'Calm',
      recordedMinutes: 250,
      updatedAt: '2027-01-04T18:00:00Z',
    };
    state.assessments = {
      'daily:2027-01-04': {
        id: 'daily:2027-01-04',
        kind: 'daily',
        label: 'Day 1 Quiz · 4 Jan',
        score: 88,
        completedAt: '2027-01-04T19:00:00Z',
      },
    };

    expect(getCompletedDaysCount(state)).toBe(1);
    expect(getWeeklyCompletedSeries(state)[0].completed).toBe(day1.tasks.length);
    expect(getMonthlySeries(state)[0].completed).toBe(day1.tasks.length);
    expect(getDailyStudyTimeSeries(state, day1.date, 14).find((d) => d.date === day1.date)?.actualMinutes).toBe(250);
    expect(getQuizScoreSeries(state)).toHaveLength(1);
    expect(getQuizScoreSeries(state)[0].score).toBe(88);
    expect(getOverdueTasks(state, plans[1].date)).toHaveLength(0);
    expect(getPeriodReport(state, day1.date, 'week').quizAverage).toBe(88);

    // Untick one task -> progress drops immediately & overdue count rises on Day 2
    delete state.completedTasks[day1.tasks[0].id];
    expect(getCompletedDaysCount(state)).toBe(0);
    expect(getWeeklyCompletedSeries(state)[0].completed).toBe(day1.tasks.length - 1);
    expect(getOverdueTasks(state, plans[1].date)).toHaveLength(1);
  });

  it('prevents Skill Mastery from reaching Strong by reading lessons alone', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();

    // Tick ONLY Python study (theory/reading) tasks across Days 1..35 (NO practice exercise!)
    for (let i = 0; i < 35; i++) {
      state.completedTasks[`${plans[i].date}:python`] = true;
    }

    const pyOnlyTheory = getSkillMasteryList(state).find((s) => s.id === 'py-core')!;
    expect(pyOnlyTheory.level).toBe('Learning'); // NOT Strong, NOT Practicing!

    // Add practice exercise tasks (now >= 60% done with practice, still no test/deliverable)
    for (let i = 0; i < 35; i++) {
      state.completedTasks[`${plans[i].date}:exercise`] = true;
    }
    expect(getSkillMasteryList(state).find((s) => s.id === 'py-core')!.level).toBe('Practicing');

    // Add project deliverable (>=3 items done) -> Good
    const proj = state.projects['cli-expense-tracker'];
    proj.deliverables[0].completed = true;
    proj.deliverables[1].completed = true;
    proj.deliverables[2].completed = true;
    expect(getSkillMasteryList(state).find((s) => s.id === 'py-core')!.level).toBe('Good');

    // Add passing assessment (>=75%) -> Strong!
    state.assessments = {
      'month:1': {
        id: 'month:1',
        kind: 'monthly',
        label: 'Month 1 Assessment',
        score: 82,
        completedAt: '2027-01-31T19:00:00Z',
      },
    };
    expect(getSkillMasteryList(state).find((s) => s.id === 'py-core')!.level).toBe('Strong');
  });

  it('surfaces honest weak areas & practical suggestions from real quiz/DSA records', () => {
    const state = createInitialState();
    state.assessments = {
      'week:1': {
        id: 'week:1',
        kind: 'weekly',
        label: 'Week 1 Test',
        score: 55,
        completedAt: '2027-01-10T18:00:00Z',
      },
    };
    state.dsaProblems = [
      {
        id: 'dsa-1',
        title: 'Two Sum',
        topic: 'Hash Maps & Sets',
        difficulty: 'Easy',
        status: 'Needs Revision',
        date: '2027-01-09',
        mistakes: 'Used nested loop',
        revisions: 0,
      },
    ];
    state.completedTasks['2027-01-04:python'] = true;

    const weak = getWeakAreasAnalysis(state, '2027-01-05');
    expect(weak.weakQuizzes).toHaveLength(1);
    expect(weak.dsaNeedsRevision).toHaveLength(1);
    expect(weak.suggestions.some((s) => s.includes('Two Sum'))).toBe(true);
    expect(weak.suggestions.some((s) => s.includes('55%'))).toBe(true);
  });

  it('computes accurate filtered scope, Mon–Sun bars, study-time modes & clickable lists', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();
    state.completedTasks[`${plans[0].date}:python`] = true;
    state.completedTasks[`${plans[0].date}:dsa`] = true;

    const weekBars = getWeekDaysBarData(state, plans[0].date);
    expect(weekBars).toHaveLength(7);
    expect(weekBars[0].day).toBe('Mon');
    expect(weekBars[0].completed).toBe(2);

    const allFiltered = getFilteredScopeStats(state, plans[1].date, 'week', 'ALL');
    expect(allFiltered.completed).toBe(2);
    expect(allFiltered.missed).toBe(plans[0].tasks.length - 2);
    expect(allFiltered.completed + allFiltered.remaining + allFiltered.missed).toBe(allFiltered.total);

    const pyOnly = getFilteredScopeStats(state, plans[1].date, 'week', 'python');
    expect(pyOnly.completed).toBe(1);
    expect(pyOnly.total).toBe(14); // 7 days * (python + exercise)

    expect(getStudyTimeSeriesByMode(state, plans[0].date, 'weekly')).toHaveLength(19);
    expect(getActivityBreakdown(state, plans[1].date, 'week', 'ALL').completedItems).toHaveLength(2);
  });
});
