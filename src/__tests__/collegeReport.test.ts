import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import {
  buildSuggestedCollegeReport,
  hasSavedCollegeReportContent,
} from '../lib/collegeReport';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('College Industrial Training Diary (Simple Student Format & Sync)', () => {
  it('generates honest, readable, one-page-A4 diary entries for all 132 days', () => {
    const plans = getAllDayPlans();
    const empty = normalizeJournalState(null);
    expect(plans).toHaveLength(132);

    for (const plan of plans) {
      const r = buildSuggestedCollegeReport(plan.date, empty);
      expect(r.dayNumber).toBe(plan.dayNumber);
      expect(r.dateHeading.length).toBeGreaterThan(5);
      // When nothing is completed, NEVER claims work was done
      expect(r.todaysWork.toLowerCase()).toContain('no tasks have been marked as completed yet');
      expect(r.practicalWork.toLowerCase()).toContain('no practical tasks have been marked as completed yet');
      expect(r.totalHours).toBe('Not logged yet');
      expect(r.topicsLearned.split('\n').length).toBeLessThanOrEqual(4);
      expect(r.practicalWork.split('\n').length).toBeLessThanOrEqual(4);
      expect(r.tomorrowPlan.length).toBeGreaterThan(15);

      // Completed-state clean punctuation & balanced parentheses check for every single day
      const fullState = normalizeJournalState({
        completedTasks: Object.fromEntries(plan.tasks.map((t) => [t.id, true])),
        dayEntries: {
          [plan.date]: { notes: `Studied ${plan.theme}.`, reflection: '', recordedMinutes: 310, updatedAt: `${plan.date}T18:00:00.000Z` },
        },
      });
      const full = buildSuggestedCollegeReport(plan.date, fullState);
      expect(full.todaysWork).not.toMatch(/\.\.\.\.|,\s*\.\.\./);
      expect(full.practicalWork).not.toMatch(/\.\.\.\.|,\s*\.\.\./);
      for (const line of [...full.topicsLearned.split('\n'), ...full.practicalWork.split('\n')]) {
        expect((line.match(/\(/g) ?? []).length).toBe((line.match(/\)/g) ?? []).length);
      }
    }
  });

  it('writes natural past-tense student entries strictly from completed tasks', () => {
    const state = normalizeJournalState({
      completedTasks: {
        '2027-01-04:python': true,
        '2027-01-04:exercise': true,
        '2027-01-04:dsa': true,
        '2027-01-04:project': true,
      },
      dayEntries: {
        '2027-01-04': {
          notes: 'I learned how variables store text and numbers and how print() shows output.',
          reflection: '',
          builtToday: 'the starter spec.md file for my CLI Expense Tracker',
          recordedMinutes: 210,
          updatedAt: '2027-01-04T15:00:00.000Z',
        },
      },
    });

    const r = buildSuggestedCollegeReport('2027-01-04', state);
    expect(r.completedCount).toBe(4);
    expect(r.totalCount).toBe(8);
    expect(r.todaysWork).toContain('Today I worked on');
    expect(r.todaysWork).toContain('spec.md');
    expect(r.todaysWork).toContain('left 4 remaining tasks');
    expect(r.todaysWork.toLowerCase()).not.toContain('english');
    expect(r.practicalWork).not.toContain('English');
    expect(r.whatILearned).toContain('variables store text and numbers');
    expect(r.totalHours).toBe('3h 30m');
    expect(r.tomorrowPlan).toMatch(/Tomorrow|Next/i);
    expect(r.tomorrowPlan).toContain('Input/Output');
  });

  it('handles Day 132 gracefully without referencing Day 133', () => {
    const empty = normalizeJournalState(null);
    const r = buildSuggestedCollegeReport('2027-05-15', empty);
    expect(r.dayNumber).toBe(132);
    expect(r.tomorrowPlan.toLowerCase()).toContain('five-month training period is complete');
  });

  it('varies opening phrasing across consecutive days and preserves todaysWork in syncMerge', () => {
    const state = normalizeJournalState({
      completedTasks: {
        '2027-01-04:python': true,
        '2027-01-05:python': true,
        '2027-01-06:python': true,
      },
    });
    const d1 = buildSuggestedCollegeReport('2027-01-04', state).todaysWork;
    const d2 = buildSuggestedCollegeReport('2027-01-05', state).todaysWork;
    const d3 = buildSuggestedCollegeReport('2027-01-06', state).todaysWork;
    expect(d1).not.toBe(d2);
    expect(d2).not.toBe(d3);

    expect(hasSavedCollegeReportContent(undefined)).toBe(false);
    const local = normalizeJournalState({
      updatedAt: '2027-01-04T14:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 60,
          collegeReport: {
            todaysWork: 'Custom student paragraph.',
            totalHours: '2h 00m',
            updatedAt: '2027-01-04T14:00:00.000Z',
          },
          updatedAt: '2027-01-04T14:00:00.000Z',
        },
      },
    });
    const remote = normalizeJournalState({
      updatedAt: '2027-01-04T13:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 60,
          collegeReport: {
            todaysWork: 'Old paragraph.',
            tomorrowPlan: 'Tomorrow I will practise input().',
            updatedAt: '2027-01-04T13:00:00.000Z',
          },
          updatedAt: '2027-01-04T13:00:00.000Z',
        },
      },
    });
    const { merged } = mergeJournalStates(local, remote);
    const rep = merged.dayEntries['2027-01-04']?.collegeReport;
    expect(hasSavedCollegeReportContent(rep)).toBe(true);
    expect(rep?.todaysWork).toBe('Custom student paragraph.');
    expect(rep?.tomorrowPlan).toBe('Tomorrow I will practise input().');
    expect(rep?.totalHours).toBe('2h 00m');
  });
});
