import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { getChapterMasterySummary, getPreviousDayUnfinished } from '../lib/mastery';
import { normalizeJournalState } from '../lib/storage';

describe('Full 132-Day Curriculum Quality Audit (Part 20)', () => {
  const plans = getAllDayPlans();

  it('covers exactly 132 unique days (Jan 4 – May 15, 2027) at 310 min/day with no duplicate themes', () => {
    expect(plans).toHaveLength(132);
    expect(plans[0].date).toBe('2027-01-04');
    expect(plans[131].date).toBe('2027-05-15');

    const themes = new Set<string>();
    for (const p of plans) {
      expect(p.totalPlannedMinutes).toBe(310);
      expect(p.theme.length).toBeGreaterThan(8);
      expect(themes.has(p.theme)).toBe(false);
      themes.add(p.theme);
    }
  });

  it('starts Day 1 directly in Python Basics with NO installation or venv setup steps', () => {
    const d1 = plans[0];
    const lesson1 = buildTeacherLesson(d1, null);
    const joined = [
      d1.theme,
      d1.objective,
      ...lesson1.followAlongSteps,
      lesson1.missionPlain,
    ]
      .join(' ')
      .toLowerCase();

    expect(joined).not.toContain('python -m venv');
    expect(joined).not.toContain('python --version');
    expect(joined).toContain('day01.py');
    expect(joined).toContain('variable');
  });

  it('audits all 6 ranges: Day 1–7, 8–28, 29–56, 57–87, 88–117, and 118–132', () => {
    const ranges: [number, number][] = [
      [1, 7],
      [8, 28],
      [29, 56],
      [57, 87],
      [88, 117],
      [118, 132],
    ];

    for (const [start, end] of ranges) {
      for (let day = start; day <= end; day++) {
        const plan = plans[day - 1];
        const prev = day > 1 ? plans[day - 2] : null;
        const lesson = buildTeacherLesson(plan, prev);
        const cards = buildSubjectMissionCards(plan, prev, lesson);

        expect(cards).toHaveLength(6);
        expect(cards[0].chapter.length).toBeGreaterThan(3);
        expect(cards[0].learnLinks[0].url).toMatch(/^https:\/\//);
        expect(cards[0].practiceLinks[0].url).toMatch(/^https:\/\//);
        expect(cards[1].workedExample?.text.length).toBeGreaterThan(15);
        expect(cards[2].runAndTest?.runCmd.length).toBeGreaterThan(4);
        expect(cards[3].englishDetail?.vocabItems).toHaveLength(5);
        expect(cards[3].englishDetail?.spokenSentences).toHaveLength(5);
        expect(cards[4].steps.length).toBeGreaterThanOrEqual(3);
        expect(cards[5].extraTip).toContain('git ');
      }
    }
  });

  it('enforces honest 4-part chapter mastery rules (watching alone never completes a chapter)', () => {
    expect(getChapterMasterySummary(undefined).status).toBe('Not started');
    expect(getChapterMasterySummary({ theory: true }).status).toBe('In progress');
    expect(
      getChapterMasterySummary({ theory: true, practical: true, independent: true }).status
    ).toBe('Needs revision');
    expect(
      getChapterMasterySummary({
        theory: true,
        practical: true,
        independent: true,
        testPassed: true,
      }).status
    ).toBe('Completed');
  });

  it('surfaces unfinished tasks from yesterday without hiding them or triggering falsely on untouched days', () => {
    const empty = normalizeJournalState(null);
    expect(getPreviousDayUnfinished('2027-01-05', empty)).toBeNull();

    const partial = normalizeJournalState({
      ...empty,
      completedTasks: { '2027-01-04:python': true },
    });
    const carry = getPreviousDayUnfinished('2027-01-05', partial);
    expect(carry).not.toBeNull();
    expect(carry!.prevDayNumber).toBe(1);
    expect(carry!.unfinishedTasks.length).toBe(7);

    // Day 1 has no previous day
    expect(getPreviousDayUnfinished('2027-01-04', partial)).toBeNull();
  });

  it('preserves chapterMastery inside DayEntry during JSON restore', () => {
    const restored = normalizeJournalState({
      dayEntries: {
        '2027-01-04': {
          notes: 'Variables click now!',
          reflection: '',
          recordedMinutes: 90,
          chapterMastery: {
            python: { theory: true, practical: true, independent: true, testPassed: true },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });
    expect(restored.dayEntries['2027-01-04'].chapterMastery?.python?.testPassed).toBe(true);
    expect(restored.dayEntries['2027-01-04'].notes).toBe('Variables click now!');
  });
});
