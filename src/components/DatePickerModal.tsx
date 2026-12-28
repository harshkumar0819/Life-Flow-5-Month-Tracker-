import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useDialogA11y } from '../hooks/useDialogA11y';
import { getMonthPlans, MONTH_ROADMAP } from '../data/curriculum';
import {
  formatShortDate,
  getDayNumber,
  getLocalTodayISO,
  getProgramMonthIndex,
  isDateInProgram,
  parseISODate,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
} from '../data/dates';
import { getDayProgress } from '../lib/analytics';
import { JournalState } from '../types/journal';

interface DatePickerModalProps {
  open: boolean;
  activeDate: string;
  state: JournalState;
  onSelect: (date: string) => void;
  onClose: () => void;
}

const WEEKDAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function DatePickerModal({
  open,
  activeDate,
  state,
  onSelect,
  onClose,
}: DatePickerModalProps) {
  const [viewMonth, setViewMonth] = useState<number>(() => getProgramMonthIndex(activeDate));
  const [jumpDate, setJumpDate] = useState<string>(activeDate);
  const [jumpError, setJumpError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useDialogA11y({
    open,
    onClose,
    containerRef: dialogRef,
    initialFocusRef: closeBtnRef,
  });

  useEffect(() => {
    if (open) {
      setViewMonth(getProgramMonthIndex(activeDate));
      setJumpDate(activeDate);
      setJumpError(null);
    }
  }, [open, activeDate]);

  const monthInfo = MONTH_ROADMAP.find((m) => m.monthIndex === viewMonth) ?? MONTH_ROADMAP[0];
  const monthPlans = useMemo(() => getMonthPlans(viewMonth), [viewMonth]);

  // Compute Monday-first leading blanks so every date sits under its exact real 2027 weekday
  const leadingBlanks = useMemo(() => {
    if (monthPlans.length === 0) return 0;
    const jsDay = parseISODate(monthPlans[0].date).getUTCDay(); // Sun=0, Mon=1..Sat=6
    return (jsDay + 6) % 7; // Mon=0 .. Sun=6
  }, [monthPlans]);

  const monthStats = useMemo(() => {
    let completed = 0;
    let partial = 0;
    let pending = 0;
    for (const p of monthPlans) {
      const dp = getDayProgress(p.date, state);
      if (dp.total > 0 && dp.completed === dp.total) completed += 1;
      else if (dp.completed > 0) partial += 1;
      else pending += 1;
    }
    return { completed, partial, pending };
  }, [monthPlans, state]);

  if (!open) return null;

  const handleSelectDate = (date: string) => {
    onSelect(date);
    setJumpDate(date);
    setJumpError(null);
    onClose();
  };

  const handleGoToDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDateInProgram(jumpDate)) {
      setJumpError('Choose a date between 4 January 2027 and 15 May 2027.');
      return;
    }
    handleSelectDate(jumpDate);
  };

  const handleToday = () => {
    const today = getLocalTodayISO();
    const target = isDateInProgram(today) ? today : PROGRAM_START_DATE;
    setViewMonth(getProgramMonthIndex(target));
    handleSelectDate(target);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="calendar-modal-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="journal-sheet flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl focus:outline-none animate-page-fade"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-beige px-4 py-3.5 sm:px-5 sm:py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-sage">
              Interactive Calendar · 132 Days
            </p>
            <h2 id="calendar-modal-title" className="font-serif text-xl text-ink">
              4 Jan – 15 May 2027
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-ink-soft transition hover:bg-paper-deep hover:text-ink focus:outline-none focus:ring-2 focus:ring-sage"
            aria-label="Close calendar"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Go to Date + Today Bar */}
        <div className="border-b border-beige/80 bg-paper/55 px-4 py-3 sm:px-5">
          <form onSubmit={handleGoToDate} className="flex flex-wrap items-center gap-2">
            <label className="flex w-full min-w-0 items-center gap-2 rounded-lg border border-beige bg-sheet px-2.5 py-1.5 text-xs text-ink-soft sm:w-auto sm:flex-1">
              <CalendarIcon className="h-3.5 w-3.5 shrink-0 text-sage" />
              <span className="sr-only">Go to date</span>
              <input
                type="date"
                min={PROGRAM_START_DATE}
                max={PROGRAM_END_DATE}
                value={jumpDate}
                onChange={(e) => {
                  setJumpDate(e.target.value);
                  setJumpError(null);
                  if (isDateInProgram(e.target.value)) {
                    setViewMonth(getProgramMonthIndex(e.target.value));
                  }
                }}
                className="w-full bg-transparent font-mono text-xs text-ink focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-sage px-3.5 py-2 text-xs font-medium text-white transition hover:bg-sage-dark"
            >
              Go to Date
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="rounded-lg border border-sage/35 bg-sage-soft px-3 py-2 text-xs font-medium text-sage-dark transition hover:bg-sage hover:text-white"
            >
              {isDateInProgram(getLocalTodayISO()) ? 'Today' : 'Day 1'}
            </button>
          </form>
          {jumpError && <p className="mt-1.5 text-[11px] text-terracotta">{jumpError}</p>}
        </div>

        {/* Month Selector Tabs */}
        <div className="flex items-center justify-between gap-2 border-b border-beige/70 px-4 py-2.5 sm:px-5">
          <button
            type="button"
            disabled={viewMonth <= 1}
            onClick={() => setViewMonth((m) => Math.max(1, m - 1))}
            className="rounded-lg border border-beige bg-paper p-1.5 text-ink-soft transition hover:border-beige-strong disabled:opacity-35"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex flex-1 flex-wrap items-center justify-center gap-1 min-w-0">
            {MONTH_ROADMAP.map((m) => {
              const active = m.monthIndex === viewMonth;
              return (
                <button
                  key={m.monthIndex}
                  type="button"
                  onClick={() => setViewMonth(m.monthIndex)}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-sage text-white shadow-sm'
                      : 'text-ink-muted hover:bg-paper-deep hover:text-ink'
                  }`}
                >
                  {m.shortLabel.replace('Month ', 'M')} · {m.startDate.slice(5, 7) === '01' ? 'Jan' : m.startDate.slice(5, 7) === '02' ? 'Feb' : m.startDate.slice(5, 7) === '03' ? 'Mar' : m.startDate.slice(5, 7) === '04' ? 'Apr' : 'May'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={viewMonth >= 5}
            onClick={() => setViewMonth((m) => Math.min(5, m + 1))}
            className="rounded-lg border border-beige bg-paper p-1.5 text-ink-soft transition hover:border-beige-strong disabled:opacity-35"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Calendar Grid Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-serif text-lg text-ink">{monthInfo.label}</h3>
              <p className="text-xs text-ink-muted">{monthInfo.dateRangeLabel} · {monthInfo.projectTitle}</p>
            </div>
            <div className="flex items-center gap-2.5 font-mono text-[11px] text-ink-muted">
              <span className="text-sage-dark">{monthStats.completed} done</span>
              <span className="text-[#8C6B4F]">{monthStats.partial} partial</span>
              <span>{monthStats.pending} pending</span>
            </div>
          </div>

          {/* Mon–Sun Weekday Header */}
          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center font-mono text-[10.5px] font-medium text-ink-muted sm:gap-1.5 sm:text-[11px]">
            {WEEKDAY_HEADERS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Real Calendar Days */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {Array.from({ length: leadingBlanks }).map((_, i) => (
              <div key={`blank-${i}`} className="h-14 rounded-lg sm:h-16" aria-hidden="true" />
            ))}
            {monthPlans.map((plan) => {
              const prog = getDayProgress(plan.date, state);
              const isSelected = plan.date === activeDate;
              const isComplete = prog.total > 0 && prog.completed === prog.total;
              const isPartial = prog.completed > 0 && !isComplete;
              const calDay = Number(plan.date.slice(8, 10));

              const styleClass = isSelected
                ? 'border-sage bg-sage text-white shadow-sm'
                : isComplete
                  ? 'border-sage/45 bg-sage/20 text-sage-dark hover:bg-sage/30'
                  : isPartial
                    ? 'border-[#C9AE8C] bg-[#F4ECE1] text-ink hover:bg-[#EDE1D0]'
                    : 'border-beige bg-sheet text-ink-soft hover:border-beige-strong hover:bg-paper-deep';

              return (
                <button
                  key={plan.date}
                  type="button"
                  onClick={() => handleSelectDate(plan.date)}
                  title={`${plan.weekday}, ${formatShortDate(plan.date)} · Day ${plan.dayNumber} · Week ${plan.weekNumber} · ${prog.completed}/${prog.total} (${prog.percent}%)`}
                  className={`flex h-14 flex-col items-center justify-between rounded-xl border p-1.5 text-center transition sm:h-16 ${styleClass}`}
                >
                  <div className="flex w-full items-center justify-between leading-none">
                    <span className="font-mono text-[11px] font-semibold">{calDay}</span>
                    <span
                      className={`hidden font-mono text-[10px] sm:inline ${
                        isSelected ? 'text-white/80' : 'text-ink-muted'
                      }`}
                    >
                      D{plan.dayNumber}
                    </span>
                  </div>
                  <div
                    className={`w-full font-mono text-[10px] leading-none ${
                      isSelected ? 'text-white/95' : isComplete ? 'text-sage-dark font-medium' : isPartial ? 'text-[#8C6B4F]' : 'text-ink-muted'
                    }`}
                  >
                    {prog.completed > 0 ? `${prog.percent}%` : `D${plan.dayNumber}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Legend Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige bg-paper/65 px-4 py-3 text-[11px] text-ink-muted sm:px-5">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-sage/45 bg-sage/20" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-[#C9AE8C] bg-[#F4ECE1]" /> Partial
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-beige bg-sheet" /> Pending
            </span>
          </div>
          <span className="font-mono">
            Selected: Day {getDayNumber(activeDate) ?? 1} ({formatShortDate(activeDate)})
          </span>
        </div>
      </div>
    </div>
  );
}
