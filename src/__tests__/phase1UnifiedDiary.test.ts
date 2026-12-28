import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getSubjectChapter, SUBJECT_CHAPTERS } from '../data/curriculum/chapters';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { getChapterMasterySummary } from '../lib/mastery';
import { getDayEarnedXP } from '../lib/rewards';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';
import { SubjectKey } from '../types/journal';

describe('Phase 1 — Unified Daily Teaching Structure & Safe Backward Compatibility', () => {
  const plans = getAllDayPlans();
  const subjects: SubjectKey[] = ['python', 'dsa', 'project', 'english', 'blender', 'revision'];

  it('assigns contiguous, sequential, multi-day chapter numbering independently for all 6 subjects', () => {
    for (const subj of subjects) {
      const ranges = SUBJECT_CHAPTERS[subj];
      expect(ranges.length).toBeGreaterThanOrEqual(5);
      expect(ranges.length).toBeLessThan(20); // meaningfully grouped, NOT 1 chapter per day
      expect(ranges[0].startDay).toBe(1);
      expect(ranges[ranges.length - 1].endDay).toBe(132);

      for (let i = 0; i < ranges.length; i++) {
        expect(ranges[i].number).toBe(i + 1);
        expect(ranges[i].endDay).toBeGreaterThanOrEqual(ranges[i].startDay);
        if (i > 0) {
          expect(ranges[i].startDay).toBe(ranges[i - 1].endDay + 1);
        }
      }

      for (let d = 1; d <= 132; d++) {
        const ch = getSubjectChapter(subj, d);
        expect(ch.label).toBe(`Ch. ${ch.number} · ${ch.title}`);
      }
    }
  });

  it('populates unified Study Index and A–F fields for all 6 subjects across all 132 days', () => {
    expect(plans).toHaveLength(132);

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));

      expect(cards).toHaveLength(6);
      expect(cards.reduce((s, c) => s + c.plannedMinutes, 0)).toBe(310);

      for (const c of cards) {
        expect(c.chapterNumber).toBeGreaterThanOrEqual(1);
        expect(c.chapterLabel).toMatch(/^Ch\. \d+ · /);
        expect(c.topic.trim().length).toBeGreaterThan(2);
        expect(c.objective.trim().length).toBeGreaterThan(10);
        expect(c.notebookWork.trim().length).toBeGreaterThan(10);
        expect(c.practiceQuestions.length).toBeGreaterThanOrEqual(1);
        expect(c.dailyRevision.trim().length).toBeGreaterThan(10);
        expect(c.expectedResult.trim().length).toBeGreaterThan(10);
      }

      // GitHub check shown only where applicable
      expect(cards[0].showGithubCheck).toBe(true); // python
      expect(cards[1].showGithubCheck).toBe(false); // dsa
      expect(cards[2].showGithubCheck).toBe(true); // project
      expect(cards[3].showGithubCheck).toBe(false); // english
      expect(cards[4].showGithubCheck).toBe(false); // blender
      expect(cards[5].showGithubCheck).toBe(true); // revision
    }
  });

  it('keeps old saved data without new Phase 1 fields intact and clean', () => {
    const legacy = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      completedTasks: { '2027-01-04:python': true },
      dayEntries: {
        '2027-01-04': {
          notes: 'Legacy note',
          reflection: 'Good session',
          recordedMinutes: 90,
          chapterMastery: {
            python: { theory: true, practical: true },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    const entry = legacy.dayEntries['2027-01-04'];
    expect(entry.notes).toBe('Legacy note');
    expect(entry.producedToday).toBeUndefined();
    expect(entry.questionsSolved).toBeUndefined();
    expect(entry.mistakesMade).toBeUndefined();

    const m = getChapterMasterySummary(entry.chapterMastery?.python);
    expect(m.count).toBe(2);
    expect(m.status).toBe('In progress');
    expect(m.notebook).toBe(false);
    expect(m.practiceQuestions).toBe(false);
    expect(m.revisionDone).toBe(false);
    expect(m.githubSaved).toBe(false);
  });

  it('merges new optional completion flags and end-of-day report fields safely without data loss', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: 'Laptop note',
          reflection: '',
          producedToday: 'day01.py and docs/spec.md',
          recordedMinutes: 60,
          chapterMastery: {
            python: { notebook: true, githubSaved: true },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-04T12:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: 'Phone reflection',
          questionsSolved: 'Arithmetic drill',
          mistakesMade: 'Forgot quotes on string',
          recordedMinutes: 90,
          chapterMastery: {
            python: { practiceQuestions: true, revisionDone: true },
          },
          updatedAt: '2027-01-04T12:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    const e = merged.dayEntries['2027-01-04'];
    expect(e.notes).toBe('Laptop note');
    expect(e.reflection).toBe('Phone reflection');
    expect(e.producedToday).toBe('day01.py and docs/spec.md');
    expect(e.questionsSolved).toBe('Arithmetic drill');
    expect(e.mistakesMade).toBe('Forgot quotes on string');
    expect(e.chapterMastery?.python).toEqual({
      theory: false,
      practical: false,
      independent: false,
      testPassed: false,
      notebook: true,
      practiceQuestions: true,
      revisionDone: true,
      githubSaved: true,
    });
  });

  it('does NOT award XP for the new optional checks alone', () => {
    const state = normalizeJournalState({
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          chapterMastery: {
            python: {
              notebook: true,
              practiceQuestions: true,
              revisionDone: true,
              githubSaved: true,
            },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    expect(getDayEarnedXP('2027-01-04', state)).toBe(0);
    expect(getChapterMasterySummary(state.dayEntries['2027-01-04'].chapterMastery?.python).count).toBe(0);
    expect(getChapterMasterySummary(state.dayEntries['2027-01-04'].chapterMastery?.python).status).toBe(
      'Not started'
    );
  });
});
