import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Info, Sparkles } from 'lucide-react';
import { getDayPlan } from '../data/curriculum';
import { formatJournalDateHeading } from '../data/dates';
import { buildCoachPrompt, COACH_TOOLS, CoachToolId } from '../lib/prompts';
import { JournalState } from '../types/journal';

interface AICoachViewProps {
  activeDate: string;
  state: JournalState;
}

export function AICoachView({ activeDate, state }: AICoachViewProps) {
  const [selectedTool, setSelectedTool] = useState<CoachToolId>('explain');
  const [userInput, setUserInput] = useState('');
  const [copied, setCopied] = useState(false);

  const plan = getDayPlan(activeDate);
  const toolMeta = COACH_TOOLS.find((t) => t.id === selectedTool) ?? COACH_TOOLS[0];

  const prompt = useMemo(
    () => buildCoachPrompt(selectedTool, userInput, activeDate, state),
    [selectedTool, userInput, activeDate, state]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      // Fallback for older mobile webviews
      const ta = document.createElement('textarea');
      ta.value = prompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleOpenChatGPT = async () => {
    await handleCopy();
    const encoded = prompt.length < 1800 ? `?q=${encodeURIComponent(prompt)}` : '';
    window.open(`https://chatgpt.com/${encoded}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <header className="border-b border-beige pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
            Zero Paid API Required
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">AI Study Coach</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Thoughtfully crafted prompts tailored to Day {plan.dayNumber} ({formatJournalDateHeading(activeDate)}),
            ready to copy straight into ChatGPT.
          </p>
        </header>

        {/* Honest Transparency Banner */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-beige bg-paper/70 px-4 py-3 text-xs leading-relaxed text-ink-soft">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
          <span>
            This first version generates <strong>structured prompts locally</strong> using your real diary data —
            it does not connect to a paid AI API or fake AI answers inside the journal. Click{' '}
            <strong>Copy &amp; Open ChatGPT</strong> to paste and learn freely.
          </span>
        </div>

        {/* Tool Picker */}
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {COACH_TOOLS.map((tool) => {
            const active = tool.id === selectedTool;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setSelectedTool(tool.id);
                  setCopied(false);
                }}
                className={`rounded-xl border p-3.5 text-left transition ${
                  active
                    ? 'border-sage bg-sage-soft/75 shadow-sm'
                    : 'border-beige bg-sheet hover:border-beige-strong hover:bg-paper/60'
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

        {/* Prompt Input */}
        <div className="mt-6">
          <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            {toolMeta.inputLabel}
          </label>
          <textarea
            rows={3}
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={toolMeta.placeholder}
            className="w-full rounded-xl border border-beige bg-sheet px-4 py-3 text-sm text-ink placeholder:text-ink-muted focus:border-sage focus:outline-none"
          />
        </div>

        {/* Generated Prompt Preview */}
        <div className="mt-5 rounded-xl border border-beige bg-paper/55 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
              Ready-to-use Prompt
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-beige-strong bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage/50 hover:text-sage-dark"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-sage" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy prompt'}</span>
              </button>
              <button
                type="button"
                onClick={handleOpenChatGPT}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sage px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-sage-dark"
              >
                <span>Open ChatGPT</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-ink-soft">
            {prompt}
          </pre>
        </div>
      </section>
    </div>
  );
}
