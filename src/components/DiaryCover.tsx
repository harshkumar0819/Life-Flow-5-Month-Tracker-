import { Award, BarChart3, BookOpen, Calendar, Flame } from 'lucide-react';
import { MONTH_ROADMAP } from '../data/curriculum';
import {
  formatJournalDateHeading,
  getDayNumber,
  getLocalTodayISO,
  isDateInProgram,
  PROGRAM_START_DATE,
  TOTAL_PROGRAM_DAYS,
} from '../data/dates';
import { getMonthProgress, getOverallProgress } from '../lib/analytics';
import { calculateStreakSummary } from '../lib/streaks';
import { JournalPreferences, JournalState } from '../types/journal';

interface DiaryCoverProps {
  activeDate: string;
  state: JournalState;
  onOpenDiary: (date?: string) => void;
  onOpenCalendar: () => void;
  onOpenGrowth: () => void;
  onUpdatePreferences: (patch: Partial<JournalPreferences>) => void;
}

export function DiaryCover({
  activeDate,
  state,
  onOpenDiary,
  onOpenCalendar,
  onOpenGrowth,
  onUpdatePreferences,
}: DiaryCoverProps) {
  const realToday = getLocalTodayISO();
  const isTodayInRange = isDateInProgram(realToday);
  const targetDate = isTodayInRange ? realToday : activeDate || PROGRAM_START_DATE;
  const targetDay = getDayNumber(targetDate) ?? 1;
  const overall = getOverallProgress(state);
  const streak = calculateStreakSummary(state, activeDate);
  const prefs = state.preferences;

  const mainGoal = prefs.mainGoal ?? 'Become a confident Python Backend, DSA, Cloud & AI Engineer.';
  const startDateNote = prefs.startDateNote ?? '4 January 2027';
  const targetDateNote = prefs.targetDateNote ?? '15 May 2027';
  const dailyCommitmentNote = prefs.dailyCommitmentNote ?? '5 hours 10 minutes / day (max 5h 30m)';

  const monthNodes = [
    { idx: 1, x: 52, y: 74, label: 'M1', sub: 'Python' },
    { idx: 2, x: 146, y: 36, label: 'M2', sub: 'SQL/Git' },
    { idx: 3, x: 240, y: 74, label: 'M3', sub: 'FastAPI' },
    { idx: 4, x: 334, y: 36, label: 'M4', sub: 'AWS/CI' },
    { idx: 5, x: 428, y: 70, label: 'M5', sub: 'AI/RAG' },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-col items-center py-3 sm:py-6 animate-page-fade">
      {/* Personal Handwritten Notebook Cover */}
      <section
        aria-label="The Discipline Diary 2027 cover"
        className="notebook-book relative w-full min-w-0 rounded-2xl bg-[#ffffff] px-5 py-7 sm:px-10 sm:py-10"
      >
        <div className="relative min-w-0 space-y-6">
          {/* Top Title Block */}
          <div className="text-center">
            <span className="inline-flex items-center rounded-full border border-[#bfd6e4] bg-pastel-blue px-3.5 py-1 text-xs font-medium text-pastel-blue-ink">
              Personal Study Diary · {TOTAL_PROGRAM_DAYS} Daily Pages
            </span>

            <h1 className="mt-4 break-words font-hand text-5xl font-bold leading-[1.04] text-[#2e3830] sm:text-6xl">
              The Discipline Diary
            </h1>

            <p className="mt-1.5 font-hand text-2xl font-semibold text-sage-dark sm:text-3xl">
              2027 · One step at a time
            </p>
          </div>

          {/* Editable Personal Information Area */}
          <div className="mt-6 rounded-xl border border-beige bg-[#f5f4ec]/90 p-4 sm:p-5 space-y-3">
            <p className="font-hand text-2xl font-semibold text-[#5f4d3b]">
              This journal belongs to me
            </p>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                My Main Goal
              </span>
              <input
                type="text"
                value={mainGoal}
                onChange={(e) => onUpdatePreferences({ mainGoal: e.target.value })}
                placeholder="Write your main goal for 2027…"
                className="diary-line-input mt-0.5 w-full pb-1 text-[15px] text-ink placeholder:text-ink-muted/60"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  My Starting Date
                </span>
                <input
                  type="text"
                  value={startDateNote}
                  onChange={(e) => onUpdatePreferences({ startDateNote: e.target.value })}
                  className="diary-line-input mt-0.5 w-full pb-1 text-sm text-ink"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                  My Target Date
                </span>
                <input
                  type="text"
                  value={targetDateNote}
                  onChange={(e) => onUpdatePreferences({ targetDateNote: e.target.value })}
                  className="diary-line-input mt-0.5 w-full pb-1 text-sm text-ink"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                My Daily Study Commitment
              </span>
              <input
                type="text"
                value={dailyCommitmentNote}
                onChange={(e) => onUpdatePreferences({ dailyCommitmentNote: e.target.value })}
                className="diary-line-input mt-0.5 w-full pb-1 text-sm text-ink"
              />
            </label>
          </div>

          {/* Five-Month Hand-Drawn Journey Path */}
          <div className="mt-6 rounded-xl border border-sage/25 bg-[#eff3ea]/90 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-hand text-xl font-semibold text-sage-dark">
                My Five-Month Journey
              </span>
              <span className="font-mono text-xs font-semibold text-sage-dark">
                {overall.percent}% overall
              </span>
            </div>

            <svg
              viewBox="0 0 480 112"
              className="mt-1 w-full h-auto"
              role="img"
              aria-label="Five-month learning journey progress path"
            >
              <path
                d="M52 74 C96 74, 102 36, 146 36 C190 36, 196 74, 240 74 C284 74, 290 36, 334 36 C378 36, 384 70, 428 70"
                fill="none"
                stroke="#a3b18a"
                strokeWidth="3"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
              {monthNodes.map((node) => {
                const mp = getMonthProgress(node.idx, state);
                const info = MONTH_ROADMAP.find((m) => m.monthIndex === node.idx);
                const done = mp.percent >= 70;
                return (
                  <g key={node.idx}>
                    <title>{`${info?.shortLabel ?? node.label}: ${mp.percent}%`}</title>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="17"
                      fill={done ? '#455C3E' : mp.percent > 0 ? '#93AB89' : '#FFFFFF'}
                      stroke="#5F7A57"
                      strokeWidth="2"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="600"
                      fill={done ? '#ffffff' : '#3a4a3a'}
                    >
                      {mp.percent}%
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 30}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="600"
                      fill="#3e3932"
                    >
                      {node.label} · {node.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Subtle Streak Strip */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-beige bg-sheet px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#8a5722]">
              <Flame className="h-3.5 w-3.5 text-[#d19044]" />
              <span>{streak.currentStreak}-day streak</span>
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
              <Award className="h-3.5 w-3.5 text-sage" />
              Best {streak.longestStreak}d
              {streak.nextMilestone ? ` · Next ${streak.nextMilestone}d` : ''}
            </span>
          </div>

          {/* Handwritten Motivational Quote */}
          <p className="text-center font-hand text-2xl leading-snug text-sage-dark sm:text-[26px]">
            “Progress matters more than perfection.”
          </p>

          {/* Primary Open Action */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => onOpenDiary(targetDate)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-sage-dark px-8 py-3 text-sm font-semibold text-white transition hover:bg-sage"
            >
              <BookOpen className="h-4 w-4" />
              <span>
                {isTodayInRange ? 'Open My Diary' : `Open My Diary (Day ${targetDay})`}
              </span>
            </button>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-beige-strong bg-sheet px-5 py-2.5 text-sm font-medium text-ink transition hover:border-sage hover:text-sage-dark"
            >
              <Calendar className="h-4 w-4 text-sage" />
              <span>Date Index</span>
            </button>
          </div>

          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={onOpenGrowth}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-dark underline underline-offset-4 transition hover:text-sage"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span>My Growth &amp; Analytics</span>
            </button>
          </div>
        </div>
      </section>

      <p className="mt-3 font-mono text-[11px] text-ink-muted">
        {isTodayInRange
          ? `Today: ${formatJournalDateHeading(realToday)}`
          : `Ready to start: ${formatJournalDateHeading(targetDate)}`}
      </p>
    </div>
  );
}
