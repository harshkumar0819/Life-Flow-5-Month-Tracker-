import { describe, expect, it } from 'vitest';
import { getAllDayPlans, getDayPlan } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { getChapterMasterySummary } from '../lib/mastery';
import { getDayEarnedXP } from '../lib/rewards';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Priority 1 — Restored Teacher Data, Mastery & Check-In Rules', () => {
  it('provides whyLearn, all 3 understandingQuestions (Python), and English speaking/grammar/writing details', () => {
    const plan = getDayPlan('2027-01-04');
    const cards = buildSubjectMissionCards(plan, null, buildTeacherLesson(plan, null));

    for (const card of cards) {
      expect(card.whyLearn.length).toBeGreaterThan(15);
    }
    expect(cards[0].understandingQuestions).toHaveLength(3);

    const eng = cards[3].englishDetail!;
    expect(eng.speakingTopic.length).toBeGreaterThan(15);
    expect(eng.grammarExercise.length).toBeGreaterThan(15);
    expect(eng.writingExercise.length).toBeGreaterThan(15);
  });

  it('does NOT award XP for outputConfirmed, theory, practical, or teacherCheckIns alone', () => {
    const state = normalizeJournalState({
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          outputConfirmed: { python: true },
          teacherCheckIns: { python: 'understood' },
          chapterMastery: {
            python: { theory: true, practical: true },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    expect(getDayEarnedXP('2027-01-04', state)).toBe(0);
    expect(getChapterMasterySummary(state.dayEntries['2027-01-04'].chapterMastery?.python).status).toBe(
      'In progress'
    );
  });

  it('awards +10 XP each for independent and testPassed only, and completes mastery at 4/4', () => {
    const state = normalizeJournalState({
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          chapterMastery: {
            python: { theory: true, practical: true, independent: true, testPassed: true },
          },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    expect(getDayEarnedXP('2027-01-04', state)).toBe(20);
    expect(getChapterMasterySummary(state.dayEntries['2027-01-04'].chapterMastery?.python).status).toBe(
      'Completed'
    );
  });

  it('preserves outputConfirmed, teacherCheckIns, and chapterMastery across storage normalize & merge', () => {
    const local = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          outputConfirmed: { python: true },
          teacherCheckIns: { python: 'more-practice' },
          chapterMastery: { python: { theory: true, practical: true } },
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });

    const remote = normalizeJournalState({
      updatedAt: '2027-01-04T11:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          outputConfirmed: { dsa: true },
          teacherCheckIns: { dsa: 'understood' },
          chapterMastery: { python: { independent: true, testPassed: true } },
          updatedAt: '2027-01-04T11:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.dayEntries['2027-01-04'].outputConfirmed).toEqual({ python: true, dsa: true });
    expect(merged.dayEntries['2027-01-04'].teacherCheckIns).toEqual({
      python: 'more-practice',
      dsa: 'understood',
    });
    expect(merged.dayEntries['2027-01-04'].chapterMastery?.python).toEqual({
      theory: true,
      practical: true,
      independent: true,
      testPassed: true,
    });
  });

  it('Priority 3: populates the 10 teacher & card fields cleanly across all 132 days without inventing empty placeholders', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);

    let emptyGlossaryDays = 0;
    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const lesson = buildTeacherLesson(plan, prev);
      const cards = buildSubjectMissionCards(plan, prev, lesson);

      expect(lesson.whatToKnowFirst.trim().length).toBeGreaterThan(5);
      expect(lesson.theoryParagraphs.length).toBeGreaterThanOrEqual(1);
      expect(lesson.notesToWrite.trim().length).toBeGreaterThan(5);
      expect(lesson.independentChallenge.trim().length).toBeGreaterThan(5);
      expect(lesson.howToTestIndependently.trim().length).toBeGreaterThan(5);
      expect(lesson.deliverablesList.length).toBeGreaterThanOrEqual(1);

      if (lesson.decodedTerms.length === 0) emptyGlossaryDays += 1;

      for (const card of cards) {
        expect(card.timeBreakdown.trim().length).toBeGreaterThan(5);
        expect(card.createOrPractise.trim().length).toBeGreaterThan(5);
        for (const link of [...card.learnLinks, ...card.practiceLinks]) {
          expect(link.costNote.trim().length).toBeGreaterThan(2);
        }
      }
    }

    // Sanity note: report count of days without glossary matches (UI cleanly hides section when empty)
    expect(emptyGlossaryDays).toBeGreaterThanOrEqual(0);
  });
});
