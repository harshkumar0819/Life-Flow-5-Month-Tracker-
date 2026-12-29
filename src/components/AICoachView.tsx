import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  ExternalLink,
  Info,
  MessageSquare,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getDayPlan } from '../data/curriculum';
import { buildSubjectMissionCards } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { addDays, formatJournalDateHeading, PROGRAM_START_DATE } from '../data/dates';
import { getDayProgress } from '../lib/analytics';
import {
  AI_PROVIDERS,
  AIProvider,
  AIProviderId,
  buildLessonAIPrompt,
  buildNewChatContextPrompt,
  copyTextSafely,
  openExternalAIProvider,
  openUrlInNewTab,
  QUICK_HELP_ACTIONS,
  QuickHelpActionId,
  validateSavedConversationUrl,
} from '../lib/aiHelp';
import { buildCoachPrompt, COACH_TOOLS, CoachToolId } from '../lib/prompts';
import { JournalPreferences, JournalState, SubjectKey } from '../types/journal';

interface AICoachViewProps {
  activeDate: string;
  state: JournalState;
  onUpdatePreferences: (patch: Partial<JournalPreferences>) => void;
}

export function AICoachView({ activeDate, state, onUpdatePreferences }: AICoachViewProps) {
  const plan = getDayPlan(activeDate);
  const prevPlan = activeDate > PROGRAM_START_DATE ? getDayPlan(addDays(activeDate, -1)) : null;
  const lesson = useMemo(() => buildTeacherLesson(plan, prevPlan), [plan, prevPlan]);
  const cards = useMemo(
    () => buildSubjectMissionCards(plan, prevPlan, lesson),
    [plan, prevPlan, lesson]
  );
  const dayProgress = useMemo(() => getDayProgress(activeDate, state), [activeDate, state]);
  const savedLinks = state.preferences.aiChatLinks ?? {};

  const [selectedSubject, setSelectedSubject] = useState<SubjectKey>('python');
  const [selectedAction, setSelectedAction] = useState<QuickHelpActionId>('easy-english');
  const [extraText, setExtraText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [copiedManual, setCopiedManual] = useState(false);

  // Conversation URL draft & validation per provider
  const [linkDrafts, setLinkDrafts] = useState<Record<AIProviderId, string>>(() => ({
    chatgpt: savedLinks.chatgpt ?? '',
    claude: savedLinks.claude ?? '',
    gemini: savedLinks.gemini ?? '',
  }));
  const [linkMessages, setLinkMessages] = useState<
    Partial<Record<AIProviderId, { type: 'ok' | 'err'; text: string }>>
  >({});

  // Context handoff for "Start New Chat" / "My previous chat reached its limit"
  const [showContextHandoff, setShowContextHandoff] = useState(false);
  const [copiedContext, setCopiedContext] = useState(false);
  const [contextStatus, setContextStatus] = useState<string | null>(null);

  // Preserved legacy Study Coach tools state
  const [selectedTool, setSelectedTool] = useState<CoachToolId>('explain');
  const [legacyInput, setLegacyInput] = useState('');
  const [legacyCopied, setLegacyCopied] = useState(false);

  const activeCard = cards.find((c) => c.subject === selectedSubject) ?? cards[0];
  const lessonContext = useMemo(
    () => ({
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
    }),
    [plan.dayNumber, activeCard]
  );

  const prompt = useMemo(
    () => buildLessonAIPrompt(lessonContext, selectedAction, extraText),
    [lessonContext, selectedAction, extraText]
  );

  const handoffContext = useMemo(
    () =>
      buildNewChatContextPrompt(
        lessonContext,
        selectedAction,
        extraText,
        dayProgress.completed,
        dayProgress.total
      ),
    [lessonContext, selectedAction, extraText, dayProgress.completed, dayProgress.total]
  );

  const legacyPrompt = useMemo(
    () => buildCoachPrompt(selectedTool, legacyInput, activeDate, state),
    [selectedTool, legacyInput, activeDate, state]
  );
  const toolMeta = COACH_TOOLS.find((t) => t.id === selectedTool) ?? COACH_TOOLS[0];

  const handleSaveLink = (provider: AIProvider) => {
    const check = validateSavedConversationUrl(provider.id, linkDrafts[provider.id]);
    if (!check.valid || !check.normalizedUrl) {
      setLinkMessages((prev) => ({
        ...prev,
        [provider.id]: { type: 'err', text: check.error ?? 'Invalid conversation URL.' },
      }));
      return;
    }
    const nextLinks: Partial<Record<AIProviderId, string>> = {
      ...savedLinks,
      [provider.id]: check.normalizedUrl,
    };
    onUpdatePreferences({ aiChatLinks: nextLinks });
    setLinkDrafts((prev) => ({ ...prev, [provider.id]: check.normalizedUrl! }));
    setLinkMessages((prev) => ({
      ...prev,
      [provider.id]: {
        type: 'ok',
        text: `Saved your ${provider.name} conversation link locally.`,
      },
    }));
  };

  const handleClearLink = (provider: AIProvider) => {
    const nextLinks: Partial<Record<AIProviderId, string>> = { ...savedLinks };
    delete nextLinks[provider.id];
    onUpdatePreferences({
      aiChatLinks: Object.keys(nextLinks).length > 0 ? nextLinks : undefined,
    });
    setLinkDrafts((prev) => ({ ...prev, [provider.id]: '' }));
    setLinkMessages((prev) => ({
      ...prev,
      [provider.id]: { type: 'ok', text: `Cleared saved ${provider.name} link.` },
    }));
  };

  const handleContinueSaved = async (provider: AIProvider) => {
    const savedUrl = savedLinks[provider.id];
    if (!savedUrl) {
      setLinkMessages((prev) => ({
        ...prev,
        [provider.id]: {
          type: 'err',
          text: `No saved ${provider.name} chat yet. Open ${provider.homeUrl}, copy your conversation's URL from the address bar, paste it below, and tap Save.`,
        },
      }));
      return;
    }
    const check = validateSavedConversationUrl(provider.id, savedUrl);
    if (!check.valid || !check.normalizedUrl) {
      setLinkMessages((prev) => ({
        ...prev,
        [provider.id]: { type: 'err', text: check.error ?? 'Saved link is invalid.' },
      }));
      return;
    }
    const ok = await copyTextSafely(prompt);
    openUrlInNewTab(check.normalizedUrl);
    if (ok) {
      setCopyFailed(false);
      setStatusMessage(
        `Your question is copied. Paste it into your saved ${provider.name} conversation.`
      );
    } else {
      setCopyFailed(true);
      setStatusMessage(
        `Opened your saved ${provider.name} conversation. Automatic copy was blocked — use Copy question below.`
      );
    }
  };

  const handleStartNewChat = async (provider: AIProvider) => {
    const ok = await copyTextSafely(prompt);
    openExternalAIProvider(provider);
    if (ok) {
      setCopyFailed(false);
      setStatusMessage(
        `Your question is copied. Paste it into the new ${provider.name} chat.`
      );
    } else {
      setCopyFailed(true);
      setStatusMessage(
        `Opened a new ${provider.name} chat. Automatic copy was blocked — use Copy question below.`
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

  const handleCopyContext = async () => {
    const ok = await copyTextSafely(handoffContext);
    if (ok) {
      setCopiedContext(true);
      setContextStatus(
        'Previous context copied! Open a new chat (same or different provider) and paste it first.'
      );
      window.setTimeout(() => setCopiedContext(false), 1800);
    } else {
      setContextStatus(
        'Clipboard access is unavailable — select the context text below and copy it manually.'
      );
    }
  };

  const handleLegacyCopy = async () => {
    await copyTextSafely(legacyPrompt);
    setLegacyCopied(true);
    window.setTimeout(() => setLegacyCopied(false), 1800);
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[900px] space-y-5 animate-page-fade">
      <section className="notebook-book min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-7 space-y-6">
        <header className="border-b border-beige pb-4 space-y-1">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-sage-dark">
            Free External AI Help · Zero API Key or Billing
          </p>
          <h1 className="font-hand text-4xl font-bold leading-none text-[#373b32] sm:text-5xl">
            Personal AI Learning Assistant
          </h1>
          <p className="text-sm text-ink-soft">
            Day {plan.dayNumber} ({formatJournalDateHeading(activeDate)}) — continue a saved chat or start a new one cleanly.
          </p>
        </header>

        {/* Honest Transparency & Privacy Banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-dusty-blue bg-pastel-blue px-4 py-3 text-xs leading-relaxed text-pastel-blue-ink">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            This app does <strong>not</strong> use paid AI APIs, detect provider usage limits automatically, or transfer full chat histories automatically. It prepares a beginner-friendly question using only the selected lesson (never your private notes, emails, passwords, or Supabase details).
          </span>
        </div>

        {/* 1. Saved Conversations & Provider Actions */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-hand text-3xl font-bold leading-none text-[#373b32]">
              Your AI Providers
            </h2>
            <button
              type="button"
              onClick={() => setShowContextHandoff(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-beige-strong bg-paper px-3 py-1 text-xs font-medium text-ink-soft hover:border-sage hover:text-sage-dark"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>My previous chat reached its limit</span>
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {AI_PROVIDERS.map((provider) => {
              const savedUrl = savedLinks[provider.id];
              const msg = linkMessages[provider.id];
              return (
                <article
                  key={provider.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-beige-strong/80 bg-sheet p-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage-soft text-sage-dark">
                        <Bot className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-ink">{provider.name}</h3>
                        <p className="text-[11px] text-ink-muted">
                          {savedUrl ? 'Saved conversation ready' : 'No saved link yet'}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleContinueSaved(provider)}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full bg-sage-dark px-3 py-2 text-xs font-semibold text-white transition hover:bg-sage"
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                      <span>Continue Previous Chat</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleStartNewChat(provider)}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full border border-beige-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink hover:border-sage hover:text-sage-dark"
                    >
                      <Plus className="h-3.5 w-3.5 shrink-0" />
                      <span>Start New Chat</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </button>
                  </div>

                  {/* Save Conversation Link */}
                  <div className="space-y-1.5 border-t border-beige pt-2.5">
                    <label className="block text-[10.5px] font-medium uppercase tracking-wider text-ink-muted">
                      Saved Conversation Link
                    </label>
                    <input
                      type="url"
                      value={linkDrafts[provider.id]}
                      onChange={(e) =>
                        setLinkDrafts((prev) => ({ ...prev, [provider.id]: e.target.value }))
                      }
                      placeholder={provider.exampleUrl}
                      aria-label={`Saved ${provider.name} conversation URL`}
                      className="w-full rounded-lg border border-beige bg-paper/70 px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/70 focus:border-sage focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSaveLink(provider)}
                        className="rounded-full border border-sage/40 bg-sage-soft px-3 py-1 text-[11px] font-medium text-sage-dark hover:bg-sage hover:text-white"
                      >
                        {savedUrl ? 'Update' : 'Save'}
                      </button>
                      {savedUrl && (
                        <>
                          <button
                            type="button"
                            onClick={() => openUrlInNewTab(savedUrl)}
                            className="inline-flex items-center gap-1 rounded-full border border-beige-strong bg-sheet px-2.5 py-1 text-[11px] text-ink-soft hover:border-sage"
                          >
                            <span>Open</span>
                            <ExternalLink className="h-2.5 w-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleClearLink(provider)}
                            aria-label={`Clear saved ${provider.name} link`}
                            className="ml-auto rounded-full p-1 text-ink-muted hover:text-terracotta"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                    {msg && (
                      <p
                        role="status"
                        className={`text-[11px] leading-snug ${
                          msg.type === 'err' ? 'text-terracotta' : 'text-sage-dark'
                        }`}
                      >
                        {msg.text}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <p className="text-[11px] text-ink-muted">
            Availability and usage limits depend on each provider and your account. Saved links stay in this browser and sync safely with your diary backup.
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

        {/* 2. Lesson Context & 10 Quick Help Buttons */}
        <div className="space-y-4 border-t border-beige pt-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Lesson to ask about:</p>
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
                    className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition ${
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

          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">Quick help actions:</p>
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
                    className={`min-h-[34px] rounded-full border px-3 py-1 text-left text-xs font-medium transition ${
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

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">
              Optional: paste an error, code attempt, or English sentence
            </span>
            <textarea
              rows={2}
              value={extraText}
              onChange={(e) => setExtraText(e.target.value)}
              placeholder="Paste what you tried (never paste passwords, API keys, or secrets)..."
              className="w-full rounded-xl border border-beige-strong/80 bg-sheet px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
            />
          </label>
        </div>

        {/* 3. Prepared Question & Manual Copy */}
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
            rows={7}
            value={prompt}
            aria-label="Prepared AI question preview"
            className="w-full rounded-lg border border-beige-strong/70 bg-sheet p-3 font-mono text-xs leading-relaxed text-ink-soft focus:border-sage focus:outline-none"
          />
        </div>

        {/* 4. Prepare Previous Context (for New Chat or Usage Limit) */}
        <div className="rounded-xl border border-dusty-blue bg-pastel-blue/65 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-hand text-2xl font-bold leading-none text-pastel-blue-ink">
                Prepare Previous Context (for a New Chat)
              </h2>
              <p className="mt-1 text-xs text-ink-soft">
                Hit a usage limit or starting fresh? Copy this short summary and paste it into your new conversation. Your saved link stays untouched above.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!showContextHandoff && (
                <button
                  type="button"
                  onClick={() => setShowContextHandoff(true)}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-dusty-blue bg-sheet px-3.5 py-1.5 text-xs font-medium text-pastel-blue-ink hover:border-sage"
                >
                  Prepare Previous Context
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowContextHandoff(true);
                  void handleCopyContext();
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white hover:bg-sage"
              >
                {copiedContext ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedContext ? 'Context copied!' : 'Copy Context'}</span>
              </button>
            </div>
          </div>

          {contextStatus && (
            <p role="status" className="text-xs font-medium text-sage-dark">
              {contextStatus}
            </p>
          )}

          {showContextHandoff && (
            <textarea
              readOnly
              rows={7}
              value={handoffContext}
              aria-label="Prepared previous context summary"
              className="w-full rounded-lg border border-dusty-blue bg-sheet p-3 font-mono text-xs leading-relaxed text-ink-soft focus:border-sage focus:outline-none"
            />
          )}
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
