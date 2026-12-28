import { describe, expect, it } from 'vitest';
import {
  getAllDayPlans,
  getMonthPlans,
  PROJECT_DEFINITIONS,
  SUBJECT_ORDER,
  WEEK_GOALS,
} from '../data/curriculum';
import {
  addDays,
  DAILY_STUDY_LIMIT_MINUTES,
  getAllProgramDates,
  getDayNumber,
  getDefaultJournalDate,
  PROGRAM_END_DATE,
  PROGRAM_START_DATE,
  TOTAL_PROGRAM_DAYS,
} from '../data/dates';
import {
  getActiveDaysStats,
  getDayProgress,
  getDSASummary,
  getMissedTasks,
  getMonthProgress,
  getOverallProgress,
  getPlannedMinutesThroughDate,
  getProjectMilestonesSummary,
  getProjectProgress,
  getRecordedMinutesThroughDate,
  getSubjectProgress,
  getTotalPlannedMinutes,
  getTotalRecordedMinutes,
  getTwelveTracksProgress,
  getWeekProgress,
} from '../lib/analytics';
import { buildTeacherLesson } from '../data/curriculum/teacher';
import { buildCoachPrompt } from '../lib/prompts';
import { calculateStreakSummary, STREAK_MILESTONES } from '../lib/streaks';
import { createInitialState, normalizeJournalState, pickNewerState } from '../lib/storage';

describe('Date generation & 132-day journal calendar', () => {
  it('generates exactly 132 unique consecutive dates from 2027-01-04 to 2027-05-15', () => {
    const dates = getAllProgramDates();
    expect(dates).toHaveLength(TOTAL_PROGRAM_DAYS);
    expect(dates[0]).toBe(PROGRAM_START_DATE);
    expect(dates[dates.length - 1]).toBe(PROGRAM_END_DATE);
    expect(new Set(dates).size).toBe(132);

    for (let i = 1; i < dates.length; i++) {
      expect(dates[i]).toBe(addDays(dates[i - 1], 1));
    }
  });

  it('assigns exact month counts matching 2027 calendar (non-leap Feb)', () => {
    expect(getMonthPlans(1)).toHaveLength(28); // Jan 4..31
    expect(getMonthPlans(2)).toHaveLength(28); // Feb 1..28
    expect(getMonthPlans(3)).toHaveLength(31); // Mar 1..31
    expect(getMonthPlans(4)).toHaveLength(30); // Apr 1..30
    expect(getMonthPlans(5)).toHaveLength(15); // May 1..15
  });

  it('clamps out-of-range dates cleanly to the journal window', () => {
    expect(getDefaultJournalDate('2026-12-27')).toBe('2027-01-04');
    expect(getDefaultJournalDate('2027-03-10')).toBe('2027-03-10');
    expect(getDefaultJournalDate('2027-06-01')).toBe('2027-05-15');
    expect(getDayNumber('2027-01-04')).toBe(1);
    expect(getDayNumber('2027-05-15')).toBe(132);
    expect(getDayNumber('2026-12-31')).toBeNull();
  });
});

