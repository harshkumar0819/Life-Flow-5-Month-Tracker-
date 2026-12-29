import { describe, expect, it } from 'vitest';
import {
  AI_PROVIDERS,
  buildLessonAIPrompt,
  buildNewChatContextPrompt,
  copyTextSafely,
  QUICK_HELP_ACTIONS,
  resolveAIHelpMode,
  validateSavedConversationUrl,
} from '../lib/aiHelp';
import { normalizeJournalState } from '../lib/storage';
import { mergeJournalStates } from '../lib/syncMerge';

describe('Personal AI Learning Assistant (Ask AI)', () => {
  it('provides the exact 3 free external AI provider URLs without requiring API keys', () => {
    expect(AI_PROVIDERS.map((p) => ({ id: p.id, name: p.name, url: p.url }))).toEqual([
      { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
      { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
      { id: 'gemini', name: 'Google Gemini', url: 'https://gemini.google.com/app' },
    ]);
  });

  it('includes all 10 requested quick-help actions', () => {
    expect(QUICK_HELP_ACTIONS).toHaveLength(10);
    const labels = QUICK_HELP_ACTIONS.map((a) => a.label);
    expect(labels).toContain('Explain this topic in very easy English.');
    expect(labels).toContain('Explain with a real-life example.');
    expect(labels).toContain('Teach me step by step.');
    expect(labels).toContain('Explain this code line by line.');
    expect(labels).toContain('Give me a hint, not the answer.');
    expect(labels).toContain('Help me understand this error.');
    expect(labels).toContain('Give me 5 practice questions.');
    expect(labels).toContain('Test my understanding.');
    expect(labels).toContain('Help me write simple notes.');
    expect(labels).toContain('Explain why this topic is important.');
  });

  it('adapts help mode cleanly across Python, DSA, SQL, FastAPI/Backend, English, Blender, and Projects', () => {
    expect(resolveAIHelpMode('python', 'Python Fundamentals', 'Variables & print()')).toBe('python');
    expect(resolveAIHelpMode('dsa', 'Two Pointers', 'Valid Palindrome')).toBe('dsa');
    expect(resolveAIHelpMode('python', 'SQL Basics', 'PostgreSQL SELECT & JOIN')).toBe('sql');
    expect(resolveAIHelpMode('project', 'Backend API', 'FastAPI JWT authentication routes')).toBe('backend');
    expect(resolveAIHelpMode('english', 'Grammar', 'Simple speaking practice')).toBe('english');
    expect(resolveAIHelpMode('blender', 'Modeling', 'Cube & keyframes')).toBe('blender');
    expect(resolveAIHelpMode('project', 'CLI App', 'Build menu loop')).toBe('project');
    expect(resolveAIHelpMode('revision', 'Recall', 'Week 1 review')).toBe('revision');
  });

  it('builds context-aware prompts for every quick action while keeping private data out', () => {
    const ctx = {
      dayNumber: 1,
      subject: 'python' as const,
      subjectLabel: 'Python Backend',
      chapter: 'Python Fundamentals',
      topic: 'Variables & print()',
      explanation: 'Variables hold values with clear names.',
      taskSummary: 'Create day01.py and print name, age, and college.',
      codeContext: 'name = "Asha"\nprint(name)',
    };

    for (const action of QUICK_HELP_ACTIONS) {
      const prompt = buildLessonAIPrompt(ctx, action.id, 'NameError: name "naem" is not defined');
      expect(prompt).toContain('Day 1 of 132');
      expect(prompt).toContain('complete beginner');
      expect(prompt).toContain('Variables & print()');
      expect(prompt).toContain(action.instruction);
      expect(prompt).toContain('NameError');
      expect(prompt).not.toMatch(/supabase|password|token|secret|\.env/i);
    }
  });

  it('returns false safely instead of throwing when clipboard access is unavailable', async () => {
    const ok = await copyTextSafely('Test prompt');
    expect(ok).toBe(false);
  });

  it('strictly validates saved conversation URLs to official HTTPS provider domains only', () => {
    expect(validateSavedConversationUrl('chatgpt', 'https://chatgpt.com/c/abc-123').valid).toBe(true);
    expect(validateSavedConversationUrl('chatgpt', 'https://chat.openai.com/c/abc-123').valid).toBe(true);
    expect(validateSavedConversationUrl('claude', 'https://claude.ai/chat/xyz-789').valid).toBe(true);
    expect(validateSavedConversationUrl('gemini', 'https://gemini.google.com/app/abc').valid).toBe(true);

    // Reject cross-provider, HTTP, JS, or phishing URLs
    expect(validateSavedConversationUrl('claude', 'https://chatgpt.com/c/123').valid).toBe(false);
    expect(validateSavedConversationUrl('chatgpt', 'http://chatgpt.com/c/123').valid).toBe(false);
    expect(validateSavedConversationUrl('gemini', 'https://gemini.google.com.evil.com/app').valid).toBe(false);
    expect(validateSavedConversationUrl('chatgpt', 'javascript:alert(1)').valid).toBe(false);
    expect(validateSavedConversationUrl('claude', 'not-a-url').valid).toBe(false);

    // Claude homeUrl never forces /new when continuing
    const claude = AI_PROVIDERS.find((p) => p.id === 'claude')!;
    expect(claude.homeUrl).toBe('https://claude.ai/');
    expect(claude.url).toBe('https://claude.ai/new');
  });

  it('builds privacy-safe new-chat handoff context and preserves saved links across storage & sync', () => {
    const handoff = buildNewChatContextPrompt(
      {
        dayNumber: 3,
        subject: 'python',
        subjectLabel: 'Python Backend',
        chapter: 'Control Flow',
        topic: 'if / elif / else',
        explanation: 'Choose which code runs based on conditions.',
        taskSummary: 'Build budget guard clauses.',
      },
      'hint-only',
      'I got IndentationError on line 4',
      2,
      8
    );
    expect(handoff).toContain('Day 3 of 132');
    expect(handoff).toContain('2 / 8 tasks completed');
    expect(handoff).toContain('IndentationError');
    expect(handoff).not.toMatch(/supabase|password|token|secret|\.env/i);

    const local = normalizeJournalState({
      updatedAt: '2027-01-04T10:00:00.000Z',
      preferences: {
        ownerName: '',
        dailyLimitMinutes: 310,
        pageTurnSound: true,
        aiChatLinks: {
          claude: 'https://claude.ai/chat/my-study-thread',
          chatgpt: 'https://evil.example.com/fake',
        },
      },
    });
    expect(local.preferences.aiChatLinks?.claude).toBe('https://claude.ai/chat/my-study-thread');
    expect(local.preferences.aiChatLinks?.chatgpt).toBeUndefined();

    const remote = normalizeJournalState({
      updatedAt: '2027-01-04T09:00:00.000Z',
      preferences: {
        ownerName: '',
        dailyLimitMinutes: 310,
        aiChatLinks: {
          gemini: 'https://gemini.google.com/app/thread-1',
        },
      },
    });
    const { merged } = mergeJournalStates(local, remote);
    expect(merged.preferences.pageTurnSound).toBe(true);
    expect(merged.preferences.aiChatLinks?.claude).toBe('https://claude.ai/chat/my-study-thread');
    expect(merged.preferences.aiChatLinks?.gemini).toBe('https://gemini.google.com/app/thread-1');
  });
});
