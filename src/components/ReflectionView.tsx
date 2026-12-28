import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getDayPlan } from '../data/curriculum';
import {
  addDays,
  formatJournalDateHeading,
  formatShortDate,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
} from '../data/dates';
import { DayEntry, JournalState } from '../types/journal';

interface ReflectionViewProps {
  activeDate: string;
  state: JournalState;
  onSelectDate: (date: string) => void;
  onUpdateDayEntry: (date: string, patch: Partial<DayEntry>) => void;
}

export function ReflectionView({
  activeDate,
  state,
  onSelectDate,
  onUpdateDayEntry,
}: ReflectionViewProps) {
  const plan = getDayPlan(activeDate);
  const entry = state.dayEntries[activeDate];

  const recentEntries = useMemo(() => {
    return Object.entries(state.dayEntries)
      .filter(
        ([, e]) =>
          e.notes.trim() ||
          e.reflection.trim() ||
          (e.doubts ?? '').trim() ||
          (e.producedToday ?? '').trim() ||
          (e.mistakesMade ?? '').trim()
      )
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 10);
  }, [state.dayEntries]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[820px] space-y-5 animate-page-fade">
      <article className="notebook-book rounded-2xl px-5 py-6 sm:px-9 sm:py-8 space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-beige pb-5">
          <div className="space-y-1">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-sage-dark">
              The Discipline Diary – 2027 · Shared With Daily Diary
            </p>
            <h1 className="font-hand text-4xl font-bold text-[#3d352e] sm:text-5xl">
              My Reflection
            </h1>
            <p className="text-sm text-ink-soft">
              Day {plan.dayNumber} · {formatJournalDateHeading(activeDate)}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeDate <= PROGRAM_START_DATE}
              onClick={() => onSelectDate(addDays(activeDate, -1))}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              aria-label="Previous day reflection"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={activeDate >= PROGRAM_END_DATE}
              onClick={() => onSelectDate(addDays(activeDate, 1))}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              aria-label="Next day reflection"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </header>

        <div className="space-y-5">
          <label className="block space-y-1">
            <span className="font-hand text-2xl font-semibold text-sage-dark">
              What I understood today
            </span>
            <textarea
              rows={3}
              value={entry?.notes ?? ''}
              onChange={(e) => onUpdateDayEntry(activeDate, { notes: e.target.value })}
              placeholder="Explain today's idea calmly in your own words…"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-hand text-2xl font-semibold text-[#5f4d3b]">
              What I produced &amp; questions solved
            </span>
            <div className="grid gap-4 sm:grid-cols-2">
              <textarea
                rows={2}
                value={entry?.producedToday ?? ''}
                onChange={(e) => onUpdateDayEntry(activeDate, { producedToday: e.target.value })}
                placeholder="Files, commits, SQL queries, renders…"
                className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
              <textarea
                rows={2}
                value={entry?.questionsSolved ?? ''}
                onChange={(e) => onUpdateDayEntry(activeDate, { questionsSolved: e.target.value })}
                placeholder="DSA & practice questions finished…"
                className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1">
            <span className="font-hand text-2xl font-semibold text-terracotta">
              Mistakes, doubts &amp; what to revisit
            </span>
            <textarea
              rows={3}
              value={entry?.mistakesMade ?? ''}
              onChange={(e) => onUpdateDayEntry(activeDate, { mistakesMade: e.target.value })}
              placeholder="Mistakes are data, not failure — note what to fix gently next time…"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="font-hand text-2xl font-semibold text-pastel-blue-ink">
              Evening reflection &amp; calm note for tomorrow
            </span>
            <textarea
              rows={3}
              value={entry?.reflection ?? ''}
              onChange={(e) => onUpdateDayEntry(activeDate, { reflection: e.target.value })}
              placeholder="How did today feel? One small win to appreciate…"
              className="ruled-paper w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
            />
          </label>
        </div>

        {/* Recent Saved Reflections */}
        <section className="border-t border-beige pt-5 space-y-2.5">
          <h2 className="font-hand text-2xl font-semibold text-[#3d352e]">
            Saved Notebook Reflections ({recentEntries.length})
          </h2>
          {recentEntries.length === 0 ? (
            <p className="text-xs text-ink-muted">
              Your written reflections appear here automatically as you write each day.
            </p>
          ) : (
            <ul className="divide-y divide-beige rounded-xl border border-beige bg-paper/60">
              {recentEntries.map(([d, e]) => {
                const p = getDayPlan(d);
                const snippet = (e.reflection || e.notes || e.mistakesMade || e.producedToday || '').slice(0, 110);
                return (
                  <li key={d}>
                    <button
                      type="button"
                      onClick={() => onSelectDate(d)}
                      className="flex w-full flex-col gap-0.5 px-4 py-2.5 text-left transition hover:bg-[#eef2e8] sm:flex-row sm:items-baseline sm:justify-between sm:gap-3"
                    >
                      <span className="shrink-0 font-mono text-[11px] font-medium text-sage-dark">
                        Day {p.dayNumber} · {formatShortDate(d)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs text-ink-soft">
                        {snippet}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </article>
    </div>
  );
}
