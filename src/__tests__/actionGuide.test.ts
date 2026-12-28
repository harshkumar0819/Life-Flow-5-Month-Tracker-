import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';

describe('Simple 7-Step Action Guide (All 132 Days × 6 Subjects)', () => {
  const plans = getAllDayPlans();

  it('populates complete, clean 7-step action guides for all 792 daily subject cards', () => {
    expect(plans).toHaveLength(132);
    let count = 0;

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prevPlan = i > 0 ? plans[i - 1] : null;
      const lesson = buildTeacherLesson(plan, prevPlan);
      const cards = buildSubjectMissionCards(plan, prevPlan, lesson);

      expect(cards).toHaveLength(6);
      expect(plan.totalPlannedMinutes).toBe(310);

      for (const card of cards) {
        const g = card.actionGuide;
        expect(g, `Day ${plan.dayNumber} ${card.subject} missing actionGuide`).toBeDefined();

        const fields = [
          g.whatLearning,
          g.whatNeed,
          g.doFirst,
          g.doNext,
          g.tryYourself,
          g.checkResult,
          g.finishLabel,
        ];

        for (const text of fields) {
          expect(text.trim().length, `Empty field on Day ${plan.dayNumber} ${card.subject}`).toBeGreaterThan(8);
          expect(text).not.toContain('undefined');
          expect(text).not.toContain('[object Object]');
        }
        count += 1;
      }

      // Subject-specific checks
      const [py, dsa, proj, eng, bl, rev] = cards;
      expect(py.actionGuide.whatNeed).toContain('VS Code');
      expect(dsa.actionGuide.doFirst).toContain('Read the pattern rule:');
      expect(dsa.actionGuide.doNext).toContain('Trace 1 small example on paper:');
      expect(proj.actionGuide.whatNeed).toContain('VS Code');
      expect(proj.actionGuide.tryYourself).toContain('Run ');
      expect(eng.actionGuide.doFirst).toMatch(/^(Listen|Write) \(10 min\):/);
      expect(eng.actionGuide.doNext).toContain('Learn these 5 words aloud:');
      expect(bl.actionGuide.doFirst).toContain('Open Blender');
      expect(bl.actionGuide.doNext).toContain('Select tool');
      expect(bl.actionGuide.whatLearning).not.toContain('..');
      expect(py.actionGuide.whatNeed.toLowerCase()).not.toContain('(free) (free)');
      expect(proj.actionGuide.doFirst).not.toContain('(Open your project folder');
      expect(rev.actionGuide.tryYourself).toContain('git status');
    }

    expect(count).toBe(792);
  });

  it('gives concrete, beginner-friendly 7-step guides on anchor days 1, 2, 3, 30, 60, 90, and 132', () => {
    const anchorDays = [1, 2, 3, 30, 60, 90, 132];

    for (const dayNum of anchorDays) {
      const plan = plans[dayNum - 1];
      const prevPlan = dayNum > 1 ? plans[dayNum - 2] : null;
      const lesson = buildTeacherLesson(plan, prevPlan);
      const cards = buildSubjectMissionCards(plan, prevPlan, lesson);

      expect(cards).toHaveLength(6);
      expect(cards.reduce((sum, c) => sum + c.plannedMinutes, 0)).toBe(310);

      for (const c of cards) {
        expect(c.actionGuide.finishLabel).toMatch(/^Mark .+ Complete$/);
      }
    }

    // Extra crisp Day 1 Python check
    const day1Py = buildSubjectMissionCards(
      plans[0],
      null,
      buildTeacherLesson(plans[0], null)
    )[0];
    expect(day1Py.actionGuide.doFirst).toContain('day01.py');
    expect(day1Py.actionGuide.doNext).toContain('print("Hello World")');
    expect(day1Py.actionGuide.tryYourself.toLowerCase()).toContain('name');

    // Day 60 LRU Cache must show real LRU trace (not Two Sum hash map example!)
    const day60Dsa = buildSubjectMissionCards(
      plans[59],
      plans[58],
      buildTeacherLesson(plans[59], plans[58])
    )[1];
    expect(day60Dsa.actionGuide.doNext).toContain('LRU Cache (capacity 2)');
    expect(day60Dsa.actionGuide.checkResult).toContain('O(1)');
  });
});
