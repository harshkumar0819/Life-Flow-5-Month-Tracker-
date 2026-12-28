import { DayPlan, SubjectKey } from '../../types/journal';
import { MONTH_ROADMAP } from '../curriculum';
import { getWhereToPractice } from '../practice';
import { EnglishVocabItem, getRichEnglishLesson } from './english';
import {
  getBlenderRichGuide,
  getChapterMeta,
  getDsaWorkedGuide,
  getProjectRichGuide,
  getStarterCodeExample,
  getThreeUnderstandingQuestions,
  VerifiedLink,
} from './richContent';
import { TeacherLesson } from './teacher';

export interface SubjectMissionCard {
  subject: SubjectKey;
  title: string;
  chapter: string;
  timeBreakdown: string;
  plannedMinutes: number;
  taskSuffixes: string[]; // exact existing task IDs preserved
  shortSummary: string;
  accentBg: string;
  accentBorder: string;
  accentTitle: string;
  /** A. What will I learn? */
  whatLearn: string;
  /** B. Why should I learn it? */
  whyLearn: string;
  /** C. Separate WHERE TO LEARN & WHERE TO PRACTISE */
  learnLinks: VerifiedLink[];
  practiceLinks: VerifiedLink[];
  /** Backward-compatible combined links list */
  whereLearn: { title: string; url: string }[];
  /** D. What exactly should I do? */
  steps: string[];
  /** E. What should I create or practise? */
  createOrPractise: string;
  /** Optional starter code snippet (Python / SQL / FastAPI / Pytest / Docker) */
  starterCode?: string;
  /** Optional worked example & complexity (DSA) */
  workedExample?: { text: string; complexity: string; problemCount: string };
  /** Optional run/test command box (Project) */
  runAndTest?: { file: string; runCmd: string; testHow: string };
  /** Optional rich English breakdown (5 vocab + meanings + examples, 5 spoken, grammar, writing) */
  englishDetail?: {
    vocabItems: EnglishVocabItem[];
    spokenSentences: string[];
    grammarExercise: string;
    writingExercise: string;
    speakingTopic: string;
  };
  /** Optional 3 understanding questions */
  understandingQuestions?: string[];
  /** F. What should the result look like? */
  expectedResult: string;
  /** G. Test yourself */
  testYourself: string;
  /** Optional extra lines (e.g. Git commands, English correction) */
  extraTip?: string;
}

function getSimpleGitCommands(dayNumber: number): string {
  if (dayNumber === 1) {
    return 'git init  →  git status  →  git add .  →  git commit -m "Day 1: initial setup"';
  }
  return `git status  →  git add .  →  git commit -m "Day ${dayNumber}: daily progress"  →  git push`;
}

