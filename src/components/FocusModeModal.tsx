import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  X,
} from 'lucide-react';
import { SubjectMissionCard } from '../data/curriculum/subjectCards';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { getCompletionEncouragement } from '../lib/mentor';

interface FocusModeModalProps {
  isOpen: boolean;
  dayNumber: number;
  cards: SubjectMissionCard[];
  completedTasks: Record<string, boolean>;
  activeDate: string;
  initialIndex?: number;
  onClose: () => void;
  onCompleteCard: (card: SubjectMissionCard) => void;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusModeModal({
  isOpen,
  dayNumber,
  cards,
  completedTasks,
  activeDate,
  initialIndex,
  onClose,
  onCompleteCard,
}: FocusModeModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogA11y({ open: isOpen, onClose, containerRef: panelRef });

  const [index, setIndex] = useState(initialIndex ?? 0);
  const [secondsLeft, setSecondsLeft] = useState(() => (cards[initialIndex ?? 0]?.plannedMinutes ?? 30) * 60);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      return;
    }
    const firstPending = cards.findIndex((c) =>
      c.taskSuffixes.some((s) => !completedTasks[`${activeDate}:${s}`])
    );
    const startIdx =
      initialIndex !== undefined
        ? Math.min(cards.length - 1, Math.max(0, initialIndex))
        : firstPending >= 0
          ? firstPending
          : 0;
    setIndex(startIdx);
    setSecondsLeft((cards[startIdx]?.plannedMinutes ?? 30) * 60);
    setRunning(false);
    setFeedback(null);
    // Reset only when opening Focus Mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeDate]);

