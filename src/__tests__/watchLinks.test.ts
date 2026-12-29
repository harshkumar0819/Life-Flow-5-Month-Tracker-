import { describe, expect, it } from 'vitest';
import { getAllDayPlans } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { getFreeWatchSuggestion } from '../data/curriculum/watchLinks';

const ALLOWED_FREE_CHANNELS = new Set([
  'https://www.youtube.com/@freecodecamp',
  'https://www.youtube.com/@Coreyms',
  'https://www.youtube.com/@bbclearningenglish',
]);

describe('Verified Free Watch Links (All 132 Days × 6 Subjects)', () => {
  it('returns only verified free YouTube channels and never invents video URLs', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const cards = buildSubjectMissionCards(plan, prev, buildTeacherLesson(plan, prev));

      for (const card of cards) {
        const w = getFreeWatchSuggestion(card.subject, card.chapter, card.topic);
        expect(ALLOWED_FREE_CHANNELS.has(w.url)).toBe(true);
        expect(w.searchHint.length).toBeGreaterThan(8);
        if (card.subject === 'english') {
          expect(w.url).toBe('https://www.youtube.com/@bbclearningenglish');
        }
        if (card.subject === 'blender') {
          expect(w.note.toLowerCase()).toContain('optional');
        }
      }
    }
  });
});
