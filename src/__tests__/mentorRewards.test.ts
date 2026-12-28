import { describe, expect, it } from 'vitest';
import { getAllTimeAnalytics, getDailyAnalytics } from '../lib/periodAnalytics';
import { computeRewardsSummary, getDayEarnedXP } from '../lib/rewards';
import { normalizeJournalState } from '../lib/storage';

describe('Personal Study Mentor, Honest Confirmations & Zero-Duplicate Rewards', () => {
  it('starts honestly at 0 XP, Level 1, and 0 earned badges on an empty journal', () => {
    const empty = normalizeJournalState(null);
    const rewards = computeRewardsSummary(empty, '2027-01-04');

    expect(rewards.totalXP).toBe(0);
    expect(rewards.level).toBe(1);
    expect(rewards.earnedBadges).toHaveLength(0);
    expect(getDayEarnedXP('2027-01-04', empty)).toBe(0);
  });

  it('awards +20 XP for completed, +8 XP for partial (NOT counted completed!), and 0 duplicate XP on refresh', () => {
    const state = normalizeJournalState({
      completedTasks: { '2027-01-04:python': true },
      dayEntries: {
        '2027-01-04': {
          notes: 'Variables done!',
          reflection: '',
          recordedMinutes: 90,
          taskConfirmations: {
            '2027-01-04:python': 'completed',
            '2027-01-04:dsa': 'partial',
            '2027-01-04:blender': 'not-completed',
          },
          teacherCheckIns: { python: 'understood', dsa: 'more-practice' },
          outputConfirmed: { python: true },
          mentorReportConfirmed: true,
          chapterMastery: {
            python: { theory: true, practical: true, independent: true, testPassed: true },
          },
          updatedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });

    const daily = getDailyAnalytics(state, '2027-01-04');
    expect(daily.completed).toBe(1);
    expect(daily.partiallyCompleted).toBe(1);
    expect(daily.remaining).toBe(7); // partial is NEVER counted completed!

    const allTime = getAllTimeAnalytics(state, '2027-01-04');
    expect(allTime.completed).toBe(1);
    expect(allTime.partiallyCompleted).toBe(1);

    // 20 (completed) + 8 (partial) + 10 (independent) + 10 (testPassed) + 15 (mentor report) = 63 XP
    expect(getDayEarnedXP('2027-01-04', state)).toBe(63);
    const r1 = computeRewardsSummary(state, '2027-01-04');
    expect(r1.totalXP).toBe(63);
    expect(r1.earnedBadges.some((b) => b.id === 'first-step')).toBe(true);
    expect(r1.earnedBadges.some((b) => b.id === 'daily-finisher')).toBe(false);

    // Simulate page refresh / JSON backup round-trip → MUST remain identical (zero duplicates!)
    const reloaded = normalizeJournalState(JSON.parse(JSON.stringify(state)));
    const r2 = computeRewardsSummary(reloaded, '2027-01-04');
    expect(r2.totalXP).toBe(63);
    expect(r2.earnedBadges.length).toBe(r1.earnedBadges.length);
    expect(reloaded.dayEntries['2027-01-04'].taskConfirmations?.['2027-01-04:dsa']).toBe('partial');
    expect(reloaded.dayEntries['2027-01-04'].teacherCheckIns?.dsa).toBe('more-practice');
    expect(reloaded.dayEntries['2027-01-04'].outputConfirmed?.python).toBe(true);
    expect(reloaded.dayEntries['2027-01-04'].mentorReportConfirmed).toBe(true);
  });

  it('awards assessment, DSA & project completion bonuses strictly from saved records', () => {
    const state = normalizeJournalState({
      dsaProblems: [
        {
          id: 'd1',
          title: 'Two Sum',
          topic: 'Hashing',
          difficulty: 'Easy',
          status: 'Solved',
          date: '2027-01-04',
          mistakes: '',
          revisions: 0,
        },
      ],
      assessments: {
        'daily:2027-01-04': {
          id: 'daily:2027-01-04',
          kind: 'daily',
          label: 'Day 1 Quiz',
          score: 85,
          completedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });
    const r = computeRewardsSummary(state, '2027-01-04');
    expect(r.breakdown.dsaXP).toBe(15);
    expect(r.breakdown.assessmentsXP).toBe(30);
    expect(r.earnedBadges.some((b) => b.id === 'first-test')).toBe(true);
  });
});
