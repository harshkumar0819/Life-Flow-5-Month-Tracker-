import { SubjectKey } from '../types/journal';

export type AIProviderId = 'chatgpt' | 'claude' | 'gemini';

export interface AIProvider {
  id: AIProviderId;
  name: string;
  /** Safe home URL (never forces `/new`). */
  homeUrl: string;
  /** Fresh new-chat URL used strictly for "Start New Chat". */
  url: string;
  /** Official hostnames permitted for saved conversation links. */
  allowedHosts: readonly string[];
  note: string;
  exampleUrl: string;
}

export const AI_PROVIDERS: readonly AIProvider[] = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    homeUrl: 'https://chatgpt.com/',
    url: 'https://chatgpt.com/',
    allowedHosts: ['chatgpt.com', 'chat.openai.com'],
    note: 'Opens ChatGPT in a new tab (free account limits apply).',
    exampleUrl: 'https://chatgpt.com/c/...',
  },
  {
    id: 'claude',
    name: 'Claude',
    homeUrl: 'https://claude.ai/',
    url: 'https://claude.ai/new',
    allowedHosts: ['claude.ai'],
    note: 'Opens Claude in a new tab (free account limits apply).',
    exampleUrl: 'https://claude.ai/chat/...',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    homeUrl: 'https://gemini.google.com/',
    url: 'https://gemini.google.com/app',
    allowedHosts: ['gemini.google.com'],
    note: 'Opens Google Gemini in a new tab (free account limits apply).',
    exampleUrl: 'https://gemini.google.com/app/...',
  },
];

export function validateSavedConversationUrl(
  providerId: AIProviderId,
  rawUrl: string
): { valid: boolean; normalizedUrl?: string; error?: string } {
  const provider = AI_PROVIDERS.find((p) => p.id === providerId);
  if (!provider) return { valid: false, error: 'Unknown AI provider.' };

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: `Paste a valid ${provider.name} conversation link starting with https://.` };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: `That doesn't look like a complete URL. Example: ${provider.exampleUrl}`,
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      error: 'Only secure https:// conversation links are allowed.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!provider.allowedHosts.includes(host)) {
    return {
      valid: false,
      error: `Please paste an official ${provider.name} link (${provider.allowedHosts.join(' or ')}).`,
    };
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

export type QuickHelpActionId =
  | 'easy-english'
  | 'real-life'
  | 'step-by-step'
  | 'line-by-line'
  | 'hint-only'
  | 'error-help'
  | 'practice-5'
  | 'test-me'
  | 'simple-notes'
  | 'why-important';

export interface QuickHelpAction {
  id: QuickHelpActionId;
  label: string;
  instruction: string;
}

export const QUICK_HELP_ACTIONS: readonly QuickHelpAction[] = [
  {
    id: 'easy-english',
    label: 'Explain this topic in very easy English.',
    instruction:
      'Explain this topic in very easy English with short sentences, as if teaching a complete beginner.',
  },
  {
    id: 'real-life',
    label: 'Explain with a real-life example.',
    instruction:
      'Explain this concept using one simple everyday real-life example, then connect it back to the lesson.',
  },
  {
    id: 'step-by-step',
    label: 'Teach me step by step.',
    instruction:
      'Teach me this topic one tiny step at a time. Start from the basics, show one small example, and pause with one check question.',
  },
  {
    id: 'line-by-line',
    label: 'Explain this code line by line.',
    instruction:
      'Explain the code/example below line by line in simple English, including what happens and what the expected output is.',
  },
  {
    id: 'hint-only',
    label: 'Give me a hint, not the answer.',
    instruction:
      'Do NOT give me the full solution or finished code. Give me only 2–3 small beginner-friendly hints so I can solve it myself.',
  },
  {
    id: 'error-help',
    label: 'Help me understand this error.',
    instruction:
      'Explain what this error means in plain English, the most likely cause, and the smallest fix I should try first.',
  },
  {
    id: 'practice-5',
    label: 'Give me 5 practice questions.',
    instruction:
      'Give me 5 short beginner practice questions for this exact topic (from very easy to slightly harder). Put hints/answers separately at the bottom.',
  },
  {
    id: 'test-me',
    label: 'Test my understanding.',
    instruction:
      'Ask me 3 simple questions to check if I really understood this topic. Wait for my answers before showing corrections.',
  },
  {
    id: 'simple-notes',
    label: 'Help me write simple notes.',
    instruction:
      'Give me short, ready-to-write notebook notes: definition, syntax/rules, one small example, expected output, 3 key points, and 2 common mistakes.',
  },
  {
    id: 'why-important',
    label: 'Explain why this topic is important.',
    instruction:
      'Explain why this topic matters in simple words and where Python backend engineers use it in real projects and interviews.',
  },
];

export type AIHelpMode =
  | 'python'
  | 'dsa'
  | 'sql'
  | 'backend'
  | 'english'
  | 'blender'
  | 'project'
  | 'revision';

export interface LessonAIContext {
  dayNumber: number;
  subject: SubjectKey;
  subjectLabel: string;
  chapter: string;
  topic: string;
  explanation: string;
  taskSummary?: string;
  codeContext?: string;
}

/**
 * Infers the clearest subject help mode (separating SQL & FastAPI/Backend cleanly
 * from general Python/Project lessons so prompts stay sharp and relevant).
 */
