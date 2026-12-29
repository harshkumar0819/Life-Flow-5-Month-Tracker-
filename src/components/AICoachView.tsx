import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Info, Sparkles } from 'lucide-react';
import { getDayPlan } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { addDays, formatJournalDateHeading, PROGRAM_START_DATE } from '../data/dates';
import {
  AI_PROVIDERS,
  AIProvider,
  buildLessonAIPrompt,
  copyTextSafely,
  openExternalAIProvider,
  QUICK_HELP_ACTIONS,
  QuickHelpActionId,
} from '../lib/aiHelp';
import { buildCoachPrompt, COACH_TOOLS, CoachToolId } from '../lib/prompts';
import { JournalState, SubjectKey } from '../types/journal';

interface AICoachViewProps {
  activeDate: string;
  state: JournalState;
}

export function AICoachView({ activeDate, state }: AICoachViewProps) {
  const plan = getDayPlan(activeDate);
  const prevPlan = activeDate > PROGRAM_START_DATE ? getDayPlan(addDays(activeDate, -1)) : null;
  const lesson = useMemo(() => buildTeacherLesson(plan, prevPlan), [plan, prevPlan]);
  const cards = useMemo(
    () => buildSubjectMissionCards(plan, prevPlan, lesson),
    [plan, prevPlan, lesson]
  );

  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('python');
  const [selectedAction, setSelectedAction] = useState<QuickHelpActionId>('easy-english');
  const [extraText, setExtraText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [copiedManual, setCopiedManual] = useState(false);

  // Preserved legacy Study Coach tools state
  const [selectedTool, setSelectedTool] = useState<CoachToolId>('explain');
  const [legacyInput, setLegacyInput] = useState('');
  const [legacyCopied, setLegacyCopied] = useState(false);

  const activeCard = cards.find((c) => c.subject === selectedSubject) ?? cards[0];

  const prompt = useMemo(
    () =>
      buildLessonAIPrompt(
        {
          dayNumber: plan.dayNumber,
          subject: activeCard.subject,
          subjectLabel: activeCard.title,
          chapter: activeCard.chapter,
          topic: activeCard.topic,
          explanation: activeCard.whatLearn,
          taskSummary: activeCard.createOrPractise,
          codeContext:
            activeCard.starterCode ??
            activeCard.workedExample?.text ??
            activeCard.runAndTest?.runCmd,
        },
        selectedAction,
        extraText
      ),
    [plan.dayNumber, activeCard, selectedAction, extraText]
  );

  const legacyPrompt = useMemo(
    () => buildCoachPrompt(selectedTool, legacyInput, activeDate, state),
    [selectedTool, legacyInput, activeDate, state]
  );
  const toolMeta = COACH_TOOLS.find((t) => t.id === selectedTool) ?? COACH_TOOLS[0];

  const handleOpenProvider = async (provider: AIProvider) => {
    const ok = await copyTextSafely(prompt);
    openExternalAIProvider(provider);
    if (ok) {
      setCopyFailed(false);
      setStatusMessage(`Your question is copied. Paste it into the ${provider.name} chat.`);
    } else {
      setCopyFailed(true);
      setStatusMessage(
        `Opened ${provider.name}. Automatic copy was blocked — use the Copy button below to paste your question.`
      );
    }
  };

  const handleManualCopy = async () => {
    const ok = await copyTextSafely(prompt);
    if (ok) {
      setCopyFailed(false);
      setCopiedManual(true);
      setStatusMessage('Your question is copied. Paste it into the AI chat.');
      window.setTimeout(() => setCopiedManual(false), 1800);
    } else {
      setCopyFailed(true);
      setStatusMessage(
        'Clipboard access is unavailable — please select the text below and copy manually.'
      );
    }
  };

  const handleLegacyCopy = async () => {
    await copyTextSafely(legacyPrompt);
    setLegacyCopied(true);
    window.setTimeout(() => setLegacyCopied(false), 1800);
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[880px] space-y-5 animate-page-fade">
      <section className="notebook-book min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-7 space-y-5">
        <header className="border-b border-beige pb-4 space-y-1">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-sage-dark">
            Free External AI Help · Zero API Key or Billing
          </p>
          <h1 className="font-hand text-4xl font-bold leading-none text-[#373b32] sm:text-5xl">
            Personal AI Learning Assistant
          </h1>
          <p className="text-sm text-ink-soft">
            Day {plan.dayNumber} ({formatJournalDateHeading(activeDate)}) — choose a lesson, tap a quick question, then open ChatGPT, Claude, or Google Gemini.
          </p>
        </header>

        {/* Honest Transparency & Privacy Banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-dusty-blue bg-pastel-blue px-4 py-3 text-xs leading-relaxed text-pastel-blue-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            This app does <strong>not</strong> connect to a paid AI API or automatically submit messages. It prepares a beginner-friendly question using only the selected lesson&apos;s topic/task (never your private notes, passwords, or Supabase account details), copies it to your clipboard, and opens your chosen AI website in a new tab.
          </span>
        </div>

        {/* 1. Lesson Picker */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink">1. Pick today&apos;s lesson:</p>
          <div className="flex flex-wrap gap-1.5">
            {cards.map((c) => {
              const active = c.subject === activeCard.subject;
              return (
                <button
                  key={c.subject}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(c.subject);
                    setStatusMessage(null);
                  }}
                  className={`min-h-[36px] rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-sage-dark bg-sage-dark text-white'
                      : 'border-beige-strong/80 bg-paper text-ink-soft hover:border-sage hover:text-sage-dark'
                  }`}
                >
                  {c.title}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-muted">
            Selected: <strong className="text-ink">{activeCard.chapterLabel}</strong> — {activeCard.topic}
          </p>
        </div>

        {/* 2. All 10 Quick Help Buttons */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink">2. What do you need help with?</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_HELP_ACTIONS.map((action) => {
              const active = action.id === selectedAction;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    setSelectedAction(action.id);
                    setStatusMessage(null);
                  }}
                  className={`min-h-[36px] rounded-full border px-3 py-1 text-left text-xs font-medium transition ${
                    active
                      ? 'border-sage-dark bg-sage-dark text-white'
                      : 'border-beige-strong/80 bg-paper text-ink-soft hover:border-sage hover:text-sage-dark'
                  }`}
                >
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Optional Extra Question / Error */}
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-ink">
            3. Optional: paste an error, code snippet, or English sentence
          </span>
          <textarea
            rows={3}
            value={extraText}
            onChange={(e) => setExtraText(e.target.value)}
            placeholder="Paste what confused you (never paste passwords, API keys, or secrets)..."
            className="w-full rounded-xl border border-beige-strong/80 bg-sheet px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
          />
        </label>

        {/* 4. Direct Free AI Provider Buttons */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink">
            4. Copy question &amp; open an AI website (new tab):
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {AI_PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                type="button"
                onClick={() => void handleOpenProvider(provider)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sage-dark px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sage"
              >
                <span>{provider.name}</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </button>
            ))}
          </div>
          <p className="text-[11px] text-ink-muted">
            Availability and free usage limits depend on each AI provider and your account.
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
              copyFailed
                ? 'border-beige-strong bg-[#ede1ce] text-[#373b32]'
                : 'border-sage/35 bg-sage-soft text-sage-dark'
            }`}
          >
            {statusMessage}
          </div>
        )}

        {/* Prepared Prompt Preview + Fallback Manual Copy */}
        <div className="sticky-note space-y-2.5 rounded-xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink">
              Prepared Question (Ready to Paste)
            </span>
            <button
              type="button"
              onClick={() => void handleManualCopy()}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage"
            >
              {copiedManual ? (
                <Check className="h-3.5 w-3.5 text-sage-dark" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedManual ? 'Copied!' : 'Copy question'}</span>
            </button>
          </div>
          <textarea
            readOnly
            rows={8}
            value={prompt}
            aria-label="Prepared AI question preview"
            className="w-full rounded-lg border border-beige-strong/70 bg-sheet p-3 font-mono text-xs leading-relaxed text-ink-soft focus:border-sage focus:outline-none"
          />
        </div>

        {/* Preserved Classic Diary Prompt Builders */}
        <details className="rounded-xl border border-beige bg-paper/65 p-4">
          <summary className="cursor-pointer text-xs font-semibold text-ink-soft hover:text-sage-dark">
            More study coach templates (Revision quiz, Debug, Interview, Recovery &amp; Summary)
          </summary>
          <div className="mt-4 space-y-4">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {COACH_TOOLS.map((tool) => {
                const active = tool.id === selectedTool;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setSelectedTool(tool.id);
                      setLegacyCopied(false);
                    }}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-sage bg-sage-soft'
                        : 'border-beige bg-sheet hover:border-beige-strong'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Sparkles className={`h-3.5 w-3.5 ${active ? 'text-sage' : 'text-ink-muted'}`} />
                      <span>{tool.title}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{tool.subtitle}</p>
                  </button>
                );
              })}
            </div>
            <textarea
              rows={2}
              value={legacyInput}
              onChange={(e) => setLegacyInput(e.target.value)}
              placeholder={toolMeta.placeholder}
              className="w-full rounded-xl border border-beige bg-sheet px-3.5 py-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
            />
            <div className="rounded-lg border border-beige bg-sheet p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  Template Prompt
                </span>
                <button
                  type="button"
                  onClick={() => void handleLegacyCopy()}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-beige-strong bg-paper px-3 py-1 text-xs font-medium text-ink"
                >
                  {legacyCopied ? <Check className="h-3.5 w-3.5 text-sage-dark" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{legacyCopied ? 'Copied!' : 'Copy prompt'}</span>
                </button>
              </div>
              <pre className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-ink-soft">
                {legacyPrompt}
              </pre>
            </div>
          </div>
        </details>
      </section>
    </div>
  );
}
