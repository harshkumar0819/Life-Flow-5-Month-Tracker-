import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import {
  buildSuggestedCollegeReport,
  hasSavedCollegeReportContent,
} from '../lib/collegeReport';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('College Training Diary Report Generator & Sync', () => {
  it('generates clean, complete 8-field reports for all 132 training days', () => {
    const plans = getAllDayPlans();
    const empty = normalizeJournalState(null);
    expect(plans).toHaveLength(132);

    for (const plan of plans) {
      const r = buildSuggestedCollegeReport(plan.date, empty);
      expect(r.dayNumber).toBe(plan.dayNumber);
      expect(r.dateHeading.length).toBeGreaterThan(5);
      expect(r.topicsLearned.length).toBeGreaterThan(5);
      expect(r.practicalWork.length).toBeGreaterThan(5);
      expect(r.tasksCompleted).toBe('None marked completed yet today.');
      expect(r.projectWork.length).toBeGreaterThan(5);
      expect(r.whatILearned.length).toBeGreaterThan(5);
      expect(r.totalHours).toContain('0h 00m completed');
      expect(r.tomorrowPlan.length).toBeGreaterThan(5);
    }
  });

  it('never marks incomplete tasks as completed and reflects actual progress honestly', () => {
    const state = normalizeJournalState({
      completedTasks: {
        '2027-01-04:python': true,
      },
      dayEntries: {
        '2027-01-04': {
          notes: 'Learned variables and print() formatting.',
          reflection: '',
          recordedMinutes: 95,
          updatedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });

    const r = buildSuggestedCollegeReport('2027-01-04', state);
    expect(r.completedCount).toBe(1);
    expect(r.totalCount).toBe(8);
    expect(r.tasksCompleted).toContain('Python');
    expect(r.tasksCompleted).not.toContain('[DSA]');
    expect(r.tasksCompleted).not.toContain('[Project]');
    expect(r.totalHours).toBe('1h 35m (logged)');
    expect(r.whatILearned).toContain('Learned variables');
    expect(r.tomorrowPlan).toContain('Day 2');
  });

  it('handles Day 132 gracefully without requesting Day 133', () => {
    const empty = normalizeJournalState(null);
    const r = buildSuggestedCollegeReport('2027-05-15', empty);
    expect(r.dayNumber).toBe(132);
    expect(r.tomorrowPlan).toContain('Final Day (Day 132)');
  });

  it('preserves and merges saved editable collegeReport across devices safely', () => {
    expect(hasSavedCollegeReportContent(undefined)).toBe(false);

    const local = normalizeJournalState({
      updatedAt: '2027-01-04T14:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 60,
          collegeReport: {
            topicsLearned: 'Custom edited topics',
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
            topicsLearned: 'Older topics',
            projectWork: 'Created CLI spec.md',
            updatedAt: '2027-01-04T13:00:00.000Z',
          },
          updatedAt: '2027-01-04T13:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    const report = merged.dayEntries['2027-01-04']?.collegeReport;
    expect(hasSavedCollegeReportContent(report)).toBe(true);
    expect(report?.topicsLearned).toBe('Custom edited topics');
    expect(report?.projectWork).toBe('Created CLI spec.md');
    expect(report?.totalHours).toBe('2h 00m');
  });
});
