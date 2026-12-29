import { useMemo, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Printer,
  RefreshCw,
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
  const studentName = state.preferences.ownerName.trim() || 'Student Name';

  const currentValues = {
    todaysWork: saved?.todaysWork ?? suggested.todaysWork,
    topicsLearned: saved?.topicsLearned ?? suggested.topicsLearned,
    practicalWork: saved?.practicalWork ?? suggested.practicalWork,
    whatILearned: saved?.whatILearned ?? suggested.whatILearned,
    tomorrowPlan: saved?.tomorrowPlan ?? suggested.tomorrowPlan,
    totalHours: saved?.totalHours ?? suggested.totalHours,
  };

  const canGoPrev = activeDate > PROGRAM_START_DATE;
  const canGoNext = activeDate < PROGRAM_END_DATE;

  const updateField = (
    key: keyof typeof currentValues,
    value: string
  ) => {
    const nextReport: CollegeDailyReport = {
      ...saved,
      ...currentValues,
      [key]: value,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDayEntry(activeDate, { collegeReport: nextReport });
  };

  const handleGenerateReport = () => {
    if (hasSaved) {
      const ok = window.confirm(
        `Update Day ${suggested.dayNumber}'s diary entry using your latest completed tasks and notes?`
      );
      if (!ok) return;
    }

    const fresh: CollegeDailyReport = {
      todaysWork: suggested.todaysWork,
      topicsLearned: suggested.topicsLearned,
      practicalWork: suggested.practicalWork,
      tasksCompleted: suggested.tasksCompleted,
      projectWork: suggested.projectWork,
      whatILearned: suggested.whatILearned,
      tomorrowPlan: suggested.tomorrowPlan,
      totalHours: suggested.totalHours,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDayEntry(activeDate, { collegeReport: fresh });
    setNotice(
      `Daily report refreshed from your saved work (${suggested.completedCount}/${suggested.totalCount} tasks completed). You can edit any line below.`
    );
    window.setTimeout(() => setNotice(null), 4000);
  };

  const sections: {
    key: keyof typeof currentValues;
    number: number;
    label: string;
    rows: number;
    singleLine?: boolean;
  }[] = [
    { key: 'todaysWork', number: 2, label: "Today's Work", rows: 3 },
    { key: 'topicsLearned', number: 3, label: 'Topics Covered', rows: 3 },
    { key: 'practicalWork', number: 4, label: 'Practical Work', rows: 3 },
    { key: 'whatILearned', number: 5, label: 'What I Learned', rows: 2 },
    { key: 'tomorrowPlan', number: 6, label: "Tomorrow's Plan", rows: 2 },
    {
      key: 'totalHours',
      number: 7,
      label: 'Training Duration',
      rows: 1,
      singleLine: true,
    },
  ];

  return (
    <div className="mx-auto w-full min-w-0 max-w-[794px] space-y-4 animate-page-fade">
      {/* Screen-only toolbar */}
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
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Generate Daily Report</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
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

      {/* Traditional Printable One-Page A4 College Industrial Training Diary */}
      <article className="college-print-sheet rounded-xl border border-[#d6c9b4] bg-[#fffdf8] px-6 py-7 sm:px-10 sm:py-8 space-y-5">
        {/* Clean Formal College Diary Heading */}
        <header className="college-print-header border-b-2 border-[#373b32]/80 pb-4 text-center space-y-1">
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-[#2b2e27] sm:text-3xl">
            College Industrial Training Diary
          </h1>
          <p className="text-xs text-[#54594e]">
            Five-Month Training Period · 4 January 2027 – 15 May 2027
          </p>
        </header>

        {/* 1. Date and Day Number */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dfd5c3] pb-3 text-sm text-[#2b2e27]">
          <p>
            <strong>1. Date:</strong> {suggested.dateHeading}
          </p>
          <p>
            <strong>Day Number:</strong> Day {suggested.dayNumber} of {TOTAL_PROGRAM_DAYS}
          </p>
          <p className="print-hidden w-full text-[11px] text-[#6a7063] sm:w-auto sm:text-right">
            {hasSaved ? 'Saved entry' : 'Draft suggestion'} · {lastSavedLabel}
          </p>
        </div>

        {/* 2–7. Simple Handwriting-Friendly Diary Sections */}
        <div className="space-y-4">
          {sections.map((sec) => {
            const val = currentValues[sec.key];
            return (
              <section key={sec.key} className="space-y-1">
                <label
                  htmlFor={`college-diary-${sec.key}`}
                  className="block font-serif text-[15px] font-semibold text-[#2b2e27]"
                >
                  {sec.number}. {sec.label}
                </label>

                {sec.singleLine ? (
                  <input
                    id={`college-diary-${sec.key}`}
                    type="text"
                    value={val}
                    onChange={(e) => updateField(sec.key, e.target.value)}
                    className="print-hidden diary-line-input w-full py-1 text-[14.5px] text-[#2b2e27] focus:border-sage focus:outline-none"
                  />
                ) : (
                  <textarea
                    id={`college-diary-${sec.key}`}
                    rows={sec.rows}
                    value={val}
                    onChange={(e) => updateField(sec.key, e.target.value)}
                    className="print-hidden ruled-paper w-full resize-y bg-transparent text-[14.5px] leading-[28px] text-[#2b2e27] focus:outline-none"
                  />
                )}

                {/* Crisp unclipped text rendered for A4 printing & PDF saving */}
                <p className="hidden whitespace-pre-wrap text-[13px] leading-[1.6] text-[#1f231e] print:block">
                  {val.trim() || '—'}
                </p>
              </section>
            );
          })}
        </div>

        {/* 8. Student Signature and Training Supervisor Signature */}
        <footer className="college-print-footer grid grid-cols-1 gap-8 border-t border-[#d6c9b4] pt-10 text-xs text-[#373b32] sm:grid-cols-2 print:grid-cols-2 print:pt-12">
          <div className="space-y-1.5">
            <div className="border-b border-[#5b6056] h-6" />
            <p className="font-medium">8a. Student Signature</p>
            <p className="text-[11px] text-[#5e6358]">{studentName}</p>
          </div>
          <div className="space-y-1.5">
            <div className="border-b border-[#5b6056] h-6" />
            <p className="font-medium">8b. Training Supervisor Signature</p>
            <p className="text-[11px] text-[#5e6358]">Name / Date / Remarks</p>
          </div>
        </footer>
      </article>

      <p className="print-hidden text-center text-[11px] text-ink-muted">
        Every change saves automatically and syncs to Supabase when signed in. Click <strong>Print / Save as PDF</strong> and choose <strong>A4 Portrait</strong> for a clean single-page diary sheet.
      </p>
    </div>
  );
}
