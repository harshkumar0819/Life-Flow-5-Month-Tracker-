import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';

describe('Complete Teacher-Guided Curriculum (All 132 days + key anchor days)', () => {
  it('generates 6 complete cards covering all 8 task IDs, chapters, separated Learn/Practice links, and 310 min on every day', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const lesson = buildTeacherLesson(plan, prev);
      const cards = buildSubjectMissionCards(plan, prev, lesson);

      expect(cards).toHaveLength(6);
      expect(cards.reduce((s, c) => s + c.plannedMinutes, 0)).toBe(310);

      const seenSuffixes = new Set<string>();
      for (const c of cards) {
        expect(c.chapter.length).toBeGreaterThan(3);
        expect(c.timeBreakdown.length).toBeGreaterThan(8);
        expect(c.whatLearn.length).toBeGreaterThan(15);
        expect(c.whyLearn.length).toBeGreaterThan(15);
        expect(c.learnLinks.length).toBeGreaterThanOrEqual(1);
        expect(c.practiceLinks.length).toBeGreaterThanOrEqual(1);
        for (const w of [...c.learnLinks, ...c.practiceLinks]) {
          expect(w.url).toMatch(/^https:\/\//);
          expect(w.section.length).toBeGreaterThan(4);
          expect(w.costNote.length).toBeGreaterThan(3);
        }
        expect(c.steps.length).toBeGreaterThanOrEqual(3);
        expect(c.createOrPractise.length).toBeGreaterThan(15);
        expect(c.expectedResult.length).toBeGreaterThan(15);
        expect(c.testYourself.length).toBeGreaterThan(15);

        for (const suf of c.taskSuffixes) {
          expect(seenSuffixes.has(suf)).toBe(false);
          seenSuffixes.add(suf);
        }
      }
      expect(seenSuffixes.size).toBe(8);

      // Python card: starter code + 3 understanding questions
      expect(cards[0].starterCode?.length).toBeGreaterThan(20);
      expect(cards[0].understandingQuestions).toHaveLength(3);

      // DSA card: worked example + complexity
      expect(cards[1].workedExample?.text.length).toBeGreaterThan(20);
      expect(cards[1].workedExample?.complexity.length).toBeGreaterThan(10);

      // Project card: run & test commands
      expect(cards[2].runAndTest?.runCmd.length).toBeGreaterThan(5);
      expect(cards[2].runAndTest?.testHow.length).toBeGreaterThan(15);

      // English card: 5 vocab with meanings & examples + 5 spoken sentences + grammar + correction
      expect(cards[3].englishDetail?.vocabItems).toHaveLength(5);
      for (const v of cards[3].englishDetail!.vocabItems) {
        expect(v.meaning.length).toBeGreaterThan(4);
        expect(v.example.length).toBeGreaterThan(10);
      }
      expect(cards[3].englishDetail?.spokenSentences).toHaveLength(5);
      expect(cards[3].englishDetail?.grammarExercise.length).toBeGreaterThan(15);
      expect(cards[3].extraTip).toContain('Correction:');
    }
  });

  it('audits anchor days: Day 1, 7, 28, 56, 87, 117, and 132', () => {
    const plans = getAllDayPlans();
    const anchorIndices = [0, 6, 27, 55, 86, 116, 131];
    const chaptersSeen = new Set<string>();

    for (const idx of anchorIndices) {
      const plan = plans[idx];
      const prev = idx > 0 ? plans[idx - 1] : null;
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));

      expect(cards[0].chapter.length).toBeGreaterThan(4);
      chaptersSeen.add(`${plan.dayNumber}:${cards[0].chapter}`);
      expect(cards[5].extraTip).toContain(plan.dayNumber === 1 ? 'git init' : 'git push');
    }

    // Day 1 exact beginner check
    const c1 = buildSubjectMissionCards(plans[0], null, buildTeacherLesson(plans[0], null));
    expect(c1[0].chapter).toBe('Python Fundamentals');
    expect(c1[0].starterCode).toContain('name =');
    expect(c1[0].starterCode).toContain('age =');
    expect(c1[0].starterCode).toContain('college =');

    // Day 132 final check
    const c132 = buildSubjectMissionCards(
      plans[131],
      plans[130],
      buildTeacherLesson(plans[131], plans[130])
    );
    expect(c132[0].starterCode).toContain('RAG');
    expect(chaptersSeen.size).toBe(7);
  });
});
