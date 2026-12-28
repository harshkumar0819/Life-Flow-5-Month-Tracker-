import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getDsaWorkedGuide } from '../data/curriculum/richContent';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';

describe('Priority 5 — Complete 132-Day DSA Progression & Difficulty Balancing', () => {
  const plans = getAllDayPlans();

  it('covers all 132 days with zero required Hard spikes and balanced Easy warm-ups', () => {
    expect(plans).toHaveLength(132);

    let easy = 0;
    let medium = 0;
    let hard = 0;

    for (const day of plans) {
      expect(day.dsaQuestions.length).toBeGreaterThanOrEqual(1);
      expect(day.tasks).toHaveLength(8);
      expect(day.totalPlannedMinutes).toBe(310);
      for (const q of day.dsaQuestions) {
        expect(q.url).toMatch(/^https:\/\//);
        if (q.difficulty === 'Easy') easy++;
        else if (q.difficulty === 'Medium') medium++;
        else hard++;
      }
    }

    expect(hard).toBe(0);
    expect(easy).toBeGreaterThanOrEqual(50);
    expect(medium).toBeGreaterThan(0);

    // Month 4 days that previously had Hard spikes now provide optional stretch notes
    for (const dayNum of [90, 91, 101, 113]) {
      const plan = plans[dayNum - 1];
      const guide = getDsaWorkedGuide(dayNum, plan.dsaQuestions[0], plan.dsaQuestions.length);
      expect(guide.stretchChallenge).toContain('Optional Stretch Challenge (Hard)');
    }
  });

  it('labels every repeated problem URL as "Revision — Solve Cold" and never labels first occurrences', () => {
    const seenUrls = new Set<string>();
    let firstCount = 0;
    let revisionCount = 0;

    for (const day of plans) {
      for (const q of day.dsaQuestions) {
        const key = q.url.replace(/\/$/, '').toLowerCase();
        // Personal recap on Day 132 points to NeetCode roadmap, not a specific repeated problem
        if (day.dayNumber === 132) continue;

        if (!seenUrls.has(key)) {
          seenUrls.add(key);
          firstCount++;
          expect(q.title, `Day ${day.dayNumber} first occurrence should NOT be labeled Revision: ${q.title}`).not.toContain('Revision');
          expect(q.pattern, `Day ${day.dayNumber} first occurrence pattern should NOT be labeled Revision`).not.toContain('Revision');
        } else {
          revisionCount++;
          expect(q.title, `Day ${day.dayNumber} repeat MUST say Revision — Solve Cold: ${q.title}`).toContain('Revision — Solve Cold');
          expect(q.pattern, `Day ${day.dayNumber} repeat pattern MUST start with Revision`).toMatch(/^Revision\s*·/);

          const guide = getDsaWorkedGuide(day.dayNumber, q, day.dsaQuestions.length);
          expect(guide.revisionNote).toContain('Revision — Solve Cold');
          expect(guide.revisionNote).toContain('Expected improvement');
        }
      }
    }

    expect(firstCount).toBeGreaterThanOrEqual(90);
    expect(revisionCount).toBeGreaterThanOrEqual(25);
  });

  it('teaches all required core foundations BEFORE problems depending on them', () => {
    const firstDayMatching = (needle: string) => {
      const found = plans.find((d) =>
        d.dsaQuestions.some(
          (q) =>
            q.title.toLowerCase().includes(needle.toLowerCase()) ||
            q.pattern.toLowerCase().includes(needle.toLowerCase())
        )
      );
      return found?.dayNumber ?? 999;
    };

    const bubbleDay = firstDayMatching('bubble sort');
    const selectionDay = firstDayMatching('selection sort');
    const insertionDay = firstDayMatching('insertion sort');
    const hashDay = firstDayMatching('two sum');
    const twoPtrDay = firstDayMatching('valid palindrome');
    const slidingDay = firstDayMatching('maximum average subarray');
    const stackDay = firstDayMatching('valid parentheses');
    const binarySearchDay = firstDayMatching('binary search');
    const treeTraversalDay = firstDayMatching('binary tree inorder traversal');
    const queueDay = firstDayMatching('implement queue using stacks');
    const treeBfsDay = firstDayMatching('level order traversal');
    const graphWarmupDay = firstDayMatching('flood fill');
    const graphMediumDay = firstDayMatching('number of islands');
    const recursionDay = firstDayMatching('fibonacci number');
    const backtrackingDay = firstDayMatching('subsets');
    const dpWarmupDay = firstDayMatching('climbing stairs');
    const dpMediumDay = firstDayMatching('house robber');
    const greedyWarmupDay = firstDayMatching('assign cookies');
    const greedyMediumDay = firstDayMatching('jump game');

    expect(bubbleDay).toBeLessThanOrEqual(16);
    expect(selectionDay).toBeLessThanOrEqual(16);
    expect(insertionDay).toBeLessThanOrEqual(18);
    expect(hashDay).toBe(10);
    expect(twoPtrDay).toBe(12);
    expect(slidingDay).toBe(13);
    expect(stackDay).toBe(15);
    expect(binarySearchDay).toBe(17);

    expect(treeTraversalDay).toBeLessThanOrEqual(43);
    expect(queueDay).toBeLessThanOrEqual(treeBfsDay);
    expect(graphWarmupDay).toBeLessThanOrEqual(graphMediumDay);
    expect(recursionDay).toBeLessThanOrEqual(backtrackingDay);
    expect(dpWarmupDay).toBeLessThan(dpMediumDay);
    expect(greedyWarmupDay).toBeLessThanOrEqual(greedyMediumDay);
  });

  it('surfaces revision guidance on Day 14 & Day 116 even when the repeat is the 2nd problem', () => {
    for (const dayNum of [14, 116]) {
      const plan = plans[dayNum - 1];
      const prev = plans[dayNum - 2];
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));
      expect(cards[1].extraTip).toContain('Revision — Solve Cold');
      expect(cards[1].practiceLinks.length).toBeGreaterThanOrEqual(3);
    }
  });
});
