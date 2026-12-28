import { describe, expect, it } from 'vitest';
import {
  computeReadinessBenchmarks,
  CS_INTERVIEW_PACK,
  DSA_ROADMAP_13,
  FINAL_MONTH_JOB_PREP_ITEMS,
  REALISTIC_SCOPE_MAP,
} from '../data/careerReadiness';
import { getAllDayPlans } from '../data/curriculum';
import { normalizeJournalState } from '../lib/storage';

describe('Career Readiness & Product-Company Prep', () => {
  it('covers 13 DSA topics, realistic scope tiers, CS pack, and job prep checklist', () => {
    expect(REALISTIC_SCOPE_MAP).toHaveLength(3);
    expect(DSA_ROADMAP_13).toHaveLength(13);
    expect(CS_INTERVIEW_PACK.length).toBeGreaterThanOrEqual(12);
    expect(FINAL_MONTH_JOB_PREP_ITEMS.length).toBeGreaterThanOrEqual(10);

    const plans = getAllDayPlans();
    const totalDsaSlots = plans.reduce((s, p) => s + p.dsaQuestions.length, 0);
    expect(totalDsaSlots).toBeGreaterThanOrEqual(132);
  });

  it('computes honest zero progress on empty journal and updates live with real saved work', () => {
    const empty = normalizeJournalState(null);
    const b0 = computeReadinessBenchmarks(empty);
    expect(b0).toHaveLength(10);
    expect(b0.every((b) => b.percent === 0)).toBe(true);

    const active = normalizeJournalState({
      ...empty,
      completedTasks: { '2027-01-04:python': true },
      dsaProblems: [
        {
          id: 'p1',
          title: 'Two Sum',
          topic: 'Hashing',
          difficulty: 'Easy',
          status: 'Solved',
          date: '2027-01-04',
          mistakes: '',
          revisions: 0,
        },
      ],
    });
    const b1 = computeReadinessBenchmarks(active);
    expect(b1.find((b) => b.id === 'py')!.percent).toBeGreaterThan(0);
    expect(b1.find((b) => b.id === 'dsa')!.currentText).toContain('1 logged solved');
  });

  it('preserves cover preferences, jobApplications, and careerChecklist during normalize/restore', () => {
    const hydrated = normalizeJournalState({
      preferences: {
        ownerName: 'Guru',
        dailyLimitMinutes: 330,
        mainGoal: 'Target product companies',
        startDateNote: '4 January 2027',
        targetDateNote: '15 May 2027',
        dailyCommitmentNote: '5h 10m daily',
      },
      careerChecklist: { resume: true },
      jobApplications: [
        {
          id: 'job-1',
          company: 'Example Corp',
          role: 'Python Backend Engineer',
          dateApplied: '2027-05-01',
          status: 'Applied',
        },
      ],
    });
    expect(hydrated.preferences.mainGoal).toBe('Target product companies');
    expect(hydrated.preferences.dailyCommitmentNote).toBe('5h 10m daily');
    expect(hydrated.careerChecklist?.resume).toBe(true);
    expect(hydrated.jobApplications).toHaveLength(1);
    expect(hydrated.jobApplications?.[0].company).toBe('Example Corp');
  });
});
