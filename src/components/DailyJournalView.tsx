import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Flame,
  Play,
  Sparkles,
} from 'lucide-react';
import { getDayPlan } from '../data/curriculum';
import { buildSubjectMissionCards, SubjectMissionCard } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import {
  addDays,
  formatJournalDateHeading,
  formatMinutes,
  formatShortDate,
  getLocalTodayISO,
  isDateInProgram,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
  TOTAL_PROGRAM_DAYS,
} from '../data/dates';
import {
  getDayProgress,
  getDayRecordedMinutes,
  getMonthProgress,
  getWeekProgress,
} from '../lib/analytics';
import { getPreviousDayUnfinished } from '../lib/mastery';
import { computeRewardsSummary, getDayEarnedXP } from '../lib/rewards';
import { calculateStreakSummary } from '../lib/streaks';
import {
  DayEntry,
  JournalState,
  NavTab,
  SubjectKey,
  TaskConfirmation,
} from '../types/journal';

interface DailyJournalViewProps {
  activeDate: string;
  state: JournalState;
  lastSavedLabel: string;
  onSelectDate: (date: string) => void;
  onOpenCalendar: () => void;
  onOpenCover: () => void;
  onToggleTask: (taskId: string) => void;
  onUpdateDayEntry: (date: string, patch: Partial<DayEntry>) => void;
  onAddRecordedMinutes: (date: string, delta: number) => void;
  onAddCustomTask: (
    date: string,
    task: { subject: SubjectKey; title: string; plannedMinutes: number; detail?: string }
  ) => void;
  onRemoveCustomTask: (date: string, taskId: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

/** Render simple **bold**, *italic*, and `code` tokens cleanly with safe line wrapping. */
function RichLine({ text }: { text: string }) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {tokens.map((tok, i): ReactNode => {
        if (tok.startsWith('**') && tok.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-ink">
              {tok.slice(2, -2)}
            </strong>
          );
        }
        if (tok.startsWith('`') && tok.endsWith('`')) {
          return (
            <code
              key={i}
              className="break-words rounded bg-[#efe7d8] px-1.5 py-0.5 font-mono text-[13px] text-[#4e3f2f]"
            >
              {tok.slice(1, -1)}
            </code>
          );
        }
        if (tok.startsWith('*') && tok.endsWith('*')) {
          return (
            <em key={i} className="italic text-ink">
              {tok.slice(1, -1)}
            </em>
          );
        }
        return tok;
      })}
    </>
  );
}

function getTaskConfirmation(
  raw: TaskConfirmation | undefined,
  isDone: boolean
): TaskConfirmation {
  if (isDone) return 'completed';
  if (raw === 'partial') return 'partial';
  return 'not-completed';
}

function getPracticeSummaryLine(card: SubjectMissionCard): string {
  if (card.subject === 'python') return '1 coding file + 3 understanding questions';
  if (card.subject === 'dsa') return `${card.workedExample?.problemCount ?? '1 focused problem in Python'}`;
  if (card.subject === 'project') return '1 working feature slice + run/test check';
  if (card.subject === 'english') return '5 vocab words + 5 sentences + 1 listening + 1 speaking drill';
  if (card.subject === 'blender') return '1 saved .blend scene/exercise + 1 small tweak';
  return 'Recall questions + code review + GitHub commit';
}

