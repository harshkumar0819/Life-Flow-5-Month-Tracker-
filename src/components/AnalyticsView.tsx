import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  FolderGit2,
  Sparkles,
} from 'lucide-react';
import { SUBJECT_META } from '../data/curriculum';
import {
  addDays,
  formatJournalDateHeading,
  formatMinutes,
  formatShortDate,
  getProgramMonthIndex,
  getProgramWeekNumber,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
} from '../data/dates';
import {
  getMasteryVerificationBreakdown,
  getWeeklyLearningReview,
} from '../lib/mentor';
import {
  getAllTimeAnalytics,
  getDailyAnalytics,
  getMonthlyAnalytics,
  getWeeklyAnalytics,
} from '../lib/periodAnalytics';
import { computeRewardsSummary } from '../lib/rewards';
import { JournalState, NavTab } from '../types/journal';
import { ProgressRing } from './ProgressRing';

interface AnalyticsViewProps {
  activeDate: string;
  state: JournalState;
  onSelectDate: (date: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

type PeriodTab = 'daily' | 'weekly' | 'monthly' | 'all' | 'rewards';

const TOOLTIP_STYLE = {
  backgroundColor: '#fdfaf2',
  border: '1px solid #d7cab4',
  borderRadius: '8px',
  fontSize: '12px',
  color: '#2a241d',
  boxShadow: '0 8px 20px -10px rgba(48, 36, 22, 0.22)',
};

export function AnalyticsView({
  activeDate,
  state,
  onSelectDate,
  onNavigateTab,
}: AnalyticsViewProps) {
  const [periodTab, setPeriodTab] = useState<PeriodTab>('daily');
  const [viewDate, setViewDate] = useState<string>(activeDate);
  const [viewWeek, setViewWeek] = useState<number>(() => getProgramWeekNumber(activeDate));
  const [viewMonth, setViewMonth] = useState<number>(() => getProgramMonthIndex(activeDate));

  const daily = useMemo(() => getDailyAnalytics(state, viewDate), [state, viewDate]);
  const weekly = useMemo(
    () => getWeeklyAnalytics(state, viewWeek, activeDate),
    [state, viewWeek, activeDate]
  );
  const monthly = useMemo(() => getMonthlyAnalytics(state, viewMonth), [state, viewMonth]);
  const allTime = useMemo(() => getAllTimeAnalytics(state, activeDate), [state, activeDate]);
  const rewards = useMemo(() => computeRewardsSummary(state, activeDate), [state, activeDate]);
  const verification = useMemo(() => getMasteryVerificationBreakdown(state), [state]);
  const weeklyReview = useMemo(
    () => getWeeklyLearningReview(state, viewWeek),
    [state, viewWeek]
  );

  const openDiaryAt = (date: string) => {
    onSelectDate(date);
    onNavigateTab('journal');
  };

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6 space-y-6">
        {/* Header + 3 Main Period Tabs */}
        <header className="flex flex-col gap-4 border-b border-beige pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sage-dark">
              Personal Study Diary
            </p>
            <h1 className="mt-1 font-serif text-3xl text-ink">
              My Growth &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Real saved progress — choose Daily, Weekly, or Monthly below.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1 rounded-xl border border-beige bg-paper p-1"
            role="tablist"
            aria-label="Analytics period"
          >
            {(
              [
                { id: 'daily', label: 'DAILY' },
                { id: 'weekly', label: 'WEEKLY' },
                { id: 'monthly', label: 'MONTHLY' },
                { id: 'all', label: 'ALL-TIME' },
                { id: 'rewards', label: 'REWARDS' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={periodTab === t.id}
                onClick={() => setPeriodTab(t.id)}
                className={`rounded-lg px-3 py-2 font-mono text-[11px] font-medium tracking-wider transition ${
                  periodTab === t.id
                    ? 'bg-sage text-white shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </header>

        {/* ===================== DAILY TAB ===================== */}
        {periodTab === 'daily' && (
          <div className="space-y-6 animate-page-fade">
            {/* Day Navigation */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-beige bg-paper/65 px-3 py-2.5">
              <button
                type="button"
                disabled={viewDate <= PROGRAM_START_DATE}
                onClick={() => setViewDate(addDays(viewDate, -1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Previous Day</span>
              </button>

              <div className="text-center">
                <div className="font-serif text-lg text-ink">
                  {formatJournalDateHeading(viewDate)}
                </div>
                <div className="font-mono text-[11px] text-ink-muted">
                  Day {daily.plan.dayNumber} of 132 · {daily.plan.weekday}
                </div>
              </div>

              <button
                type="button"
                disabled={viewDate >= PROGRAM_END_DATE}
                onClick={() => setViewDate(addDays(viewDate, 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <span className="hidden sm:inline">Next Day</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Hero Progress + Key Numbers */}
            <div className="grid gap-4 md:grid-cols-[auto_1fr] items-center rounded-xl border border-beige bg-paper/50 p-5">
              <div className="flex justify-center md:pr-4">
                <ProgressRing percent={daily.percent} size={92} strokeWidth={7} label="today" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Total Tasks</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{daily.total}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Completed</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-sage-dark">{daily.completed}</div>
                  {daily.partiallyCompleted > 0 && (
                    <div className="text-[10px] text-[#8a5722]">+{daily.partiallyCompleted} partial (not counted done)</div>
                  )}
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Remaining</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{daily.remaining}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Missed / Overdue</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-terracotta">{daily.overdue}</div>
                </div>
              </div>
            </div>

            {/* Study Time: Planned vs Actual */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-beige bg-sheet px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Clock className="h-5 w-5 text-sage" />
                <div>
                  <div className="text-xs font-medium text-ink">Study Time</div>
                  <div className="text-[11px] text-ink-muted">Only actual logged time is counted</div>
                </div>
              </div>
              <div className="flex items-baseline gap-2 font-mono">
                <span className="text-2xl font-medium text-ink">
                  {formatMinutes(daily.recordedMinutes)}
                </span>
                <span className="text-xs text-ink-muted">
                  / {formatMinutes(daily.plannedMinutes)} planned
                </span>
              </div>
            </div>

            {/* Simple Daily Activity Chart (Recharts) */}
            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">Daily Activity by Subject</h2>
              <p className="mb-3 text-xs text-ink-muted">
                Completed tasks for Python, DSA, Projects, English, Blender, and Revision
              </p>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={daily.bySubject} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#554B43', fontSize: 12 }} axisLine={{ stroke: '#E8DDCB' }} tickLine={false} />
                    <YAxis allowDecimals={false} domain={[0, (max: number) => Math.max(2, max)]} tick={{ fill: '#847665', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(_val, _name, item) => [
                        `${item.payload.completed} / ${item.payload.total} tasks (${item.payload.percent}%)`,
                        item.payload.fullName,
                      ]}
                    />
                    <Bar dataKey="completed" name="Completed" radius={[6, 6, 0, 0]} maxBarSize={42}>
                      {daily.bySubject.map((s) => (
                        <Cell key={s.key} fill={s.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {daily.completed === 0 && (
                <p className="mt-2 text-center text-xs text-ink-muted">
                  No tasks checked off on this date yet — open the diary page to begin.
                </p>
              )}
            </div>

            {/* Completed Today & Still To Complete */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-beige bg-sheet p-5">
                <div className="mb-3 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-sage" />
                  <h2 className="font-serif text-lg text-ink">
                    Completed Today ({daily.completed})
                  </h2>
                </div>
                {daily.completedTasks.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    Nothing completed on this day yet. Start with one small step!
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {daily.completedTasks.map((t) => (
                      <li key={t.id} className="flex items-start gap-2 text-ink">
                        <span className="mt-0.5 text-sage-dark">✓</span>
                        <span>
                          <strong className="font-medium text-sage-dark">
                            {SUBJECT_META[t.subject].shortLabel}:
                          </strong>{' '}
                          {t.title}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-beige bg-sheet p-5">
                <h2 className="mb-3 font-serif text-lg text-ink">
                  Still Need to Complete ({daily.remaining})
                </h2>
                {daily.remainingTasks.length === 0 ? (
                  <p className="text-xs text-sage-dark">
                    Every task for this day is complete — wonderful work.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {daily.remainingTasks.map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => openDiaryAt(viewDate)}
                          className="flex w-full items-start gap-2 text-left text-ink-soft hover:text-sage-dark"
                        >
                          <span className="mt-0.5 text-ink-muted">○</span>
                          <span>
                            <strong className="font-medium text-ink">
                              {SUBJECT_META[t.subject].shortLabel}:
                            </strong>{' '}
                            {t.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===================== WEEKLY TAB ===================== */}
        {periodTab === 'weekly' && (
          <div className="space-y-6 animate-page-fade">
            {/* Week Navigation */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-beige bg-paper/65 px-3 py-2.5">
              <button
                type="button"
                disabled={viewWeek <= 1}
                onClick={() => setViewWeek((w) => Math.max(1, w - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Previous Week</span>
              </button>

              <div className="text-center">
                <div className="font-serif text-lg text-ink">Week {weekly.weekNumber} of 19</div>
                <div className="font-mono text-[11px] text-ink-muted">
                  Mon–Sun · {weekly.rangeLabel}
                </div>
              </div>

              <button
                type="button"
                disabled={viewWeek >= 19}
                onClick={() => setViewWeek((w) => Math.min(19, w + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <span className="hidden sm:inline">Next Week</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Hero Ring + Weekly Numbers */}
            <div className="grid gap-4 md:grid-cols-[auto_1fr] items-center rounded-xl border border-beige bg-paper/50 p-5">
              <div className="flex justify-center md:pr-4">
                <ProgressRing percent={weekly.percent} size={92} strokeWidth={7} label="week" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Completed</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-sage-dark">{weekly.completed}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Remaining</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{weekly.remaining}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Study Hours</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">
                    {formatMinutes(weekly.recordedMinutes)}
                  </div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="flex items-center gap-1 text-[11px] text-ink-muted">
                    <Flame className="h-3 w-3 text-[#9c6429]" />
                    <span>Current Streak</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{weekly.currentStreak}d</div>
                </div>
              </div>
            </div>

            {/* Best & Needs Attention */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sage/30 bg-sage-soft/45 px-4 py-3.5 text-xs">
                <div className="font-mono text-[10px] uppercase tracking-wider text-sage-dark">
                  Best Performing Subject
                </div>
                <div className="mt-1 font-serif text-lg text-ink">{weekly.bestSubject}</div>
              </div>
              <div className="rounded-xl border border-beige bg-paper/65 px-4 py-3.5 text-xs">
                <div className="font-mono text-[10px] uppercase tracking-wider text-terracotta">
                  Needs More Attention
                </div>
                <div className="mt-1 font-serif text-lg text-ink">{weekly.attentionSubject}</div>
              </div>
            </div>

            {/* Weekly Mon–Sun Bar Chart */}
            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">Completed Tasks (Monday to Sunday)</h2>
              <p className="mb-3 text-xs text-ink-muted">Click any bar label or open that day in the diary</p>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly.dailyBars} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd0" vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: '#554B43', fontSize: 12 }} axisLine={{ stroke: '#E8DDCB' }} tickLine={false} />
                    <YAxis allowDecimals={false} domain={[0, (max: number) => Math.max(8, max)]} tick={{ fill: '#847665', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(val, _name, item) => [`${val ?? 0} / ${item.payload.total} tasks`, 'Completed']}
                      labelFormatter={(_l, payload) => payload?.[0]?.payload?.label ?? ''}
                    />
                    <Bar dataKey="completed" fill="#71865F" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {weekly.completed === 0 && (
                <p className="mt-2 text-center text-xs text-ink-muted">
                  No tasks completed in Week {weekly.weekNumber} yet.
                </p>
              )}
            </div>

            {/* Subject-wise Comparison */}
            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">Subject-wise Comparison</h2>
              <div className="mt-3 h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly.subjects} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd0" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6E665E', fontSize: 11 }} tickFormatter={(v) => `${v}%`} axisLine={{ stroke: '#E8DDCB' }} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={62} tick={{ fill: '#2a241d', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(_v, _n, item) => [`${item.payload.percent}% (${item.payload.completed}/${item.payload.total})`, item.payload.fullName]}
                    />
                    <Bar dataKey="percent" radius={[0, 6, 6, 0]} barSize={18}>
                      {weekly.subjects.map((s) => (
                        <Cell key={s.key} fill={s.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Achievements & Incomplete Tasks */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-beige bg-sheet p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-sage" />
                  <h2 className="font-serif text-lg text-ink">Weekly Achievements</h2>
                </div>
                {weekly.achievements.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    Complete tasks, log study time, or solve DSA problems this week to unlock real achievements here.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs text-ink">
                    {weekly.achievements.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <span className="text-sage-dark">★</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-beige bg-sheet p-5">
                <h2 className="mb-3 font-serif text-lg text-ink">
                  Incomplete Tasks ({weekly.incompleteTasks.length})
                </h2>
                {weekly.incompleteTasks.length === 0 ? (
                  <p className="text-xs text-sage-dark">All tasks in Week {weekly.weekNumber} are done!</p>
                ) : (
                  <ul className="max-h-56 space-y-2 overflow-y-auto pr-1 text-xs">
                    {weekly.incompleteTasks.slice(0, 12).map((t) => (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => openDiaryAt(t.date)}
                          className="flex w-full items-start gap-2 text-left text-ink-soft hover:text-sage-dark"
                        >
                          <span className="shrink-0 font-mono text-[10px] text-ink-muted">
                            {formatShortDate(t.date)}
                          </span>
                          <span className="truncate">{t.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Honest Weekly Learning Review */}
            <section className="rounded-xl border border-sage/30 bg-[#eef2e8] p-5 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-hand text-3xl font-bold text-[#3d352e]">
                  Week {weeklyReview.weekNumber} Learning Review
                </h2>
                <span className="font-mono text-[11px] text-sage-dark">
                  {weeklyReview.completedSummary}
                </span>
              </div>
              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-beige bg-sheet p-3 space-y-1">
                  <p className="font-semibold text-ink">What I learned</p>
                  {weeklyReview.learned.length === 0 ? (
                    <p className="text-ink-muted">No lessons confirmed yet this week.</p>
                  ) : (
                    <ul className="list-disc space-y-0.5 pl-4 text-ink-soft">
                      {weeklyReview.learned.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3 space-y-1">
                  <p className="font-semibold text-ink">What I practised</p>
                  {weeklyReview.practised.length === 0 ? (
                    <p className="text-ink-muted">No DSA, English, or Blender practice logged yet.</p>
                  ) : (
                    <ul className="list-disc space-y-0.5 pl-4 text-ink-soft">
                      {weeklyReview.practised.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3 space-y-1">
                  <p className="font-semibold text-ink">What I built</p>
                  {weeklyReview.built.length === 0 ? (
                    <p className="text-ink-muted">No project slices or outputs logged yet.</p>
                  ) : (
                    <ul className="list-disc space-y-0.5 pl-4 text-ink-soft">
                      {weeklyReview.built.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3 space-y-1">
                  <p className="font-semibold text-terracotta">Mistakes &amp; Needs Revision</p>
                  {weeklyReview.mistakes.length === 0 && weeklyReview.needsRevision.length === 0 ? (
                    <p className="text-ink-muted">No mistakes or revision flags logged this week.</p>
                  ) : (
                    <ul className="list-disc space-y-0.5 pl-4 text-ink-soft">
                      {[...weeklyReview.mistakes, ...weeklyReview.needsRevision].slice(0, 6).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-sage/25 bg-white/80 p-3 text-xs">
                <p className="font-semibold text-sage-dark">What to improve next week</p>
                <ol className="mt-1 list-decimal space-y-0.5 pl-4 text-ink-soft">
                  {weeklyReview.nextWeekFocus.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ol>
              </div>
            </section>
          </div>
        )}

        {/* ===================== MONTHLY TAB ===================== */}
        {periodTab === 'monthly' && (
          <div className="space-y-6 animate-page-fade">
            {/* Month Navigation */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-beige bg-paper/65 px-3 py-2.5">
              <button
                type="button"
                disabled={viewMonth <= 1}
                onClick={() => setViewMonth((m) => Math.max(1, m - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Previous Month</span>
              </button>

              <div className="text-center">
                <div className="font-serif text-lg text-ink">{monthly.label}</div>
                <div className="font-mono text-[11px] text-ink-muted">{monthly.dateRangeLabel}</div>
              </div>

              <button
                type="button"
                disabled={viewMonth >= 5}
                onClick={() => setViewMonth((m) => Math.min(5, m + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-beige bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
              >
                <span className="hidden sm:inline">Next Month</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Hero Ring + Monthly Numbers */}
            <div className="grid gap-4 md:grid-cols-[auto_1fr] items-center rounded-xl border border-beige bg-paper/50 p-5">
              <div className="flex justify-center md:pr-4">
                <ProgressRing percent={monthly.percent} size={92} strokeWidth={7} label="month" />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Completed</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-sage-dark">{monthly.completed}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Remaining</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{monthly.remaining}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="text-[11px] text-ink-muted">Completed Days</div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">
                    {monthly.completedDays}/{monthly.totalDays}
                  </div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3.5 py-3">
                  <div className="flex items-center gap-1 text-[11px] text-ink-muted">
                    <Award className="h-3 w-3 text-sage" />
                    <span>Longest Streak</span>
                  </div>
                  <div className="mt-1 font-mono text-2xl font-medium text-ink">{monthly.longestStreak}d</div>
                </div>
              </div>
            </div>

            {/* Study Hours + Projects Snapshot */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-beige bg-sheet px-5 py-4">
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <Clock className="h-4 w-4 text-sage" />
                  <span>Study Hours Recorded</span>
                </div>
                <span className="font-mono text-xl font-medium text-ink">
                  {formatMinutes(monthly.recordedMinutes)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-beige bg-sheet px-5 py-4">
                <div className="flex items-center gap-2 text-xs text-ink-soft">
                  <FolderGit2 className="h-4 w-4 text-sage" />
                  <span>Projects Completed / Pending</span>
                </div>
                <span className="font-mono text-xl font-medium text-ink">
                  {monthly.projectsCompletedCount} / {monthly.projectsPendingCount}
                </span>
              </div>
            </div>

            {/* Monthly Week-by-Week Line Chart */}
            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">Progress Week by Week</h2>
              <p className="mb-3 text-xs text-ink-muted">Completion percentage across each week in this month</p>
              <div className="h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthly.weeklyLine} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd0" vertical={false} />
                    <XAxis dataKey="week" tick={{ fill: '#554B43', fontSize: 12 }} axisLine={{ stroke: '#E8DDCB' }} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#847665', fontSize: 11 }} tickFormatter={(v) => `${v}%`} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(_v, _n, item) => [`${item.payload.percent}% (${item.payload.completed}/${item.payload.total})`, item.payload.week]}
                    />
                    <Line
                      type="monotone"
                      dataKey="percent"
                      stroke="#71865F"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#71865F', stroke: '#FFFCF5', strokeWidth: 2 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Subject-wise Progress */}
            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">Subject-wise Progress</h2>
              <div className="mt-3 h-[230px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly.subjects} layout="vertical" margin={{ top: 4, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8dfd0" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6E665E', fontSize: 11 }} tickFormatter={(v) => `${v}%`} axisLine={{ stroke: '#E8DDCB' }} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={62} tick={{ fill: '#2a241d', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(_v, _n, item) => [`${item.payload.percent}% (${item.payload.completed}/${item.payload.total})`, item.payload.fullName]}
                    />
                    <Bar dataKey="percent" radius={[0, 6, 6, 0]} barSize={18}>
                      {monthly.subjects.map((s) => (
                        <Cell key={s.key} fill={s.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Achievements & 3 Priorities for Next Month */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-beige bg-sheet p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Award className="h-4 w-4 text-sage" />
                  <h2 className="font-serif text-lg text-ink">Monthly Achievements</h2>
                </div>
                {monthly.achievements.length === 0 ? (
                  <p className="text-xs text-ink-muted">
                    No monthly achievements earned yet — keep building steady pages.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs text-ink">
                    {monthly.achievements.map((a) => (
                      <li key={a} className="flex items-start gap-2">
                        <span className="text-sage-dark">★</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl border border-sage/30 bg-sage-soft/45 p-5">
                <h2 className="mb-3 font-serif text-lg text-ink">
                  3 Priorities for Next Month
                </h2>
                <ol className="list-decimal space-y-2 pl-4 text-xs leading-relaxed text-ink">
                  {monthly.priorities.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 4. ALL-TIME ==================== */}
        {periodTab === 'all' && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-[auto_1fr] items-center rounded-xl border border-beige bg-paper/50 p-5">
              <div className="flex justify-center md:pr-4">
                <ProgressRing percent={allTime.percent} size={96} strokeWidth={8} label="all-time" />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-beige bg-sheet px-3 py-3">
                  <div className="text-[11px] text-ink-muted">Completed Tasks</div>
                  <div className="mt-1 font-mono text-xl font-medium text-sage-dark">{allTime.completed}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3 py-3">
                  <div className="text-[11px] text-ink-muted">Partially Done</div>
                  <div className="mt-1 font-mono text-xl font-medium text-[#8a5722]">{allTime.partiallyCompleted}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3 py-3">
                  <div className="text-[11px] text-ink-muted">Remaining</div>
                  <div className="mt-1 font-mono text-xl font-medium text-ink">{allTime.remaining}</div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet px-3 py-3">
                  <div className="text-[11px] text-ink-muted">Qualifying Days</div>
                  <div className="mt-1 font-mono text-xl font-medium text-sage-dark">{allTime.qualifyingDays}/132</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-beige bg-sheet p-4">
                <div className="text-[11px] text-ink-muted">Study Time Logged</div>
                <div className="mt-1 font-mono text-lg text-ink">{formatMinutes(allTime.recordedMinutes)}</div>
                <div className="text-[10px] text-ink-muted">of {formatMinutes(allTime.plannedMinutes)} planned</div>
              </div>
              <div className="rounded-xl border border-beige bg-sheet p-4">
                <div className="text-[11px] text-ink-muted">DSA Solved</div>
                <div className="mt-1 font-mono text-lg text-sage-dark">{allTime.dsaSolved}</div>
                <div className="text-[10px] text-ink-muted">Logged in DSA Tracker</div>
              </div>
              <div className="rounded-xl border border-beige bg-sheet p-4">
                <div className="text-[11px] text-ink-muted">Projects Complete</div>
                <div className="mt-1 font-mono text-lg text-pastel-blue-ink">{allTime.projectsDone}/5</div>
                <div className="text-[10px] text-ink-muted">English: {allTime.englishDays}d · Blender: {allTime.blenderDays}d</div>
              </div>
              <div className="rounded-xl border border-beige bg-sheet p-4">
                <div className="text-[11px] text-ink-muted">Quiz Average</div>
                <div className="mt-1 font-mono text-lg text-ink">
                  {allTime.avgQuizScore !== null ? `${allTime.avgQuizScore}%` : '—'}
                </div>
                <div className="text-[10px] text-ink-muted">{allTime.assessmentsCount} saved test(s)</div>
              </div>
            </div>

            {/* 5-Tier Honest Verification Breakdown */}
            <div className="rounded-xl border border-sage/30 bg-[#eef2e8] p-5 space-y-3">
              <div>
                <h2 className="font-serif text-xl text-ink">
                  Verified Mastery vs Checkbox Completion
                </h2>
                <p className="text-xs text-ink-soft">
                  Ticking a task box is NOT mastery — a skill counts as mastered only after theory, practical, independent work, and self-test are all confirmed.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <div className="rounded-lg border border-beige bg-sheet p-3">
                  <div className="text-[11px] text-ink-muted">Task marked complete</div>
                  <div className="mt-1 font-mono text-xl font-medium text-ink">
                    {verification.tasksMarkedComplete}
                  </div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3">
                  <div className="text-[11px] text-ink-muted">Practice completed</div>
                  <div className="mt-1 font-mono text-xl font-medium text-ink">
                    {verification.practiceCompleted}
                  </div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3">
                  <div className="text-[11px] text-ink-muted">Concept understood</div>
                  <div className="mt-1 font-mono text-xl font-medium text-pastel-blue-ink">
                    {verification.conceptsUnderstood}
                  </div>
                </div>
                <div className="rounded-lg border border-beige bg-sheet p-3">
                  <div className="text-[11px] text-ink-muted">Test passed</div>
                  <div className="mt-1 font-mono text-xl font-medium text-[#8a5722]">
                    {verification.testsPassed}
                  </div>
                </div>
                <div className="rounded-lg border border-sage/45 bg-sage-soft/75 p-3">
                  <div className="text-[11px] text-sage-dark font-medium">Skill mastered (4/4)</div>
                  <div className="mt-1 font-mono text-xl font-semibold text-sage-dark">
                    {verification.skillsMastered}
                  </div>
                </div>
              </div>
              <p className="font-mono text-[11px] text-ink-soft">
                Python chapters mastered: {verification.pythonChaptersMastered} · Revision checks done: {verification.revisionCompleted}
              </p>
            </div>

            <div className="rounded-xl border border-beige bg-sheet p-5">
              <h2 className="font-serif text-xl text-ink">All-Time Progress by Subject</h2>
              <p className="mb-3 text-xs text-ink-muted">Confirmed completions only — partial tasks are excluded.</p>
              <div className="h-60 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={allTime.subjects} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4dac8" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#564c40' }} axisLine={{ stroke: '#d7cab4' }} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#847665' }} axisLine={false} tickLine={false} unit="%" />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="percent" radius={[6, 6, 0, 0]} maxBarSize={44}>
                      {allTime.subjects.map((entry) => (
                        <Cell key={entry.key} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5. REWARDS & ACHIEVEMENTS ==================== */}
        {periodTab === 'rewards' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-sage/35 bg-gradient-to-br from-[#eef2e8] to-[#f5f0e6] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-sage-dark">
                    Verified Progress Rewards (Zero Duplicates)
                  </p>
                  <h2 className="mt-0.5 font-hand text-4xl font-bold text-[#3d352e]">
                    Level {rewards.level} · {rewards.levelTitle}
                  </h2>
                </div>
                <div className="rounded-xl border border-beige bg-sheet px-4 py-2 text-right font-mono">
                  <div className="text-xl font-semibold text-sage-dark">{rewards.totalXP} XP</div>
                  <div className="text-[10px] text-ink-muted">
                    {rewards.xpIntoLevel} / {rewards.xpForNextLevel} to Level {rewards.level + 1}
                  </div>
                </div>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-beige/75">
                <div
                  className="h-full rounded-full bg-sage transition-all duration-300"
                  style={{ width: `${rewards.levelPercent}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] text-ink-soft font-mono">
                <span>Tasks: {rewards.breakdown.completedTasksXP} XP</span>
                <span>Partial: {rewards.breakdown.partialTasksXP} XP</span>
                <span>Mastery Bonus: {rewards.breakdown.masteryBonusXP} XP</span>
                <span>Daily Bonus: {rewards.breakdown.dailyBonusXP} XP</span>
                <span>Tests: {rewards.breakdown.assessmentsXP} XP</span>
                <span>DSA: {rewards.breakdown.dsaXP} XP</span>
                <span>Reports: {rewards.breakdown.mentorReportsXP} XP</span>
                <span>Projects: {rewards.breakdown.projectsXP} XP</span>
              </div>
            </div>

            <div>
              <h3 className="mb-3 font-serif text-xl text-ink">
                Achievement Badges ({rewards.earnedBadges.length} / {rewards.allBadges.length} earned)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {rewards.allBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`rounded-xl border p-4 space-y-1 transition ${
                      badge.earned
                        ? 'border-sage/45 bg-sage-soft/55'
                        : 'border-beige bg-paper/45 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-ink">{badge.title}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          badge.earned ? 'bg-sage text-white' : 'bg-paper-deep text-ink-muted'
                        }`}
                      >
                        {badge.earned ? 'Earned' : 'Locked'}
                      </span>
                    </div>
                    <p className="text-xs text-ink-soft">{badge.description}</p>
                    <p className="font-mono text-[10.5px] text-ink-muted">{badge.progressLabel}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