export function resolveAIHelpMode(
  subject: SubjectKey,
  chapter: string,
  topic: string
): AIHelpMode {
  const combined = `${chapter} ${topic}`.toLowerCase();
  if (subject === 'dsa') return 'dsa';
  if (subject === 'english') return 'english';
  if (subject === 'blender') return 'blender';
  if (subject === 'revision') return 'revision';
  if (/\b(sql|postgres|postgresql|select|join|group by|cte|index|acid|transaction|alembic|database|table)\b/.test(combined)) {
    return 'sql';
  }
  if (/\b(fastapi|rest|api|http|route|endpoint|pydantic|jwt|auth|oauth|rbac|middleware|cors|openapi)\b/.test(combined)) {
    return 'backend';
  }
  if (subject === 'project') return 'project';
  return 'python';
}

const MODE_FOCUS: Record<AIHelpMode, string> = {
  python:
    'Focus on beginner Python explanations, clear syntax, tiny runnable examples, and gentle debugging.',
  dsa:
    'Focus on problem-solving logic, a small step-by-step dry run, beginner hints, and simple time/space complexity.',
  sql:
    'Focus on plain-English SQL query explanations, small sample input/output tables, and hands-on query practice.',
  backend:
    'Focus on FastAPI/backend REST API flow, request/response validation, common errors, authentication/JWT concepts, and project usage.',
  english:
    'Focus on simple grammar rules, natural sentence formation, spoken confidence, and polite corrections.',
  blender:
    'Focus on simple beginner Blender steps, exact menu/shortcut names, and easy animation/scene explanations suitable for a mid-range laptop.',
  project:
    'Focus on small practical implementation steps, clean beginner-friendly project structure, and calm debugging.',
  revision:
    'Focus on active recall, interview-style clarity, and fixing weak spots calmly without overwhelming detail.',
};

/**
 * Builds a privacy-safe prompt containing ONLY the current lesson's learning context.
 * Never includes private notes, reflections, account info, emails, or secrets.
 */
export function buildLessonAIPrompt(
  ctx: LessonAIContext,
  actionId: QuickHelpActionId,
  extraUserText = ''
): string {
  const action =
    QUICK_HELP_ACTIONS.find((a) => a.id === actionId) ?? QUICK_HELP_ACTIONS[0];
  const mode = resolveAIHelpMode(ctx.subject, ctx.chapter, ctx.topic);
  const modeNote = MODE_FOCUS[mode];
  const extra = extraUserText.trim();
  const code = ctx.codeContext?.trim();

  const lines: string[] = [
    `I am a complete beginner learning Python Backend & Software Engineering (Day ${ctx.dayNumber} of 132).`,
    `Subject: ${ctx.subjectLabel}`,
    `Chapter: ${ctx.chapter}`,
    `Today's Topic: ${ctx.topic}`,
    `Lesson Summary: ${ctx.explanation}`,
  ];

  if (ctx.taskSummary?.trim()) {
    lines.push(`Current Task: ${ctx.taskSummary.trim()}`);
  }

  lines.push('');
  lines.push(`Request: ${action.instruction}`);
  lines.push(`Guidance: ${modeNote}`);

  if (code) {
    lines.push('');
    lines.push('Lesson Code / Example Context:');
    lines.push('```');
    lines.push(code.slice(0, 1200));
    lines.push('```');
  }

  if (extra) {
    lines.push('');
    lines.push('My extra question / error / sentence:');
    lines.push(extra.slice(0, 1000));
  }

  lines.push('');
  lines.push(
    'Please keep the reply friendly, structured, and easy for a beginner to understand.'
  );

  return lines.join('\n');
}

/**
 * Builds a concise, privacy-safe handoff summary for continuing in a NEW chat
 * (e.g. when a previous conversation hit a provider usage limit).
 * Never includes private diary notes, reflections, emails, passwords, or tokens.
 */
export function buildNewChatContextPrompt(
  ctx: LessonAIContext,
  lastActionId: QuickHelpActionId,
  attemptedText = '',
  completedTodayCount?: number,
  totalTodayCount?: number
): string {
  const action =
    QUICK_HELP_ACTIONS.find((a) => a.id === lastActionId) ?? QUICK_HELP_ACTIONS[0];
  const mode = resolveAIHelpMode(ctx.subject, ctx.chapter, ctx.topic);
  const attempted = attemptedText.trim();

  const lines: string[] = [
    'Continuing my learning session in a new chat (previous chat reached its limit or got long).',
    `Level: Complete beginner learning Python Backend & Software Engineering (Day ${ctx.dayNumber} of 132).`,
    `Subject: ${ctx.subjectLabel}`,
    `Chapter: ${ctx.chapter}`,
    `Topic: ${ctx.topic}`,
    `Lesson Summary: ${ctx.explanation}`,
  ];

  if (ctx.taskSummary?.trim()) {
    lines.push(`Problem / Task: ${ctx.taskSummary.trim()}`);
  }
  if (typeof completedTodayCount === 'number' && typeof totalTodayCount === 'number') {
    lines.push(`Today's Lesson Progress: ${completedTodayCount} / ${totalTodayCount} tasks completed.`);
  }
  lines.push(`Previous Instruction: ${action.label}`);
  if (attempted) {
    lines.push(`What I tried / error / question: ${attempted.slice(0, 1000)}`);
  }
  lines.push('');
  lines.push(`Guidance: ${MODE_FOCUS[mode]}`);
  lines.push(
    'Please pick up smoothly from here in very easy English without repeating basic introductions I already finished.'
  );

  return lines.join('\n');
}

/**
 * Copies text safely via Clipboard API with a textarea fallback.
 * Returns false (never throws) when clipboard access is unavailable or denied.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy fallback
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok =
      typeof document.execCommand === 'function'
        ? document.execCommand('copy')
        : false;
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch {
    return false;
  }
}

export function openUrlInNewTab(url: string): void {
  if (typeof window === 'undefined') return;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function openExternalAIProvider(provider: AIProvider): void {
  openUrlInNewTab(provider.url);
}