describe('132-day advanced engineering curriculum integrity', () => {
  it('generates 132 unique daily pages with all 15 required sections and valid HTTPS links', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);
    expect(WEEK_GOALS).toHaveLength(19);

    const seenIds = new Set<string>();
    const seenThemes = new Set<string>();

    for (const plan of plans) {
      expect(plan.totalPlannedMinutes).toBe(310); // 90+60+60+30+45+25 = 310m
      expect(plan.totalPlannedMinutes).toBeLessThanOrEqual(DAILY_STUDY_LIMIT_MINUTES);

      // Unique non-generic daily theme
      expect(plan.theme.length).toBeGreaterThan(8);
      expect(seenThemes.has(plan.theme)).toBe(false);
      seenThemes.add(plan.theme);

      // All rich daily sections present
      expect(plan.objective.length).toBeGreaterThan(15);
      expect(plan.subtopics.length).toBeGreaterThanOrEqual(2);
      expect(plan.theoryConcepts.length).toBeGreaterThanOrEqual(1);
      expect(plan.codingExercises.length).toBeGreaterThanOrEqual(1);
      expect(plan.dsaQuestions.length).toBeGreaterThanOrEqual(1);
      expect(plan.projectAssignment.length).toBeGreaterThan(10);
      expect(plan.englishDrill.vocab.length).toBeGreaterThanOrEqual(3);
      expect(plan.englishDrill.phrases.length).toBeGreaterThanOrEqual(2);
      expect(plan.englishDrill.listeningUrl).toMatch(/^https:\/\//);
      expect(plan.blenderDrill.task.length).toBeGreaterThan(15);
      expect(plan.blenderDrill.resourceUrl).toMatch(/^https:\/\//);
      expect(plan.resources.length).toBeGreaterThanOrEqual(1);
      expect(plan.revisionQuestions.length).toBeGreaterThanOrEqual(1);
      expect(plan.githubTask.length).toBeGreaterThan(8);
      expect(plan.definitionOfDone.length).toBeGreaterThanOrEqual(1);

      // Valid HTTPS links on every resource and DSA question
      for (const r of plan.resources) {
        expect(r.url).toMatch(/^https:\/\//);
      }
      for (const d of plan.dsaQuestions) {
        expect(d.url).toMatch(/^https:\/\//);
      }

      // All 6 core subjects represented + unique task IDs
      const subjects = plan.tasks.map((t) => t.subject);
      for (const s of SUBJECT_ORDER) {
        expect(subjects).toContain(s);
      }
      for (const task of plan.tasks) {
        expect(seenIds.has(task.id)).toBe(false);
        seenIds.add(task.id);
      }
    }
  });
});

describe('Analytics & real progress calculations', () => {
  it('starts honestly at zero when no tasks or trackers are completed', () => {
    const state = createInitialState();
    expect(getOverallProgress(state).completed).toBe(0);
    expect(getOverallProgress(state).percent).toBe(0);
    expect(getTotalRecordedMinutes(state)).toBe(0);
    expect(getDSASummary(state).solved).toBe(0);
    expect(getProjectMilestonesSummary(state).completed).toBe(0);
    expect(getActiveDaysStats(state).bestStreak).toBe(0);
  });

  it('updates daily, weekly, monthly, subject, and streak progress when tasks are toggled', () => {
    const state = createInitialState();
    const day1 = getAllDayPlans()[0];
    const day2 = getAllDayPlans()[1];

    for (const task of day1.tasks) {
      state.completedTasks[task.id] = true;
    }
    state.completedTasks[day2.tasks[0].id] = true;
    state.completedTasks[day2.tasks[2].id] = true; // DSA task
    state.dayEntries[day1.date] = {
      notes: 'Learned Python data types and REPL.',
      doubts: 'Check Decimal rounding modes.',
      reflection: 'Great first day.',
      recordedMinutes: 300,
      updatedAt: '2027-01-04T18:00:00Z',
    };

    expect(getDayProgress(day1.date, state).percent).toBe(100);
    expect(getDayProgress(day2.date, state).completed).toBe(2);
    expect(getWeekProgress(1, state).completed).toBe(day1.tasks.length + 2);
    expect(getMonthProgress(1, state).completed).toBe(day1.tasks.length + 2);
    expect(getSubjectProgress(state).python.completed).toBe(3); // study + exercise day1 + study day2
    expect(getSubjectProgress(state).dsa.completed).toBe(2);
    expect(getTotalRecordedMinutes(state)).toBe(300);

    const streak = getActiveDaysStats(state);
    expect(streak.activeDays).toBe(2);
    expect(streak.fullyCompletedDays).toBe(1);
    expect(streak.bestStreak).toBe(2);
    expect(streak.currentStreak).toBe(2);

    // Unchecking updates progress back down immediately
    delete state.completedTasks[day1.tasks[0].id];
    expect(getDayProgress(day1.date, state).completed).toBe(day1.tasks.length - 1);
  });

  it('computes all 12 learning tracks, planned vs actual time, weekdays & unfinished tasks', () => {
    const plans = getAllDayPlans();
    expect(plans[0].weekday).toBe('Monday'); // 4 Jan 2027
    expect(plans[131].weekday).toBe('Saturday'); // 15 May 2027

    const state = createInitialState();
    const tracks = getTwelveTracksProgress(state);
    expect(tracks).toHaveLength(12);
    const trackTaskSum = tracks.reduce((s, t) => s + t.total, 0);
    expect(trackTaskSum).toBe(getOverallProgress(state).total);
    for (const t of tracks) {
      expect(t.total).toBeGreaterThan(0);
    }

    expect(getTotalPlannedMinutes()).toBe(132 * 310);
    expect(getPlannedMinutesThroughDate('2027-01-06')).toBe(3 * 310);
    state.dayEntries['2027-01-04'] = {
      notes: '',
      reflection: '',
      recordedMinutes: 200,
      updatedAt: '2027-01-04T12:00:00Z',
    };
    expect(getRecordedMinutesThroughDate('2027-01-06', state)).toBe(200);
    expect(getMissedTasks(state, '2027-01-04', 7)).toHaveLength(plans[0].tasks.length);
  });

  it('tracks real DSA entries and project milestones accurately', () => {
    const state = createInitialState();
    state.dsaProblems = [
      {
        id: 'p1',
        title: 'Two Sum',
        topic: 'Hash Maps & Sets',
        difficulty: 'Easy',
        status: 'Solved',
        date: '2027-01-05',
        mistakes: '',
        revisions: 1,
      },
      {
        id: 'p2',
        title: '3Sum',
        topic: 'Two Pointers',
        difficulty: 'Medium',
        status: 'Needs Revision',
        date: '2027-01-06',
        mistakes: 'Forgot duplicate skip',
        revisions: 0,
      },
    ];

    const dsa = getDSASummary(state);
    expect(dsa.solved).toBe(1);
    expect(dsa.needsRevision).toBe(1);
    expect(dsa.byDifficulty.Easy).toBe(1);

    const projId = PROJECT_DEFINITIONS[0].id;
    state.projects[projId].readmeDone = true;
    state.projects[projId].deliverables[0].completed = true;
    const pProg = getProjectProgress(state.projects[projId]);
    expect(pProg.completed).toBe(2);
    expect(getProjectMilestonesSummary(state).completed).toBe(2);
  });
});

describe('AI Coach prompt builders & storage merge', () => {
  it('builds dynamic summary and recovery prompts using real notes, doubts & tasks', () => {
    const state = createInitialState();
    const day1 = getAllDayPlans()[0];
    state.completedTasks[day1.tasks[0].id] = true;
    state.dayEntries[day1.date] = {
      notes: 'Practiced f-strings and virtual environments.',
      doubts: 'When to use Decimal vs int cents?',
      reflection: 'Felt calm and consistent.',
      recordedMinutes: 120,
      updatedAt: '2027-01-04T15:00:00Z',
    };

    const summaryPrompt = buildCoachPrompt('summary', '', day1.date, state);
    expect(summaryPrompt).toContain('Practiced f-strings and virtual environments.');
    expect(summaryPrompt).toContain('When to use Decimal vs int cents?');
    expect(summaryPrompt).toContain('2h');

    const recoveryPrompt = buildCoachPrompt('recovery', 'Only 2 hours tomorrow', day1.date, state);
    expect(recoveryPrompt).toContain('Only 2 hours tomorrow');
    expect(recoveryPrompt).toContain(day1.tasks[1].title);
  });

  it('picks the newer snapshot cleanly and normalizes partial JSON', () => {
    const older = normalizeJournalState({ updatedAt: '2027-01-05T10:00:00Z', completedTasks: { a: true } });
    const newer = normalizeJournalState({ updatedAt: '2027-01-05T12:00:00Z', completedTasks: { b: true } });
    expect(pickNewerState(older, newer).completedTasks).toEqual({ a: true, b: true });
    expect(pickNewerState(newer, older).completedTasks).toEqual({ a: true, b: true });
    expect(pickNewerState(older, null).completedTasks).toEqual({ a: true });
  });
});

describe('PW-style ≥70% streak engine & assessments persistence', () => {
  it('never counts opening the app or <70% completion as a streak day', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();

    // Empty state = 0 streak
    expect(calculateStreakSummary(state, plans[0].date).currentStreak).toBe(0);
    expect(calculateStreakSummary(state, plans[0].date).longestStreak).toBe(0);

    // 4 of 8 tasks = 50% (< 70%) must NOT count
    for (let i = 0; i < 4; i++) {
      state.completedTasks[plans[0].tasks[i].id] = true;
    }
    expect(getDayProgress(plans[0].date, state).percent).toBe(50);
    expect(calculateStreakSummary(state, plans[0].date).currentStreak).toBe(0);
    expect(calculateStreakSummary(state, plans[0].date).totalQualifyingDays).toBe(0);
  });

  it('tracks consecutive ≥70% days, breaks on missed day, and unlocks milestones cleanly', () => {
    const state = createInitialState();
    const plans = getAllDayPlans();

    const completeDay75 = (idx: number) => {
      for (let i = 0; i < 6; i++) {
        // 6 of 8 = 75% >= 70%
        state.completedTasks[plans[idx].tasks[i].id] = true;
      }
    };

    // Days 1, 2, 3 complete at 75%
    completeDay75(0);
    completeDay75(1);
    completeDay75(2);

    const s3 = calculateStreakSummary(state, plans[2].date);
    expect(s3.currentStreak).toBe(3);
    expect(s3.longestStreak).toBe(3);
    expect(s3.milestones.map((m) => m.days)).toEqual([...STREAK_MILESTONES]);
    expect(s3.milestones[0].achieved).toBe(true); // 3d milestone unlocked!
    expect(s3.milestones[1].achieved).toBe(false); // 7d milestone still locked
    expect(s3.weeklyCalendar).toHaveLength(7);
    expect(s3.weeklyCalendar[0].qualified).toBe(true);

    // Miss Day 4 (idx 3), complete Day 5 (idx 4) -> current streak resets to 1, longest stays 3
    completeDay75(4);
    const s5 = calculateStreakSummary(state, plans[4].date);
    expect(s5.currentStreak).toBe(1);
    expect(s5.longestStreak).toBe(3);

    // Miss both Day 6 and Day 7 -> current streak becomes 0, longest stays 3
    const s7 = calculateStreakSummary(state, plans[6].date);
    expect(s7.currentStreak).toBe(0);
    expect(s7.longestStreak).toBe(3);
  });

  it('preserves saved assessment records safely through storage normalization', () => {
    const hydrated = normalizeJournalState({
      assessments: {
        'daily:2027-01-04': {
          id: 'daily:2027-01-04',
          kind: 'daily',
          label: 'Day 1 Quiz',
          score: 85,
          completedAt: '2027-01-04T19:00:00Z',
        },
      },
    });
    expect(hydrated.assessments?.['daily:2027-01-04']?.score).toBe(85);
  });
});

describe('Beginner-friendly personal teacher lessons (all 132 days)', () => {
  it('generates complete plain-English step-by-step teaching content for every single day', () => {
    const plans = getAllDayPlans();
    expect(plans).toHaveLength(132);

    for (let i = 0; i < plans.length; i++) {
      const plan = plans[i];
      const prev = i > 0 ? plans[i - 1] : null;
      const lesson = buildTeacherLesson(plan, prev);

      expect(lesson.missionPlain.length).toBeGreaterThan(25);
      expect(lesson.whatYouWillLearn.length).toBeGreaterThanOrEqual(2);
      expect(lesson.theoryParagraphs.length).toBeGreaterThanOrEqual(2);
      expect(lesson.whereToLearn.length).toBeGreaterThanOrEqual(1);
      for (const r of lesson.whereToLearn) {
        expect(r.url).toMatch(/^https:\/\//);
        expect(r.instruction.length).toBeGreaterThan(15);
      }
      expect(lesson.followAlongFile.length).toBeGreaterThan(4);
      expect(lesson.followAlongSteps.length).toBeGreaterThanOrEqual(3);
      expect(lesson.expectedOutput.length).toBeGreaterThan(15);
      expect(lesson.independentChallenge.length).toBeGreaterThan(15);
      expect(lesson.dsaPlainHint.length).toBeGreaterThan(15);
      expect(lesson.dsaSteps.length).toBeGreaterThanOrEqual(3);
      expect(lesson.projectConnection.length).toBeGreaterThan(20);
      expect(lesson.blenderFileName).toMatch(/\.blend$/);
      expect(lesson.blenderSteps.length).toBeGreaterThanOrEqual(3);
      expect(lesson.deliverablesList.length).toBeGreaterThanOrEqual(2);
    }

    // Verify handcrafted Day 1 Python teacher example
    const day1Lesson = buildTeacherLesson(plans[0], null);
    expect(day1Lesson.followAlongFile).toBe('day01.py');
    expect(day1Lesson.missionPlain).toContain('day01.py');
    expect(day1Lesson.blenderFileName).toBe('day01_basics.blend');
  });
});
