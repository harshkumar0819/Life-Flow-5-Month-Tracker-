import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  FileText,
  Printer,
  Sparkles,
} from 'lucide-react';
import {
  addDays,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
  TOTAL_PROGRAM_DAYS,
} from '../data/dates';
import {
  buildSuggestedCollegeReport,
  hasSavedCollegeReportContent,
} from '../lib/collegeReport';
import { CollegeDailyReport, DayEntry, JournalState } from '../types/journal';

interface CollegeTrainingDiaryViewProps {
  activeDate: string;
  state: JournalState;
  lastSavedLabel: string;
  onSelectDate: (date: string) => void;
  onOpenCalendar: () => void;
  onUpdateDayEntry: (date: string, patch: Partial<DayEntry>) => void;
}

export function CollegeTrainingDiaryView({
  activeDate,
  state,
  lastSavedLabel,
  onSelectDate,
  onOpenCalendar,
  onUpdateDayEntry,
}: CollegeTrainingDiaryViewProps) {
  const [notice, setNotice] = useState<string | null>(null);

  const suggested = useMemo(
    () => buildSuggestedCollegeReport(activeDate, state),
    [activeDate, state]
  );

  const saved = state.dayEntries[activeDate]?.collegeReport;
  const hasSaved = hasSavedCollegeReportContent(saved);
  const studentName = state.preferences.ownerName.trim() || 'Student';

  const currentValues = {
    topicsLearned: saved?.topicsLearned ?? suggested.topicsLearned,
    practicalWork: saved?.practicalWork ?? suggested.practicalWork,
    tasksCompleted: saved?.tasksCompleted ?? suggested.tasksCompleted,
    projectWork: saved?.projectWork ?? suggested.projectWork,
    whatILearned: saved?.whatILearned ?? suggested.whatILearned,
    totalHours: saved?.totalHours ?? suggested.totalHours,
    tomorrowPlan: saved?.tomorrowPlan ?? suggested.tomorrowPlan,
  };

  const canGoPrev = activeDate > PROGRAM_START_DATE;
  const canGoNext = activeDate < PROGRAM_END_DATE;

  const updateField = (
    key: keyof Omit<CollegeDailyReport, 'updatedAt'>,
    value: string
  ) => {
    const nextReport: CollegeDailyReport = {
      ...currentValues,
      [key]: value,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDayEntry(activeDate, { collegeReport: nextReport });
  };

  const handleGenerateReport = () => {
    if (hasSaved) {
      const ok = window.confirm(
        `Refresh Day ${suggested.dayNumber}'s College Training Diary fields using today's latest LifeFlow tasks and notes?`
      );
      if (!ok) return;
    }

    const fresh: CollegeDailyReport = {
      topicsLearned: suggested.topicsLearned,
      practicalWork: suggested.practicalWork,
      tasksCompleted: suggested.tasksCompleted,
      projectWork: suggested.projectWork,
      whatILearned: suggested.whatILearned,
      totalHours: suggested.totalHours,
      tomorrowPlan: suggested.tomorrowPlan,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDayEntry(activeDate, { collegeReport: fresh });
    setNotice(
      `Generated Day ${suggested.dayNumber} report from your saved LifeFlow data (${suggested.completedCount}/${suggested.totalCount} tasks completed). Every field is editable below.`
    );
    window.setTimeout(() => setNotice(null), 4000);
  };

  const handlePrint = () => {
    window.print();
  };

  const fields: {
    key: keyof Omit<CollegeDailyReport, 'updatedAt'>;
    number: number;
    label: string;
    rows: number;
    hint?: string;
    isSingleLine?: boolean;
  }[] = [
    {
      key: 'topicsLearned',
      number: 2,
      label: "Today's Topics Learned",
      rows: 3,
    },
    {
      key: 'practicalWork',
      number: 3,
      label: 'Practical Work / Coding Practice',
      rows: 3,
    },
    {
      key: 'tasksCompleted',
      number: 4,
      label: 'Tasks Completed',
      rows: 3,
      hint: `${suggested.completedCount} / ${suggested.totalCount} tasks actually marked completed in LifeFlow`,
    },
    {
      key: 'projectWork',
      number: 5,
      label: 'Project Work Done',
      rows: 2,
    },
    {
      key: 'whatILearned',
      number: 6,
      label: 'What I Learned Today',
      rows: 3,
    },
    {
      key: 'totalHours',
      number: 7,
      label: 'Total Training Hours',
      rows: 1,
      isSingleLine: true,
    },
    {
      key: 'tomorrowPlan',
      number: 8,
      label: "Tomorrow's Plan",
      rows: 2,
    },
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-[820px] space-y-4 animate-page-fade">
      {/* Screen-only Controls Toolbar */}
      <div className="print-hidden flex flex-col gap-3 rounded-2xl border border-beige bg-sheet p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => onSelectDate(addDays(activeDate, -1))}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-beige-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous Day</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalendar}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-3 py-1.5 font-mono text-xs font-medium text-ink-soft transition hover:border-sage"
            title="Jump to any of the 132 training days"
          >
            <Calendar className="h-3.5 w-3.5 text-sage" />
            <span>
              Day {suggested.dayNumber} / {TOTAL_PROGRAM_DAYS}
            </span>
          </button>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => onSelectDate(addDays(activeDate, 1))}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-beige-strong bg-paper px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
          >
            <span>Next Day</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleGenerateReport}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-sage/40 bg-sage-soft px-3.5 py-1.5 text-xs font-semibold text-sage-dark transition hover:bg-sage hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Generate Daily Report</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="print-hidden rounded-xl border border-sage/35 bg-sage-soft px-4 py-2.5 text-xs font-medium text-sage-dark"
        >
          {notice}
        </div>
      )}

      {/* Printable One-Page A4 College Training Diary Sheet */}
      <article className="college-print-sheet notebook-book rounded-2xl px-5 py-6 sm:px-8 sm:py-7 space-y-4">
        <header className="border-b border-beige-strong pb-3.5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sage-dark">
              5-Month Industrial Training · 4 Jan – 15 May 2027
            </p>
            <h1 className="mt-0.5 flex items-center gap-2 font-hand text-4xl font-bold leading-none text-[#373b32]">
              <FileText className="print-hidden h-6 w-6 text-sage" />
              <span>College Training Diary</span>
            </h1>
            <p className="mt-1 text-xs text-ink-soft">
              Daily Report · Student: <strong className="text-ink">{studentName}</strong>
            </p>
          </div>

          <div className="text-right font-mono text-xs text-ink-soft">
            <div className="font-semibold text-ink">
              Day {suggested.dayNumber} of {TOTAL_PROGRAM_DAYS}
            </div>
            <div>{suggested.dateHeading}</div>
            <div className="print-hidden mt-0.5 text-[10.5px] text-ink-muted">
              {hasSaved ? 'Saved report' : 'Auto-suggested draft'} · {lastSavedLabel}
            </div>
          </div>
        </header>

        {/* Field 1: Date & Day Number (clean read-only summary row) */}
        <div className="rounded-lg border border-beige bg-paper/65 px-3.5 py-2 text-xs">
          <strong className="font-mono uppercase tracking-wider text-ink-muted">
            1. Date and Day Number:
          </strong>{' '}
          <span className="font-medium text-ink">
            {suggested.dateHeading} — Day {suggested.dayNumber} of {TOTAL_PROGRAM_DAYS}
          </span>
        </div>

        {/* Fields 2–8: Editable on screen, clean unclipped text when printed to A4 PDF */}
        <div className="space-y-3">
          {fields.map((f) => {
            const val = currentValues[f.key];
            return (
              <div
                key={f.key}
                className="rounded-lg border border-beige bg-sheet px-3.5 py-2.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <label
                    htmlFor={`college-field-${f.key}`}
                    className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-sage-dark"
                  >
                    {f.number}. {f.label}
                  </label>
                  {f.hint && (
                    <span className="text-[10.5px] text-ink-muted">{f.hint}</span>
                  )}
                </div>

                {/* Screen editor */}
                {f.isSingleLine ? (
                  <input
                    id={`college-field-${f.key}`}
                    type="text"
                    value={val}
                    onChange={(e) => updateField(f.key, e.target.value)}
                    className="print-hidden mt-1 w-full rounded border border-beige bg-paper/55 px-2.5 py-1.5 text-sm text-ink focus:border-sage focus:outline-none"
                  />
                ) : (
                  <textarea
                    id={`college-field-${f.key}`}
                    rows={f.rows}
                    value={val}
                    onChange={(e) => updateField(f.key, e.target.value)}
                    className="print-hidden mt-1 w-full resize-y rounded border border-beige bg-paper/55 px-2.5 py-1.5 text-[13px] leading-snug text-ink focus:border-sage focus:outline-none"
                  />
                )}

                {/* Crisp print-only view so multi-line text never gets cut off on PDF */}
                <p className="hidden whitespace-pre-wrap pt-1 text-[12px] leading-snug text-[#1f241f] print:block">
                  {val.trim() || '—'}
                </p>
              </div>
            );
          })}
        </div>

        {/* College Submission Signature Footer (visible in Print / PDF) */}
        <div className="hidden grid-cols-2 gap-12 border-t border-beige-strong pt-8 text-xs text-[#373b32] print:grid">
          <div className="border-t border-[#6e7469] pt-1.5 text-center">
            Student Signature ({studentName})
          </div>
          <div className="border-t border-[#6e7469] pt-1.5 text-center">
            Training Supervisor / Faculty Signature
          </div>
        </div>
      </article>

      <p className="print-hidden text-center text-[11px] text-ink-muted">
        All edits save automatically to this device and sync to Supabase when signed in. Tap <strong>Print / Save as PDF</strong> and choose A4 Portrait for a clean one-page college sheet.
      </p>
    </div>
  );
}
