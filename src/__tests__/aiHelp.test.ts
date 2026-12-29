import { describe, expect, it } from 'vitest';
import {
  AI_PROVIDERS,
  buildLessonAIPrompt,
  copyTextSafely,
  QUICK_HELP_ACTIONS,
  resolveAIHelpMode,
} from '../lib/aiHelp';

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
});
