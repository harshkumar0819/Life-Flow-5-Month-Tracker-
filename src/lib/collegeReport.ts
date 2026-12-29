import { getDayPlan } from '../data/curriculum';
import {
  addDays,
  formatJournalDateHeading,
  formatMinutes,
  PROGRAM_END_DATE,
} from '../data/dates';
import { getDayProgress, getDayRecordedMinutes } from './analytics';
import { CollegeDailyReport, DailyTask, JournalState } from '../types/journal';

export interface GeneratedCollegeReport extends Required<Omit<CollegeDailyReport, 'updatedAt'>> {
  date: string;
  dayNumber: number;
  dateHeading: string;
  completedCount: number;
  totalCount: number;
}

/** Strips markdown backticks/bold and trims long descriptions into plain, readable English. */
function cleanPlain(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Shortens text cleanly for a handwritten one-page A4 college diary.
 * Prefers complete sentences or clauses, never cuts inside parentheses,
 * and never leaves trailing commas, articles, or mid-thought "..." fragments.
 */
function shorten(text: string, max = 140): string {
  const cleaned = cleanPlain(text);
  if (cleaned.length <= max) return cleaned;

  // 1. Prefer ending at a full sentence boundary inside the budget
  const windowSlice = cleaned.slice(0, max);
  const sentenceEnd = Math.max(
    windowSlice.lastIndexOf('. '),
    windowSlice.lastIndexOf('! '),
    windowSlice.lastIndexOf('? '),
    windowSlice.lastIndexOf('; ')
  );
  if (sentenceEnd >= Math.min(40, Math.floor(max * 0.4))) {
    return windowSlice.slice(0, sentenceEnd + 1).replace(/;$/, '.').trim();
  }

  // 2. Otherwise avoid cutting inside an unclosed parenthetical group like "(add, list, ..."
  let cut = windowSlice;
  const openIdx = cut.lastIndexOf('(');
  const closeIdx = cut.lastIndexOf(')');
  if (openIdx > closeIdx && openIdx > 32) {
    cut = cut.slice(0, openIdx).trim();
  } else {
    const lastSpace = cut.lastIndexOf(' ');
    cut = (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim();
  }

  // 3. Remove dangling trailing commas/connectors/articles so sentences read naturally
  const trailingStopWords = /\s+(?:and|or|to|of|in|on|at|for|with|from|into|over|under|by|via|as|the|a|an|your|my|its|their|that|which|using|listing|confirm|e\.g\.?)$/i;
  cut = cut.replace(/[,;:\-–—]+$/, '').trim();
  for (let i = 0; i < 3; i++) {
    const next = cut.replace(trailingStopWords, '').replace(/[,;:\-–—]+$/, '').trim();
    if (next === cut || next.length < 25) break;
    cut = next;
  }

  // Ensure any leftover parenthesis is balanced
  if ((cut.match(/\(/g) ?? []).length > (cut.match(/\)/g) ?? []).length) {
    const idx = cut.lastIndexOf('(');
    if (idx > 20) cut = cut.slice(0, idx).replace(/[,;:\-–—]+$/, '').trim();
  }

  return cut;
}

function ensureSentence(text: string): string {
  const cleaned = cleanPlain(text);
  if (!cleaned) return '';
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

/** Joins a short list naturally in English: "a", "a and b", or "a, b, and c". */
function joinNatural(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function humanTaskPhrase(task: DailyTask): string {
  switch (task.subject) {
    case 'python':
      return task.kind === 'exercise'
        ? 'coding exercises in Python'
        : 'the main Python lesson';
    case 'dsa':
      return 'DSA problem-solving practice';
    case 'project':
      return 'project work';
    case 'english':
      return 'English communication practice';
    case 'blender':
      return 'optional Blender 3D practice';
    case 'revision':
      return task.kind === 'github'
        ? 'saving work to GitHub'
        : 'revision of earlier topics';
  }
}

/**
 * Generates a realistic, simple, natural past-tense College Training Diary entry
 * written like an ordinary student in a physical college diary.
 *
 * Strictly honest:
 * - Never marks an incomplete task as completed.
 * - Never invents practical work, completed exercises, or unlogged hours.
 * - Keeps every entry short enough to fit neatly on one A4 portrait page.
 */
export function buildSuggestedCollegeReport(
  date: string,
  state: JournalState
): GeneratedCollegeReport {
  const plan = getDayPlan(date);
  const entry = state.dayEntries[date];
  const progress = getDayProgress(date, state);
  const recordedMinutes = getDayRecordedMinutes(date, state);

  const completedTasks = plan.tasks.filter((t) => Boolean(state.completedTasks[t.id]));
  const completedMinutes = completedTasks.reduce((sum, t) => sum + t.plannedMinutes, 0);
  const themePlain = cleanPlain(plan.theme);
  const shortTheme = themePlain.split(':')[0].trim() || themePlain;

  // Deduplicated human phrases of ONLY actually completed tasks
  const donePhrases = Array.from(new Set(completedTasks.map(humanTaskPhrase)));
  const mainSubtopic = plan.subtopics[0] ? cleanPlain(plan.subtopics[0]) : shortTheme;
  const projectDone = completedTasks.some((t) => t.subject === 'project');
  const dsaDone = completedTasks.some((t) => t.subject === 'dsa');
  const pythonDone = completedTasks.some(
    (t) => t.subject === 'python' || t.kind === 'exercise'
  );
  const englishDone = completedTasks.some((t) => t.subject === 'english');
  const revisionDone = completedTasks.some((t) => t.subject === 'revision');

  // 2. Today's Work — short natural past-tense student paragraph (varied phrasing across days)
  let todaysWork: string;
  if (completedTasks.length === 0 && !entry?.notes?.trim() && !entry?.builtToday?.trim()) {
    todaysWork = `Today's training session on ${shortTheme} is still in progress. No tasks have been marked as completed yet, so I will update this summary after finishing my study work.`;
  } else {
    const doneSummary =
      donePhrases.length > 0
        ? joinNatural(donePhrases.slice(0, 4))
        : 'reading and reviewing my notes';
    const openers = [
      `Today I worked on ${shortTheme}, completing ${doneSummary}.`,
      `During today's training session, I focused on ${mainSubtopic} and completed ${doneSummary}.`,
      `I continued my training with ${shortTheme}. I finished ${doneSummary}.`,
      `Today's session covered ${shortTheme}, where I spent my time on ${doneSummary}.`,
    ];
    const opening = openers[(plan.dayNumber - 1) % openers.length];

    let closing = '';
    if (entry?.builtToday?.trim()) {
      closing = ` For my project, I worked on ${shorten(entry.builtToday, 85)}.`;
    } else if (projectDone) {
      closing = ` I also completed today's planned step for my project.`;
    }
    if (completedTasks.length < plan.tasks.length) {
      const left = plan.tasks.length - completedTasks.length;
      closing += ` I left ${left} remaining ${left === 1 ? 'task' : 'tasks'} to finish later.`;
    } else {
      closing += ' I completed all planned tasks for the day and updated my notes.';
    }
    todaysWork = `${opening}${closing}`;
  }

  // 3. Topics Covered — 2 to 4 simple bullet points
  const topicBullets: string[] = [];
  if (completedTasks.length === 0) {
    topicBullets.push(`• Planned topic: ${shorten(themePlain, 95)}`);
    for (const s of plan.subtopics.slice(0, 2)) {
      topicBullets.push(`• ${shorten(s, 85)} (planned)`);
    }
  } else {
    if (pythonDone) {
      for (const s of plan.subtopics.slice(0, 2)) {
        topicBullets.push(`• ${shorten(s, 85)}`);
      }
    }
    if (dsaDone && plan.dsaQuestions[0]) {
      topicBullets.push(`• DSA pattern: ${cleanPlain(plan.dsaQuestions[0].pattern)}`);
    }
    if (projectDone) {
      topicBullets.push(`• Project step: ${shorten(plan.projectAssignment, 120)}`);
    }
    if (englishDone && topicBullets.length < 4) {
      topicBullets.push('• English speaking and basic vocabulary practice');
    }
    if (revisionDone && topicBullets.length < 4) {
      topicBullets.push('• Revision of previous day topics and GitHub notes');
    }
    if (topicBullets.length < 2) {
      for (const s of plan.subtopics) {
        const line = `• ${shorten(s, 85)}`;
        if (!topicBullets.includes(line)) topicBullets.push(line);
        if (topicBullets.length >= 2) break;
      }
    }
  }
  const topicsLearned = topicBullets.slice(0, 4).join('\n');

  // 4. Practical Work — 2 to 4 simple bullet points describing ONLY actual completed work
  const practicalBullets: string[] = [];
  if (completedTasks.length === 0 && !entry?.producedToday?.trim() && !entry?.questionsSolved?.trim()) {
    practicalBullets.push('• No practical tasks have been marked as completed yet.');
    practicalBullets.push('• Update this section after finishing your coding or project work.');
  } else {
    if (pythonDone && plan.codingExercises[0]) {
      practicalBullets.push(`• Practised: ${ensureSentence(shorten(plan.codingExercises[0], 135))}`);
    } else if (pythonDone) {
      practicalBullets.push(`• Wrote and ran small Python examples for ${shortTheme}.`);
    }
    if (entry?.questionsSolved?.trim()) {
      practicalBullets.push(`• Solved: ${ensureSentence(shorten(entry.questionsSolved, 135))}`);
    } else if (dsaDone && plan.dsaQuestions[0]) {
      practicalBullets.push(
        `• Practised the DSA problem "${cleanPlain(plan.dsaQuestions[0].title)}" (${plan.dsaQuestions[0].difficulty}).`
      );
    }
    if (entry?.producedToday?.trim()) {
      practicalBullets.push(`• Created: ${ensureSentence(shorten(entry.producedToday, 135))}`);
    } else if (projectDone) {
      practicalBullets.push(`• Completed project work: ${ensureSentence(shorten(plan.projectAssignment, 135))}`);
    }
    if (englishDone && practicalBullets.length < 4) {
      practicalBullets.push('• Completed daily English reading, vocabulary, and speaking practice.');
    }
    if (revisionDone && practicalBullets.length < 4) {
      practicalBullets.push('• Revised earlier lessons and committed completed work.');
    }
    if (practicalBullets.length === 0) {
      practicalBullets.push('• Reviewed my completed lesson notes carefully.');
    }
  }
  const practicalWork = practicalBullets.slice(0, 4).join('\n');

  // 5. What I Learned — 1 to 2 simple natural sentences
  let whatILearned: string;
  if (entry?.notes?.trim()) {
    const first = ensureSentence(shorten(entry.notes, 180));
    const second = entry?.importantConcepts?.trim()
      ? ` ${ensureSentence(shorten(entry.importantConcepts, 110))}`
      : '';
    whatILearned = `${first}${second}`;
  } else if (entry?.reflection?.trim()) {
    whatILearned = ensureSentence(shorten(entry.reflection, 220));
  } else if (entry?.importantConcepts?.trim()) {
    whatILearned = ensureSentence(shorten(entry.importantConcepts, 220));
  } else if (completedTasks.length > 0) {
    whatILearned = `I learned how to ${cleanPlain(plan.objective).charAt(0).toLowerCase()}${cleanPlain(plan.objective).slice(1)}`;
    whatILearned = ensureSentence(shorten(whatILearned, 210));
  } else {
    whatILearned = `No completed learning note saved yet for ${shortTheme}. Write 1–2 sentences here after studying.`;
  }

  // 6. Tomorrow's Plan — one short natural sentence
  let tomorrowPlan: string;
  if (entry?.tomorrowPriorities?.trim()) {
    tomorrowPlan = ensureSentence(shorten(entry.tomorrowPriorities, 140));
  } else if (date < PROGRAM_END_DATE) {
    const nextPlan = getDayPlan(addDays(date, 1));
    const nextShort = cleanPlain(nextPlan.theme).split(':')[0].trim() || cleanPlain(nextPlan.theme);
    const tomorrowPhrases = [
      `Tomorrow I will study ${nextShort} and practise the next set of exercises.`,
      `Next, I plan to learn about ${nextShort} and continue my project work.`,
      `Tomorrow's plan is to move on to ${nextShort} and solve one practice problem.`,
    ];
    tomorrowPlan = tomorrowPhrases[plan.dayNumber % tomorrowPhrases.length];
  } else {
    tomorrowPlan = 'My five-month training period is complete, so I will do a final review of my project and notes.';
  }

  // 7. Training Duration — honest logged time or completed tasks only
  let totalHours: string;
  if (recordedMinutes > 0) {
    totalHours = `${formatMinutes(recordedMinutes)}`;
  } else if (completedMinutes > 0) {
    totalHours = `${formatMinutes(completedMinutes)} (based on completed tasks)`;
  } else {
    totalHours = 'Not logged yet';
  }

  // Keep backward-compatible tasksCompleted & projectWork populated honestly
  const tasksCompleted =
    completedTasks.length > 0
      ? completedTasks.map((t) => `• ${t.title} (${t.plannedMinutes} min)`).join('\n')
      : 'No tasks marked as completed yet.';
  const projectWork = entry?.builtToday?.trim()
    ? cleanPlain(entry.builtToday)
    : projectDone
      ? cleanPlain(plan.projectAssignment)
      : 'Not marked completed yet.';

  return {
    date,
    dayNumber: plan.dayNumber,
    dateHeading: `${plan.weekday}, ${formatJournalDateHeading(date)}`,
    completedCount: progress.completed,
    totalCount: progress.total,
    todaysWork,
    topicsLearned,
    practicalWork,
    tasksCompleted,
    projectWork,
    whatILearned,
    totalHours,
    tomorrowPlan,
  };
}

export function hasSavedCollegeReportContent(report: CollegeDailyReport | undefined): boolean {
  if (!report) return false;
  return Boolean(
    report.todaysWork?.trim() ||
      report.topicsLearned?.trim() ||
      report.practicalWork?.trim() ||
      report.whatILearned?.trim() ||
      report.totalHours?.trim() ||
      report.tomorrowPlan?.trim()
  );
}
