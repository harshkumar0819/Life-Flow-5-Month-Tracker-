import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getRichBlenderLesson } from '../data/curriculum/blender';
import { getRichEnglishLesson } from '../data/curriculum/english';
import { getDailyPracticeQuestions, getSpacedRevisionItems } from '../data/curriculum/practiceQuestions';
import { getProjectDbSpec } from '../data/curriculum/projectDbChanges';
import { DAY_STARTER_EXAMPLES } from '../data/curriculum/starterExamples';
import { STARTER_EXAMPLE_META } from '../data/curriculum/starterMeta';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson, getBeginnerWalkthrough } from '../data/curriculum/teacher';

describe('Phase 4 — Complete Beginner Teaching Quality & Final Audit (Days 1–132)', () => {
  const plans = getAllDayPlans();

  it('provides unique Class-10-simple walkthroughs (what/why/how/example/mistake) for Days 4–132', () => {
    expect(plans).toHaveLength(132);
    const seenWhat = new Set<string>();

    for (let day = 4; day <= 132; day++) {
      const w = getBeginnerWalkthrough(day);
      expect(w, `Missing walkthrough for Day ${day}`).toBeDefined();
      expect(w!.what.trim().length).toBeGreaterThan(20);
      expect(w!.why.trim().length).toBeGreaterThan(15);
      expect(w!.how.trim().length).toBeGreaterThan(20);
      expect(w!.example.trim().length).toBeGreaterThan(12);
      expect(w!.commonMistake.trim().length).toBeGreaterThan(15);
      expect(seenWhat.has(w!.what), `Duplicate walkthrough on Day ${day}`).toBe(false);
      seenWhat.add(w!.what);

      const lesson = buildTeacherLesson(plans[day - 1], plans[day - 2]);
      expect(lesson.theoryParagraphs.join(' ')).toContain('What is this?');
      expect(lesson.theoryParagraphs.join(' ')).toContain('Common mistake to avoid:');
    }

    expect(seenWhat.size).toBe(129);
  });

  it('validates all 53 starter examples have metadata and clean raw SQL/JSON/YAML syntax', () => {
    const snippetKeys = Object.keys(DAY_STARTER_EXAMPLES).map(Number).sort((a, b) => a - b);
    const metaKeys = Object.keys(STARTER_EXAMPLE_META).map(Number).sort((a, b) => a - b);
    expect(snippetKeys).toHaveLength(53);
    expect(metaKeys).toEqual(snippetKeys);

    for (const day of snippetKeys) {
      const m = STARTER_EXAMPLE_META[day];
      expect(m.fileType.trim().length).toBeGreaterThan(3);
      expect(m.runEnv.trim().length).toBeGreaterThan(5);
      expect(m.expected.trim().length).toBeGreaterThan(4);
      expect(m.tryIt.trim().length).toBeGreaterThan(10);
    }

    // Raw SQL, JSON, and YAML snippets contain zero invalid # comment headers
    for (const day of [69, 105, 110, 112]) {
      expect(DAY_STARTER_EXAMPLES[day].trimStart().startsWith('#')).toBe(false);
    }
    // Day 105 IAM JSON parses cleanly!
    const iamParsed = JSON.parse(DAY_STARTER_EXAMPLES[105]);
    expect(iamParsed.Version).toBe('2012-10-17');
    expect(Array.isArray(iamParsed.Statement)).toBe(true);
  });

  it('marks Day 116 & Day 131 2nd Medium DSA problems optional while keeping task IDs & both problems', () => {
    for (const dayNum of [116, 131]) {
      const plan = plans[dayNum - 1];
      expect(plan.dsaQuestions).toHaveLength(2);
      expect(plan.dsaQuestions[1].title).toContain('Optional if > 60 min');
      expect(plan.dsaQuestions[1].title).toContain('Revision — Solve Cold');
      expect(plan.tasks).toHaveLength(8);
    }
  });

  it('audits all 132 days across all 6 subjects for valid HTTPS links, Q&As, spaced rev, English, Blender & DB notes', () => {
    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));

      expect(cards).toHaveLength(6);
      expect(plan.tasks).toHaveLength(8);
      expect(plan.totalPlannedMinutes).toBe(310);

      for (const card of cards) {
        expect(card.chapterLabel).toMatch(/^Ch\. \d+ · /);
        expect(card.learnLinks.length).toBeGreaterThanOrEqual(1);
        expect(card.practiceLinks.length).toBeGreaterThanOrEqual(1);
        for (const l of [...card.learnLinks, ...card.practiceLinks]) {
          expect(l.url).toMatch(/^https:\/\//);
          expect(l.section.trim().length).toBeGreaterThan(4);
        }
      }

      expect(getDailyPracticeQuestions(plan.dayNumber)).toHaveLength(3);
      if (plan.dayNumber >= 15) {
        expect(getSpacedRevisionItems(plan.dayNumber, plans)).toHaveLength(3);
      }
      expect(getRichEnglishLesson(plan.dayNumber, plan.theme, plan.isSunday, plan.isSaturday).grammarAnswer.length).toBeGreaterThan(10);
      expect(getRichBlenderLesson(plan.dayNumber).settings.length).toBeGreaterThan(10);
      expect(getProjectDbSpec(plan.dayNumber).dbChange.length).toBeGreaterThan(20);
    }
  });
});
