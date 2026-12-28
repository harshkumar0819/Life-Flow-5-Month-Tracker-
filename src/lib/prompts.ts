import { getDayPlan, SUBJECT_META } from '../data/curriculum';
import { formatJournalDateHeading, formatMinutes } from '../data/dates';
import { JournalState } from '../types/journal';
import { getDayRecordedMinutes, getDayTasks, getMissedTasks } from './analytics';

export type CoachToolId =
  | 'explain'
  | 'revision'
  | 'debug'
  | 'interview'
  | 'recovery'
  | 'summary';

export interface CoachToolMeta {
  id: CoachToolId;
  title: string;
  subtitle: string;
  inputLabel: string;
  placeholder: string;
  needsInput: boolean;
}

export const COACH_TOOLS: CoachToolMeta[] = [
  {
    id: 'explain',
    title: 'Explain a difficult topic',
    subtitle: 'Clear intuition, Python examples, and a quick self-check.',
    inputLabel: 'Topic or concept',
    placeholder: 'e.g., JWT refresh tokens, Python decorators, SQL CTEs, or Sliding Window',
    needsInput: true,
  },
  {
    id: 'revision',
    title: 'Generate revision questions',
    subtitle: 'Active-recall questions with hidden-style answer key at the end.',
    inputLabel: 'Topic(s) to revise',
    placeholder: 'e.g., OOP, exception handling, and Hash Maps from Week 2',
    needsInput: true,
  },
  {
    id: 'debug',
    title: 'Help debug code',
    subtitle: 'Paste broken code + error message for a clear root-cause explanation.',
    inputLabel: 'Code snippet & error message',
    placeholder: 'Paste your Python / SQL / FastAPI snippet and the traceback here...',
    needsInput: true,
  },
  {
    id: 'interview',
    title: 'Create interview practice questions',
    subtitle: 'Realistic backend + DSA + communication interview prompts.',
    inputLabel: 'Focus area or role level',
    placeholder: 'e.g., Junior Python Backend Developer — FastAPI, PostgreSQL & Arrays',
    needsInput: true,
  },
  {
    id: 'recovery',
    title: 'Suggest a recovery plan',
    subtitle: 'Uses your actual incomplete tasks from recent diary pages.',
    inputLabel: 'Extra constraints (optional)',
    placeholder: 'e.g., I only have 3 hours tomorrow and want to protect DSA + Project time.',
    needsInput: false,
  },
  {
    id: 'summary',
    title: "Summarize today's learning notes",
    subtitle: "Uses your actual completed tasks, notes & reflection from the selected day.",
    inputLabel: 'Optional extra notes',
    placeholder: 'Add anything else you studied today that isn’t in your diary note yet...',
    needsInput: false,
  },
];

