import { describe, expect, it } from 'vitest';
import { getAllDayPlans, getDayPlan } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import {
  getDailyMentorMessage,
  getMasteryVerificationBreakdown,
  getMissedDayRecovery,
  getSubjectJourneyStages,
  getWeeklyLearningReview,
} from '../lib/mentor';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Daily Learning Mentor Experience', () => {
  const plans = getAllDayPlans();

  it('cycles calm mentor messages cleanly across all 132 days', () => {
    for (const plan of plans) {
      const msg = getDailyMentorMessage(plan.dayNumber);
      expect(msg.length).toBeGreaterThan(20);
    }
    expect(getDailyMentorMessage(1)).toBe("Your future skills are built by today's effort.");
  });

  it('maps 6 guided stages (LEARN → UNDERSTAND → PRACTISE → BUILD → TEST → REVISE) strictly from real saved flags', () => {
    const plan = getDayPlan('2027-01-04');
    const card = buildSubjectMissionCards(plan, null, buildTeacherLesson(plan, null))[0];

    const emptyStages = getSubjectJourneyStages(card, undefined, {}, plan.date);
    expect(emptyStages.map((s) => s.label)).toEqual([
      'LEARN',
      'UNDERSTAND',
      'PRACTISE',
      'BUILD',
      'TEST',
      'REVISE',
    ]);
    expect(emptyStages.every((s) => !s.done)).toBe(true);

    const partialEntry = {
      notes: '',
      reflection: '',
      recordedMinutes: 0,
      chapterMastery: {
        python: { theory: true, notebook: true, testPassed: true },
      },
      updatedAt: '2027-01-04T10:00:00.000Z',
    };
    const updated = getSubjectJourneyStages(card, partialEntry, {}, plan.date);
    expect(updated.find((s) => s.id === 'learn')?.done).toBe(true);
    expect(updated.find((s) => s.id === 'understand')?.done).toBe(true);
    expect(updated.find((s) => s.id === 'practise')?.done).toBe(false);
    expect(updated.find((s) => s.id === 'build')?.done).toBe(false);
    expect(updated.find((s) => s.id === 'test')?.done).toBe(true);
    expect(updated.find((s) => s.id === 'revise')?.done).toBe(false);
  });

  it('handles missed-day recovery gently without auto-completing or shifting the 132-day schedule', () => {
    const empty = normalizeJournalState(null);
    expect(getMissedDayRecovery('2027-01-04', empty)).toBeNull();
    expect(getMissedDayRecovery('2027-01-06', empty)).toBeNull();

    const state = normalizeJournalState({
      completedTasks: { '2027-01-04:python': true },
      dayEntries: {
        '2027-01-06': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          deferredTasks: ['2027-01-04:dsa'],
          updatedAt: '2027-01-06T09:00:00.000Z',
        },
      },
    });

    const rec = getMissedDayRecovery('2027-01-06', state);
    expect(rec).not.toBeNull();
    expect(rec!.missedDaysCount).toBe(1);
    expect(rec!.totalUnfinished).toBe(7); // 8 - 1 completed
    expect(rec!.deferredCount).toBe(1);
    expect(rec!.activeUnfinished).toHaveLength(6);
    expect(state.completedTasks['2027-01-04:dsa']).toBeUndefined(); // NEVER auto-completed!
  });

  it('separates checkbox completion strictly from verified Skill Mastered (4/4) in My Growth', () => {
    const state = normalizeJournalState({
      completedTasks: {
        '2027-01-04:python': true,
        '2027-01-04:exercise': true,
      },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 90,
          chapterMastery: {
            python: { theory: true, practical: true }, // only 2/4
            dsa: { theory: true, practical: true, independent: true, testPassed: true }, // 4/4
          },
          updatedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });

    const v = getMasteryVerificationBreakdown(state);
    expect(v.tasksMarkedComplete).toBe(2);
    expect(v.skillsMastered).toBe(1); // Only DSA (4/4), NOT Python (2/4)!
    expect(v.pythonChaptersMastered).toBe(0);
    expect(v.testsPassed).toBe(1);
  });

  it('builds honest Weekly Learning Review and preserves deferredTasks across sync merge', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-06T10:00:00.000Z',
      completedTasks: {
        '2027-01-04:python': true,
        '2027-01-04:project': true,
      },
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          producedToday: 'day01.py',
          mistakesMade: 'Forgot quotes on string',
          recordedMinutes: 90,
          questionAttempts: { 'python:1': { needsRetry: true, mistake: 'Mixed str and int' } },
          updatedAt: '2027-01-04T18:00:00.000Z',
        },
        '2027-01-06': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          deferredTasks: ['2027-01-04:dsa'],
          updatedAt: '2027-01-06T10:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-06T11:00:00.000Z',
      completedTasks: { '2027-01-04:dsa': true },
      dayEntries: {
        '2027-01-06': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          deferredTasks: ['2027-01-04:blender'],
          updatedAt: '2027-01-06T11:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    // Completed task on remote drops out of deferredTasks automatically!
    expect(merged.dayEntries['2027-01-06'].deferredTasks).toEqual(['2027-01-04:blender']);

    const rev = getWeeklyLearningReview(merged, 1);
    expect(rev.learned).toHaveLength(1);
    expect(rev.built.some((b) => b.includes('day01.py'))).toBe(true);
    expect(rev.mistakes.some((m) => m.includes('Forgot quotes'))).toBe(true);
    expect(rev.mistakes.some((m) => m.includes('Mixed str and int'))).toBe(true);
  });
});