export function buildSubjectMissionCards(
  plan: DayPlan,
  prevPlan: DayPlan | null,
  lesson: TeacherLesson
): SubjectMissionCard[] {
  const monthInfo =
    MONTH_ROADMAP.find((m) => m.monthIndex === plan.monthIndex) ?? MONTH_ROADMAP[0];
  const practiceSpot = getWhereToPractice(plan.dayNumber);
  const dsaPrimary = plan.dsaQuestions[0];

  const chapterMeta = getChapterMeta(plan.dayNumber, plan.monthIndex, plan.theme);
  const starterCode = getStarterCodeExample(plan.dayNumber, plan.theme, lesson.followAlongFile);
  const threeQuestions = getThreeUnderstandingQuestions(plan);
  const dsaGuide = getDsaWorkedGuide(plan.dayNumber, dsaPrimary);
  const projectGuide = getProjectRichGuide(plan, monthInfo.projectTitle, lesson.projectSteps[0] ?? 'project files');
  const englishLesson = getRichEnglishLesson(
    plan.dayNumber,
    plan.theme,
    plan.isSunday,
    plan.isSaturday
  );
  const blenderGuide = getBlenderRichGuide(plan, lesson.blenderFileName);

  const pythonLearnLinks: VerifiedLink[] = [
    chapterMeta.learn,
    ...lesson.whereToLearn.slice(0, 1).map((r) => ({
      title: r.title,
      section: r.instruction,
      url: r.url,
      timeLabel: '10 min',
      costNote: 'Free official resource.',
    })),
  ];

  const pythonPracticeLinks: VerifiedLink[] = [chapterMeta.practice];

  const dsaPracticeLinks: VerifiedLink[] = [
    dsaGuide.practiceLink,
    {
      title: 'HackerRank Algorithms (Alternative Free Practice)',
      section: 'Warmup & Implementation problems in Python',
      url: 'https://www.hackerrank.com/domains/algorithms',
      timeLabel: 'Optional',
      costNote: 'Free account.',
    },
  ];

  return [
    {
      subject: 'python',
      title: '1. Python Backend Engineering',
      chapter: chapterMeta.chapter,
      timeBreakdown: chapterMeta.timeBreakdown,
      plannedMinutes: 90,
      taskSuffixes: ['python', 'exercise'],
      shortSummary: `${chapterMeta.chapter}: ${plan.subtopics[0] ?? plan.theme} (${lesson.followAlongFile}).`,
      accentBg: 'bg-[#f4f8f3]',
      accentBorder: 'border-sage/30',
      accentTitle: 'text-sage-dark',
      whatLearn: `**Chapter:** ${chapterMeta.chapter} — **Topic:** ${plan.theme}. Subtopics: ${plan.subtopics.join(', ')}.`,
      whyLearn: `${lesson.decodedTerms[0]?.whyImportant ?? 'Backend developers rely on this concept to write clean, reliable code.'} Real-world use: ${chapterMeta.realWorldUse}`,
      learnLinks: pythonLearnLinks,
      practiceLinks: pythonPracticeLinks,
      whereLearn: pythonLearnLinks.map((l) => ({ title: l.title, url: l.url })),
      steps: lesson.followAlongSteps,
      createOrPractise: `Create and run \`${lesson.followAlongFile}\`. ${lesson.notesToWrite}`,
      starterCode,
      understandingQuestions: threeQuestions,
      expectedResult: lesson.expectedOutput,
      testYourself: lesson.independentChallenge,
    },
    {
      subject: 'dsa',
      title: '2. DSA in Python',
      chapter: dsaGuide.chapter,
      timeBreakdown: dsaGuide.timeBreakdown,
      plannedMinutes: 60,
      taskSuffixes: ['dsa'],
      shortSummary: `${dsaPrimary?.pattern ?? 'Pattern'}: ${dsaPrimary?.title ?? 'Daily problem'} (${dsaPrimary?.difficulty ?? 'Easy'}).`,
      accentBg: 'bg-[#fbf6ef]',
      accentBorder: 'border-[#dfd0bc]',
      accentTitle: 'text-[#7a5b39]',
      whatLearn: `**${dsaGuide.chapter}** — ${dsaGuide.simpleExplanation} ${lesson.dsaPlainHint}`,
      whyLearn:
        'DSA trains you to break messy problems into small fast steps — useful for both coding interviews and keeping real apps responsive.',
      learnLinks: [dsaGuide.learnLink],
      practiceLinks: dsaPracticeLinks,
      whereLearn: plan.dsaQuestions.map((q) => ({ title: `${q.title} (${q.difficulty})`, url: q.url })),
      steps: lesson.dsaSteps,
      createOrPractise: `Solve **${dsaPrimary?.title ?? 'today’s problem'}** (${dsaGuide.problemCount}) in Python and log mistakes in your DSA Tracker.`,
      workedExample: {
        text: dsaGuide.workedExample,
        complexity: dsaGuide.complexity,
        problemCount: dsaGuide.problemCount,
      },
      expectedResult:
        'Your solution passes sample and edge-case tests (empty, 1 item, duplicates) and you can state its time & space complexity in one sentence.',
      testYourself: dsaGuide.independentChallenge,
    },
    {
      subject: 'project',
      title: '3. Real-World Project',
      chapter: `Month ${plan.monthIndex} Project · ${monthInfo.projectTitle}`,
      timeBreakdown: projectGuide.timeBreakdown,
      plannedMinutes: 60,
      taskSuffixes: ['project'],
      shortSummary: `Build today’s slice of ${monthInfo.projectTitle}.`,
      accentBg: 'bg-[#f2f7fa]',
      accentBorder: 'border-[#c5d7e3]',
      accentTitle: 'text-pastel-blue-ink',
      whatLearn: `**Feature:** ${projectGuide.featureName}. ${plan.projectAssignment}`,
      whyLearn: `${projectGuide.whyRequired} ${lesson.projectConnection}`,
      learnLinks: [
        {
          title: 'Project Reference Docs',
          section: `Official reference matching Month ${plan.monthIndex}`,
          url: chapterMeta.learn.url,
          timeLabel: '10 min',
          costNote: 'Free official documentation.',
        },
      ],
      practiceLinks: [
        {
          title: practiceSpot.label,
          section: 'Run & test your live project locally',
          url: practiceSpot.url,
          timeLabel: '45 min',
          costNote: 'Free.',
        },
      ],
      whereLearn: [{ title: practiceSpot.label, url: practiceSpot.url }],
      steps: lesson.projectSteps,
      createOrPractise: `Implement and test today’s slice: ${plan.projectAssignment}`,
      runAndTest: {
        file: lesson.projectSteps[0] ?? 'Your current project module',
        runCmd: projectGuide.runCommand,
        testHow: projectGuide.testInstruction,
      },
      expectedResult: projectGuide.expectedResult,
      testYourself:
        'Test your new feature with 1 normal input and 1 invalid input (empty text, negative number, or unauthorized user). Confirm it fails safely.',
    },
    {
      subject: 'english',
      title: '4. English Communication',
      chapter: 'Daily Spoken, Workplace & Interview English',
      timeBreakdown: englishLesson.timeBreakdown,
      plannedMinutes: 30,
      taskSuffixes: ['english'],
      shortSummary: '5 vocab words w/ examples, 5 spoken sentences, listening, speaking, writing & fix.',
      accentBg: 'bg-[#f8f4ee]',
      accentBorder: 'border-[#ddd2c4]',
      accentTitle: 'text-[#6c5a46]',
      whatLearn: `5 new vocabulary words (with simple meanings & example sentences below), 5 spoken workplace sentences, grammar focus, and listening.`,
      whyLearn:
        'Clear, simple English helps you explain code calmly in interviews, standups, and project demos.',
      learnLinks: [
        {
          title: englishLesson.listeningTitle,
          section: englishLesson.listeningInstruction,
          url: englishLesson.listeningUrl,
          timeLabel: '10 min',
          costNote: englishLesson.listeningFreeNote,
        },
      ],
      practiceLinks: [
        {
          title: 'BBC Learning English Hub',
          section: 'Free grammar, speaking & vocabulary exercises',
          url: 'https://www.bbc.co.uk/learningenglish',
          timeLabel: 'Optional',
          costNote: 'Free — no paid plan required.',
        },
      ],
      whereLearn: [{ title: englishLesson.listeningTitle, url: englishLesson.listeningUrl }],
      steps: [
        'Read all 5 vocabulary words and their example sentences aloud once (8 min).',
        `Listening (10 min): ${englishLesson.listeningInstruction}`,
        `Speaking (5 min): ${englishLesson.speakingTopic}`,
        `Writing & Grammar (7 min): Complete the writing exercise and sentence correction below.`,
      ],
      englishDetail: {
        vocabItems: englishLesson.vocabItems,
        spokenSentences: englishLesson.spokenSentences,
        grammarExercise: englishLesson.grammarExercise,
        writingExercise: englishLesson.writingExercise,
        speakingTopic: englishLesson.speakingTopic,
      },
      createOrPractise: englishLesson.writingExercise,
      expectedResult:
        'You spoke clearly aloud for 2+ minutes, wrote 3–4 simple correct sentences, and fixed the mistake exercise honestly.',
      testYourself: `Correction exercise: Fix “${englishLesson.correctionWrong}” before revealing the answer below.`,
      extraTip: `Correction: “${englishLesson.correctionRight}”`,
    },
    {
      subject: 'blender',
      title: '5. Blender 3D Animation',
      chapter: blenderGuide.chapter,
      timeBreakdown: blenderGuide.timeBreakdown,
      plannedMinutes: 45,
      taskSuffixes: ['blender'],
      shortSummary: `${blenderGuide.toolName} — save ${lesson.blenderFileName}.`,
      accentBg: 'bg-[#faf3f0]',
      accentBorder: 'border-[#e4cbc0]',
      accentTitle: 'text-terracotta',
      whatLearn: `**Tool/Feature:** ${blenderGuide.toolName}. ${plan.blenderDrill.task}`,
      whyLearn: `${blenderGuide.simpleExplanation} Focused daily practice builds step-by-step toward your final animated short.`,
      learnLinks: [blenderGuide.learnLink],
      practiceLinks: [
        {
          title: plan.blenderDrill.resourceTitle,
          section: blenderGuide.practiceNote,
          url: plan.blenderDrill.resourceUrl,
          timeLabel: '35 min',
          costNote: 'Free — Blender & official manual are 100% open source.',
        },
      ],
      whereLearn: [{ title: plan.blenderDrill.resourceTitle, url: plan.blenderDrill.resourceUrl }],
      steps: lesson.blenderSteps,
      createOrPractise: `Create and save your object/scene as \`${lesson.blenderFileName}\`. Deliverable: ${blenderGuide.objectToCreate}`,
      expectedResult: lesson.blenderExpectedResult,
      testYourself: blenderGuide.independentChallenge,
    },
    {
      subject: 'revision',
      title: '6. Revision and GitHub',
      chapter: prevPlan ? `Revise Day ${prevPlan.dayNumber}: ${prevPlan.theme}` : 'Day 1 Setup & First Commit',
      timeBreakdown: '10m recall questions · 8m code review · 7m Git commit & push',
      plannedMinutes: 25,
      taskSuffixes: ['revision', 'github'],
      shortSummary: 'Active recall, review yesterday’s code & push today’s clean commit.',
      accentBg: 'bg-[#f4f5ef]',
      accentBorder: 'border-olive/30',
      accentTitle: 'text-[#4e553b]',
      whatLearn: prevPlan
        ? `Earlier chapter to revise: **Day ${prevPlan.dayNumber} — ${prevPlan.theme}** (${prevPlan.subtopics[0]}).`
        : 'Setting up safe active-recall revision and your very first clean GitHub commit.',
      whyLearn:
        'Short daily revision prevents forgetting Week 1 topics by Week 5, and clean GitHub commits build a trustworthy public portfolio.',
      learnLinks: [
        {
          title: 'Pro Git Book (Free)',
          section: 'Chapter 2: Git Basics — status, add, commit & push',
          url: 'https://git-scm.com/book/en/v2',
          timeLabel: '5 min',
          costNote: 'Free open book.',
        },
      ],
      practiceLinks: [
        {
          title: 'GitHub Docs — Managing Commits',
          section: `Verify your repo shows today’s commit (never commit .env files!)`,
          url: 'https://docs.github.com/en/pull-requests',
          timeLabel: '7 min',
          costNote: 'Free on GitHub Free Tier.',
        },
      ],
      whereLearn: [{ title: 'Pro Git Book (Free)', url: 'https://git-scm.com/book/en/v2' }],
      steps: [
        'Spend 10 min answering today’s 3 revision questions aloud without opening notes.',
        `Review code file: open \`${prevPlan ? `day${String(prevPlan.dayNumber).padStart(2, '0')}` : 'day01'}\` or today’s file \`${lesson.followAlongFile}\` and check clear variable names.`,
        `Save in GitHub: ${plan.githubTask}`,
      ],
      createOrPractise: `Run the Git commands below inside your project folder after checking \`git status\` lists NO secrets or \`.env\` files.`,
      expectedResult:
        'Your latest clean commit is visible on GitHub with a meaningful message and zero secret files included.',
      testYourself: plan.revisionQuestions[0] ?? 'Explain today’s main topic in 2 plain-English sentences without looking at notes.',
      extraTip: `Git commands: ${getSimpleGitCommands(plan.dayNumber)}`,
    },
  ];
}
