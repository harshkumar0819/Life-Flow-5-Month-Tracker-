import { DayPlan } from '../../types/journal';
import { QUESTIONS_PART_1, TopicPracticeQuestion } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import { QUESTIONS_PART_3 } from './questionsPart3';

export type { TopicPracticeQuestion } from './questionsPart1';

const ALL_QUESTIONS: Record<number, TopicPracticeQuestion[]> = {
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
};

/** Returns the 3 unique, topic-specific practice Q&As (with hint, answer, verify) for Day 1..132. */
export function getDailyPracticeQuestions(dayNumber: number): TopicPracticeQuestion[] {
  return ALL_QUESTIONS[dayNumber] ?? [];
}

export interface SpacedRevisionItem {
  key: 'd-3' | 'd-7' | 'd-14';
  label: string; // e.g. "3 days ago"
  daysAgo: 3 | 7 | 14;
  sourceDayNumber: number;
  sourceDate: string;
  sourceTheme: string;
  sourceQuestion: TopicPracticeQuestion;
}

/**
 * Deterministic spaced-repetition recall items pulled from 3, 7, and 14 days ago.
 * Gracefully omits intervals before Day 1 (never invents Day 0 or negative days).
 */
export function getSpacedRevisionItems(
  dayNumber: number,
  allPlans: DayPlan[]
): SpacedRevisionItem[] {
  const specs: { key: SpacedRevisionItem['key']; daysAgo: 3 | 7 | 14; label: string }[] = [
    { key: 'd-3', daysAgo: 3, label: '3 days ago' },
    { key: 'd-7', daysAgo: 7, label: '7 days ago' },
    { key: 'd-14', daysAgo: 14, label: '14 days ago' },
  ];

  const items: SpacedRevisionItem[] = [];
  for (const s of specs) {
    const targetDay = dayNumber - s.daysAgo;
    if (targetDay < 1) continue;
    const plan = allPlans[targetDay - 1];
    if (!plan) continue;
    const qs = getDailyPracticeQuestions(targetDay);
    const chosen = qs[0];
    if (!chosen) continue;

    items.push({
      key: s.key,
      label: s.label,
      daysAgo: s.daysAgo,
      sourceDayNumber: plan.dayNumber,
      sourceDate: plan.date,
      sourceTheme: plan.theme,
      sourceQuestion: chosen,
    });
  }
  return items;
}
