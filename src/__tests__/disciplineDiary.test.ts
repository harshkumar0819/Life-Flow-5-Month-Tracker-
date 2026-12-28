import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getDayProgress } from '../lib/analytics';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('The Discipline Diary – 2027 (Redesign & Data Safety)', () => {
  it('keeps legacy saved data without futureSelf completely intact', () => {
    const legacy = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      completedTasks: { '2027-01-04:python': true },
      dayEntries: {
        '2027-01-04': {
          notes: 'Day 1 note',
          reflection: 'Calm start',
          recordedMinutes: 90,
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });
    expect(legacy.futureSelf).toBeUndefined();
    expect(legacy.completedTasks['2027-01-04:python']).toBe(true);
    expect(legacy.dayEntries['2027-01-04'].notes).toBe('Day 1 note');
  });

  it('merges My Future Self goal journal cleanly across offline devices without overwriting non-empty text', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-05T10:00:00.000Z',
      futureSelf: {
        whyStudying: 'Build independence through real skills',
        habitsToBuild: 'Start coding before scrolling',
        updatedAt: '2027-01-05T10:00:00.000Z',
      },
    });
    const remote = normalizeJournalState({
      updatedAt: '2027-01-05T11:00:00.000Z',
      futureSelf: {
        careerAmbition: 'Python Backend & AI Engineer',
        progressLetter: 'Keep showing up calmly.',
        updatedAt: '2027-01-05T11:00:00.000Z',
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.futureSelf?.whyStudying).toBe('Build independence through real skills');
    expect(merged.futureSelf?.habitsToBuild).toBe('Start coding before scrolling');
    expect(merged.futureSelf?.careerAmbition).toBe('Python Backend & AI Engineer');
    expect(merged.futureSelf?.progressLetter).toBe('Keep showing up calmly.');
  });

  it('computes honest previous-day comparison across the 132-day schedule', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);
    const state = normalizeJournalState({
      completedTasks: {
        '2027-01-04:python': true,
        '2027-01-04:exercise': true,
        '2027-01-05:python': true,
        '2027-01-05:exercise': true,
        '2027-01-05:dsa': true,
        '2027-01-05:project': true,
      },
    });
    const d1 = getDayProgress('2027-01-04', state).percent;
    const d2 = getDayProgress('2027-01-05', state).percent;
    expect(d1).toBe(25);
    expect(d2).toBe(50);
    expect(d2 - d1).toBe(25);
  });
});
