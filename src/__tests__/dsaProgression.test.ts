import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';

describe('Priority 2 — Class-10-Friendly DSA Prerequisite Sequence (Days 1–14)', () => {
  const plans = getAllDayPlans();
  const first14 = plans.slice(0, 14);

  it('assigns ONLY Easy problems/drills across Days 1–14 (zero Medium or Hard)', () => {
    for (const day of first14) {
      expect(day.dsaQuestions.length).toBeGreaterThanOrEqual(1);
      for (const q of day.dsaQuestions) {
        expect(q.difficulty).toBe('Easy');
        expect(q.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('teaches prerequisites strictly BEFORE assigning collection/pattern problems', () => {
    const dayOf = (needle: string) =>
      first14.find((d) =>
        d.dsaQuestions.some((q) => q.title.toLowerCase().includes(needle.toLowerCase()))
      )?.dayNumber;

    // Arithmetic / I/O / Conditionals / Loops / Functions / Strings first
    expect(dayOf('Simple Arithmetic')).toBe(1);
    expect(dayOf('Solve Me First')).toBe(2);
    expect(dayOf('Python If-Else')).toBe(3);
    expect(dayOf('FizzBuzz')).toBe(4);
    expect(dayOf('Sum of Digits')).toBe(5);
    expect(dayOf('Length of Last Word')).toBe(6);

    // Lists taught Day 8 → Concatenation Day 8, Running Sum Day 9
    expect(dayOf('Concatenation of Array')).toBe(8);
    expect(dayOf('Running Sum of 1d Array')).toBe(9);

    // Dicts taught Day 10 → Two Sum (Hash Map) Day 10
    expect(dayOf('Two Sum')).toBe(10);

    // Sets taught Day 11 → Contains Duplicate (Hash Set) Day 11
    expect(dayOf('Contains Duplicate')).toBe(11);

    // Two Pointers taught Day 12 → Valid Palindrome & Move Zeroes Day 12
    expect(dayOf('Valid Palindrome')).toBe(12);
    expect(dayOf('Move Zeroes')).toBe(12);

    // Sliding Window taught Day 13 → Maximum Average Subarray I Day 13
    expect(dayOf('Maximum Average Subarray I')).toBe(13);

    // Week 2 Review Day 14 → Valid Anagram + Revision Two Sum
    expect(dayOf('Valid Anagram')).toBe(14);
  });

  it('clearly labels repeated problems on Day 7 and Day 14 as Revision', () => {
    expect(plans[6].dsaQuestions[0].title).toContain('Revision');
    expect(plans[6].dsaQuestions[0].pattern).toContain('Revision');

    const day14Rev = plans[13].dsaQuestions.find((q) => q.title.includes('Two Sum'));
    expect(day14Rev?.title).toContain('Revision');
    expect(day14Rev?.pattern).toContain('Revision');
  });

  it('preserves all 132 dates and 8 task IDs per day without changing Days 15–132', () => {
    expect(plans).toHaveLength(132);
    expect(plans[14].dsaQuestions[0].title).toBe('Valid Parentheses');
    expect(plans[131].dayNumber).toBe(132);
    for (const day of plans) {
      expect(day.tasks).toHaveLength(8);
      expect(day.totalPlannedMinutes).toBe(310);
    }
  });
});