export function buildCoachPrompt(
  toolId: CoachToolId,
  userInput: string,
  activeDate: string,
  state: JournalState
): string {
  const plan = getDayPlan(activeDate);
  const heading = formatJournalDateHeading(activeDate);
  const trimmed = userInput.trim();

  switch (toolId) {
    case 'explain':
      return `Act as a calm, senior Python backend mentor teaching a learner in "The Level Up Journal 2027" (Day ${plan.dayNumber} of 132, ${plan.phaseTitle}).

Explain this topic clearly: ${trimmed || plan.tasks[0].title}

Please structure your answer as:
1. Plain-English intuition (with a short everyday analogy).
2. Minimal, runnable code example (or clear diagram if conceptual).
3. Top 3 mistakes beginners make.
4. One 10-minute hands-on mini exercise.
5. 2 quick self-check questions (without giving the answers immediately).`;

    case 'revision':
      return `Create an active-recall revision quiz for Day ${plan.dayNumber} (${heading}) of my study plan.

Topics to revise:
${trimmed || plan.tasks.map((t) => `- ${SUBJECT_META[t.subject].label}: ${t.title}`).join('\n')}

Give me:
- 5 concise conceptual questions
- 2 short debugging or "predict the output" snippets
- 1 practical scenario question
Put all answers neatly at the very bottom under an "Answer Key" heading so I can attempt them first.`;

    case 'debug':
      return `Act as a patient senior engineer helping me debug without just dumping a rewritten file.

Context: Day ${plan.dayNumber} (${plan.phaseTitle}).

Here is my code / error:
\`\`\`
${trimmed || '# Paste your code and error message here'}
\`\`\`

Please explain:
1. What the error actually means in plain English.
2. The exact root cause.
3. The smallest clean fix (and why it works).
4. One habit or test case to prevent this bug next time.`;

    case 'interview':
      return `Conduct a focused practice interview session for me.

Target profile: ${trimmed || 'Backend Python Developer (FastAPI, PostgreSQL, Docker, DSA fundamentals)'}
Current study phase: ${plan.phaseTitle} (Day ${plan.dayNumber} of 132).

Please provide:
- 3 core technical questions (gradual difficulty)
- 1 practical coding / DSA problem with constraints
- 1 behavioral / project storytelling question
- Clear bullet points on what a strong answer includes (at the bottom).

After listing them, invite me to answer Question 1 in spoken-style plain English so you can give feedback on clarity and technical depth.`;

    case 'recovery': {
      const missed = getMissedTasks(state, activeDate, 7);
      const missedSummary =
        missed.length > 0
          ? missed
              .slice(0, 18)
              .map((m) => `- Day ${m.dayNumber} (${m.date}) [${SUBJECT_META[m.subject].shortLabel}]: ${m.title}`)
              .join('\n')
          : '- No incomplete tasks found in the last 7 days.';

      return `Act as a realistic, encouraging study coach. I am following a 132-day study plan (5h 30m daily limit) and want to catch up cleanly WITHOUT burnout.

Selected date: Day ${plan.dayNumber} (${heading})
Phase: ${plan.phaseTitle}
Actual incomplete tasks from the last 7 days:
${missedSummary}
${missed.length > 18 ? `...plus ${missed.length - 18} more incomplete items.` : ''}

My constraints: ${trimmed || 'Keep daily study within 5h 30m and protect momentum over perfection.'}

Please create:
1. Which tasks to KEEP, which to COMBINE, and which to SKIP guilt-free.
2. A realistic 3-day recovery schedule with time blocks.
3. One tiny 20-minute "restart task" I can finish immediately today.`;
    }

    case 'summary': {
      const tasks = getDayTasks(activeDate, state);
      const done = tasks.filter((t) => Boolean(state.completedTasks[t.id]));
      const pending = tasks.filter((t) => !state.completedTasks[t.id]);
      const entry = state.dayEntries[activeDate];
      const recorded = getDayRecordedMinutes(activeDate, state);

      return `Please turn my raw study journal entry into a crisp, reusable daily summary and 3 revision flashcards.

Date: ${heading} — Day ${plan.dayNumber} of 132 (${plan.phaseTitle})
Recorded study time: ${recorded > 0 ? formatMinutes(recorded) : 'Not recorded yet'}

Completed tasks (${done.length}/${tasks.length}):
${done.length > 0 ? done.map((t) => `- [${SUBJECT_META[t.subject].shortLabel}] ${t.title}`).join('\n') : '- None checked off yet'}

Remaining tasks:
${pending.length > 0 ? pending.map((t) => `- [${SUBJECT_META[t.subject].shortLabel}] ${t.title}`).join('\n') : '- All tasks completed!'}

What I learned today:
${entry?.notes?.trim() || '(No notes written yet)'}
${entry?.importantConcepts?.trim() ? `\nImportant concepts:\n${entry.importantConcepts.trim()}\n` : ''}
Problems I faced / doubts:
${entry?.doubts?.trim() || '(No doubts written yet)'}
${entry?.builtToday?.trim() ? `\nWhat I built today:\n${entry.builtToday.trim()}\n` : ''}${entry?.howSolved?.trim() ? `\nHow I solved them:\n${entry.howSolved.trim()}\n` : ''}${entry?.toImprove?.trim() ? `\nWhat to improve:\n${entry.toImprove.trim()}\n` : ''}${entry?.tomorrowPriorities?.trim() ? `\nTomorrow's priorities:\n${entry.tomorrowPriorities.trim()}\n` : ''}
My reflection:
${entry?.reflection?.trim() || '(No reflection written yet)'}${entry?.selfRating ? ` (Self-rating: ${entry.selfRating}/5)` : ''}

${trimmed ? `Extra context:\n${trimmed}\n` : ''}
Output:
1. A 4-bullet "What I Actually Learned" summary.
2. 3 short active-recall flashcards (Q / A).
3. A 1-line suggested focus for tomorrow.`;
    }
  }
}
