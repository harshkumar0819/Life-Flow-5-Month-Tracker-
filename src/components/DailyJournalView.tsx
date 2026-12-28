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
import { getAllDayPlans, getDayPlan } from '../data/curriculum';
import { ENGLISH_RUBRIC_CRITERIA } from '../data/curriculum/english';
import { getSpacedRevisionItems } from '../data/curriculum/practiceQuestions';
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
import { getCompletedDaysCount } from '../lib/growth';
import { getChapterMasterySummary } from '../lib/mastery';
import {
  getDailyMentorMessage,
  getMissedDayRecovery,
  getSubjectJourneyStages,
} from '../lib/mentor';
import { computeRewardsSummary, getDayEarnedXP } from '../lib/rewards';
import { calculateStreakSummary } from '../lib/streaks';
import { FocusModeModal } from './FocusModeModal';
import {
  ChapterMastery,
  DayEntry,
  EnglishRubricState,
  JournalState,
  NavTab,
  QuestionAttemptState,
  SpacedRevisionState,
  SubjectKey,
  TaskConfirmation,
  TeacherCheckIn,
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
  onAddRecordedMinutes,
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
  const allPlans = useMemo(() => getAllDayPlans(), []);
  const spacedRevisions = useMemo(
    () => getSpacedRevisionItems(plan.dayNumber, allPlans),
    [plan.dayNumber, allPlans]
  );

  const recovery = useMemo(
    () => getMissedDayRecovery(activeDate, state),
    [activeDate, state]
  );
  const mentorLine = useMemo(
    () => getDailyMentorMessage(plan.dayNumber),
    [plan.dayNumber]
  );

  const entry = state.dayEntries[activeDate];
  const dayProgress = getDayProgress(activeDate, state);
  const weekProgress = getWeekProgress(plan.weekNumber, state);
  const monthProgress = getMonthProgress(plan.monthIndex, state);
  const streak = calculateStreakSummary(state, activeDate);
  const completedDaysCount = useMemo(() => getCompletedDaysCount(state), [state]);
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
  const [focusOpen, setFocusOpen] = useState(false);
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

  // Jump straight to a subject card from the Study Index (pure vertical scroll)
  const jumpToSubject = (subject: SubjectKey) => {
    setOpenSubject(subject);
    setRevealFix(false);
    window.setTimeout(() => {
      document
        .getElementById(`subject-card-${subject}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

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

  const toggleMasteryFlag = (subject: SubjectKey, field: keyof ChapterMastery) => {
    const existing = entry?.chapterMastery ?? {};
    const current = existing[subject] ?? {};
    onUpdateDayEntry(activeDate, {
      chapterMastery: {
        ...existing,
        [subject]: { ...current, [field]: !current[field] },
      },
    });
  };

  const updateQuestionAttempt = (qKey: string, patch: Partial<QuestionAttemptState>) => {
    const existing = entry?.questionAttempts ?? {};
    const current = existing[qKey] ?? {};
    onUpdateDayEntry(activeDate, {
      questionAttempts: {
        ...existing,
        [qKey]: { ...current, ...patch },
      },
    });
  };

  const updateSpacedRevision = (sKey: string, patch: Partial<SpacedRevisionState>) => {
    const existing = entry?.spacedRevisions ?? {};
    const current = existing[sKey] ?? {};
    onUpdateDayEntry(activeDate, {
      spacedRevisions: {
        ...existing,
        [sKey]: { ...current, ...patch },
      },
    });
  };

  const setEnglishRubricScore = (
    key: keyof EnglishRubricState,
    score: number
  ) => {
    const existing = entry?.englishRubric ?? {};
    onUpdateDayEntry(activeDate, {
      englishRubric: {
        ...existing,
        [key]: existing[key] === score ? undefined : score,
      },
    });
  };

  const setTeacherCheckIn = (subject: SubjectKey, value: TeacherCheckIn) => {
    onUpdateDayEntry(activeDate, {
      teacherCheckIns: {
        ...(entry?.teacherCheckIns ?? {}),
        [subject]: value,
      },
    });
  };

  const toggleOutputConfirmed = (subject: SubjectKey) => {
    const existing = entry?.outputConfirmed ?? {};
    onUpdateDayEntry(activeDate, {
      outputConfirmed: {
        ...existing,
        [subject]: !existing[subject],
      },
    });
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
  const currentActionCard =
    (openSubject ? subjectCards.find((c) => c.subject === openSubject) : null) ??
    nextStepGlobal ??
    subjectCards[0];
  const currentCardStatus = getCardStatus(currentActionCard);
  const currentNextCard = getNextUnfinishedCard(currentActionCard.subject);
  const currentActionIdx = subjectCards.findIndex((c) => c.subject === currentActionCard.subject);

  const completeWholeCard = (card: SubjectMissionCard) => {
    const nextConfirmations: Record<string, TaskConfirmation> = {
      ...(entry?.taskConfirmations ?? {}),
    };
    for (const suf of card.taskSuffixes) {
      const taskId = `${activeDate}:${suf}`;
      nextConfirmations[taskId] = 'completed';
      if (!state.completedTasks[taskId]) onToggleTask(taskId);
    }
    onUpdateDayEntry(activeDate, { taskConfirmations: nextConfirmations });
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-[920px]">
      <article className="notebook-book notebook-margin-line w-full min-w-0 rounded-xl bg-[#fffcf5] animate-page-fade">
        {/* 1. TODAY'S HEADER */}
        <header className="border-b border-beige bg-gradient-to-b from-[#f5f0e6] to-[#fffcf5] px-4 pt-5 pb-5 sm:px-8 sm:pt-7 md:pl-16">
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
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-hand text-4xl font-bold leading-none text-[#3d352e] sm:text-6xl">
                Day {plan.dayNumber} of {TOTAL_PROGRAM_DAYS}
              </h1>
              <svg
                aria-hidden="true"
                viewBox="0 0 36 36"
                className="h-7 w-7 shrink-0 text-sage/70 sm:h-8 sm:w-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M18 5v26M5 18h26M10 10l16 16M26 10L10 26" opacity="0.45" />
                <circle cx="18" cy="18" r="2.5" fill="currentColor" fillOpacity="0.45" />
              </svg>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 180 10"
              className="h-2.5 w-36 text-[#b2c4af]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M3 6 Q45 1, 90 6 T177 5" />
            </svg>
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
            <p className="break-words font-hand text-2xl leading-snug text-sage-dark sm:text-[26px]">
              “{mentorLine}”
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFocusOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-sage-dark px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-sage"
              >
                <Play className="h-4 w-4" />
                <span>
                  {dayProgress.total - dayProgress.completed > 0
                    ? 'Start Learning'
                    : 'Review Today in Focus Mode'}
                </span>
              </button>
              <span className="font-mono text-xs text-ink-soft">
                {dayProgress.completed} done · {Math.max(0, dayProgress.total - dayProgress.completed)} remaining ·{' '}
                {formatMinutes(
                  plan.tasks
                    .filter((t) => !state.completedTasks[t.id])
                    .reduce((sum, t) => sum + t.plannedMinutes, 0)
                )}{' '}
                left
              </span>
            </div>
          </div>

          {/* CALM SIMPLE PROGRESS BAR (extra stats tucked quietly under "More progress") */}
          <div className="mt-5 rounded-xl border border-beige bg-sheet p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium text-ink">
                Today&apos;s progress: <strong className="font-mono text-sage-dark">{dayProgress.percent}%</strong>{' '}
                <span className="text-xs font-normal text-ink-muted">
                  ({dayProgress.completed} of {dayProgress.total} tasks completed)
                </span>
              </span>
              <span className="font-mono text-[11px] text-ink-muted">{lastSavedLabel}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-beige/75">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${dayProgress.percent}%` }}
              />
            </div>

            {/* Simple Diary Stats & Tiny 7-Day Weekly Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-soft">
              <div className="flex flex-wrap items-center gap-3">
                <span>
                  Completed days: <strong className="font-mono text-ink">{completedDaysCount}/{TOTAL_PROGRAM_DAYS}</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-[#8a5722]">
                  <Flame className="h-3.5 w-3.5 text-[#d19044]" />
                  <strong className="font-mono">{streak.currentStreak}d</strong> streak
                </span>
              </div>
              <div className="flex items-center gap-1" aria-label={`Week ${plan.weekNumber} progress`}>
                {streak.weeklyCalendar.map((wd) => (
                  <button
                    key={wd.date}
                    type="button"
                    onClick={() => handleTurnPage(wd.date)}
                    title={`Day ${wd.dayNumber} (${wd.weekdayShort}): ${wd.percent}%`}
                    aria-label={`Day ${wd.dayNumber} ${wd.weekdayShort} ${wd.percent}%`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs transition sm:h-7 sm:w-7 sm:text-[10px] ${
                      wd.qualified
                        ? 'border-sage-dark bg-sage-dark text-white'
                        : wd.completed > 0
                          ? 'border-[#a7be9f] bg-[#dce7da] text-sage-dark'
                          : 'border-beige bg-paper text-ink-muted'
                    } ${wd.date === activeDate ? 'ring-2 ring-pastel-blue-ink ring-offset-1' : ''}`}
                  >
                    {wd.weekdayShort.slice(0, 1)}
                  </button>
                ))}
              </div>
            </div>

            <details className="pt-1">
              <summary className="cursor-pointer text-[11.5px] font-medium text-ink-muted hover:text-sage-dark">
                More progress (Week {plan.weekNumber} · Month {plan.monthIndex} · Streak · XP)
              </summary>
              <div className="mt-3 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                <div className="rounded-lg border border-beige bg-paper/60 px-2 py-2">
                  <div className="font-mono text-base font-semibold text-ink">{weekProgress.percent}%</div>
                  <div className="text-[11px] text-ink-muted">Week {plan.weekNumber}</div>
                </div>
                <div className="rounded-lg border border-beige bg-paper/60 px-2 py-2">
                  <div className="font-mono text-base font-semibold text-ink">{monthProgress.percent}%</div>
                  <div className="text-[11px] text-ink-muted">Month {plan.monthIndex}</div>
                </div>
                <div className="rounded-lg border border-beige bg-paper/60 px-2 py-2">
                  <div className="inline-flex items-center gap-1 font-mono text-base font-semibold text-[#8a5722]">
                    <Flame className="h-3.5 w-3.5 text-[#d19044]" />
                    {streak.currentStreak}d
                  </div>
                  <div className="text-[11px] text-ink-muted">Streak</div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab('analytics')}
                  className="rounded-lg border border-sage/30 bg-sage-soft/70 px-2 py-2 transition hover:bg-sage-soft"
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
              {prevPlan && (
                <p className="mt-2 text-center font-mono text-[11px] text-ink-muted">
                  {(() => {
                    const prevPct = getDayProgress(prevPlan.date, state).percent;
                    const diff = dayProgress.percent - prevPct;
                    return `vs Day ${prevPlan.dayNumber}: ${diff >= 0 ? '+' : ''}${diff}% (${prevPct}% yesterday)`;
                  })()}
                </p>
              )}

              {/* Quiet manual study-time logger (feeds Analytics recordedMinutes honestly) */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-beige bg-paper/70 px-3 py-2 text-xs">
                <span className="font-medium text-ink-soft">
                  Study time logged:{' '}
                  <strong className="font-mono text-ink">{formatMinutes(recordedMinutes)}</strong>
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAddRecordedMinutes(activeDate, -15)}
                    disabled={recordedMinutes <= 0}
                    aria-label="Subtract 15 study minutes"
                    className="min-h-[38px] rounded-full border border-beige bg-sheet px-3 py-1 font-mono text-xs text-ink-soft transition hover:border-sage disabled:opacity-40 sm:min-h-[32px] sm:px-2.5 sm:py-0.5 sm:text-[11px]"
                  >
                    −15m
                  </button>
                  {[15, 30, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => onAddRecordedMinutes(activeDate, mins)}
                      aria-label={`Add ${mins} study minutes`}
                      className="min-h-[38px] rounded-full border border-sage/35 bg-sage-soft px-3 py-1 font-mono text-xs font-medium text-sage-dark transition hover:bg-sage hover:text-white sm:min-h-[32px] sm:px-2.5 sm:py-0.5 sm:text-[11px]"
                    >
                      +{mins}m
                    </button>
                  ))}
                </div>
              </div>
            </details>
          </div>
        </header>

        <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-7 md:pl-16">
          {/* Gentle Missed-Day Recovery (never shames, never auto-completes, preserves 132-day schedule) */}
          {recovery && recovery.activeUnfinished.length > 0 && (
            <section
              aria-label="Missed-day recovery"
              className="sticky-note rounded-xl px-4 py-3.5 text-xs text-[#7a5221] space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-semibold text-[#6b461a]">
                    Gentle Recovery · {recovery.activeUnfinished.length} unfinished task(s) from {recovery.missedDaysCount} recent day(s)
                  </p>
                  <p className="break-words leading-relaxed">{recovery.gentleMessage}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleTurnPage(recovery.activeUnfinished[0].date)}
                    className="min-h-[34px] rounded-full border border-[#cfa775] bg-white px-3 py-1 font-medium text-[#6b461a] transition hover:bg-[#faf1e1]"
                  >
                    Open Day {recovery.activeUnfinished[0].dayNumber}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const prevDeferred = entry?.deferredTasks ?? [];
                      const addIds = recovery.activeUnfinished.map((i) => i.id);
                      onUpdateDayEntry(activeDate, {
                        deferredTasks: Array.from(new Set([...prevDeferred, ...addIds])),
                      });
                    }}
                    className="min-h-[34px] rounded-full border border-[#dfbe96] bg-transparent px-3 py-1 font-medium text-[#7a5221] underline underline-offset-4 hover:text-terracotta"
                  >
                    Schedule for later
                  </button>
                </div>
              </div>
              {recovery.deferredCount > 0 && (
                <p className="text-[11px] text-ink-muted">
                  ({recovery.deferredCount} item(s) already scheduled for later — still uncompleted.)
                </p>
              )}
            </section>
          )}

          {/* DO THIS RIGHT NOW — Exact 7-Step Action Guide for Current Task */}
          <section
            aria-label="Current task step-by-step guide"
            className="rounded-2xl border-2 border-sage/35 bg-[#f7faf5] p-4 sm:p-6 space-y-4 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-sage-dark">
                  {currentCardStatus === 'completed'
                    ? `Task ${currentActionIdx + 1} of 6 · Done`
                    : `Do This Now · Task ${currentActionIdx + 1} of 6`}
                </span>
                <h2 className="font-hand text-3xl font-bold leading-tight text-[#3d352e] sm:text-4xl">
                  {currentActionCard.title}
                </h2>
                <p className="font-mono text-[11px] font-medium text-sage-dark">
                  {currentActionCard.chapterLabel}
                </p>
              </div>
              <span className="rounded-full border border-sage/30 bg-sheet px-3 py-1 font-mono text-xs font-semibold text-sage-dark">
                {currentActionCard.plannedMinutes} min
              </span>
            </div>

            {/* Textbook Chapter Topics Checklist */}
            {currentActionCard.subject === 'python' && plan.subtopics.length > 0 && (
              <div className="rounded-xl border border-beige bg-sheet px-4 py-3 text-xs space-y-1.5">
                <p className="font-semibold text-ink">Today&apos;s topics:</p>
                <ul className="grid gap-1 text-ink-soft sm:grid-cols-2">
                  {plan.subtopics.map((topic) => (
                    <li key={topic} className="flex items-start gap-1.5 break-words">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <ol className="space-y-2.5 text-sm leading-relaxed text-ink">
              {[
                { label: 'What am I learning?', text: currentActionCard.actionGuide.whatLearning },
                { label: 'What do I need?', text: currentActionCard.actionGuide.whatNeed },
                { label: 'Do this first', text: currentActionCard.actionGuide.doFirst },
                { label: 'Do this next', text: currentActionCard.actionGuide.doNext },
                { label: 'Try it yourself', text: currentActionCard.actionGuide.tryYourself },
                { label: 'Check your result', text: currentActionCard.actionGuide.checkResult },
              ].map((row, idx) => (
                <li
                  key={row.label}
                  className="flex items-start gap-3 rounded-xl border border-beige/90 bg-sheet px-3.5 py-2.5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-soft font-mono text-xs font-semibold text-sage-dark">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{row.label}</span>
                    <span className="break-words text-ink-soft">
                      <RichLine text={row.text} />
                    </span>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-3 rounded-xl border border-sage/30 bg-sage-soft/55 px-3.5 py-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage font-mono text-xs font-semibold text-white">
                  7
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block font-semibold text-sage-dark">Finish today&apos;s task</span>
                  <span className="text-xs text-ink-soft">
                    Done checking your result? Click Mark Complete below to save your progress.
                  </span>
                </div>
              </li>
            </ol>

            {/* Clear Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setFocusOpen(true)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-sage/40 bg-sheet px-4 py-2 text-xs font-semibold text-sage-dark transition hover:bg-sage-soft"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Start Timer</span>
              </button>

              <button
                type="button"
                onClick={() => completeWholeCard(currentActionCard)}
                disabled={currentCardStatus === 'completed'}
                className={`inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition sm:min-h-[42px] sm:w-auto sm:py-2 sm:text-xs ${
                  currentCardStatus === 'completed'
                    ? 'border border-sage/40 bg-sage-soft text-sage-dark cursor-default'
                    : 'bg-sage-dark text-white hover:bg-sage'
                }`}
              >
                <Check className="h-4 w-4" />
                <span>
                  {currentCardStatus === 'completed'
                    ? 'Completed'
                    : currentActionCard.actionGuide.finishLabel}
                </span>
              </button>

              {currentNextCard && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenSubject(currentNextCard.subject);
                    setRevealFix(false);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-xs font-medium text-ink transition hover:border-sage hover:text-sage-dark"
                >
                  <span>Next Task</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}

              {currentActionCard.learnLinks[0] && (
                <a
                  href={currentActionCard.learnLinks[0].url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1 text-xs font-medium text-sage-dark underline underline-offset-4 hover:text-sage sm:ml-auto sm:min-h-[38px]"
                >
                  <span>Open Free Lesson</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>

            <details className="pt-1">
              <summary className="cursor-pointer text-xs font-medium text-ink-muted hover:text-sage-dark">
                Need extra code, hints, or explanations? Open full guide below ↓
              </summary>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => jumpToSubject(currentActionCard.subject)}
                  className="rounded-full border border-beige bg-sheet px-3 py-1 text-xs font-medium text-ink hover:border-sage"
                >
                  Open full {currentActionCard.title} notes &amp; starter code
                </button>
              </div>
            </details>
          </section>

          {/* 1. COMPACT DAILY STUDY INDEX — calm 3-column list */}
          <section
            aria-label="Today's Study Index"
            className="rounded-2xl border border-beige bg-sheet p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#3d352e]">
                What I Need to Learn Today
              </h2>
              <span className="font-mono text-[11px] text-ink-muted">
                Tap any lesson to open it
              </span>
            </div>

            <div className="divide-y divide-beige rounded-xl border border-beige bg-white/90">
              {subjectCards.map((card) => {
                const status = getCardStatus(card);
                return (
                  <button
                    key={card.subject}
                    type="button"
                    onClick={() => jumpToSubject(card.subject)}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition hover:bg-[#eef2e8]"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="text-sm font-semibold text-ink">
                        {card.title}{' '}
                        <span className="font-mono text-[11px] font-normal text-sage-dark">
                          · {card.chapterLabel}
                        </span>
                      </p>
                      <p className="truncate text-xs text-ink-soft">{card.topic}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-full bg-paper-deep px-2 py-0.5 font-mono text-[10.5px] text-ink-soft">
                        {card.plannedMinutes} min
                      </span>
                      <span
                        className={`text-[11px] font-medium ${
                          status === 'completed'
                            ? 'text-sage-dark'
                            : status === 'partial'
                              ? 'text-[#8a5722]'
                              : 'text-ink-muted'
                        }`}
                      >
                        {status === 'completed'
                          ? 'Done'
                          : status === 'partial'
                            ? 'Partial'
                            : 'Open →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. ALL 6 SUBJECTS — UNIFIED STEP-BY-STEP LIST */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#3d352e] sm:text-4xl">
                Today&apos;s 6 Lessons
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
                    id={`subject-card-${card.subject}`}
                    key={card.subject}
                    className={`min-w-0 scroll-mt-4 rounded-2xl border transition ${
                      isOpen
                        ? `${card.accentBorder} ${card.accentBg}`
                        : status === 'completed'
                          ? 'border-sage/35 bg-[#eef2e8]/75'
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
                          <strong>{card.chapterLabel}</strong> — {card.topic}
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
                            : 'bg-sage-dark text-white hover:bg-sage'
                        }`}
                      >
                        {!isOpen && <Play className="h-3.5 w-3.5" />}
                        <span>{isOpen ? 'Hide' : status === 'completed' ? 'Review' : 'Learn This'}</span>
                      </button>
                    </div>

                    {/* Expanded Teacher Guide + Confirmation */}
                    {isOpen && (
                      <div className="space-y-4 border-t border-black/10 px-4 py-5 text-[15px] leading-relaxed text-ink sm:px-5">
                        {/* 6-Stage Guided Learning Journey */}
                        <div
                          className="flex flex-wrap gap-1.5"
                          aria-label="Guided learning stages"
                        >
                          {getSubjectJourneyStages(
                            card,
                            entry,
                            state.completedTasks,
                            activeDate
                          ).map((st, sIdx) => (
                            <span
                              key={st.id}
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${
                                st.done
                                  ? 'border-sage-dark bg-sage-dark text-white'
                                  : 'border-beige bg-white/80 text-ink-muted'
                              }`}
                            >
                              {st.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                              <span>
                                {sIdx + 1}. {st.label}
                              </span>
                            </span>
                          ))}
                        </div>

                        {/* 1. Time Breakdown */}
                        {card.timeBreakdown.trim() && (
                          <p className="rounded-lg border border-black/10 bg-white/70 px-3 py-1.5 font-mono text-[11px] text-ink-soft">
                            How to spend {card.plannedMinutes} min: {card.timeBreakdown}
                          </p>
                        )}

                        {/* 2. Prerequisites (Python lesson) */}
                        {card.subject === 'python' && lesson.whatToKnowFirst.trim() && (
                          <p className="break-words rounded-lg border border-[#c5d7e3] bg-pastel-blue/35 px-3.5 py-2 text-xs text-ink">
                            <strong className="text-pastel-blue-ink">Before you start:</strong>{' '}
                            <RichLine text={lesson.whatToKnowFirst} />
                          </p>
                        )}

                        {/* TODAY'S GOAL · WHY THIS MATTERS · LET'S LEARN */}
                        <div className="space-y-2.5 rounded-xl border border-sage/20 bg-white/75 p-4">
                          <h4 className="font-hand text-2xl font-bold leading-none text-[#3d352e]">
                            Today&apos;s Goal
                          </h4>
                          <p className="font-mono text-[11px] text-sage-dark">{card.chapterLabel}</p>
                          <p className="break-words text-sm text-ink-soft">
                            <RichLine text={card.whatLearn} />
                          </p>

                          <div className="sticky-note rounded-lg px-3 py-2 text-xs text-[#5d4a33]">
                            <strong className="font-hand text-lg font-semibold leading-none text-[#6e5232]">
                              Why This Matters
                            </strong>
                            <p className="mt-1 break-words leading-relaxed">
                              <RichLine text={card.whyLearn} />
                            </p>
                          </div>

                          <p className="pt-1 font-hand text-2xl font-bold leading-none text-pastel-blue-ink">
                            Let&apos;s Learn
                          </p>

                          {/* Simple Theory Paragraphs (collapsible) */}
                          {card.subject === 'python' && lesson.theoryParagraphs.length > 0 && (
                            <details className="sticky-note-blue rounded-lg px-3 py-2">
                              <summary className="cursor-pointer text-xs font-semibold text-pastel-blue-ink">
                                Read simple explanation ({lesson.theoryParagraphs.length} short notes)
                              </summary>
                              <div className="mt-2 space-y-2 text-sm text-ink-soft">
                                {lesson.theoryParagraphs.map((para, idx) => (
                                  <p key={idx} className="break-words">
                                    <RichLine text={para} />
                                  </p>
                                ))}
                              </div>
                            </details>
                          )}

                          {/* Decoded Technical Terms (collapsible) */}
                          {card.subject === 'python' && lesson.decodedTerms.length > 0 && (
                            <details className="rounded-lg border border-beige bg-sheet px-3 py-2">
                              <summary className="cursor-pointer text-xs font-semibold text-ink">
                                Words explained simply ({lesson.decodedTerms.length})
                              </summary>
                              <ul className="mt-2 space-y-2 text-xs text-ink-soft">
                                {lesson.decodedTerms.map((term) => (
                                  <li key={term.term} className="break-words">
                                    <strong className="capitalize text-ink">{term.term}:</strong>{' '}
                                    {term.simpleMeaning}{' '}
                                    <span className="text-ink-muted">
                                      (Used in real projects: {term.realProjectUse})
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            </details>
                          )}
                        </div>

                        {/* FREE LEARN & PRACTICE LINKS */}
                        <div className="grid gap-3 rounded-xl border border-black/10 bg-white/80 p-3.5 sm:grid-cols-2">
                          <div className="space-y-1.5 text-sm">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sage-dark">
                              Where to Learn (Free)
                            </p>
                            {card.learnLinks.map((l) => (
                              <div key={l.url + l.title} className="space-y-0.5">
                                <a
                                  href={l.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-sage-dark underline underline-offset-4"
                                >
                                  <span>{l.title}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                                <p className="break-words text-xs text-ink-soft">{l.section}</p>
                                {l.costNote.trim() && (
                                  <p className="text-[11px] text-ink-muted">
                                    {l.timeLabel ? `${l.timeLabel} · ` : ''}{l.costNote}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                          <div className="space-y-1.5 text-sm">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#7a5b39]">
                              Where to Practise
                            </p>
                            {card.practiceLinks.map((l) => (
                              <div key={l.url + l.title} className="space-y-0.5">
                                <a
                                  href={l.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-[#7a5b39] underline underline-offset-4"
                                >
                                  <span>{l.title}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                                <p className="break-words text-xs text-ink-soft">{l.section}</p>
                                {l.costNote.trim() && (
                                  <p className="text-[11px] text-ink-muted">
                                    {l.timeLabel ? `${l.timeLabel} · ` : ''}{l.costNote}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* WRITE MY NOTES — Notebook Work (collapsible, all 6 subjects) */}
                        {card.notebookWork.trim() && (
                          <details className="sticky-note rounded-xl p-3.5">
                            <summary className="cursor-pointer font-hand text-xl font-bold text-[#6c5a46]">
                              Write My Notes (Notebook)
                            </summary>
                            <p className="mt-2 break-words text-sm text-ink-soft">
                              <RichLine text={card.notebookWork} />
                            </p>
                          </details>
                        )}

                        {/* DO IT STEP BY STEP · NOW PRACTISE · TODAY'S HOMEWORK */}
                        <div className="space-y-3 rounded-xl border border-[#dfd0bc] bg-[#fffaf2] p-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-hand text-2xl font-bold leading-none text-[#7a5221]">
                              Do It Step by Step
                            </h4>
                            <span className="font-mono text-[10.5px] text-ink-muted">
                              {card.plannedMinutes} min total
                            </span>
                          </div>

                          {/* Numbered Steps */}
                          <div>
                            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-soft">
                              {card.steps.map((s, i) => (
                                <li key={i} className="break-words"><RichLine text={s} /></li>
                              ))}
                            </ol>
                          </div>

                          <hr className="notebook-divider" />

                          {/* NOW PRACTISE + TODAY'S HOMEWORK */}
                          <div className="space-y-2">
                            <p className="font-hand text-2xl font-bold leading-none text-[#8a5722]">
                              Now Practise &amp; Today&apos;s Homework
                            </p>
                            {card.createOrPractise.trim() && (
                              <p className="break-words rounded-lg border border-beige bg-white/90 px-3 py-2 text-xs text-ink-soft">
                                <strong className="text-ink">Today&apos;s Homework:</strong>{' '}
                                <RichLine text={card.createOrPractise} />
                              </p>
                            )}
                          </div>

                          {/* OPTIONAL TRY IT YOURSELF CHALLENGE */}
                          {card.subject === 'python' &&
                            (lesson.independentChallenge.trim() ||
                              lesson.howToTestIndependently.trim()) && (
                              <details className="rounded-lg border border-[#dfd0bc] bg-white/90 px-3 py-2">
                                <summary className="cursor-pointer text-xs font-semibold text-[#7a5b39]">
                                  Try It Yourself (optional challenge)
                                </summary>
                                <div className="mt-2 space-y-1.5 text-xs text-ink-soft">
                                  {lesson.independentChallenge.trim() && (
                                    <p className="break-words">
                                      <strong className="text-ink">Try without copying:</strong>{' '}
                                      <RichLine text={lesson.independentChallenge} />
                                    </p>
                                  )}
                                  {lesson.howToTestIndependently.trim() && (
                                    <p className="break-words">
                                      <strong className="text-ink">How to verify on your own:</strong>{' '}
                                      <RichLine text={lesson.howToTestIndependently} />
                                    </p>
                                  )}
                                </div>
                              </details>
                            )}
                        </div>

                        {card.starterCode && (
                          <div className="space-y-2">
                            {card.starterMeta && (
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                                <span className="rounded-full bg-[#2a2722] px-2.5 py-0.5 text-[#f5efe4]">
                                  {card.starterMeta.fileType}
                                </span>
                                <span className="break-words text-ink-soft">
                                  Run in: {card.starterMeta.runEnv}
                                </span>
                              </div>
                            )}
                            <pre className="whitespace-pre-wrap break-words rounded-xl bg-[#2a2722] p-4 font-mono text-[13px] text-[#f5efe4]">
                              {card.starterCode}
                            </pre>
                            {card.starterMeta && (
                              <div className="grid gap-1.5 rounded-lg border border-beige bg-sheet px-3 py-2 text-xs text-ink-soft sm:grid-cols-2">
                                <p className="break-words">
                                  <strong className="text-sage-dark">Expected output:</strong>{' '}
                                  {card.starterMeta.expected}
                                </p>
                                <p className="break-words">
                                  <strong className="text-[#7a5b39]">Try it yourself:</strong>{' '}
                                  <RichLine text={card.starterMeta.tryIt} />
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {card.workedExample && (
                          <div className="space-y-1.5 rounded-xl border border-[#dfd0bc] bg-white/80 p-3.5 text-sm">
                            <p className="font-semibold text-[#7a5b39]">Worked Example:</p>
                            <p className="text-ink-soft">{card.workedExample.text}</p>
                            <p className="font-mono text-xs text-ink">{card.workedExample.complexity}</p>
                            <p className="text-xs text-ink-muted">{card.workedExample.problemCount}</p>
                            {card.subject === 'dsa' && card.extraTip && (
                              <p className="rounded-lg border border-[#dfd0bc] bg-[#fcf5ea] px-2.5 py-1.5 text-xs text-[#7a5221]">
                                <RichLine text={card.extraTip} />
                              </p>
                            )}
                          </div>
                        )}

                        {card.runAndTest && (
                          <div className="rounded-xl border border-[#c5d7e3] bg-white/80 p-3.5 text-sm space-y-1.5">
                            <p className="font-mono text-xs text-ink">
                              Run: <code className="rounded bg-paper-deep px-1.5 py-0.5">{card.runAndTest.runCmd}</code>
                            </p>
                            <p className="text-xs text-ink-soft"><RichLine text={card.runAndTest.testHow} /></p>
                            <p className="border-t border-[#d8e5ee] pt-1.5 text-xs text-ink-soft">
                              <strong className="text-pastel-blue-ink">Database change:</strong>{' '}
                              <RichLine text={card.runAndTest.dbChange} />
                            </p>
                            <p className="text-xs text-ink-soft">
                              <strong className="text-sage-dark">Verify step:</strong>{' '}
                              <RichLine text={card.runAndTest.verify} />
                            </p>
                          </div>
                        )}

                        {card.blenderDetail && (
                          <div className="rounded-xl border border-[#e4cbc0] bg-white/80 p-3.5 text-xs space-y-1.5">
                            <p className="break-words text-ink-soft">
                              <strong className="text-terracotta">Tools &amp; shortcuts:</strong>{' '}
                              <RichLine text={card.blenderDetail.tool} />
                            </p>
                            <p className="break-words text-ink-soft">
                              <strong className="text-ink">Laptop setting (Ryzen 5 · 16GB · AMD):</strong>{' '}
                              <RichLine text={card.blenderDetail.settings} />
                            </p>
                            <p className="break-words text-ink-soft">
                              <strong className="text-sage-dark">Visual self-check:</strong>{' '}
                              <RichLine text={card.blenderDetail.selfCheck} />
                            </p>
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
                            <div className="space-y-1.5 border-t border-[#e8dfd1] pt-2 text-xs text-ink-soft">
                              <p className="break-words">
                                <strong className="text-ink">Speaking topic:</strong>{' '}
                                {card.englishDetail.speakingTopic}
                              </p>
                              <p className="break-words">
                                <strong className="text-ink">Grammar exercise:</strong>{' '}
                                {card.englishDetail.grammarExercise}
                              </p>
                              <details className="rounded border border-sage/30 bg-[#eef2e8] px-2.5 py-1.5 text-xs">
                                <summary className="cursor-pointer font-semibold text-sage-dark">
                                  Sample grammar answer
                                </summary>
                                <p className="mt-1 break-words text-ink-soft">
                                  {card.englishDetail.grammarAnswer}
                                </p>
                              </details>
                              <p className="break-words">
                                <strong className="text-ink">Writing exercise:</strong>{' '}
                                {card.englishDetail.writingExercise}
                              </p>
                            </div>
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
                            {/* 5-Dimension Optional Self-Feedback Rubric (1..5, zero auto-XP) */}
                            <div className="space-y-2 border-t border-[#e8dfd1] pt-2.5">
                              <p className="text-xs font-semibold text-ink">
                                Self-feedback rubric (optional · 1 = Needs work, 5 = Clear &amp; calm)
                              </p>
                              <div className="space-y-1.5">
                                {ENGLISH_RUBRIC_CRITERIA.map((crit) => {
                                  const selected = entry?.englishRubric?.[crit.key] ?? 0;
                                  return (
                                    <div
                                      key={crit.key}
                                      className="flex flex-wrap items-center justify-between gap-2 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <span className="font-medium text-ink">{crit.label}:</span>{' '}
                                        <span className="text-ink-muted">{crit.guide}</span>
                                      </div>
                                      <div className="flex shrink-0 items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((n) => (
                                          <button
                                            key={n}
                                            type="button"
                                            onClick={() => setEnglishRubricScore(crit.key, n)}
                                            aria-label={`${crit.label} score ${n}`}
                                            aria-pressed={selected === n}
                                            className={`h-9 w-9 rounded-full border font-mono text-xs font-medium transition sm:h-7 sm:w-7 sm:text-[11px] ${
                                              selected === n
                                                ? 'border-sage-dark bg-sage-dark text-white'
                                                : 'border-beige bg-white text-ink-soft hover:border-sage/50'
                                            }`}
                                          >
                                            {n}
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {card.subject === 'revision' && card.extraTip && (
                          <div className="rounded-lg border border-beige bg-white px-3.5 py-2 font-mono text-xs text-ink">
                            {card.extraTip}
                          </div>
                        )}

                        {/* QUICK TEST (all 6 subjects; hints/answers/retry on curated 3 Q&As) */}
                        <div className="space-y-2.5 rounded-xl border border-sage/25 bg-white/80 p-4 text-sm">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="font-hand text-2xl font-bold leading-none text-sage-dark">
                              Quick Test (
                              {card.detailedQuestions && card.detailedQuestions.length > 0
                                ? card.detailedQuestions.length
                                : card.practiceQuestions.length}
                              )
                            </h4>
                            <span className="text-[11px] text-ink-muted">
                              Try answering first!
                            </span>
                          </div>
                          {card.detailedQuestions && card.detailedQuestions.length > 0 ? (
                            <ol className="space-y-2.5 pl-0 text-sm">
                              {card.detailedQuestions.map((qa, idx) => {
                                const qKey = `${card.subject}:${idx}`;
                                const attempt = entry?.questionAttempts?.[qKey];
                                return (
                                  <li
                                    key={qKey}
                                    className="space-y-2 rounded-lg border border-beige bg-sheet p-3"
                                  >
                                    <p className="break-words font-medium text-ink">
                                      <span className="mr-1.5 font-mono text-xs text-sage-dark">
                                        Q{idx + 1}.
                                      </span>
                                      <RichLine text={qa.q} />
                                    </p>
                                    <div className="flex flex-col gap-1.5">
                                      <details className="rounded border border-[#c5d7e3] bg-pastel-blue/20 px-2.5 py-1.5 text-xs">
                                        <summary className="cursor-pointer font-semibold text-pastel-blue-ink">
                                          Show hint
                                        </summary>
                                        <p className="mt-1 break-words text-ink-soft">
                                          <RichLine text={qa.hint} />
                                        </p>
                                      </details>
                                      <details className="rounded border border-sage/30 bg-[#eef2e8] px-2.5 py-1.5 text-xs">
                                        <summary className="cursor-pointer font-semibold text-sage-dark">
                                          Check My Answer
                                        </summary>
                                        <div className="mt-1 space-y-1 text-ink-soft">
                                          <p className="break-words">
                                            <strong className="text-ink">Answer:</strong>{' '}
                                            <RichLine text={qa.answer} />
                                          </p>
                                          <p className="break-words">
                                            <strong className="text-sage-dark">Verify independently:</strong>{' '}
                                            <RichLine text={qa.verify} />
                                          </p>
                                        </div>
                                      </details>
                                    </div>
                                    <div className="flex flex-col gap-1.5 pt-1 sm:flex-row sm:items-center">
                                      <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs text-[#7a5221]">
                                        <input
                                          type="checkbox"
                                          checked={Boolean(attempt?.needsRetry)}
                                          onChange={() =>
                                            updateQuestionAttempt(qKey, {
                                              needsRetry: !attempt?.needsRetry,
                                            })
                                          }
                                          className="h-3.5 w-3.5 accent-[#b07d3c]"
                                        />
                                        <span>Needs retry</span>
                                      </label>
                                      <input
                                        type="text"
                                        value={attempt?.mistake ?? ''}
                                        onChange={(e) =>
                                          updateQuestionAttempt(qKey, {
                                            mistake: e.target.value,
                                          })
                                        }
                                        placeholder="Optional mistake / note to remember…"
                                        className="min-w-0 flex-1 rounded border border-beige bg-white px-2 py-1 text-xs text-ink placeholder:text-ink-muted/60 focus:border-sage focus:outline-none"
                                      />
                                    </div>
                                  </li>
                                );
                              })}
                            </ol>
                          ) : card.practiceQuestions.length > 0 ? (
                            <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-soft">
                              {card.practiceQuestions.map((q, idx) => (
                                <li key={idx} className="break-words">
                                  <RichLine text={q} />
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="break-words text-ink-soft">
                              <RichLine text={card.testYourself} />
                            </p>
                          )}
                          {card.subject !== 'python' && card.testYourself.trim() && (
                            <p className="border-t border-beige pt-1.5 text-xs text-ink-muted">
                              <strong className="text-ink-soft">Self-check:</strong>{' '}
                              <RichLine text={card.testYourself} />
                            </p>
                          )}
                        </div>

                        {/* E. DAILY REVISION (spaced -3/-7/-14d queue on Revision card) */}
                        {card.dailyRevision.trim() && (
                          <div className="space-y-2.5 rounded-xl border border-olive/30 bg-[#eef2e8] p-3.5 text-xs text-[#546646]">
                            <span className="inline-block rounded-full bg-white/80 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4e553b]">
                              E · Daily Revision
                            </span>
                            <p className="break-words text-sm text-ink-soft">
                              <RichLine text={card.dailyRevision} />
                            </p>

                            {card.subject === 'revision' && (
                              <div className="space-y-2 border-t border-olive/20 pt-2.5">
                                <p className="font-semibold text-[#4e553b]">
                                  Spaced Recall (3, 7 &amp; 14 days ago):
                                </p>
                                {spacedRevisions.length === 0 ? (
                                  <p className="text-xs text-ink-muted">
                                    No earlier days to space-review yet — Day 4 unlocks your first 3-day recall check.
                                  </p>
                                ) : (
                                  <ul className="space-y-2">
                                    {spacedRevisions.map((item) => {
                                      const st = entry?.spacedRevisions?.[item.key];
                                      return (
                                        <li
                                          key={item.key}
                                          className="space-y-1.5 rounded-lg border border-beige bg-sheet p-2.5"
                                        >
                                          <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink">
                                              <input
                                                type="checkbox"
                                                checked={Boolean(st?.done)}
                                                onChange={() =>
                                                  updateSpacedRevision(item.key, {
                                                    done: !st?.done,
                                                  })
                                                }
                                                className="h-4 w-4 accent-[#71865f]"
                                              />
                                              <span>
                                                {item.label} · Day {item.sourceDayNumber} ({formatShortDate(item.sourceDate)})
                                              </span>
                                            </label>
                                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#7a5221]">
                                              <input
                                                type="checkbox"
                                                checked={Boolean(st?.needsRetry)}
                                                onChange={() =>
                                                  updateSpacedRevision(item.key, {
                                                    needsRetry: !st?.needsRetry,
                                                  })
                                                }
                                                className="h-3.5 w-3.5 accent-[#b07d3c]"
                                              />
                                              <span>Needs retry</span>
                                            </label>
                                          </div>
                                          <p className="break-words text-xs font-medium text-ink-soft">
                                            {item.sourceTheme}:{' '}
                                            <RichLine text={item.sourceQuestion.q} />
                                          </p>
                                          <div className="flex flex-col gap-1">
                                            <details className="rounded border border-[#c5d7e3] bg-pastel-blue/20 px-2 py-1 text-[11.5px]">
                                              <summary className="cursor-pointer font-semibold text-pastel-blue-ink">
                                                Show hint
                                              </summary>
                                              <p className="mt-0.5 break-words text-ink-soft">
                                                <RichLine text={item.sourceQuestion.hint} />
                                              </p>
                                            </details>
                                            <details className="rounded border border-sage/30 bg-[#eef2e8] px-2 py-1 text-[11.5px]">
                                              <summary className="cursor-pointer font-semibold text-sage-dark">
                                                Check My Answer
                                              </summary>
                                              <p className="mt-0.5 break-words text-ink-soft">
                                                <strong className="text-ink">Answer:</strong>{' '}
                                                <RichLine text={item.sourceQuestion.answer} />
                                              </p>
                                              <p className="mt-0.5 break-words text-ink-soft">
                                                <strong className="text-sage-dark">Verify:</strong>{' '}
                                                <RichLine text={item.sourceQuestion.verify} />
                                              </p>
                                            </details>
                                          </div>
                                          <input
                                            type="text"
                                            value={st?.note ?? ''}
                                            onChange={(e) =>
                                              updateSpacedRevision(item.key, {
                                                note: e.target.value,
                                              })
                                            }
                                            placeholder="Optional recall note or mistake…"
                                            className="w-full rounded border border-beige bg-white px-2 py-1 text-xs text-ink placeholder:text-ink-muted/60 focus:border-sage focus:outline-none"
                                          />
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* F. COMPLETION CHECK — HONEST CONFIRMATION */}
                        <div className="rounded-xl border border-beige-strong/75 bg-sheet p-4 space-y-3">
                          <span className="inline-block rounded-full bg-paper-deep px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                            F · Completion Check
                          </span>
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
                                          ? 'border-sage-dark bg-sage-dark text-white'
                                          : 'border-beige bg-paper text-ink-soft hover:border-sage'
                                      }`}
                                    >
                                      Mark Complete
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

                          {/* Optional Expected Output Confirmation (awards no XP by itself) */}
                          <label className="flex cursor-pointer items-start gap-2 pt-1 text-xs text-ink-soft">
                            <input
                              type="checkbox"
                              checked={Boolean(entry?.outputConfirmed?.[card.subject])}
                              onChange={() => toggleOutputConfirmed(card.subject)}
                              className="mt-0.5 h-4 w-4 shrink-0 accent-[#71865f]"
                            />
                            <span>
                              Expected output was created and checked on my computer.
                            </span>
                          </label>

                          {/* Optional 4-Part Chapter Mastery (preserves existing XP bonuses) */}
                          {(() => {
                            const mastery = getChapterMasterySummary(
                              entry?.chapterMastery?.[card.subject]
                            );
                            const checkIn = entry?.teacherCheckIns?.[card.subject];
                            return (
                              <div className="space-y-3 border-t border-beige pt-3">
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-ink">
                                      Chapter mastery (optional · {mastery.count}/4)
                                    </span>
                                    <span
                                      className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-medium ${
                                        mastery.status === 'Completed'
                                          ? 'bg-sage text-white'
                                          : mastery.status === 'Needs revision'
                                            ? 'bg-[#faf1e1] text-[#8a5722]'
                                            : mastery.status === 'In progress'
                                              ? 'bg-pastel-blue text-pastel-blue-ink'
                                              : 'bg-paper text-ink-muted'
                                      }`}
                                    >
                                      {mastery.status}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                                    {(
                                      [
                                        { key: 'theory', label: 'Theory understood' },
                                        { key: 'practical', label: 'Practical done' },
                                        { key: 'independent', label: 'Independent (+10 XP)' },
                                        { key: 'testPassed', label: 'Self-test (+10 XP)' },
                                      ] as const
                                    ).map((item) => {
                                      const checked = mastery[item.key];
                                      return (
                                        <button
                                          key={item.key}
                                          type="button"
                                          role="checkbox"
                                          aria-checked={checked}
                                          onClick={() => toggleMasteryFlag(card.subject, item.key)}
                                          className={`flex min-h-[36px] items-center gap-1.5 rounded-lg border px-2 py-1.5 text-left text-[11.5px] font-medium transition ${
                                            checked
                                              ? 'border-sage bg-sage-soft text-sage-dark'
                                              : 'border-beige bg-white text-ink-soft hover:border-sage/45'
                                          }`}
                                        >
                                          <span
                                            className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                                              checked
                                                ? 'border-sage-dark bg-sage-dark text-white'
                                                : 'border-beige-strong bg-white'
                                            }`}
                                          >
                                            {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                                          </span>
                                          <span className="leading-tight">{item.label}</span>
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {/* Optional Extra Completion Checks (no extra XP; honest study log) */}
                                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                                    {(
                                      [
                                        { key: 'notebook', label: 'Notebook completed' },
                                        { key: 'practiceQuestions', label: 'Questions completed' },
                                        { key: 'revisionDone', label: 'Revision completed' },
                                        ...(card.showGithubCheck
                                          ? [{ key: 'githubSaved' as const, label: 'GitHub work saved' }]
                                          : []),
                                      ] as const
                                    ).map((item) => {
                                      const checked = mastery[item.key];
                                      return (
                                        <button
                                          key={item.key}
                                          type="button"
                                          role="checkbox"
                                          aria-checked={checked}
                                          onClick={() => toggleMasteryFlag(card.subject, item.key)}
                                          className={`flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2 py-1 text-left text-[11px] font-medium transition ${
                                            checked
                                              ? 'border-olive bg-[#eef2e8] text-[#546646]'
                                              : 'border-beige/90 bg-white/80 text-ink-muted hover:border-sage/40'
                                          }`}
                                        >
                                          <span
                                            className={`flex h-3 w-3 shrink-0 items-center justify-center rounded border ${
                                              checked
                                                ? 'border-olive bg-olive text-white'
                                                : 'border-beige-strong bg-white'
                                            }`}
                                          >
                                            {checked && <Check className="h-2 w-2" strokeWidth={3} />}
                                          </span>
                                          <span className="leading-tight">{item.label}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Teacher Check-In */}
                                <div className="rounded-lg border border-[#c5d7e3] bg-pastel-blue/35 p-3 space-y-2">
                                  <p className="text-xs font-semibold text-pastel-blue-ink">
                                    How did this lesson go?
                                  </p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {(
                                      [
                                        { value: 'understood', label: 'I understood' },
                                        { value: 'more-practice', label: 'I need more practice' },
                                        { value: 'not-understood', label: "I didn't understand" },
                                      ] as const
                                    ).map((opt) => (
                                      <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setTeacherCheckIn(card.subject, opt.value)}
                                        className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition sm:min-h-[32px] sm:px-3 sm:py-1 ${
                                          checkIn === opt.value
                                            ? opt.value === 'understood'
                                              ? 'border-sage-dark bg-sage-dark text-white'
                                              : 'border-[#d4a76a] bg-[#faf1e1] text-[#8a5722]'
                                            : 'border-beige bg-white text-ink-soft hover:border-sage/45'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    ))}
                                  </div>
                                  {(checkIn === 'more-practice' || checkIn === 'not-understood') && (
                                    <p className="break-words text-xs leading-relaxed text-[#7a5221]">
                                      Take it calm: re-read Step 1 (<RichLine text={card.whatLearn} />) and re-try one small example during your next 25-minute Revision block.
                                    </p>
                                  )}
                                </div>
                              </div>
                            );
                          })()}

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
                                  className="inline-flex items-center gap-1 rounded-full bg-sage-dark px-3.5 py-1.5 font-semibold text-white transition hover:bg-sage"
                                >
                                  <span>Next Lesson</span>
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

          {/* WRITE MY NOTES */}
          <hr className="notebook-divider" />
          <section className="grid gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className="font-hand text-2xl font-semibold text-sage-dark">
                Write My Notes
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
          <section className="rounded-xl border border-sage/35 bg-[#eef2e8] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#3d352e]">
                End of Day Summary
              </h2>
              <span className="font-mono text-xs font-semibold text-sage-dark">
                +{dayXP} XP today · Lv.{rewards.level}
              </span>
            </div>

            <div className="space-y-3 text-sm text-ink-soft">
              <p className="break-words">
                <strong className="text-ink">What I learned today:</strong>{' '}
                {completedTodayTasks.length > 0
                  ? completedTodayTasks.map((t) => t.title).join(' · ')
                  : 'No tasks confirmed yet today.'}
              </p>

              {/* Personal End-of-Day Reflection Fields (optional, auto-saved) */}
              <div className="grid gap-3 pt-1 sm:grid-cols-3">
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-ink">What I produced</span>
                  <textarea
                    rows={2}
                    value={entry?.producedToday ?? ''}
                    onChange={(e) => onUpdateDayEntry(activeDate, { producedToday: e.target.value })}
                    placeholder="Files, features, renders, commits…"
                    className="mt-1 w-full resize-y rounded-lg border border-beige bg-sheet px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/60 focus:border-sage focus:outline-none"
                  />
                </label>
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-ink">Questions I solved</span>
                  <textarea
                    rows={2}
                    value={entry?.questionsSolved ?? ''}
                    onChange={(e) => onUpdateDayEntry(activeDate, { questionsSolved: e.target.value })}
                    placeholder="DSA & practice questions finished…"
                    className="mt-1 w-full resize-y rounded-lg border border-beige bg-sheet px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/60 focus:border-sage focus:outline-none"
                  />
                </label>
                <label className="block min-w-0">
                  <span className="text-xs font-semibold text-ink">Mistakes I made</span>
                  <textarea
                    rows={2}
                    value={entry?.mistakesMade ?? ''}
                    onChange={(e) => onUpdateDayEntry(activeDate, { mistakesMade: e.target.value })}
                    placeholder="Bugs or doubts to revisit calmly…"
                    className="mt-1 w-full resize-y rounded-lg border border-beige bg-sheet px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted/60 focus:border-sage focus:outline-none"
                  />
                </label>
              </div>

              <p className="break-words">
                <strong className="text-ink">What remains unfinished:</strong>{' '}
                {remainingTodayTasks.length > 0
                  ? remainingTodayTasks.map((t) => t.title).join(' · ')
                  : 'Nothing — all tasks completed!'}
              </p>

              {/* 10. End-of-Day Deliverables List */}
              {lesson.deliverablesList.length > 0 && (
                <details className="rounded-lg border border-sage/25 bg-sheet px-3.5 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-sage-dark">
                    Today&apos;s deliverables to produce ({lesson.deliverablesList.length})
                  </summary>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-ink-soft">
                    {lesson.deliverablesList.map((item, idx) => (
                      <li key={idx} className="break-words">
                        <RichLine text={item} />
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {nextPlan && nextCards ? (
                <div className="space-y-2 rounded-xl border border-sage/25 bg-sheet p-3.5">
                  <p className="font-hand text-2xl font-bold leading-none text-sage-dark">
                    Tomorrow — Day {nextPlan.dayNumber} ({formatShortDate(nextPlan.date)})
                  </p>
                  <ul className="divide-y divide-beige text-xs">
                    {nextCards.map((nc, idx) => {
                      const todayCard = subjectCards[idx];
                      return (
                        <li key={nc.subject} className="space-y-0.5 py-2 first:pt-0 last:pb-0">
                          <p className="break-words font-semibold text-ink">
                            {nc.title} — <span className="font-mono text-[11px] font-medium text-sage-dark">{nc.chapterLabel}</span>
                          </p>
                          <p className="break-words text-ink-soft">
                            <strong>Task:</strong> {nc.topic}
                          </p>
                          <p className="break-words text-ink-muted">
                            <strong>Why next:</strong>{' '}
                            {nc.chapterNumber > todayCard.chapterNumber
                              ? `Moves from ${todayCard.chapterLabel} into the next chapter (${nc.chapterLabel}).`
                              : `Continues building ${nc.chapterLabel} right after today’s “${todayCard.topic}”.`}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="font-medium text-sage-dark">
                  Day 132 complete — congratulations on finishing The Discipline Diary – 2027!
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
                    : 'bg-sage-dark text-white hover:bg-sage'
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
        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-beige bg-[#f5f0e6] px-4 py-4 sm:px-8 md:pl-16">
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

      <FocusModeModal
        isOpen={focusOpen}
        dayNumber={plan.dayNumber}
        cards={subjectCards}
        completedTasks={state.completedTasks}
        activeDate={activeDate}
        onClose={() => setFocusOpen(false)}
        onCompleteCard={(card) => {
          const nextConfirmations: Record<string, TaskConfirmation> = {
            ...(entry?.taskConfirmations ?? {}),
          };
          for (const suf of card.taskSuffixes) {
            const taskId = `${activeDate}:${suf}`;
            nextConfirmations[taskId] = 'completed';
            if (!state.completedTasks[taskId]) onToggleTask(taskId);
          }
          onUpdateDayEntry(activeDate, { taskConfirmations: nextConfirmations });
        }}
      />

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
