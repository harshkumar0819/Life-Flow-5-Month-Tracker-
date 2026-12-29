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
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getAllDayPlans, getDayPlan } from '../data/curriculum';
import { ENGLISH_RUBRIC_CRITERIA } from '../data/curriculum/english';
import { NOTEBOOK_CHECKLIST_ITEMS } from '../data/curriculum/notebookGuides';
import { getSpacedRevisionItems } from '../data/curriculum/practiceQuestions';
import { buildSubjectMissionCards, SubjectMissionCard } from '../data/curriculum/subjectCards';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { getFreeWatchSuggestion } from '../data/curriculum/watchLinks';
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
import { playPageTurnSound } from '../lib/pageTurnSound';
import { calculateStreakSummary } from '../lib/streaks';
import { LessonAIContext } from '../lib/aiHelp';
import { AskAIModal } from './AskAIModal';
import { FocusModeModal } from './FocusModeModal';
import {
  ChapterMastery,
  DayEntry,
  EnglishRubricState,
  JournalPreferences,
  JournalState,
  NavTab,
  NotebookChecklistState,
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
  onToggleNotebookCheck: (
    date: string,
    subject: SubjectKey,
    item: keyof NotebookChecklistState
  ) => void;
  onUpdateDayEntry: (date: string, patch: Partial<DayEntry>) => void;
  onAddRecordedMinutes: (date: string, delta: number) => void;
  onAddCustomTask: (
    date: string,
    task: { subject: SubjectKey; title: string; plannedMinutes: number; detail?: string }
  ) => void;
  onRemoveCustomTask: (date: string, taskId: string) => void;
  onUpdatePreferences: (patch: Partial<JournalPreferences>) => void;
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

function NotebookGuidePanel({
  card,
  activeDate,
  stateForSubject,
  onToggle,
  defaultOpen = false,
}: {
  card: SubjectMissionCard;
  activeDate: string;
  stateForSubject: NotebookChecklistState | undefined;
  onToggle: (date: string, subject: SubjectKey, item: keyof NotebookChecklistState) => void;
  defaultOpen?: boolean;
}) {
  const guide = card.notebookGuide;
  const doneCount = NOTEBOOK_CHECKLIST_ITEMS.filter((item) =>
    Boolean(stateForSubject?.[item.key])
  ).length;
  const pct = Math.round((doneCount / NOTEBOOK_CHECKLIST_ITEMS.length) * 100);

  return (
    <details open={defaultOpen} className="sticky-note rounded-xl p-3.5 sm:p-4">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#344b35] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
            WRITE IN YOUR NOTEBOOK
          </span>
          <span className="font-hand text-2xl font-bold leading-none text-[#373b32]">
            NOTEBOOK — WRITE THIS
          </span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="rounded-full border border-beige-strong bg-sheet px-2 py-0.5 font-mono text-[10.5px] text-ink-soft">
            {guide.formatLabel}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
              doneCount === NOTEBOOK_CHECKLIST_ITEMS.length
                ? 'bg-sage-dark text-white'
                : doneCount > 0
                  ? 'bg-sage-soft text-sage-dark'
                  : 'bg-paper-deep text-ink-muted'
            }`}
          >
            {doneCount}/{NOTEBOOK_CHECKLIST_ITEMS.length} notes
          </span>
        </span>
      </summary>

      <div className="mt-3 space-y-3 text-xs leading-relaxed text-ink-soft">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-beige/80">
          <div
            className="h-full rounded-full bg-sage transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* A. WRITE THIS IN YOUR NOTEBOOK */}
        <div className="rounded-lg border border-beige-strong bg-sheet p-3 space-y-2">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#39443a]">
            A. Write This in Your Notebook
          </p>
          <ul className="list-disc space-y-1 pl-4">
            {guide.mustWrite.map((line, i) => (
              <li key={i} className="break-words">
                <RichLine text={line} />
              </li>
            ))}
          </ul>
          {guide.actualCode && (
            <pre className="whitespace-pre-wrap break-words rounded-lg bg-[#2a2722] p-3 font-mono text-[12px] text-[#f5efe4]">
              {guide.actualCode}
            </pre>
          )}
          {guide.interviewPoint && (
            <p className="rounded border border-sage/30 bg-sage-soft/65 px-2.5 py-1.5 text-ink-soft">
              <RichLine text={guide.interviewPoint} />
            </p>
          )}
          <p className="rounded border border-beige bg-paper/70 px-2.5 py-1.5 text-ink-soft">
            <strong className="text-ink">Real-life example:</strong>{' '}
            <RichLine text={guide.realLifeExample} />
          </p>
        </div>

        {/* B. UNDERSTAND IT */}
        <div className="sticky-note-blue rounded-lg p-3 space-y-2">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-pastel-blue-ink">
            B. Understand It (Read calmly — no need to copy word-for-word)
          </p>
          <ul className="list-disc space-y-1 pl-4 text-ink-soft">
            {guide.understand.map((line, i) => (
              <li key={i} className="break-words">
                <RichLine text={line} />
              </li>
            ))}
          </ul>
          {guide.lineExplanations && guide.lineExplanations.length > 0 && (
            <div className="border-t border-[#c8d9e5] pt-2 space-y-1">
              <p className="font-semibold text-pastel-blue-ink">What each line does:</p>
              <ul className="space-y-1 pl-3">
                {guide.lineExplanations.map((line, i) => (
                  <li key={i} className="break-words">
                    <RichLine text={line} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {guide.dryRunTable && (
            <div className="overflow-x-auto pt-1">
              <p className="mb-1 font-semibold text-pastel-blue-ink">Dry-run table (copy into notebook):</p>
              <table className="w-full border-collapse rounded bg-sheet text-left font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-beige bg-paper">
                    {guide.dryRunTable.headers.map((h) => (
                      <th key={h} className="px-2 py-1.5 font-semibold text-ink">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.dryRunTable.rows.map((row, ri) => (
                    <tr key={ri} className="border-b border-beige/70 last:border-0">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-2 py-1.5 text-ink-soft">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* C. PRACTISE & CHECK (answers stay hidden until student clicks!) */}
        <div className="rounded-lg border border-beige bg-sheet p-3 space-y-2">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#7a5221]">
            C. Practise &amp; Check (Try first before revealing answers)
          </p>
          <ul className="list-disc space-y-1 pl-4">
            {guide.practice.map((line, i) => (
              <li key={i} className="break-words">
                <RichLine text={line} />
              </li>
            ))}
          </ul>
          {guide.practiceQAs && guide.practiceQAs.length > 0 && (
            <div className="space-y-1.5 border-t border-beige pt-2">
              {guide.practiceQAs.map((qa, i) => (
                <div key={i} className="rounded border border-beige bg-paper/70 p-2 space-y-1">
                  <p className="break-words font-medium text-ink">
                    Q{i + 1}: <RichLine text={qa.q} />
                  </p>
                  {qa.hint && (
                    <details className="text-[11.5px] text-pastel-blue-ink">
                      <summary className="cursor-pointer font-medium">Show hint</summary>
                      <p className="mt-0.5 break-words text-ink-soft">
                        <RichLine text={qa.hint} />
                      </p>
                    </details>
                  )}
                  <details className="text-[11.5px] text-sage-dark">
                    <summary className="cursor-pointer font-semibold">Check My Answer</summary>
                    <p className="mt-0.5 break-words text-ink-soft">
                      <RichLine text={qa.answer} />
                    </p>
                  </details>
                </div>
              ))}
            </div>
          )}
          <p className="border-t border-beige pt-1.5 text-ink-soft">
            <strong className="text-sage-dark">My Own Example:</strong>{' '}
            <RichLine text={guide.myOwnExample} />
          </p>
        </div>

        {/* D. REMEMBER */}
        <div className="rounded-lg border border-sage/30 bg-sage-soft/75 p-3 space-y-1">
          <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-sage-dark">
            D. Remember (Key facts &amp; mistakes to avoid)
          </p>
          <ul className="list-disc space-y-1 pl-4 text-ink-soft">
            {guide.remember.map((line, i) => (
              <li key={i} className="break-words">
                <RichLine text={line} />
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-beige pt-2.5 space-y-1.5">
          <p className="text-xs font-semibold text-ink">
            Notebook Checklist ({doneCount}/{NOTEBOOK_CHECKLIST_ITEMS.length})
          </p>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {NOTEBOOK_CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(stateForSubject?.[item.key]);
              return (
                <label
                  key={item.key}
                  className={`flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-1.5 text-xs transition ${
                    checked
                      ? 'border-sage bg-sage-soft text-sage-dark font-medium'
                      : 'border-beige bg-sheet text-ink-soft hover:border-sage/50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(activeDate, card.subject, item.key)}
                    className="h-4 w-4 shrink-0 accent-[#71865f]"
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </details>
  );
}

export function DailyJournalView({
  activeDate,
  state,
  lastSavedLabel,
  onSelectDate,
  onOpenCalendar,
  onOpenCover,
  onToggleTask,
  onToggleNotebookCheck,
  onUpdateDayEntry,
  onAddRecordedMinutes,
  onUpdatePreferences,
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
  const [lessonStep, setLessonStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [turnDir, setTurnDir] = useState<'next' | 'prev' | null>(null);
  const [focusOpen, setFocusOpen] = useState(false);
  const [aiContext, setAiContext] = useState<LessonAIContext | null>(null);
  const [revealFix, setRevealFix] = useState(false);
  const [rewardToast, setRewardToast] = useState<string | null>(null);
  const prevXPRef = useRef<number>(rewards.totalXP);
  const prevLevelRef = useRef<number>(rewards.level);
  const prevBadgeCountRef = useRef<number>(rewards.earnedBadges.length);
  const soundEnabled = Boolean(state.preferences.pageTurnSound);

  useEffect(() => {
    setOpenSubject(null);
    setLessonStep(1);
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

  const handleTurnPage = (nextDate: string, explicitDir?: 'next' | 'prev') => {
    if (nextDate === activeDate) return;
    const dir: 'next' | 'prev' =
      explicitDir ?? (nextDate > activeDate ? 'next' : 'prev');
    setTurnDir(dir);
    playPageTurnSound(dir, soundEnabled);
    onSelectDate(nextDate);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLessonAt = (subject: SubjectKey, step: 1 | 2 | 3 | 4 | 5 | 6 = 1) => {
    setOpenSubject(subject);
    setLessonStep(step);
    setRevealFix(false);
    window.setTimeout(() => {
      document
        .getElementById(`subject-card-${subject}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  };

  const handleOpenToday = () => {
    handleTurnPage(isTodayInRange ? realToday : PROGRAM_START_DATE);
  };

  const completedTodayTasks = plan.tasks.filter((t) => Boolean(state.completedTasks[t.id]));
  const remainingTodayTasks = plan.tasks.filter((t) => !state.completedTasks[t.id]);
  const nextStepGlobal = getNextUnfinishedCard();
  const remainingMinutes = plan.tasks
    .filter((t) => !state.completedTasks[t.id])
    .reduce((sum, t) => sum + t.plannedMinutes, 0);

  const dayNotesTotal = subjectCards.length * NOTEBOOK_CHECKLIST_ITEMS.length;
  const dayNotesDone = subjectCards.reduce((sum, card) => {
    const sc = entry?.notebookChecklist?.[card.subject];
    return sum + NOTEBOOK_CHECKLIST_ITEMS.filter((it) => Boolean(sc?.[it.key])).length;
  }, 0);
  const dsaSolvedCount = useMemo(
    () => state.dsaProblems.filter((p) => p.status === 'Solved').length,
    [state.dsaProblems]
  );
  const projectsCompletedCount = useMemo(
    () =>
      Object.values(state.projects).filter(
        (p) => p.deliverables.length > 0 && p.deliverables.every((d) => d.completed)
      ).length,
    [state.projects]
  );
  const revisionPendingCount = useMemo(
    () =>
      spacedRevisions.filter((item) => !entry?.spacedRevisions?.[item.key]?.done).length,
    [spacedRevisions, entry?.spacedRevisions]
  );

  const pageTurnClass =
    turnDir === 'next'
      ? 'page-turn-next'
      : turnDir === 'prev'
        ? 'page-turn-prev'
        : 'animate-page-fade';

  return (
    <div className="mx-auto w-full min-w-0 max-w-[880px]">
      <article
        key={activeDate}
        className={`notebook-book notebook-margin-line w-full min-w-0 rounded-r-xl rounded-l-md border-l-[#cbbba2] bg-[#fbf8f0] ${pageTurnClass}`}
      >
        <div aria-hidden="true" className="spiral-binding-rail" />
        {/* 1. DATE & PAGE NUMBER · 2. ENCOURAGING MESSAGE · 3. MAIN GOAL · 4. TIMETABLE · 5. FIRST UNFINISHED */}
        <header className="border-b border-beige pl-9 pr-4 pt-5 pb-5 sm:pl-11 sm:pr-8 sm:pt-7 md:pl-[70px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenCover}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige-strong/70 bg-paper px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-sage hover:text-sage-dark"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>Cover</span>
              </button>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-beige-strong/70 bg-paper px-3 py-1 text-xs font-medium text-ink transition hover:border-sage hover:text-sage-dark"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-sage" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={handleOpenToday}
                className="inline-flex min-h-[34px] items-center rounded-full border border-sage/30 bg-sage-soft px-3.5 py-1 text-xs font-medium text-sage-dark transition hover:bg-sage hover:text-white"
              >
                {isTodayInRange ? 'Today' : 'Day 1'}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ pageTurnSound: !soundEnabled })}
                aria-pressed={soundEnabled}
                aria-label={soundEnabled ? 'Turn page-turn sound off' : 'Turn page-turn sound on'}
                title={soundEnabled ? 'Page-turn sound is ON' : 'Page-turn sound is OFF (click to enable)'}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  soundEnabled
                    ? 'border-sage bg-sage-soft text-sage-dark'
                    : 'border-beige-strong/70 bg-paper text-ink-muted hover:text-ink'
                }`}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{soundEnabled ? 'Sound ON' : 'Sound OFF'}</span>
              </button>
              <button
                type="button"
                disabled={!canGoPrev}
                onClick={() => handleTurnPage(addDays(activeDate, -1), 'prev')}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-beige-strong/70 bg-paper px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
                aria-label="Previous day"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() => handleTurnPage(addDays(activeDate, 1), 'next')}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-beige-strong/70 bg-paper px-3 py-1 text-xs font-medium text-ink transition hover:border-sage disabled:opacity-35"
                aria-label="Next day"
              >
                <span className="hidden sm:inline">Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 1. Date & Page Number · 2. Short encouraging handwritten message */}
          <div className="mt-5 space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-xs font-medium text-ink-muted">
                {plan.weekday}, {formatJournalDateHeading(activeDate)}
                {ownerName !== 'Student' ? ` · ${ownerName}` : ''}
              </p>
              <span className="rounded-full border border-beige-strong/70 bg-paper px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-soft">
                Page {plan.dayNumber} / {TOTAL_PROGRAM_DAYS}
              </span>
            </div>
            <h1 className="font-hand text-4xl font-bold leading-tight text-sage-dark sm:text-5xl">
              “{mentorLine}”
            </h1>
          </div>

          {/* 3. Today's Main Goal (why it matters in simple English) */}
          <div className="mt-4 rounded-xl border border-dusty-blue bg-pastel-blue px-4 py-3.5">
            <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-pastel-blue-ink">
              Today&apos;s Main Goal
            </p>
            <p className="mt-1 break-words text-[15.5px] font-medium leading-relaxed text-ink">
              {plan.objective}
            </p>
            <p className="mt-1 text-xs text-pastel-blue-ink/85">
              {plan.phaseTitle} · {formatMinutes(plan.totalPlannedMinutes)} planned · {dayProgress.percent}% done today
            </p>
          </div>

          {/* 4. Today's Learning Timetable (compact ruled notebook table) */}
          <div className="mt-4 rounded-xl border border-beige-strong/70 bg-paper/65 p-3.5">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-2xl font-bold leading-none text-ink">
                Today&apos;s Timetable
              </h2>
              <span className="font-mono text-[11px] text-ink-muted">
                {formatMinutes(remainingMinutes)} remaining
              </span>
            </div>
            <div className="divide-y divide-beige">
              {subjectCards.map((c) => {
                const st = getCardStatus(c);
                return (
                  <button
                    key={c.subject}
                    type="button"
                    onClick={() => openLessonAt(c.subject, 1)}
                    className="flex w-full items-center justify-between gap-2 py-2 text-left text-xs transition hover:text-sage-dark"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      <span
                        className={`mr-2 inline-block h-2 w-2 rounded-full ${
                          st === 'completed'
                            ? 'bg-sage-dark'
                            : st === 'partial'
                              ? 'bg-sage-light'
                              : 'bg-beige-strong'
                        }`}
                      />
                      <strong className="font-semibold text-ink">{c.title}:</strong>{' '}
                      <span className="text-ink-soft">{c.topic}</span>
                      {c.subject === 'blender' && (
                        <span className="ml-1.5 rounded-full bg-paper-deep px-1.5 py-0.5 font-mono text-[9.5px] text-ink-muted">
                          Optional
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                      {c.plannedMinutes} min
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 border-t border-beige pt-2 text-[11px] leading-relaxed text-ink-soft">
              <strong className="text-ink">Job-prep priority:</strong> Focus on Python, DSA, SQL/Backend, Project, English &amp; Revision first. If you skip optional <strong>Blender (45 min)</strong>, put that time into <strong>+25 min DSA</strong> (re-solve cold or add 1 Easy problem) and <strong>+20 min Python Backend / Project</strong> (1 extra endpoint, query, or test).
            </p>
          </div>

          {/* 5. Today's First Unfinished Lesson + Progress */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-0.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-sage-dark">
                {nextStepGlobal ? 'First Unfinished Lesson' : 'All Lessons Finished Today'}
              </p>
              <p className="truncate text-sm font-semibold text-ink">
                {nextStepGlobal
                  ? `${nextStepGlobal.title} — ${nextStepGlobal.chapterLabel}`
                  : `Day ${plan.dayNumber} complete! Review your reflection below.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (nextStepGlobal) {
                  openLessonAt(nextStepGlobal.subject, 1);
                } else {
                  setFocusOpen(true);
                }
              }}
              className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 rounded-full bg-sage-dark px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sage sm:w-auto"
            >
              <Play className="h-4 w-4" />
              <span>{nextStepGlobal ? 'Start learning' : 'Review today'}</span>
            </button>
          </div>

          {/* Compact Progress Bar + expandable details/study-time logger */}
          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
              <span>
                Progress: <strong className="font-mono text-sage-dark">{dayProgress.percent}%</strong>{' '}
                ({dayProgress.completed}/{dayProgress.total} tasks)
              </span>
              <span className="font-mono text-[11px] text-ink-muted">{lastSavedLabel}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-beige">
              <div
                className="h-full rounded-full bg-sage transition-all duration-300"
                style={{ width: `${dayProgress.percent}%` }}
              />
            </div>

            <details className="pt-0.5">
              <summary className="cursor-pointer text-[11.5px] font-medium text-ink-muted hover:text-sage-dark">
                More details &amp; log study time ({completedDaysCount}/{TOTAL_PROGRAM_DAYS} days · {streak.currentStreak}d streak · Notes {dayNotesDone}/{dayNotesTotal})
              </summary>
              <div className="mt-3 space-y-3 rounded-xl border border-beige bg-paper/65 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                  <span>Week {plan.weekNumber} progress strip</span>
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
                              ? 'border-sage-light bg-sage-soft text-sage-dark'
                              : 'border-beige bg-sheet text-ink-muted'
                        } ${wd.date === activeDate ? 'ring-2 ring-pastel-blue-ink ring-offset-1' : ''}`}
                      >
                        {wd.weekdayShort.slice(0, 1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-3">
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="font-mono text-base font-semibold text-ink">{dsaSolvedCount}</div>
                    <div className="text-[11px] text-ink-muted">DSA solved</div>
                  </div>
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="font-mono text-base font-semibold text-ink">{projectsCompletedCount}/5</div>
                    <div className="text-[11px] text-ink-muted">Projects done</div>
                  </div>
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="font-mono text-base font-semibold text-ink">{revisionPendingCount}</div>
                    <div className="text-[11px] text-ink-muted">Revision pending</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="font-mono text-base font-semibold text-ink">{weekProgress.percent}%</div>
                    <div className="text-[11px] text-ink-muted">Week {plan.weekNumber}</div>
                  </div>
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="font-mono text-base font-semibold text-ink">{monthProgress.percent}%</div>
                    <div className="text-[11px] text-ink-muted">Month {plan.monthIndex}</div>
                  </div>
                  <div className="rounded-lg border border-beige bg-sheet px-2 py-2">
                    <div className="inline-flex items-center gap-1 font-mono text-base font-semibold text-sage-dark">
                      <Flame className="h-3.5 w-3.5" />
                      {streak.currentStreak}d
                    </div>
                    <div className="text-[11px] text-ink-muted">Streak</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('analytics')}
                    className="rounded-lg border border-sage/30 bg-sage-soft px-2 py-2 transition hover:border-sage"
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
                  <p className="text-center font-mono text-[11px] text-ink-muted">
                    {(() => {
                      const prevPct = getDayProgress(prevPlan.date, state).percent;
                      const diff = dayProgress.percent - prevPct;
                      return `vs Day ${prevPlan.dayNumber}: ${diff >= 0 ? '+' : ''}${diff}% (${prevPct}% yesterday)`;
                    })()}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-beige bg-sheet px-3 py-2 text-xs">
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
                      className="min-h-[38px] rounded-full border border-beige bg-paper px-3 py-1 font-mono text-xs text-ink-soft transition hover:border-sage disabled:opacity-40 sm:min-h-[32px] sm:px-2.5 sm:py-0.5 sm:text-[11px]"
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
              </div>
            </details>
          </div>
        </header>

        <div className="space-y-6 pl-9 pr-4 py-6 sm:pl-11 sm:pr-8 sm:py-7 md:pl-[70px]">
          {/* 6. THE DAILY LEARNING MISSIONS (one step at a time inside each lesson) */}
          <section aria-label="Today's lessons" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#373b32] sm:text-4xl">
                Today&apos;s Learning Missions
              </h2>
              <button
                type="button"
                onClick={() => setShowAllSteps((v) => !v)}
                className="text-xs font-medium text-sage-dark underline underline-offset-4 hover:text-sage"
              >
                {showAllSteps ? 'Guided mode (1 step at a time)' : 'Show all steps at once'}
              </button>
            </div>

            <div className="space-y-2.5">
              {subjectCards.map((card, idx) => {
                const status = getCardStatus(card);
                const isOpen = openSubject === card.subject;
                const isNextFocus = !openSubject && nextStepGlobal?.subject === card.subject;
                const nextCard = getNextUnfinishedCard(card.subject);
                const showStep = (step: 1 | 2 | 3 | 4 | 5 | 6) => showAllSteps || lessonStep === step;
                const watchSuggestion = getFreeWatchSuggestion(card.subject, card.chapter, card.topic);

                return (
                  <div
                    id={`subject-card-${card.subject}`}
                    key={card.subject}
                    className={`min-w-0 scroll-mt-4 rounded-xl border transition ${
                      isOpen
                        ? 'border-sage bg-sheet'
                        : status === 'completed'
                          ? 'border-sage/35 bg-sage-soft'
                          : isNextFocus
                            ? 'border-sage/55 bg-sage-soft/70'
                            : 'border-beige-strong/70 bg-paper/45'
                    }`}
                  >
                    {/* Simple Single-Row Lesson Summary */}
                    <button
                      type="button"
                      onClick={() => {
                        if (isOpen) {
                          setOpenSubject(null);
                        } else {
                          setOpenSubject(card.subject);
                          setLessonStep(1);
                          setRevealFix(false);
                        }
                      }}
                      aria-expanded={isOpen}
                      className="flex w-full items-start gap-3 p-4 text-left sm:items-center"
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold sm:mt-0 ${
                          status === 'completed'
                            ? 'bg-sage-dark text-white animate-check-pop'
                            : isNextFocus
                              ? 'bg-sage text-white'
                              : 'border border-beige-strong bg-sheet text-ink-soft'
                        }`}
                      >
                        {status === 'completed' ? <Check className="h-4 w-4" /> : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h3 className="text-[15.5px] font-semibold text-ink">{card.title}</h3>
                          <span className="font-mono text-[11px] text-ink-muted">
                            {card.plannedMinutes} min
                          </span>
                          {card.subject === 'blender' && (
                            <span className="rounded-full border border-beige-strong bg-paper px-2 py-0.5 font-mono text-[9.5px] font-medium text-ink-muted">
                              Optional (outside core job-prep)
                            </span>
                          )}
                          {isNextFocus && status !== 'completed' && (
                            <span className="rounded-full bg-sage-dark px-2 py-0.5 text-[10px] font-medium text-white">
                              Next
                            </span>
                          )}
                        </div>
                        <p className="break-words text-xs text-ink-soft">
                          {card.chapterLabel} — {card.topic}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                          isOpen
                            ? 'border border-beige-strong bg-paper text-ink-soft'
                            : status === 'completed'
                              ? 'text-sage-dark'
                              : 'bg-sage-soft text-sage-dark'
                        }`}
                      >
                        {isOpen ? 'Hide' : status === 'completed' ? 'Done' : 'Open'}
                      </span>
                    </button>

                    {/* Expanded One-Step-at-a-Time Reader */}
                    {isOpen && (
                      <div className="space-y-4 border-t border-beige px-4 py-5 text-[15px] leading-relaxed text-ink sm:px-5">
                        {/* Stepper tabs (only needed in 1-step-at-a-time mode, helpful jump nav always) */}
                        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lesson steps">
                          {(
                            [
                              { n: 1 as const, label: '1. LEARN' },
                              { n: 2 as const, label: '2. WATCH / READ' },
                              { n: 3 as const, label: '3. PRACTISE' },
                              { n: 4 as const, label: '4. WRITE' },
                              { n: 5 as const, label: '5. TASK' },
                              { n: 6 as const, label: '6. TEST' },
                            ]
                          ).map((st) => {
                            const active = !showAllSteps && lessonStep === st.n;
                            return (
                              <button
                                key={st.n}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => {
                                  setShowAllSteps(false);
                                  setLessonStep(st.n);
                                }}
                                className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-medium transition ${
                                  active
                                    ? 'border-sage-dark bg-sage-dark text-white'
                                    : 'border-beige-strong/70 bg-paper text-ink-soft hover:border-sage hover:text-sage-dark'
                                }`}
                              >
                                {st.label}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() =>
                              setAiContext({
                                dayNumber: plan.dayNumber,
                                subject: card.subject,
                                subjectLabel: card.title,
                                chapter: card.chapter,
                                topic: card.topic,
                                explanation: card.whatLearn,
                                taskSummary: card.createOrPractise,
                                codeContext:
                                  card.starterCode ??
                                  card.workedExample?.text ??
                                  card.runAndTest?.runCmd,
                              })
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-dusty-blue bg-pastel-blue px-3 py-1 text-xs font-semibold text-pastel-blue-ink transition hover:border-sage hover:text-sage-dark sm:ml-auto"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Ask AI</span>
                          </button>
                        </div>

                        {/* Quick mastery stage indicators */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                          <div className="flex flex-wrap gap-1.5" aria-label="Guided learning stages">
                            {getSubjectJourneyStages(
                              card,
                              entry,
                              state.completedTasks,
                              activeDate
                            ).map((st, sIdx) => (
                              <span
                                key={st.id}
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                                  st.done
                                    ? 'border-sage-dark bg-sage-dark text-white'
                                    : 'border-beige bg-paper text-ink-muted'
                                }`}
                              >
                                {st.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                                <span>
                                  {sIdx + 1}. {st.label}
                                </span>
                              </span>
                            ))}
                          </div>
                          {card.timeBreakdown.trim() && (
                            <span className="font-mono text-[10.5px] text-ink-muted">
                              {card.timeBreakdown}
                            </span>
                          )}
                        </div>

                        {/* 1. LEARN — What should I study? */}
                        {showStep(1) && (
                        <div className="sticky-note-blue space-y-2.5 rounded-xl p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-pastel-blue-ink px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                              LEARN
                            </span>
                            <h4 className="font-hand text-2xl font-bold leading-none text-pastel-blue-ink">
                              What should I study?
                            </h4>
                          </div>
                          <p className="font-mono text-[11px] text-pastel-blue-ink/80">
                            {card.chapterLabel} · {getPracticeSummaryLine(card)}
                          </p>
                          <p className="break-words text-sm text-ink">
                            <RichLine text={card.whatLearn} />
                          </p>

                          {card.subject === 'blender' && (
                            <p className="reminder-note break-words rounded-lg px-3 py-2 text-xs text-[#4f4331]">
                              <strong>Optional lesson (job-prep swap):</strong> Skip Blender freely whenever you want more core interview practice. Use these 45 min for <strong>+25 min DSA</strong> (re-solve today&apos;s problem cold or try 1 extra Easy problem) and <strong>+20 min Python Backend / Project</strong> (add 1 extra query, endpoint, or Pytest test).
                            </p>
                          )}

                          {card.subject === 'python' && lesson.whatToKnowFirst.trim() && (
                            <p className="break-words rounded-lg border border-dusty-blue bg-sheet px-3 py-2 text-xs text-ink-soft">
                              <strong className="text-pastel-blue-ink">Before you start:</strong>{' '}
                              <RichLine text={lesson.whatToKnowFirst} />
                            </p>
                          )}

                          <p className="reminder-note break-words rounded-lg px-3 py-2 text-xs text-[#4f4331]">
                            <strong>Why learn this?</strong> <RichLine text={card.whyLearn} />
                          </p>

                          {card.subject === 'python' && plan.subtopics.length > 0 && (
                            <div className="rounded-lg border border-dusty-blue bg-sheet px-3 py-2 text-xs space-y-1">
                              <p className="font-semibold text-ink">Today&apos;s topics:</p>
                              <ul className="grid gap-1 text-ink-soft sm:grid-cols-2">
                                {plan.subtopics.map((topic) => (
                                  <li key={topic} className="flex items-start gap-1.5 break-words">
                                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                                    <span>{topic}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {card.subject === 'python' && lesson.theoryParagraphs.length > 0 && (
                            <details className="rounded-lg border border-dusty-blue bg-sheet px-3 py-2">
                              <summary className="cursor-pointer text-xs font-semibold text-pastel-blue-ink">
                                Read simple explanation ({lesson.theoryParagraphs.length} short notes)
                              </summary>
                              <div className="mt-2 space-y-2 text-sm text-ink-soft">
                                {lesson.theoryParagraphs.map((para, pIdx) => (
                                  <p key={pIdx} className="break-words">
                                    <RichLine text={para} />
                                  </p>
                                ))}
                              </div>
                            </details>
                          )}

                          {card.subject === 'python' && lesson.decodedTerms.length > 0 && (
                            <details className="rounded-lg border border-dusty-blue bg-sheet px-3 py-2">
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

                          {!showAllSteps && (
                            <div className="flex justify-end pt-2">
                              <button
                                type="button"
                                onClick={() => setLessonStep(2)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
                              >
                                <span>Watch / Read</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        )}

                        {/* 2. WATCH / READ — Where should I learn it? */}
                        {showStep(2) && (
                        <div className="sticky-note-blue space-y-3 rounded-xl p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-pastel-blue-ink px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                              WATCH / READ
                            </span>
                            <h4 className="font-hand text-2xl font-bold leading-none text-pastel-blue-ink">
                              Where should I learn it?
                            </h4>
                          </div>

                          <div className="rounded-lg border border-dusty-blue bg-sheet p-3 text-xs space-y-1">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-pastel-blue-ink">
                              Watch (Free YouTube Channel)
                            </p>
                            <a
                              href={watchSuggestion.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-pastel-blue-ink underline underline-offset-4"
                            >
                              <span>{watchSuggestion.channel}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                            <p className="break-words text-ink-soft">{watchSuggestion.searchHint}</p>
                            <p className="text-[11px] text-ink-muted">{watchSuggestion.note}</p>
                          </div>

                          <div className="rounded-lg border border-dusty-blue bg-sheet p-3 text-xs space-y-1.5">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-pastel-blue-ink">
                              Read (Free Website &amp; Exact Section)
                            </p>
                            {card.learnLinks.map((l) => (
                              <div key={l.url + l.title} className="space-y-0.5">
                                <a
                                  href={l.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-pastel-blue-ink underline underline-offset-4"
                                >
                                  <span>{l.title}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                                <p className="break-words text-ink-soft">{l.section}</p>
                                <p className="text-[11px] text-ink-muted">{l.costNote}</p>
                              </div>
                            ))}
                          </div>

                          {!showAllSteps && (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => setLessonStep(3)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
                              >
                                <span>Practise on laptop</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        )}

                        {/* 3. PRACTISE — Example + What to do on my laptop */}
                        {showStep(3) && (
                        <>
                        <div className="sticky-note-blue space-y-3 rounded-xl p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                              PRACTISE
                            </span>
                            <h4 className="font-hand text-2xl font-bold leading-none text-pastel-blue-ink">
                              Simple Example (Try this on your laptop)
                            </h4>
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
                                <div className="grid gap-1.5 rounded-lg border border-dusty-blue bg-sheet px-3 py-2 text-xs text-ink-soft sm:grid-cols-2">
                                  <p className="break-words">
                                    <strong className="text-sage-dark">Expected output:</strong>{' '}
                                    {card.starterMeta.expected}
                                  </p>
                                  <p className="break-words">
                                    <strong className="text-pastel-blue-ink">Try changing:</strong>{' '}
                                    <RichLine text={card.starterMeta.tryIt} />
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {card.workedExample && (
                            <div className="space-y-1.5 rounded-lg border border-dusty-blue bg-sheet p-3.5 text-sm">
                              <p className="font-semibold text-ink">Worked Example:</p>
                              <p className="text-ink-soft">{card.workedExample.text}</p>
                              <p className="font-mono text-xs text-ink">{card.workedExample.complexity}</p>
                              <p className="text-xs text-ink-muted">{card.workedExample.problemCount}</p>
                              {card.subject === 'dsa' && card.extraTip && (
                                <p className="reminder-note rounded-lg px-2.5 py-1.5 text-xs text-[#4f4331]">
                                  <RichLine text={card.extraTip} />
                                </p>
                              )}
                            </div>
                          )}

                          {card.blenderDetail && (
                            <div className="space-y-1.5 rounded-lg border border-dusty-blue bg-sheet p-3.5 text-xs">
                              <p className="break-words text-ink-soft">
                                <strong className="text-ink">Tools &amp; shortcuts:</strong>{' '}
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
                            <div className="space-y-2 rounded-lg border border-dusty-blue bg-sheet p-3.5 text-sm">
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
                            </div>
                          )}

                          {card.subject === 'revision' && card.extraTip && (
                            <div className="rounded-lg border border-dusty-blue bg-sheet px-3.5 py-2 font-mono text-xs text-ink">
                              {card.extraTip}
                            </div>
                          )}

                          {!card.starterCode &&
                            !card.workedExample &&
                            !card.blenderDetail &&
                            !card.englishDetail &&
                            !(card.subject === 'revision' && card.extraTip) && (
                              <p className="text-sm text-ink-soft">
                                <strong className="text-ink">Expected result:</strong> {card.expectedResult}
                              </p>
                            )}
                        </div>

                        {/* Step-by-step laptop instructions */}
                        <div className="space-y-3 rounded-xl border border-beige-strong/70 bg-sheet p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-sage px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                                ON MY LAPTOP
                              </span>
                              <h4 className="font-hand text-2xl font-bold leading-none text-[#373b32]">
                                What should I do on my laptop?
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => setFocusOpen(true)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-sage/35 bg-sage-soft px-3 py-1 text-xs font-medium text-sage-dark transition hover:bg-sage hover:text-white"
                            >
                              <Play className="h-3 w-3" />
                              <span>Start Timer</span>
                            </button>
                          </div>

                          <ol className="list-decimal space-y-1.5 pl-5 text-sm text-ink-soft">
                            {card.steps.map((s, i) => (
                              <li key={i} className="break-words"><RichLine text={s} /></li>
                            ))}
                          </ol>

                          <details className="rounded-lg border border-beige bg-paper/60 px-3 py-2 text-xs">
                            <summary className="cursor-pointer font-medium text-sage-dark">
                              Quick checklist (what you need &amp; exact first action)
                            </summary>
                            <ul className="mt-2 space-y-1.5 text-ink-soft">
                              <li><strong>What you need:</strong> <RichLine text={card.actionGuide.whatNeed} /></li>
                              <li><strong>Do first:</strong> <RichLine text={card.actionGuide.doFirst} /></li>
                              <li><strong>Do next:</strong> <RichLine text={card.actionGuide.doNext} /></li>
                              <li><strong>Try yourself:</strong> <RichLine text={card.actionGuide.tryYourself} /></li>
                              <li><strong>Check result:</strong> <RichLine text={card.actionGuide.checkResult} /></li>
                            </ul>
                          </details>

                          {card.runAndTest && (
                            <div className="rounded-lg border border-dusty-blue bg-pastel-blue/50 p-3 text-xs space-y-1">
                              <p className="font-mono text-ink">
                                Run: <code className="rounded bg-sheet px-1.5 py-0.5">{card.runAndTest.runCmd}</code>
                              </p>
                              <p className="text-ink-soft"><RichLine text={card.runAndTest.testHow} /></p>
                              <p className="text-ink-soft">
                                <strong className="text-pastel-blue-ink">Database change:</strong>{' '}
                                <RichLine text={card.runAndTest.dbChange} />
                              </p>
                              <p className="text-ink-soft">
                                <strong className="text-sage-dark">Verify:</strong>{' '}
                                <RichLine text={card.runAndTest.verify} />
                              </p>
                            </div>
                          )}

                          {card.englishDetail && (
                            <div className="space-y-1.5 rounded-lg border border-beige bg-paper/55 p-3 text-xs text-ink-soft">
                              <p className="break-words">
                                <strong className="text-ink">Speaking topic:</strong>{' '}
                                {card.englishDetail.speakingTopic}
                              </p>
                              <p className="break-words">
                                <strong className="text-ink">Grammar exercise:</strong>{' '}
                                {card.englishDetail.grammarExercise}
                              </p>
                              <details className="rounded border border-sage/30 bg-sage-soft px-2.5 py-1.5">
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
                              <p>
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
                              <div className="space-y-1.5 border-t border-beige pt-2">
                                <p className="font-semibold text-ink">
                                  Self-feedback rubric (optional · 1 = Needs work, 5 = Clear &amp; calm)
                                </p>
                                {ENGLISH_RUBRIC_CRITERIA.map((crit) => {
                                  const selected = entry?.englishRubric?.[crit.key] ?? 0;
                                  return (
                                    <div key={crit.key} className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="min-w-0">
                                        <strong className="text-ink">{crit.label}:</strong>{' '}
                                        <span className="text-ink-muted">{crit.guide}</span>
                                      </span>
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
                                                : 'border-beige bg-sheet text-ink-soft hover:border-sage/50'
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
                          )}

                          {card.createOrPractise.trim() && (
                            <p className="break-words rounded-lg border border-beige bg-paper/55 px-3 py-2 text-xs text-ink-soft">
                              <strong className="text-ink">Today&apos;s practice task:</strong>{' '}
                              <RichLine text={card.createOrPractise} />
                            </p>
                          )}

                          {card.practiceLinks.length > 0 && (
                            <div className="space-y-1 text-xs">
                              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                                Where to Practise
                              </p>
                              {card.practiceLinks.map((l) => (
                                <div key={l.url + l.title}>
                                  <a
                                    href={l.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-medium text-sage-dark underline underline-offset-4"
                                  >
                                    <span>{l.title}</span>
                                    <ExternalLink className="h-3 w-3 shrink-0" />
                                  </a>{' '}
                                  <span className="text-ink-muted">— {l.section}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {card.subject === 'python' &&
                            (lesson.independentChallenge.trim() ||
                              lesson.howToTestIndependently.trim()) && (
                              <details className="rounded-lg border border-beige bg-paper/55 px-3 py-2 text-xs">
                                <summary className="cursor-pointer font-medium text-ink-soft">
                                  Optional challenge (try without copying)
                                </summary>
                                <div className="mt-2 space-y-1 text-ink-soft">
                                  {lesson.independentChallenge.trim() && (
                                    <p className="break-words">
                                      <strong className="text-ink">Challenge:</strong>{' '}
                                      <RichLine text={lesson.independentChallenge} />
                                    </p>
                                  )}
                                  {lesson.howToTestIndependently.trim() && (
                                    <p className="break-words">
                                      <strong className="text-ink">How to verify:</strong>{' '}
                                      <RichLine text={lesson.howToTestIndependently} />
                                    </p>
                                  )}
                                </div>
                              </details>
                            )}
                          {!showAllSteps && (
                            <div className="flex justify-end pt-2">
                              <button
                                type="button"
                                onClick={() => setLessonStep(4)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
                              >
                                <span>Write in notebook</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        </>
                        )}

                        {/* 4. WRITE — What should I write in my notebook? */}
                        {showStep(4) && (
                        <div className="space-y-2.5">
                          <NotebookGuidePanel
                            key={`${activeDate}:${card.subject}:${showAllSteps ? 'all' : lessonStep}`}
                            card={card}
                            activeDate={activeDate}
                            stateForSubject={entry?.notebookChecklist?.[card.subject]}
                            onToggle={onToggleNotebookCheck}
                            defaultOpen={!showAllSteps}
                          />
                          {!showAllSteps && (
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() => setLessonStep(5)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
                              >
                                <span>See today&apos;s task</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        )}

                        {/* 5. TASK — What must I complete today? */}
                        {showStep(5) && (
                        <div className="space-y-3 rounded-xl border border-sage/35 bg-sheet p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-sage-dark px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                              TASK
                            </span>
                            <h4 className="font-hand text-2xl font-bold leading-none text-sage-dark">
                              What must I complete today?
                            </h4>
                          </div>
                          {card.createOrPractise.trim() && (
                            <p className="break-words text-sm text-ink">
                              <strong className="text-sage-dark">Today&apos;s Task:</strong>{' '}
                              <RichLine text={card.createOrPractise} />
                            </p>
                          )}
                          <p className="rounded-lg border border-beige bg-paper/65 px-3 py-2 text-xs text-ink-soft">
                            <strong className="text-ink">Expected Result:</strong>{' '}
                            <RichLine text={card.expectedResult} />
                          </p>
                          <div className="divide-y divide-beige rounded-lg border border-beige bg-white">
                            {card.taskSuffixes.map((suffix) => {
                              const task = plan.tasks.find((t) => t.id === `${activeDate}:${suffix}`);
                              if (!task) return null;
                              const checked = Boolean(state.completedTasks[task.id]);
                              return (
                                <label
                                  key={task.id}
                                  className="flex cursor-pointer items-center gap-3 p-3 text-sm"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      setTaskConfirmation(
                                        task.id,
                                        checked ? 'not-completed' : 'completed'
                                      )
                                    }
                                    className="h-5 w-5 shrink-0 accent-[#344b35]"
                                  />
                                  <span className={`min-w-0 flex-1 ${checked ? 'line-through text-ink-muted' : 'text-ink'}`}>
                                    {task.title}
                                  </span>
                                  <span className="font-mono text-xs text-ink-muted">
                                    {task.plannedMinutes} min
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                          {!showAllSteps && (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => setLessonStep(6)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-dark px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-sage"
                              >
                                <span>Test my understanding</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                        )}

                        {/* 6. TEST — How do I check my understanding? */}
                        {showStep(6) && (
                        <>
                        <div className="space-y-2.5 rounded-xl border border-sage/35 bg-sheet p-4 text-sm">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-sage-dark px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider text-white">
                                TEST
                              </span>
                              <h4 className="font-hand text-2xl font-bold leading-none text-sage-dark">
                                How do I check my understanding? (
                                {card.detailedQuestions && card.detailedQuestions.length > 0
                                  ? card.detailedQuestions.length
                                  : card.practiceQuestions.length}
                                )
                              </h4>
                            </div>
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
                                      <details className="rounded border border-sage/30 bg-[#eff3ea] px-2.5 py-1.5 text-xs">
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
                          <div className="space-y-2.5 rounded-xl border border-olive/30 bg-[#eff3ea] p-3.5 text-xs text-[#39443a]">
                            <span className="inline-block rounded-full bg-white/80 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4e553b]">
                              Revise Before Finishing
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
                                            <details className="rounded border border-sage/30 bg-[#eff3ea] px-2 py-1 text-[11.5px]">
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
                                      Complete lesson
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
                                              ? 'border-olive bg-[#eff3ea] text-[#39443a]'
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
                                    openLessonAt(nextCard.subject, 1);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-full bg-sage-dark px-3.5 py-1.5 font-semibold text-white transition hover:bg-sage"
                                >
                                  <span>Next lesson</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              </>
                            ) : (
                              <span className="font-medium text-sage-dark">
                                Every task for Day {plan.dayNumber} is done! Review your reflection below.
                              </span>
                            )}
                          </div>
                        </div>
                        </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. NOTEBOOK WRITING SECTION */}
          <hr className="notebook-divider" />
          <section aria-label="Notebook writing section" className="grid gap-4 sm:grid-cols-2">
            <label className="block min-w-0">
              <span className="font-hand text-2xl font-semibold text-sage-dark">
                My notes for today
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
              <span className="font-hand text-2xl font-semibold text-pastel-blue-ink">
                Doubts to ask later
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

          {/* 8. HOMEWORK & REVISION */}
          <section aria-label="Homework and revision" className="sticky-note rounded-xl p-4 sm:p-5 space-y-3">
            <h2 className="font-hand text-3xl font-bold leading-none text-[#373b32]">
              Homework &amp; Revision
            </h2>
            <p className="break-words text-sm text-ink-soft">
              <strong className="text-ink">Completed today:</strong>{' '}
              {completedTodayTasks.length > 0
                ? completedTodayTasks.map((t) => t.title).join(' · ')
                : 'No tasks confirmed yet today — start with lesson 1 above.'}
            </p>
            <p className="break-words text-sm text-ink-soft">
              <strong className="text-ink">Still pending:</strong>{' '}
              {remainingTodayTasks.length > 0
                ? remainingTodayTasks.map((t) => t.title).join(' · ')
                : 'Nothing — all tasks completed!'}
            </p>
            {lesson.deliverablesList.length > 0 && (
              <details className="rounded-lg border border-beige-strong/70 bg-sheet px-3.5 py-2">
                <summary className="cursor-pointer text-xs font-semibold text-sage-dark">
                  Today&apos;s deliverables ({lesson.deliverablesList.length})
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
            {recovery && recovery.activeUnfinished.length > 0 && (
              <details className="rounded-lg border border-beige-strong/70 bg-sheet px-3.5 py-2 text-xs text-ink-soft">
                <summary className="cursor-pointer font-medium text-ink">
                  Friendly carryover: {recovery.activeUnfinished.length} item(s) from earlier days (no rush)
                </summary>
                <div className="mt-2 space-y-2">
                  <p className="break-words leading-relaxed">{recovery.gentleMessage}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleTurnPage(recovery.activeUnfinished[0].date, 'prev')}
                      className="min-h-[34px] rounded-full border border-beige-strong bg-paper px-3 py-1 font-medium text-ink transition hover:border-sage"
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
                      className="min-h-[34px] rounded-full px-3 py-1 font-medium text-ink-soft underline underline-offset-4 hover:text-ink"
                    >
                      Keep for later
                    </button>
                  </div>
                </div>
              </details>
            )}
          </section>

          {/* 9. TODAY'S REFLECTION & 10. TOMORROW'S PREVIEW */}
          <section className="rounded-xl border border-sage/35 bg-sage-soft p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-hand text-3xl font-bold text-[#373b32]">
                Today&apos;s Reflection &amp; Tomorrow&apos;s Preview
              </h2>
              <span className="font-mono text-xs font-semibold text-sage-dark">
                +{dayXP} XP today · Lv.{rewards.level}
              </span>
            </div>

            <div className="space-y-3 text-sm text-ink-soft">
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

        {/* 11. PREVIOUS PAGE / PAGE NUMBER / NEXT PAGE */}
        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-br-xl border-t border-beige bg-paper pl-9 pr-4 py-4 sm:pl-11 sm:pr-8 md:pl-[70px]">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => handleTurnPage(addDays(activeDate, -1), 'prev')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:border-sage hover:text-sage-dark disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous page</span>
          </button>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={onOpenCalendar}
              className="rounded-full px-3 py-1.5 font-mono text-xs font-medium text-ink-soft transition hover:bg-paper-deep hover:text-ink"
            >
              Page {plan.dayNumber} / {TOTAL_PROGRAM_DAYS}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('college')}
              className="rounded-full border border-beige-strong/80 bg-sheet px-2.5 py-1 text-[11px] font-medium text-sage-dark transition hover:border-sage"
              title="Open printable College Training Diary for this day"
            >
              College Report
            </button>
          </div>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={() => handleTurnPage(addDays(activeDate, 1), 'next')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-beige-strong bg-sheet px-4 py-2 text-sm font-medium text-ink transition hover:border-sage hover:text-sage-dark disabled:opacity-35"
          >
            <span>Next page</span>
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
        initialIndex={
          openSubject
            ? Math.max(
                0,
                subjectCards.findIndex((c) => c.subject === openSubject)
              )
            : undefined
        }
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

      <AskAIModal
        isOpen={Boolean(aiContext)}
        context={aiContext}
        savedLinks={state.preferences.aiChatLinks}
        onClose={() => setAiContext(null)}
      />

      {rewardToast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 rounded-xl border border-sage-dark bg-sage-dark px-4 py-2.5 text-sm font-medium text-white animate-page-fade"
        >
          {rewardToast}
        </div>
      )}
    </div>
  );
}
