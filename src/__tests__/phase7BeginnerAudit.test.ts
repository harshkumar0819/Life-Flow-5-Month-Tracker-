import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { CONCEPT_GLOSSARY } from '../data/curriculum/glossary';
import { getDsaWorkedGuide } from '../data/curriculum/richContent';
import { getBeginnerWalkthrough } from '../data/curriculum/teacher';

describe('Phase 7 — Beginner Learning Quality Audit Fixes (Days 1–132)', () => {
  const plans = getAllDayPlans();

  it('gives every DSA item across all 132 days a real topic-matched approach & worked example (zero generic fallback)', () => {
    const genericFallback = 'Input: [2, 4, 6] → Trace each step on paper';
    const hits: string[] = [];

    for (const plan of plans) {
      for (const item of plan.dsaQuestions) {
        const guide = getDsaWorkedGuide(plan.dayNumber, item, plan.dsaQuestions.length);
        if (guide.workedExample.includes(genericFallback)) {
          hits.push(`Day ${plan.dayNumber}: ${item.title} (${item.pattern})`);
        }
        expect(guide.simpleExplanation.trim().length).toBeGreaterThan(25);
        expect(guide.workedExample.trim().length).toBeGreaterThan(30);
        expect(guide.complexity.trim().length).toBeGreaterThan(10);
      }
    }

    expect(hits, `DSA items still hitting generic fallback:\n${hits.join('\n')}`).toEqual([]);
  });

  it('includes plain-English glossary definitions for all 15 previously missing technical terms', () => {
    const required = [
      'union-find',
      'dijkstra',
      'kadane',
      'mvcc',
      'pgvector',
      'bola',
      'idor',
      'cors',
      'wsgi',
      'asgi',
      'dto',
      'cte',
      'dag',
      'ttl',
      'gil',
    ];

    const byTerm = new Map(CONCEPT_GLOSSARY.map((entry) => [entry.term.toLowerCase(), entry]));

    for (const term of required) {
      const entry = byTerm.get(term);
      expect(entry, `Missing glossary entry: ${term}`).toBeDefined();
      expect(entry!.simpleMeaning.trim().length).toBeGreaterThan(25);
      expect(entry!.whyImportant.trim().length).toBeGreaterThan(15);
      expect(entry!.realProjectUse.trim().length).toBeGreaterThan(15);
    }
  });

  it('expands acronyms inline on previously dense walkthrough days (57, 76, 79, 112, 121, 126–129)', () => {
    const checks: Array<[number, string]> = [
      [57, 'Asynchronous Server Gateway Interface'],
      [76, 'Role-Based Access Control'],
      [79, 'Cross-Origin Resource Sharing'],
      [112, 'GitHub Container Registry'],
      [121, 'role & permission checks'],
      [126, 'Time To Live'],
      [127, 'Queries Per Second'],
      [128, 'Multi-Version Concurrency Control'],
      [129, 'Global Interpreter Lock'],
    ];

    for (const [day, expectedPhrase] of checks) {
      const w = getBeginnerWalkthrough(day);
      expect(w, `Missing walkthrough for Day ${day}`).toBeDefined();
      const text = `${w!.what} ${w!.how}`;
      expect(text, `Day ${day} missing explanation "${expectedPhrase}"`).toContain(expectedPhrase);
    }
  });

  it('ensures every project assignment across Days 1–132 is concrete and beginner-actionable', () => {
    for (const plan of plans) {
      expect(
        plan.projectAssignment.trim().length,
        `Day ${plan.dayNumber} projectAssignment too brief: "${plan.projectAssignment}"`,
      ).toBeGreaterThanOrEqual(55);
    }

    expect(plans[62].projectAssignment).toContain('Swagger UI');
    expect(plans[69].projectAssignment).toContain('selectinload()');
    expect(plans[100].projectAssignment).toContain('docker images');
    expect(plans[114].projectAssignment).toContain('p50 (ms) | p95 (ms)');
  });

  it('preserves the 132-day schedule, dates, 310-minute daily budget, and 8 tasks/day', () => {
    expect(plans).toHaveLength(132);
    expect(plans[0].date).toBe('2027-01-04');
    expect(plans[131].date).toBe('2027-05-15');

    for (const plan of plans) {
      expect(plan.tasks).toHaveLength(8);
      const totalMinutes = plan.tasks.reduce((sum, task) => sum + task.plannedMinutes, 0);
      expect(totalMinutes, `Day ${plan.dayNumber} total minutes changed`).toBe(310);
      expect(plan.totalPlannedMinutes).toBe(310);
    }
  });
});
