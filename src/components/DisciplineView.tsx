import { useMemo } from 'react';
import { Award, Flame, Trophy } from 'lucide-react';
import { getAllDayPlans, getDayPlan } from '../data/curriculum';
import { addDays, formatShortDate, getProgramMonthIndex, getProgramWeekNumber, PROGRAM_START_DATE } from '../data/dates';
import { getDayProgress } from '../lib/analytics';
import { getDailyMentorMessage, getMissedDayRecovery } from '../lib/mentor';
import { getMonthlyAnalytics, getWeeklyAnalytics } from '../lib/periodAnalytics';
import { computeRewardsSummary } from '../lib/rewards';
import { calculateStreakSummary } from '../lib/streaks';
import { JournalState } from '../types/journal';

interface DisciplineViewProps {
  activeDate: string;
  state: JournalState;
  onSelectDate: (date: string) => void;
}

export function DisciplineView({ activeDate, state, onSelectDate }: DisciplineViewProps) {
  const plans = useMemo(() => getAllDayPlans(), []);
  const activePlan = getDayPlan(activeDate);
  const streak = useMemo(() => calculateStreakSummary(state, activeDate), [state, activeDate]);
  const rewards = useMemo(() => computeRewardsSummary(state, activeDate), [state, activeDate]);
  const recovery = useMemo(() => getMissedDayRecovery(activeDate, state), [activeDate, state]);
  const mentorLine = getDailyMentorMessage(activePlan.dayNumber);

  const todayProgress = getDayProgress(activeDate, state);
  const prevDate = activeDate > PROGRAM_START_DATE ? addDays(activeDate, -1) : null;
  const prevProgress = prevDate ? getDayProgress(prevDate, state) : null;
  const delta = prevProgress ? todayProgress.percent - prevProgress.percent : null;

  const weekly = useMemo(
    () => getWeeklyAnalytics(state, getProgramWeekNumber(activeDate), activeDate),
    [state, activeDate]
  );
  const monthly = useMemo(
    () => getMonthlyAnalytics(state, getProgramMonthIndex(activeDate)),
    [state, activeDate]
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-[920px] space-y-5 animate-page-fade">
      <section className="notebook-book rounded-2xl px-5 py-6 sm:px-8 sm:py-7 space-y-6">
        <header className="border-b border-beige pb-5 space-y-1.5">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-sage-dark">
            The Discipline Diary – 2027 · Steady Habits
          </p>
          <h1 className="font-hand text-4xl font-bold text-[#3d352e] sm:text-5xl">
            My Discipline
          </h1>
          <p className="text-sm italic text-ink-soft">“{mentorLine}”</p>
        </header>

        {/* Gentle Comeback Note (never shames) */}
        {recovery && recovery.activeUnfinished.length > 0 && (
          <div className="rounded-xl border border-[#dfbe96] bg-[#fcf5ea] px-4 py-3.5 text-xs text-[#7a5221] space-y-1.5">
            <p className="font-semibold text-[#6b461a]">
              Gentle Comeback Note
            </p>
            <p className="leading-relaxed">{recovery.gentleMessage}</p>
            <button
              type="button"
              onClick={() => onSelectDate(recovery.activeUnfinished[0].date)}
              className="font-semibold underline underline-offset-4 hover:text-terracotta"
            >
              Visit Day {recovery.activeUnfinished[0].dayNumber} ({formatShortDate(recovery.activeUnfinished[0].date)}) →
            </button>
          </div>
        )}

        {/* Personal Best Records & Streak Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-sage/30 bg-[#eef2e8] p-4">
            <div className="flex items-center gap-1 text-[11px] text-sage-dark">
              <Flame className="h-3.5 w-3.5" />
              <span>Current Streak</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#3d352e]">
              {streak.currentStreak}d
            </div>
            <p className="text-[10.5px] text-ink-muted">Needs ≥70%/day</p>
          </div>

          <div className="rounded-xl border border-beige bg-sheet p-4">
            <div className="flex items-center gap-1 text-[11px] text-ink-muted">
              <Trophy className="h-3.5 w-3.5 text-sage" />
              <span>Personal Best</span>
            </div>
            <div className="mt-1 font-mono text-2xl font-semibold text-ink">
              {streak.longestStreak}d
            </div>
            <p className="text-[10.5px] text-ink-muted">Longest streak</p>
          </div>

          <div className="rounded-xl border border-beige bg-sheet p-4">
            <div className="text-[11px] text-ink-muted">Qualifying Days</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-sage-dark">
              {streak.totalQualifyingDays}
            </div>
            <p className="text-[10.5px] text-ink-muted">of 132 scheduled</p>
          </div>

          <div className="rounded-xl border border-beige bg-sheet p-4">
            <div className="text-[11px] text-ink-muted">vs Previous Day</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-ink">
              {delta === null ? `${todayProgress.percent}%` : `${delta >= 0 ? '+' : ''}${delta}%`}
            </div>
            <p className="text-[10.5px] text-ink-muted">
              {prevProgress ? `Today ${todayProgress.percent}% · Yesterday ${prevProgress.percent}%` : 'Day 1 baseline'}
            </p>
          </div>
        </div>

        {/* 132-Day Consistency Calendar (pure wrapping grid, zero horizontal scroll) */}
        <div className="space-y-3 rounded-xl border border-beige bg-sheet p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-hand text-3xl font-semibold text-[#3d352e]">
              132-Day Consistency Calendar
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-3 w-3 rounded-xs bg-sage" /> ≥70%
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-3 w-3 rounded-xs bg-[#c7d6c5]" /> Partial
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-3 w-3 rounded-xs border border-beige bg-paper" /> Quiet
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11 lg:grid-cols-[repeat(22,minmax(0,1fr))]">
            {plans.map((p) => {
              const dp = getDayProgress(p.date, state);
              const isSelected = p.date === activeDate;
              const tone =
                dp.percent >= 70
                  ? 'bg-sage-dark text-white border-sage-dark'
                  : dp.completed > 0
                    ? 'bg-[#dde7d8] text-[#3d352e] border-[#a3b18a]'
                    : 'bg-paper text-ink-muted border-beige';
              return (
                <button
                  key={p.date}
                  type="button"
                  onClick={() => onSelectDate(p.date)}
                  title={`Day ${p.dayNumber} (${formatShortDate(p.date)}): ${dp.percent}%`}
                  aria-label={`Day ${p.dayNumber}, ${dp.percent}% complete`}
                  className={`flex aspect-square min-h-[36px] items-center justify-center rounded border font-mono text-[11px] transition hover:border-sage-dark sm:min-h-[28px] sm:text-[10px] ${tone} ${
                    isSelected ? 'ring-2 ring-pastel-blue-ink ring-offset-1' : ''
                  }`}
                >
                  {p.dayNumber}
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-ink-muted">
            Tap any day square to open its diary page calmly.
          </p>
        </div>

        {/* Weekly & Monthly Achievements */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-beige bg-sheet p-4 sm:p-5 space-y-2.5">
            <h2 className="font-hand text-2xl font-semibold text-sage-dark">
              Week {weekly.weekNumber} Achievements
            </h2>
            {weekly.achievements.length === 0 ? (
              <p className="text-xs text-ink-muted">
                No weekly milestones logged yet — one steady study session starts the rhythm.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-ink">
                {weekly.achievements.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <span className="text-sage-dark">★</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-beige bg-sheet p-4 sm:p-5 space-y-2.5">
            <h2 className="font-hand text-2xl font-semibold text-sage-dark">
              Month {monthly.monthIndex} Achievements
            </h2>
            {monthly.achievements.length === 0 ? (
              <p className="text-xs text-ink-muted">
                Monthly achievements appear automatically from real completed pages and milestones.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-ink">
                {monthly.achievements.map((a) => (
                  <li key={a} className="flex items-start gap-2">
                    <span className="text-sage-dark">★</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Milestone Rewards */}
        <div className="rounded-xl border border-sage/25 bg-[#eef2e8] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-sage-dark" />
              <h2 className="font-hand text-2xl font-semibold text-[#3d352e]">
                Milestone Rewards ({rewards.earnedBadges.length}/{rewards.allBadges.length})
              </h2>
            </div>
            <span className="font-mono text-xs text-sage-dark">
              Level {rewards.level} · {rewards.totalXP} XP
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {rewards.allBadges.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className={`rounded-lg border px-3 py-2.5 text-xs ${
                  b.earned
                    ? 'border-sage/40 bg-sheet text-ink'
                    : 'border-beige bg-paper/60 text-ink-muted'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-medium">
                  <span>{b.title}</span>
                  <span className="font-mono text-[10px]">{b.progressLabel}</span>
                </div>
                <p className="mt-0.5 text-[11px]">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
