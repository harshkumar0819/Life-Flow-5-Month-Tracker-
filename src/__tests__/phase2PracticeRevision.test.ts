import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import {
  getDailyPracticeQuestions,
  getSpacedRevisionItems,
} from '../data/curriculum/practiceQuestions';
import { getThreeUnderstandingQuestions } from '../data/curriculum/richContent';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Phase 2 — Practice Questions (396 Q&As) & Spaced Revision (-3/-7/-14d)', () => {
  const plans = getAllDayPlans();

  it('provides 3 unique topic-specific questions with hint, answer & verify for ALL 132 days (zero filler)', () => {
    expect(plans).toHaveLength(132);
    const seenQuestions = new Set<string>();

    for (const plan of plans) {
      const qs = getDailyPracticeQuestions(plan.dayNumber);
      expect(qs, `Day ${plan.dayNumber} must have 3 questions`).toHaveLength(3);

      for (const item of qs) {
        expect(item.q.trim().length).toBeGreaterThan(15);
        expect(item.hint.trim().length).toBeGreaterThan(6);
        expect(item.answer.trim().length).toBeGreaterThan(15);
        expect(item.verify.trim().length).toBeGreaterThan(10);

        // Zero old generic filler templates
        expect(item.q).not.toContain('What is one mistake a beginner might make with today');
        expect(item.q).not.toContain('Where would this concept actually show up inside your current monthly project');
        expect(item.q).not.toContain('In one simple sentence, what problem does "');

        expect(seenQuestions.has(item.q), `Duplicate Q on Day ${plan.dayNumber}: ${item.q}`).toBe(false);
        seenQuestions.add(item.q);
      }

      const three = getThreeUnderstandingQuestions(plan);
      expect(three).toHaveLength(3);
      expect(three).toEqual(qs.map((i) => i.q));
    }

    expect(seenQuestions.size).toBe(396);
  });

  it('generates spaced revision strictly from 3, 7, and 14 days ago without inventing Day 0', () => {
    expect(getSpacedRevisionItems(1, plans)).toHaveLength(0);
    expect(getSpacedRevisionItems(3, plans)).toHaveLength(0);

    const day4 = getSpacedRevisionItems(4, plans);
    expect(day4.map((i) => i.sourceDayNumber)).toEqual([1]);

    const day8 = getSpacedRevisionItems(8, plans);
    expect(day8.map((i) => i.sourceDayNumber)).toEqual([5, 1]);

    const day15 = getSpacedRevisionItems(15, plans);
    expect(day15.map((i) => i.key)).toEqual(['d-3', 'd-7', 'd-14']);
    expect(day15.map((i) => i.sourceDayNumber)).toEqual([12, 8, 1]);

    const day132 = getSpacedRevisionItems(132, plans);
    expect(day132.map((i) => i.sourceDayNumber)).toEqual([129, 125, 118]);
    for (const item of day132) {
      expect(item.sourceQuestion.hint.length).toBeGreaterThan(5);
      expect(item.sourceQuestion.answer.length).toBeGreaterThan(10);
      expect(item.sourceQuestion.verify.length).toBeGreaterThan(10);
    }
  });

  it('keeps legacy saved data without questionAttempts/spacedRevisions clean and intact', () => {
    const legacy = normalizeJournalState({
      updatedAt: '2027-01-18T10:00:00.000Z',
      completedTasks: { '2027-01-18:python': true },
      dayEntries: {
        '2027-01-18': {
          notes: 'Legacy entry',
          reflection: '',
          recordedMinutes: 60,
          updatedAt: '2027-01-18T10:00:00.000Z',
        },
      },
    });

    expect(legacy.dayEntries['2027-01-18'].notes).toBe('Legacy entry');
    expect(legacy.dayEntries['2027-01-18'].questionAttempts).toBeUndefined();
    expect(legacy.dayEntries['2027-01-18'].spacedRevisions).toBeUndefined();
  });

  it('merges questionAttempts and spacedRevisions cleanly across offline devices', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-18T10:00:00.000Z',
      dayEntries: {
        '2027-01-18': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          questionAttempts: {
            'python:0': { needsRetry: true, mistake: 'Confused list vs tuple' },
          },
          spacedRevisions: {
            'd-3': { done: true },
            'd-7': { needsRetry: true, note: 'Re-read hash collision' },
          },
          updatedAt: '2027-01-18T10:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-18T11:00:00.000Z',
      dayEntries: {
        '2027-01-18': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          questionAttempts: {
            'python:2': { needsRetry: true, mistake: 'Forgot base case' },
          },
          spacedRevisions: {
            'd-7': { done: true },
            'd-14': { done: true, note: 'Solved cold!' },
          },
          updatedAt: '2027-01-18T11:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    const e = merged.dayEntries['2027-01-18'];
    expect(e.questionAttempts?.['python:0']).toEqual({
      needsRetry: true,
      mistake: 'Confused list vs tuple',
    });
    expect(e.questionAttempts?.['python:2']).toEqual({
      needsRetry: true,
      mistake: 'Forgot base case',
    });
    expect(e.spacedRevisions?.['d-3']).toEqual({ done: true });
    expect(e.spacedRevisions?.['d-7']).toEqual({
      done: true,
      needsRetry: true,
      note: 'Re-read hash collision',
    });
    expect(e.spacedRevisions?.['d-14']).toEqual({
      done: true,
      note: 'Solved cold!',
    });
  });
});
