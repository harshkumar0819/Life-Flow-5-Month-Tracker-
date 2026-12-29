import { useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Info, Sparkles, X } from 'lucide-react';
import { useDialogA11y } from '../hooks/useDialogA11y';
import {
  AI_PROVIDERS,
  AIProvider,
  AIProviderId,
  buildLessonAIPrompt,
  copyTextSafely,
  LessonAIContext,
  openExternalAIProvider,
  openUrlInNewTab,
  QUICK_HELP_ACTIONS,
  QuickHelpActionId,
  validateSavedConversationUrl,
} from '../lib/aiHelp';

interface AskAIModalProps {
  isOpen: boolean;
  context: LessonAIContext | null;
  savedLinks?: Partial<Record<AIProviderId, string>>;
  onClose: () => void;
}

export function AskAIModal({ isOpen, context, savedLinks, onClose }: AskAIModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  useDialogA11y({
    open: isOpen,
    onClose,
    containerRef: panelRef,
    initialFocusRef: closeBtnRef,
  });

  const [selectedAction, setSelectedAction] = useState<QuickHelpActionId>('easy-english');
  const [extraText, setExtraText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [copiedManual, setCopiedManual] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const prompt = useMemo(() => {
    if (!context) return '';
    return buildLessonAIPrompt(context, selectedAction, extraText);
  }, [context, selectedAction, extraText]);

  if (!isOpen || !context) return null;

  const handleOpenProvider = async (provider: AIProvider, useSaved = false) => {
    const ok = await copyTextSafely(prompt);
    const saved = useSaved ? savedLinks?.[provider.id] : undefined;
    const validSaved =
      saved && validateSavedConversationUrl(provider.id, saved).valid
        ? validateSavedConversationUrl(provider.id, saved).normalizedUrl
        : undefined;

    if (validSaved) {
      openUrlInNewTab(validSaved);
    } else {
      openExternalAIProvider(provider);
    }

    if (ok) {
      setCopyFailed(false);
      setStatusMessage(
        validSaved
          ? `Your question is copied. Paste it into your saved ${provider.name} chat.`
          : `Your question is copied. Paste it into the ${provider.name} chat.`
      );
    } else {
      setCopyFailed(true);
      setShowPreview(true);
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
      setShowPreview(true);
      setStatusMessage('Clipboard access is unavailable — please select the text below and copy manually.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231f1a]/60 p-3 backdrop-blur-[1px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ask-ai-title"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-y-auto rounded-2xl border border-beige-strong bg-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-2 border-b border-beige bg-paper px-4 py-3.5 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <p className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-sage-dark">
              <Sparkles className="h-3 w-3" />
              <span>Ask AI · Free External Help</span>
            </p>
            <h2 id="ask-ai-title" className="font-hand text-3xl font-bold leading-none text-[#373b32]">
              {context.subjectLabel} Help
            </h2>
            <p className="truncate text-xs text-ink-soft">
              Day {context.dayNumber} · {context.topic}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Ask AI helper"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full border border-beige-strong bg-sheet px-3 py-1 text-xs font-medium text-ink hover:border-sage"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </header>

        <div className="space-y-4 px-4 py-4 sm:px-5">
          {/* Privacy & No-API Honesty Note */}
          <div className="flex items-start gap-2 rounded-lg border border-dusty-blue bg-pastel-blue px-3 py-2 text-[11.5px] leading-relaxed text-pastel-blue-ink">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              No API key or billing needed. This copies a ready-made question and opens your chosen AI website in a new tab — it does not submit automatically. Only this lesson&apos;s topic and task are included (never your private notes or account info).
            </span>
          </div>

          {/* 10 Quick Help Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">1. Choose what help you need:</p>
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
                    className={`min-h-[34px] rounded-full border px-3 py-1 text-left text-[11.5px] font-medium transition ${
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

          {/* Optional extra error/snippet */}
          <label className="block space-y-1">
            <span className="text-xs font-semibold text-ink">
              2. Optional: paste an error, line of code, or English sentence
            </span>
            <textarea
              rows={2}
              value={extraText}
              onChange={(e) => setExtraText(e.target.value)}
              placeholder="Leave blank if you just want help with today's lesson..."
              className="w-full resize-y rounded-lg border border-beige-strong/80 bg-paper/60 px-3 py-2 text-xs text-ink placeholder:text-ink-muted/70 focus:border-sage focus:outline-none"
            />
          </label>

          {/* 3 Direct AI Provider Buttons */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-ink">
              3. Copy question &amp; open an AI website (new tab):
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {AI_PROVIDERS.map((provider) => {
                const hasSaved = Boolean(savedLinks?.[provider.id]);
                return (
                  <div key={provider.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => void handleOpenProvider(provider, hasSaved)}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full bg-sage-dark px-4 py-2 text-xs font-semibold text-white transition hover:bg-sage"
                    >
                      <span>{hasSaved ? `Continue ${provider.name}` : provider.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </button>
                    {hasSaved && (
                      <button
                        type="button"
                        onClick={() => void handleOpenProvider(provider, false)}
                        className="w-full text-center text-[10.5px] font-medium text-sage-dark underline underline-offset-2 hover:text-sage"
                      >
                        Start new {provider.name} chat
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[10.5px] text-ink-muted">
              Free external websites only. Availability and usage limits depend on each provider and your account.
            </p>
          </div>

          {/* Confirmation / Fallback Status */}
          {statusMessage && (
            <div
              role="status"
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                copyFailed
                  ? 'border-beige-strong bg-[#ede1ce] text-[#373b32]'
                  : 'border-sage/35 bg-sage-soft text-sage-dark'
              }`}
            >
              {statusMessage}
            </div>
          )}

          {/* Prepared Question Preview & Manual Copy Fallback */}
          <div className="space-y-2 border-t border-beige pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowPreview((v) => !v)}
                className="text-xs font-medium text-sage-dark underline underline-offset-4 hover:text-sage"
              >
                {showPreview ? 'Hide prepared question' : 'Show prepared question'}
              </button>
              <button
                type="button"
                onClick={() => void handleManualCopy()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige-strong bg-paper px-3 py-1 text-xs font-medium text-ink hover:border-sage"
              >
                {copiedManual ? <Check className="h-3.5 w-3.5 text-sage-dark" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedManual ? 'Copied!' : 'Copy question'}</span>
              </button>
            </div>

            {showPreview && (
              <textarea
                readOnly
                rows={7}
                value={prompt}
                aria-label="Prepared AI question"
                className="w-full rounded-lg border border-beige bg-paper/75 p-3 font-mono text-[11.5px] leading-relaxed text-ink-soft focus:border-sage focus:outline-none"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