  useEffect(() => {
    if (!isOpen || !running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, running]);

  if (!isOpen || cards.length === 0) return null;

  const card = cards[Math.min(index, cards.length - 1)];
  const isCardDone = card.taskSuffixes.every((s) => Boolean(completedTasks[`${activeDate}:${s}`]));
  const doneCount = cards.filter((c) =>
    c.taskSuffixes.every((s) => Boolean(completedTasks[`${activeDate}:${s}`]))
  ).length;
  const learnLink = card.learnLinks[0];
  const practiceLink = card.practiceLinks[0];

  const goTo = (nextIdx: number) => {
    const safeIdx = Math.min(cards.length - 1, Math.max(0, nextIdx));
    setIndex(safeIdx);
    setSecondsLeft(cards[safeIdx].plannedMinutes * 60);
    setRunning(false);
  };

  const handleMarkCompleteAndNext = () => {
    if (!isCardDone) {
      onCompleteCard(card);
      setFeedback(getCompletionEncouragement(card.subject));
    }
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    const nextPending = cards.findIndex(
      (c, i) =>
        i > index && c.taskSuffixes.some((s) => !completedTasks[`${activeDate}:${s}`])
    );
    if (nextPending >= 0) {
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        goTo(nextPending);
      }, 450);
    } else if (index < cards.length - 1) {
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        goTo(index + 1);
      }, 450);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231f1a]/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="focus-mode-title"
    >
      <div
        ref={panelRef}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto rounded-2xl border border-beige-strong bg-paper"
      >
        {/* Top bar */}
        <header className="flex items-center justify-between gap-2 border-b border-beige bg-[#f5f4ec] px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-sage-dark">
              Daily Focus Mode · Day {dayNumber} · {doneCount}/{cards.length} subjects done
            </p>
            <h2 id="focus-mode-title" className="truncate font-hand text-3xl font-bold text-[#39443a]">
              {card.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full border border-beige-strong bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage"
            aria-label="Exit Focus Mode"
          >
            <X className="h-4 w-4" />
            <span>Exit</span>
          </button>
        </header>

        {/* Body */}
        <div className="space-y-5 px-4 py-5 sm:px-6 sm:py-6">
          {/* Chapter + Objective */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sage-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-sage-dark">
                {card.chapterLabel}
              </span>
              <span className="rounded-full bg-paper-deep px-2.5 py-0.5 font-mono text-[11px] text-ink-soft">
                {card.plannedMinutes} min target
              </span>
              {isCardDone && (
                <span className="rounded-full bg-sage px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Completed
                </span>
              )}
            </div>
            <p className="text-[15.5px] font-medium text-ink">{card.topic}</p>
            <p className="break-words text-sm leading-relaxed text-ink-soft">
              <strong className="text-ink">Objective:</strong> {card.objective}
            </p>
            <p className="break-words text-xs text-ink-muted">
              <strong className="text-ink-soft">Expected result:</strong> {card.expectedResult}
            </p>
          </div>

          {/* Simple Focus Timer */}
          <div className="flex flex-col items-center gap-3 rounded-xl border border-sage/30 bg-[#eff3ea] p-5 sm:flex-row sm:justify-between">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-sage-dark">
                Focus Timer
              </p>
              <div className="font-mono text-4xl font-semibold tracking-tight text-[#39443a]">
                {formatClock(secondsLeft)}
              </div>
              {secondsLeft === 0 && (
                <p className="text-xs font-medium text-sage-dark">
                  Time is up — check your output before marking done!
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-sage-dark px-5 py-2 text-sm font-medium text-white transition hover:bg-sage"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{running ? 'Pause' : 'Start Timer'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(card.plannedMinutes * 60);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:border-sage"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Learn Here & Practice Here */}
          <div className="grid gap-3 sm:grid-cols-2">
            {learnLink && (
              <a
                href={learnLink.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-2 rounded-xl border border-[#c5d7e3] bg-pastel-blue/35 p-4 text-sm transition hover:border-pastel-blue-ink/50"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-pastel-blue-ink">
                    Learn Here
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-ink">{learnLink.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{learnLink.section}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-pastel-blue-ink" />
              </a>
            )}
            {practiceLink && (
              <a
                href={practiceLink.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between gap-2 rounded-xl border border-[#dfd0bc] bg-[#fbf6ef] p-4 text-sm transition hover:border-[#b07d3c]"
              >
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7a5b39]">
                    Practice Here
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-ink">{practiceLink.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{practiceLink.section}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#7a5b39]" />
              </a>
            )}
          </div>

          {/* Quiet first 3 steps */}
          <div className="rounded-xl border border-beige bg-sheet p-4 space-y-1.5 text-sm">
            <p className="font-semibold text-ink">Right now, do this:</p>
            <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed text-ink-soft">
              {card.steps.slice(0, 3).map((s, i) => (
                <li key={i} className="break-words">{s.replace(/\*\*/g, '').replace(/`/g, '')}</li>
              ))}
            </ol>
          </div>

          {feedback && (
            <p
              role="status"
              className="rounded-lg border border-sage/35 bg-sage-soft/75 px-3.5 py-2 text-xs font-medium text-sage-dark"
            >
              {feedback}
            </p>
          )}
        </div>

        {/* Footer actions */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-beige bg-[#f5f4ec] px-4 py-3.5 sm:px-6">
          <div className="flex gap-1.5">
            {cards.map((c, i) => {
              const d = c.taskSuffixes.every((s) => Boolean(completedTasks[`${activeDate}:${s}`]));
              return (
                <button
                  key={c.subject}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Jump to ${c.title}`}
                  className={`h-2.5 w-6 rounded-full transition ${
                    i === index ? 'bg-sage-dark' : d ? 'bg-sage/65' : 'bg-beige-strong/60'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {index < cards.length - 1 && (
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-xs font-medium text-ink transition hover:border-sage"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleMarkCompleteAndNext}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-sage-dark px-5 py-2 text-xs font-semibold text-white transition hover:bg-sage"
            >
              <Check className="h-4 w-4" />
              <span>{isCardDone ? 'Completed' : 'Mark Complete'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
