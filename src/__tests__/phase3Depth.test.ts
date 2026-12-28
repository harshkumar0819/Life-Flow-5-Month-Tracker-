import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { getRichBlenderLesson } from '../data/curriculum/blender';
import {
  ENGLISH_RUBRIC_CRITERIA,
  getEnglishPoolCounts,
  getRichEnglishLesson,
} from '../data/curriculum/english';
import { getProjectDbSpec } from '../data/curriculum/projectDbChanges';
import { getDayEarnedXP } from '../lib/rewards';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Phase 3 — English, Blender & Project Depth', () => {
  const plans = getAllDayPlans();

  it('expands English pools (>=30 vocab sets, grammar answers, rubric & free links) across all 132 days', () => {
    const counts = getEnglishPoolCounts();
    expect(counts.vocabSets).toBeGreaterThanOrEqual(30);
    expect(counts.spokenSets).toBeGreaterThanOrEqual(15);
    expect(counts.grammarExercises).toBeGreaterThanOrEqual(20);
    expect(counts.sentenceFixes).toBeGreaterThanOrEqual(40);
    expect(counts.listeningSources).toBeGreaterThanOrEqual(10);

    expect(ENGLISH_RUBRIC_CRITERIA.map((c) => c.key)).toEqual([
      'grammar',
      'fluency',
      'pronunciation',
      'confidence',
      'clarity',
    ]);

    for (const plan of plans) {
      const lesson = getRichEnglishLesson(
        plan.dayNumber,
        plan.theme,
        plan.isSunday,
        plan.isSaturday
      );
      expect(lesson.vocabItems).toHaveLength(5);
      expect(lesson.spokenSentences).toHaveLength(5);
      expect(lesson.grammarExercise.length).toBeGreaterThan(15);
      expect(lesson.grammarAnswer.length).toBeGreaterThan(15);
      expect(lesson.writingExercise.length).toBeGreaterThan(15);
      expect(lesson.speakingTopic.length).toBeGreaterThan(15);
      expect(lesson.listeningUrl).toMatch(/^https:\/\//);
    }
  });

  it('provides 132 unique, non-repeating, laptop-friendly Blender lessons with shortcuts, settings & self-check', () => {
    const seenTasks = new Set<string>();
    const seenTools = new Set<string>();

    for (const plan of plans) {
      const b = getRichBlenderLesson(plan.dayNumber);
      expect(b.tool.trim().length).toBeGreaterThan(5);
      expect(b.task.trim().length).toBeGreaterThan(20);
      expect(b.settings.trim().length).toBeGreaterThan(10);
      expect(b.deliverable.trim().length).toBeGreaterThan(10);
      expect(b.selfCheck.trim().length).toBeGreaterThan(10);
      expect(b.resourceUrl).toMatch(/^https:\/\//);

      expect(seenTasks.has(b.task), `Duplicate Blender task on Day ${plan.dayNumber}`).toBe(false);
      seenTasks.add(b.task);
      seenTools.add(b.tool);
    }

    expect(seenTasks.size).toBe(132);
    expect(seenTools.size).toBeGreaterThanOrEqual(120);
  });

  it('provides an explicit dbChange and verification step for all 132 project tasks', () => {
    let noDbCount = 0;
    let dbCount = 0;

    for (const plan of plans) {
      const spec = getProjectDbSpec(plan.dayNumber);
      expect(spec.dbChange.trim().length).toBeGreaterThan(20);
      expect(spec.verify.trim().length).toBeGreaterThan(15);

      if (spec.dbChange.toLowerCase().includes('no database change') || spec.dbChange.toLowerCase().includes('no schema change') || spec.dbChange.toLowerCase().includes('no table change') || spec.dbChange.toLowerCase().includes('no new table')) {
        noDbCount++;
      } else {
        dbCount++;
      }
    }

    // Month 1 explicitly documents no DB change
    for (let d = 1; d <= 28; d++) {
      expect(getProjectDbSpec(d).dbChange).toContain('No database change today');
    }
    // Key DB days explicitly specify exact tables/columns/migrations
    expect(getProjectDbSpec(41).dbChange).toContain('001_schema.sql');
    expect(getProjectDbSpec(68).dbChange).toContain('Alembic');
    expect(getProjectDbSpec(78).dbChange).toContain('refresh_tokens');
    expect(getProjectDbSpec(123).dbChange).toContain('pgvector');
    expect(noDbCount).toBeGreaterThan(50);
    expect(dbCount).toBeGreaterThanOrEqual(12);
  });

  it('preserves backward compatibility and merges englishRubric cleanly without auto-XP', () => {
    const legacy = normalizeJournalState({
      dayEntries: {
        '2027-01-04': {
          notes: 'Old note',
          reflection: '',
          recordedMinutes: 30,
          updatedAt: '2027-01-04T10:00:00.000Z',
        },
      },
    });
    expect(legacy.dayEntries['2027-01-04'].englishRubric).toBeUndefined();

    const local = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      dayEntries: {
        '2027-01-04': {
          notes: '',
          reflection: '',
          recordedMinutes: 0,
          englishRubric: { grammar: 4, fluency: 3 },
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
          englishRubric: { pronunciation: 4, confidence: 5, clarity: 4 },
          updatedAt: '2027-01-04T11:00:00.000Z',
        },
      },
    });

    const { merged } = mergeJournalStates(local, remote);
    expect(merged.dayEntries['2027-01-04'].englishRubric).toEqual({
      grammar: 4,
      fluency: 3,
      pronunciation: 4,
      confidence: 5,
      clarity: 4,
    });
    expect(getDayEarnedXP('2027-01-04', merged)).toBe(0);
  });
});