export function DailyJournalView({
  activeDate,
  state,
  lastSavedLabel,
  onSelectDate,
  onOpenCalendar,
  onOpenCover,
  onToggleTask,
  onUpdateDayEntry,
  onNavigateTab,
}: DailyJournalViewProps) {
  const plan = getDayPlan(activeDate);
  const prevPlan = activeDate > PROGRAM_START_DATE ? getDayPlan(addDays(activeDate, -1)) : null;
  const nextPlan = activeDate < PROGRAM_END_DATE ? getDayPlan(addDays(activeDate, 1)) : null;
  const lesson = useMemo(() => buildTeacherLesson(plan, prevPlan), [plan, prevPlan]);
  const subjectCards = useMemo(
    () => buildSubjectMissionCards(plan, prevPlan, lesson),
    [plan, prevPlan, lesson]
  );
  const nextCards = useMemo(() => {
    if (!nextPlan) return null;
    return buildSubjectMissionCards(nextPlan, plan, buildTeacherLesson(nextPlan, plan));
  }, [nextPlan, plan]);
  const carryover = useMemo(
    () => getPreviousDayUnfinished(activeDate, state),
    [activeDate, state]
  );

  const entry = state.dayEntries[activeDate];
  const dayProgress = getDayProgress(activeDate, state);
  const weekProgress = getWeekProgress(plan.weekNumber, state);
  const monthProgress = getMonthProgress(plan.monthIndex, state);
  const streak = calculateStreakSummary(state, activeDate);
  const recordedMinutes = getDayRecordedMinutes(activeDate, state);
  const dayXP = useMemo(() => getDayEarnedXP(activeDate, state), [activeDate, state]);
  const rewards = useMemo(() => computeRewardsSummary(state, activeDate), [state, activeDate]);
  const ownerName = state.preferences.ownerName.trim() || 'Student';

  const realToday = getLocalTodayISO();
  const isTodayInRange = isDateInProgram(realToday);
  const canGoPrev = activeDate > PROGRAM_START_DATE;
  const canGoNext = activeDate < PROGRAM_END_DATE;

  // Which subject card is expanded right now (null shows the calm list of all 6 subjects)
  const [openSubject, setOpenSubject] = useState<SubjectKey | null>(null);
  const [revealFix, setRevealFix] = useState(false);
  const [rewardToast, setRewardToast] = useState<string | null>(null);
  const prevXPRef = useRef<number>(rewards.totalXP);
  const prevLevelRef = useRef<number>(rewards.level);
  const prevBadgeCountRef = useRef<number>(rewards.earnedBadges.length);

  useEffect(() => {
    setOpenSubject(null);
    setRevealFix(false);
  }, [activeDate]);

  useEffect(() => {
    const gained = rewards.totalXP - prevXPRef.current;
    const leveledUp = rewards.level > prevLevelRef.current;
    const newBadge = rewards.earnedBadges.length > prevBadgeCountRef.current;

    if (leveledUp) {
      setRewardToast(`Level Up! You reached Level ${rewards.level}: ${rewards.levelTitle}!`);
    } else if (newBadge) {
      const latest = rewards.earnedBadges[rewards.earnedBadges.length - 1];
      setRewardToast(`Badge Unlocked: ${latest.title}!`);
    } else if (gained > 0) {
      setRewardToast(`+${gained} XP earned for confirmed progress!`);
    }

    prevXPRef.current = rewards.totalXP;
    prevLevelRef.current = rewards.level;
    prevBadgeCountRef.current = rewards.earnedBadges.length;
  }, [rewards.totalXP, rewards.level, rewards.levelTitle, rewards.earnedBadges]);

  useEffect(() => {
    if (!rewardToast) return;
    const t = window.setTimeout(() => setRewardToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [rewardToast]);

  const getCardStatus = (card: SubjectMissionCard): TaskConfirmation => {
    const allDone = card.taskSuffixes.every((suf) =>
      Boolean(state.completedTasks[`${activeDate}:${suf}`])
    );
    if (allDone) return 'completed';
    const anyDoneOrPartial = card.taskSuffixes.some((suf) => {
      const id = `${activeDate}:${suf}`;
      return Boolean(state.completedTasks[id]) || entry?.taskConfirmations?.[id] === 'partial';
    });
    return anyDoneOrPartial ? 'partial' : 'not-completed';
  };

  const setTaskConfirmation = (taskId: string, confirmation: TaskConfirmation) => {
    const isCurrentlyDone = Boolean(state.completedTasks[taskId]);
    const nextConfirmations: Record<string, TaskConfirmation> = {
      ...(entry?.taskConfirmations ?? {}),
      [taskId]: confirmation,
    };
    if (confirmation === 'completed') {
      if (!isCurrentlyDone) onToggleTask(taskId);
    } else {
      if (isCurrentlyDone) onToggleTask(taskId);
    }
    onUpdateDayEntry(activeDate, { taskConfirmations: nextConfirmations });
  };

  const getNextUnfinishedCard = (afterSubject?: SubjectKey): SubjectMissionCard | null => {
    const startIdx = afterSubject
      ? subjectCards.findIndex((c) => c.subject === afterSubject) + 1
      : 0;
    for (let i = startIdx; i < subjectCards.length; i++) {
      if (getCardStatus(subjectCards[i]) !== 'completed') return subjectCards[i];
    }
    for (let i = 0; i < Math.max(0, startIdx - 1); i++) {
      if (getCardStatus(subjectCards[i]) !== 'completed') return subjectCards[i];
    }
    return null;
  };

  const handleTurnPage = (nextDate: string) => {
    onSelectDate(nextDate);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenToday = () => {
    handleTurnPage(isTodayInRange ? realToday : PROGRAM_START_DATE);
  };

  const completedTodayTasks = plan.tasks.filter((t) => Boolean(state.completedTasks[t.id]));
  const remainingTodayTasks = plan.tasks.filter((t) => !state.completedTasks[t.id]);
  const nextStepGlobal = getNextUnfinishedCard();

  return (
    <div className="mx-auto w-full min-w-0 max-w-[920px]">
      <article className="notebook-book w-full min-w-0 rounded-xl bg-[#fffdf8] animate-page-fade">
        {/* 1. TODAY'S HEADER */}
        <header className="border-b border-beige bg-gradient-to-b from-[#faf6ee] to-[#fffdf8] px-4 pt-5 pb-5 sm:px-8 sm:pt-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenCover}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-sage hover:text-sage-dark"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>Cover</span>
              </button>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage hover:text-sage-dark"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-sage" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={handleOpenToday}
                className="inline-flex min-h-[34px] items-center rounded-full border border-sage/35 bg-sage-soft px-3.5 py-1 text-xs font-medium text-sage-dark transition hover:bg-sage hover:text-white"
              >
                {isTodayInRange ? 'Today' : 'Day 1'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => handleTurnPage(addDays(activeDate, -1))}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
                aria-label="Previous day"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => handleTurnPage(addDays(activeDate, 1))}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
                aria-label="Next day"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-4 space-y-1.5">
            <p className="text-xs font-medium text-sage-dark">
              Hello {ownerName} — here is your simple plan for today.
            </p>
            <h1 className="font-hand text-4xl font-bold leading-none text-[#2c3b2e] sm:text-6xl">
              Day {plan.dayNumber} of {TOTAL_PROGRAM_DAYS}
            </h1>
            <p className="text-[15px] text-ink-soft">
              {plan.weekday}, {formatJournalDateHeading(activeDate)}
              <span className="mx-2 text-beige-strong">·</span>
              <span className="font-mono text-xs text-ink">
                Study time: {formatMinutes(plan.totalPlannedMinutes)}
                {recordedMinutes > 0 ? ` (${formatMinutes(recordedMinutes)} logged)` : ''}
              </span>
            </p>
            <p className="break-words pt-1 text-[15.5px] leading-relaxed text-ink">
              <strong className="font-semibold text-sage-dark">Today&apos;s goal:</strong>{' '}
              {plan.objective}
            </p>
          </div>

          {/* 4. SIMPLE PROGRESS & REWARDS STRIP */}
          <div className="mt-5 rounded-xl border border-beige bg-sheet p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-3 md:grid-cols-6">
              <div>
                <div className="font-mono text-lg font-semibold text-sage-dark">{dayProgress.percent}%</div>
                <div className="text-[11px] text-ink-muted">Today</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-ink">{weekProgress.percent}%</div>
                <div className="text-[11px] text-ink-muted">Week {plan.weekNumber}</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-ink">{monthProgress.percent}%</div>
                <div className="text-[11px] text-ink-muted">Month {plan.monthIndex}</div>
              </div>
              <div>
                <div className="font-mono text-lg font-semibold text-ink">
                  {dayProgress.completed}/{dayProgress.total}
                </div>
                <div className="text-[11px] text-ink-muted">Done / Total</div>
              </div>
              <div>
                <div className="inline-flex items-center gap-1 font-mono text-lg font-semibold text-[#8a5722]">
                  <Flame className="h-4 w-4 text-[#d19044]" />
                  {streak.currentStreak}d
                </div>
                <div className="text-[11px] text-ink-muted">Streak</div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('analytics')}
                className="rounded-lg border border-sage/30 bg-sage-soft/70 px-2 py-1 transition hover:bg-sage-soft"
                title="Open full Analytics & Badges"
              >
                <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-sage-dark">
                  <Sparkles className="h-3.5 w-3.5" />
                  {rewards.totalXP} XP
                </div>
                <div className="inline-flex items-center gap-1 text-[10.5px] text-sage-dark">
                  <Award className="h-3 w-3" />
                  {rewards.earnedBadges.length} badges
                </div>
              </button>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-beige/75">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${dayProgress.percent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <span>{lastSavedLabel}</span>
              <span>Progress updates only after you confirm a task below.</span>
            </div>
          </div>
        </header>

        <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-7">
          {/* Quiet unfinished reminder from yesterday */}
          {carryover && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dfbe96] bg-[#fcf5ea] px-4 py-3 text-xs text-[#7a5221]">
              <span>
                You have <strong>{carryover.unfinishedTasks.length} unfinished task(s)</strong> from Day {carryover.prevDayNumber}.
              </span>
              <button
                type="button"
                onClick={() => handleTurnPage(carryover.prevDate)}
                className="font-semibold underline underline-offset-4 hover:text-terracotta"
              >
                Open Day {carryover.prevDayNumber} →
              </button>
            </div>
          )}

          {/* 2. ALL 6 SUBJECTS — CLEAR STEP-BY-STEP LIST */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#2c3b2e] sm:text-4xl">
                Today&apos;s 6 Tasks
              </h2>
              {nextStepGlobal ? (
                <button
                  type="button"
                  onClick={() => setOpenSubject(nextStepGlobal.subject)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-sage-dark underline underline-offset-4 hover:text-sage"
                >
                  <span>Next up: {nextStepGlobal.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <span className="text-xs font-medium text-sage-dark">All 6 subjects confirmed!</span>
              )}
            </div>

            <div className="space-y-3">
              {subjectCards.map((card) => {
                const status = getCardStatus(card);
                const isOpen = openSubject === card.subject;
                const nextCard = getNextUnfinishedCard(card.subject);

                return (
                  <div
                    key={card.subject}
                    className={`min-w-0 rounded-2xl border transition ${
                      isOpen
                        ? `${card.accentBorder} ${card.accentBg}`
                        : status === 'completed'
                          ? 'border-sage/35 bg-[#f4f8f3]/75'
                          : 'border-beige bg-sheet'
                    }`}
                  >
                    {/* Compact Task Card Header */}
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[16px] font-semibold text-ink">{card.title}</h3>
                          <span className="rounded-full bg-paper-deep px-2.5 py-0.5 font-mono text-[11px] text-ink-soft">
                            {card.plannedMinutes} min
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              status === 'completed'
                                ? 'bg-sage text-white'
                                : status === 'partial'
                                  ? 'bg-[#faf1e1] text-[#8a5722]'
                                  : 'bg-paper text-ink-muted'
                            }`}
                          >
                            {status === 'completed'
                              ? 'Completed'
                              : status === 'partial'
                                ? 'Partially completed'
                                : 'Not completed'}
                          </span>
                        </div>
                        <p className="break-words text-sm text-ink">
                          <strong>Chapter:</strong> {card.chapter}
                        </p>
                        <p className="break-words text-xs text-ink-soft">
                          <strong>Practise:</strong> {getPracticeSummaryLine(card)}
                        </p>
                        <p className="break-words text-xs text-ink-muted">
                          <strong>Expected result:</strong> {card.expectedResult}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setOpenSubject(isOpen ? null : card.subject);
                          setRevealFix(false);
                        }}
                        className={`inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                          isOpen
                            ? 'border border-beige-strong bg-sheet text-ink'
                            : 'bg-sage text-white hover:bg-sage-dark'
                        }`}
                      >
                        {!isOpen && <Play className="h-3.5 w-3.5" />}
                        <span>{isOpen ? 'Hide guide' : status === 'completed' ? 'Review' : 'Start'}</span>
                      </button>
                    </div>

                    {/* Expanded Teacher Guide + Confirmation */}
                    {isOpen && (
                      <div className="space-y-4 border-t border-black/10 px-4 py-5 text-[15px] leading-relaxed text-ink sm:px-5">
                        <p className="break-words text-ink-soft">
                          <strong className="text-ink">What you will learn:</strong>{' '}
                          <RichLine text={card.whatLearn} />
                        </p>

                        {/* Learn & Practise Links */}
                        <div className="grid gap-3 rounded-xl border border-black/10 bg-white/80 p-3.5 sm:grid-cols-2">
                          <div className="space-y-1 text-sm">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sage-dark">
                              Where to Learn
                            </p>
                            {card.learnLinks.map((l) => (
                              <div key={l.url + l.title}>
                                <a
                                  href={l.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-sage-dark underline underline-offset-4"
                                >
                                  <span>{l.title}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                                <p className="text-xs text-ink-muted">{l.section}</p>
                              </div>
                            ))}
                          </div>
                          <div className="space-y-1 text-sm">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7a5b39]">
                              Where to Practise
                            </p>
                            {card.practiceLinks.map((l) => (
                              <div key={l.url + l.title}>
                                <a
                                  href={l.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-[#7a5b39] underline underline-offset-4"
                                >
                                  <span>{l.title}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                                <p className="text-xs text-ink-muted">{l.section}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Numbered Steps */}
                        <div>
                          <p className="font-semibold text-ink">Step-by-step instructions:</p>
                          <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-sm text-ink-soft">
                            {card.steps.map((s, i) => (
                              <li key={i} className="break-words"><RichLine text={s} /></li>
                            ))}
                          </ol>
                        </div>

                        {card.starterCode && (
                          <pre className="whitespace-pre-wrap break-words rounded-xl bg-[#2a2722] p-4 font-mono text-[13px] text-[#f5efe4]">
                            {card.starterCode}
                          </pre>
                        )}

                        {card.workedExample && (
                          <div className="rounded-xl border border-[#dfd0bc] bg-white/80 p-3.5 text-sm">
                            <p className="font-semibold text-[#7a5b39]">Worked Example:</p>
                            <p className="mt-0.5 text-ink-soft">{card.workedExample.text}</p>
                            <p className="mt-1 font-mono text-xs text-ink">{card.workedExample.complexity}</p>
                          </div>
                        )}

                        {card.runAndTest && (
                          <div className="rounded-xl border border-[#c5d7e3] bg-white/80 p-3.5 text-sm space-y-1">
                            <p className="font-mono text-xs text-ink">
                              Run: <code className="rounded bg-paper-deep px-1.5 py-0.5">{card.runAndTest.runCmd}</code>
                            </p>
                            <p className="text-xs text-ink-soft"><RichLine text={card.runAndTest.testHow} /></p>
                          </div>
                        )}

                        {card.englishDetail && (
                          <div className="space-y-2 rounded-xl border border-[#ddd2c4] bg-white/80 p-3.5 text-sm">
                            <p className="font-semibold text-ink">5 Words to Learn:</p>
                            <ul className="space-y-1 text-xs text-ink-soft">
                              {card.englishDetail.vocabItems.map((v) => (
                                <li key={v.word}>
                                  <strong className="text-ink">{v.word}</strong> — {v.meaning} (<em>“{v.example}”</em>)
                                </li>
                              ))}
                            </ul>
                            <p className="pt-1 font-semibold text-ink">5 Spoken Sentences:</p>
                            <ol className="list-decimal space-y-0.5 pl-5 text-xs text-ink-soft">
                              {card.englishDetail.spokenSentences.map((s, i) => (
                                <li key={i}>{s}</li>
                              ))}
                            </ol>
                            <p className="text-xs text-ink-soft">
                              <strong className="text-ink">Fix exercise:</strong> {card.testYourself}{' '}
                              {revealFix ? (
                                <strong className="text-sage-dark">{card.extraTip}</strong>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setRevealFix(true)}
                                  className="font-medium text-sage-dark underline underline-offset-4"
                                >
                                  Show answer
                                </button>
                              )}
                            </p>
                          </div>
                        )}

                        {card.subject === 'revision' && card.extraTip && (
                          <div className="rounded-lg border border-beige bg-white px-3.5 py-2 font-mono text-xs text-ink">
                            {card.extraTip}
                          </div>
                        )}

                        {/* Self-test / Challenge */}
                        <p className="text-sm text-ink-soft">
                          <strong className="text-ink">Self-check:</strong>{' '}
                          <RichLine text={card.understandingQuestions?.[0] ?? card.testYourself} />
                        </p>

                        {/* 2. AFTER EVERY TASK — HONEST CONFIRMATION */}
                        <div className="rounded-xl border border-beige-strong/75 bg-sheet p-4 space-y-3">
                          <p className="text-sm font-semibold text-ink">
                            Have you completed this task?
                          </p>
                          <div className="divide-y divide-beige rounded-lg border border-beige bg-white">
                            {card.taskSuffixes.map((suffix) => {
                              const task = plan.tasks.find((t) => t.id === `${activeDate}:${suffix}`);
                              if (!task) return null;
                              const conf = getTaskConfirmation(
                                entry?.taskConfirmations?.[task.id],
                                Boolean(state.completedTasks[task.id])
                              );
                              return (
                                <div key={task.id} className="space-y-2 p-3">
                                  <div className="flex flex-wrap items-baseline justify-between gap-1 text-sm">
                                    <span className="font-medium text-ink">
                                      {task.title}{' '}
                                      <span className="font-mono text-xs font-normal text-ink-muted">
                                        ({task.plannedMinutes} min)
                                      </span>
                                    </span>
                                    <span className="font-mono text-[10.5px] text-ink-muted">
                                      {conf === 'completed' ? '+20 XP' : conf === 'partial' ? '+8 XP' : '0 XP'}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setTaskConfirmation(task.id, 'completed')}
                                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                        conf === 'completed'
                                          ? 'border-sage bg-sage text-white'
                                          : 'border-beige bg-paper text-ink-soft hover:border-sage'
                                      }`}
                                    >
                                      Completed
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setTaskConfirmation(task.id, 'partial')}
                                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                        conf === 'partial'
                                          ? 'border-[#d4a76a] bg-[#faf1e1] text-[#8a5722]'
                                          : 'border-beige bg-paper text-ink-soft hover:border-[#d4a76a]'
                                      }`}
                                    >
                                      Partially completed
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setTaskConfirmation(task.id, 'not-completed')}
                                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                                        conf === 'not-completed'
                                          ? 'border-beige-strong bg-paper-deep text-ink'
                                          : 'border-beige bg-white text-ink-muted hover:border-beige-strong'
                                      }`}
                                    >
                                      Not completed
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* 3. CLEAR NEXT STEP */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-soft">
                            {nextCard ? (
                              <>
                                <span>
                                  <strong className="text-sage-dark">Next step:</strong> Move to{' '}
                                  <strong>{nextCard.title}</strong> ({nextCard.chapter}).
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenSubject(nextCard.subject);
                                    setRevealFix(false);
                                  }}
                                  className="inline-flex items-center gap-1 font-semibold text-sage-dark underline underline-offset-4"
                                >
                                  <span>Open {nextCard.title}</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="font-medium text-sage-dark">
                                Every task for Day {plan.dayNumber} is done! Review your summary below.
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* SIMPLE DAILY NOTES */}
          <section className="grid gap-4 border-t border-beige pt-6 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className="font-hand text-2xl font-semibold text-sage-dark">
                My notes from today
              </span>
              <textarea
                rows={3}
                value={entry?.notes ?? ''}
                onChange={(e) => onUpdateDayEntry(activeDate, { notes: e.target.value })}
                placeholder="Write what clicked in simple words…"
                className="ruled-paper mt-1 w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
            </label>
            <label className="block min-w-0">
              <span className="font-hand text-2xl font-semibold text-terracotta">
                Doubts or questions
              </span>
              <textarea
                rows={3}
                value={entry?.doubts ?? ''}
                onChange={(e) => onUpdateDayEntry(activeDate, { doubts: e.target.value })}
                placeholder="Anything confusing to revisit…"
                className="ruled-paper mt-1 w-full resize-y bg-transparent text-[15px] text-ink placeholder:text-ink-muted/60 focus:outline-none"
              />
            </label>
          </section>

          {/* 3. SINGLE END-OF-DAY SUMMARY */}
          <section className="rounded-xl border border-sage/35 bg-[#f4f8f3] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#2c3b2e]">
                End of Day Summary
              </h2>
              <span className="font-mono text-xs font-semibold text-sage-dark">
                +{dayXP} XP today · Lv.{rewards.level}
              </span>
            </div>

            <div className="space-y-2 text-sm text-ink-soft">
              <p className="break-words">
                <strong className="text-ink">What I learned today:</strong>{' '}
                {completedTodayTasks.length > 0
                  ? completedTodayTasks.map((t) => t.title).join(' · ')
                  : 'No tasks confirmed yet today.'}
              </p>
              <p className="break-words">
                <strong className="text-ink">What remains unfinished:</strong>{' '}
                {remainingTodayTasks.length > 0
                  ? remainingTodayTasks.map((t) => t.title).join(' · ')
                  : 'Nothing — all tasks completed!'}
              </p>
              {nextPlan && nextCards ? (
                <>
                  <p className="break-words">
                    <strong className="text-ink">Tomorrow&apos;s chapter:</strong>{' '}
                    {nextCards[0].chapter} — {nextPlan.theme} ({formatShortDate(nextPlan.date)})
                  </p>
                  <p className="break-words">
                    <strong className="text-ink">Tomorrow&apos;s practical task:</strong>{' '}
                    {nextPlan.codingExercises[0]}
                  </p>
                  <p className="break-words">
                    <strong className="text-ink">Why learn it next:</strong>{' '}
                    Today built <em>{plan.subtopics[0] ?? plan.theme}</em>, which prepares you for{' '}
                    <em>{nextPlan.theme}</em> tomorrow.
                  </p>
                </>
              ) : (
                <p className="font-medium text-sage-dark">
                  Day 132 complete — congratulations on finishing The Level Up Journal 2027!
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onUpdateDayEntry(activeDate, { mentorReportConfirmed: true })}
                disabled={Boolean(entry?.mentorReportConfirmed)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                  entry?.mentorReportConfirmed
                    ? 'border border-sage/40 bg-sheet text-sage-dark cursor-default'
                    : 'bg-sage text-white hover:bg-sage-dark'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  {entry?.mentorReportConfirmed
                    ? 'Daily Summary Confirmed (+15 XP)'
                    : 'Confirm Daily Summary (+15 XP)'}
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* SIMPLE FOOTER NAVIGATION */}
        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-beige bg-[#faf6ee] px-4 py-4 sm:px-8">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => handleTurnPage(addDays(activeDate, -1))}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:border-sage hover:text-sage-dark disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous Day</span>
          </button>

          <button
            type="button"
            onClick={onOpenCalendar}
            className="rounded-full px-3 py-1.5 font-mono text-xs font-medium text-ink-soft transition hover:bg-paper-deep hover:text-ink"
          >
            Page {plan.dayNumber} / {TOTAL_PROGRAM_DAYS}
          </button>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => handleTurnPage(addDays(activeDate, 1))}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:border-sage hover:text-sage-dark disabled:opacity-35"
          >
            <span>Next Day</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </footer>
      </article>

      {rewardToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-xl border border-sage bg-sage px-4 py-2.5 text-sm font-medium text-white shadow-lg animate-page-fade"
        >
          {rewardToast}
        </div>
      )}
    </div>
  );
}
