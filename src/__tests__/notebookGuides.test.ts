import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { NOTEBOOK_CHECKLIST_ITEMS } from '../data/curriculum/notebookGuides';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { createEmptyDayEntry, createInitialState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Physical Notebook Guides & Checklist (All 132 Days × 6 Subjects)', () => {
  const plans = getAllDayPlans();

  it('provides complete subject-specific notebook guides for all 792 daily lessons', () => {
    expect(plans).toHaveLength(132);
    expect(NOTEBOOK_CHECKLIST_ITEMS).toHaveLength(6);

    let total = 0;
    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));

      expect(cards).toHaveLength(6);
      expect(plan.totalPlannedMinutes).toBe(310);

      for (const card of cards) {
        const ng = card.notebookGuide;
        expect(ng, `Day ${plan.dayNumber} ${card.subject} missing notebookGuide`).toBeDefined();
        expect(ng.rememberThis.trim().length).toBeGreaterThan(15);
        expect(ng.myOwnExample.trim().length).toBeGreaterThan(15);
        expect(ng.rememberThis).not.toContain('undefined');
        expect(ng.myOwnExample).not.toContain('undefined');
        expect(ng.realLifeExample.trim().length).toBeGreaterThan(15);
        expect(ng.mustWrite.length).toBeGreaterThanOrEqual(4);
        expect(ng.understand.length).toBeGreaterThanOrEqual(2);
        expect(ng.practice.length).toBeGreaterThanOrEqual(2);
        expect(ng.remember.length).toBeGreaterThanOrEqual(2);
        expect(ng.interviewPoint?.trim().length).toBeGreaterThan(15);
        expect(ng.practiceQAs?.length).toBeGreaterThanOrEqual(2);
        expect(ng.practice.join(' ')).not.toContain('*Answer:*');
        expect(ng.mustWrite.join(' ')).not.toContain('Copy the short snippet from');

        for (const sec of ng.sections) {
          expect(sec.heading.trim().length).toBeGreaterThan(3);
          expect(sec.content.trim().length, `Empty section ${sec.heading} on Day ${plan.dayNumber} ${card.subject}`).toBeGreaterThanOrEqual(1);
          expect(sec.content).not.toContain('undefined');
          expect(sec.content).not.toContain('[object Object]');
        }

        total += 1;
      }

      const [py, dsa, proj, eng, bl, rev] = cards;
      if (plan.dayNumber <= 35 || (plan.dayNumber >= 88 && plan.dayNumber <= 94)) {
        expect(py.notebookGuide.formatLabel).toBe('Python Notes');
        expect(py.notebookGuide.sections).toHaveLength(10);
      } else {
        expect(py.notebookGuide.formatLabel).toBe('SQL & Backend Notes');
        expect(py.notebookGuide.sections).toHaveLength(10);
      }

      expect(dsa.notebookGuide.formatLabel).toBe('DSA Notes');
      expect(dsa.notebookGuide.sections).toHaveLength(10);
      expect(dsa.notebookGuide.sections[5].heading).toContain('Dry run');
      expect(dsa.notebookGuide.dryRunTable?.headers.length).toBeGreaterThanOrEqual(3);
      expect(dsa.notebookGuide.dryRunTable?.rows.length).toBeGreaterThanOrEqual(2);
      expect(dsa.notebookGuide.dryRunTable?.rows[0]?.[1]).not.toBe('First item');
      const dsaTitleLower = (plan.dsaQuestions[0]?.title ?? '').toLowerCase();
      if (!dsaTitleLower.includes('palindrome')) {
        expect(JSON.stringify(dsa.notebookGuide.dryRunTable?.rows)).not.toContain('(r)');
      }
      if (!dsaTitleLower.includes('two sum')) {
        expect(JSON.stringify(dsa.notebookGuide.dryRunTable?.headers)).not.toContain('need (9-num)');
      }
      expect(
        py.notebookGuide.realLifeExample,
        `Generic analogy on Day ${plan.dayNumber}: ${plan.theme}`
      ).not.toContain('Like learning one small tool at a time in a workshop');

      expect(proj.notebookGuide.formatLabel).toBe('SQL & Backend Notes');
      expect(proj.notebookGuide.sections).toHaveLength(10);

      expect(eng.notebookGuide.formatLabel).toBe('English Notes');
      expect(eng.notebookGuide.sections).toHaveLength(6);

      expect(bl.notebookGuide.formatLabel).toBe('Blender Notes');
      expect(bl.notebookGuide.sections).toHaveLength(7);
      expect(bl.notebookGuide.sections[3].heading).toContain('Shortcut');

      expect(rev.notebookGuide.formatLabel).toBe('Revision & GitHub Notes');
      expect(rev.notebookGuide.sections).toHaveLength(6);
    }

    expect(total).toBe(792);
  });

  it('syncs notebook checklist checking and unchecking cleanly across devices', () => {
    const t1 = '2027-01-04T09:00:00.000Z';
    const t2 = '2027-01-04T10:00:00.000Z';

    const local = createInitialState();
    local.updatedAt = t1;
    local.dayEntries['2027-01-04'] = {
      ...createEmptyDayEntry(),
      notebookChecklist: {
        python: { definition: true, example: true },
      },
      updatedAt: t1,
    };
    local.syncMeta = {
      boolToggles: {
        'nb:2027-01-04:python:definition': t1,
        'nb:2027-01-04:python:example': t1,
      },
    };

    const remote = createInitialState();
    remote.updatedAt = t2;
    remote.dayEntries['2027-01-04'] = {
      ...createEmptyDayEntry(),
      notebookChecklist: {
        python: { definition: true, ownExample: true }, // example unchecked!
      },
      updatedAt: t2,
    };
    remote.syncMeta = {
      boolToggles: {
        'nb:2027-01-04:python:definition': t1,
        'nb:2027-01-04:python:example': t2, // newer uncheck
        'nb:2027-01-04:python:ownExample': t2,
      },
    };

    const { merged } = mergeJournalStates(local, remote);
    const pyNotes = merged.dayEntries['2027-01-04'].notebookChecklist?.python;
    expect(pyNotes?.definition).toBe(true);
    expect(pyNotes?.example).toBeUndefined();
    expect(pyNotes?.ownExample).toBe(true);
  });
});
