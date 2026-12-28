import { ArrowRight, BookOpen } from 'lucide-react';
import { getMonthPlans, MONTH_ROADMAP, WEEK_GOALS } from '../data/curriculum';
import { formatShortDate } from '../data/dates';
import {
  getDayProgress,
  getMonthProgress,
  getOverallProgress,
  getProjectProgress,
  getWeekProgress,
} from '../lib/analytics';
import { JournalState, NavTab } from '../types/journal';

interface RoadmapViewProps {
  state: JournalState;
  activeDate: string;
  onSelectDate: (date: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export function RoadmapView({
  state,
  activeDate,
  onSelectDate,
  onNavigateTab,
}: RoadmapViewProps) {
  const overall = getOverallProgress(state);

  return (
    <div className="space-y-5 animate-page-fade">
      <section className="journal-sheet min-w-0 rounded-2xl px-4 py-5 sm:px-8 sm:py-6">
        <div className="flex flex-col gap-3 border-b border-beige pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
              4 January – 15 May 2027 · 132 Days · 19 Weeks
            </p>
            <h1 className="mt-1 font-serif text-3xl text-ink">Learning Roadmap</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Five progressive months, 19 weekly goals, and 5 real portfolio builds from Python core to AWS &amp; GenAI.
            </p>
          </div>
          <div className="rounded-xl border border-beige bg-paper/75 px-4 py-2.5 text-right">
            <div className="font-mono text-lg font-medium text-ink">{overall.percent}%</div>
            <div className="text-[11px] text-ink-muted">
              {overall.completed} / {overall.total} tasks
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-6">
          {MONTH_ROADMAP.map((month) => {
            const monthProg = getMonthProgress(month.monthIndex, state);
            const plans = getMonthPlans(month.monthIndex);
            const projectProg = getProjectProgress(state.projects[month.projectId]);
            const monthWeeks = WEEK_GOALS.filter((w) => w.monthIndex === month.monthIndex);

            return (
              <div
                key={month.monthIndex}
                className="rounded-2xl border border-beige bg-paper/45 p-5 transition hover:border-beige-strong"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-sage-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-sage-dark">
                        {month.shortLabel}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">
                        {month.dateRangeLabel} · {plans.length} days
                      </span>
                    </div>
                    <h2 className="mt-2 font-serif text-2xl text-ink">{month.title}</h2>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-soft">
                      {month.summary}
                    </p>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <span className="font-mono text-sm font-medium text-ink">
                      {monthProg.percent}%
                    </span>
                    <div className="mt-1 h-1.5 w-full min-w-[96px] max-w-[140px] overflow-hidden rounded-full bg-beige/80 sm:ml-auto">
                      <div
                        className="h-full rounded-full bg-sage transition-all duration-300"
                        style={{ width: `${monthProg.percent}%` }}
                      />
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-ink-muted">
                      {monthProg.completed}/{monthProg.total} tasks
                    </div>
                  </div>
                </div>

                {/* Focus topics */}
                <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
                  {month.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2 text-xs text-ink-soft">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage/75" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>

                {/* Weekly Goals Breakdown */}
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {monthWeeks.map((wg) => {
                    const wp = getWeekProgress(wg.weekNumber, state);
                    return (
                      <div
                        key={wg.weekNumber}
                        className="rounded-xl border border-beige/90 bg-sheet px-3.5 py-2.5"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-[10px] font-medium text-sage-dark">
                            Week {wg.weekNumber} · {wg.dateRangeLabel}
                          </span>
                          <span className="font-mono text-[10px] text-ink-muted">
                            {wp.percent}%
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-ink">{wg.title}</div>
                        <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">{wg.goal}</p>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-paper-deep">
                          <div
                            className="h-full rounded-full bg-sage transition-all"
                            style={{ width: `${wp.percent}%` }}
                          />
                        </div>
                        <div className="mt-1 text-[10px] text-ink-soft">
                          Deliverable: {wg.deliverable}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Linked Project Pill */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-beige bg-sheet px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    <BookOpen className="h-3.5 w-3.5 text-sage" />
                    <span className="text-ink-muted">Monthly Project:</span>
                    <span className="font-medium text-ink">{month.projectTitle}</span>
                    <span className="font-mono text-[11px] text-sage-dark">
                      ({projectProg.percent}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('projects')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-sage-dark hover:underline"
                  >
                    Open tracker <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {/* Mini Day Ribbon for quick jumping */}
                <div className="mt-4">
                  <div className="mb-1.5 text-[10px] uppercase tracking-wider text-ink-muted">
                    Open any day in {month.shortLabel}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {plans.map((plan) => {
                      const dp = getDayProgress(plan.date, state);
                      const isCurrent = plan.date === activeDate;
                      return (
                        <button
                          key={plan.date}
                          type="button"
                          onClick={() => {
                            onSelectDate(plan.date);
                            onNavigateTab('journal');
                          }}
                          title={`Day ${plan.dayNumber} · ${formatShortDate(plan.date)} · ${plan.theme} (${dp.percent}%)`}
                          className={`min-h-[34px] min-w-[2.1rem] rounded-md border px-1 font-mono text-[11px] transition ${
                            isCurrent
                              ? 'border-sage bg-sage text-white'
                              : dp.percent === 100
                                ? 'border-sage/40 bg-sage/25 text-sage-dark'
                                : dp.percent > 0
                                  ? 'border-beige-strong bg-sage-soft text-ink'
                                  : 'border-beige bg-sheet text-ink-muted hover:border-beige-strong hover:text-ink'
                          }`}
                        >
                          {plan.dayNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
