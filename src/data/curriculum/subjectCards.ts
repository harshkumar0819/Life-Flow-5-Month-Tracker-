import { DayPlan, SubjectKey } from '../../types/journal';
import { MONTH_ROADMAP } from '../curriculum';
import { getWhereToPractice } from '../practice';
import { getRichBlenderLesson } from './blender';
import { getSubjectChapter } from './chapters';
import { EnglishVocabItem, getRichEnglishLesson } from './english';
import { getDailyPracticeQuestions, TopicPracticeQuestion } from './practiceQuestions';
import {
  buildBlenderNotebookGuide,
  buildDsaNotebookGuide,
  buildEnglishNotebookGuide,
  buildProjectNotebookGuide,
  buildPythonNotebookGuide,
  buildRevisionNotebookGuide,
  NotebookGuide,
} from './notebookGuides';
import { getProjectDbSpec } from './projectDbChanges';
import { STARTER_EXAMPLE_META, StarterExampleMeta } from './starterMeta';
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

export interface SimpleActionGuide {
  whatLearning: string;
  whatNeed: string;
  doFirst: string;
  doNext: string;
  tryYourself: string;
  checkResult: string;
  finishLabel: string;
}

export interface SubjectMissionCard {
  subject: SubjectKey;
  title: string;
  chapter: string;
  chapterNumber: number;
  chapterLabel: string;
  topic: string;
  objective: string;
  notebookWork: string;
  practiceQuestions: string[];
  dailyRevision: string;
  showGithubCheck: boolean;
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
  /** Optional starter code snippet (Python / SQL / FastAPI / Pytest / Docker / JSON / YAML) */
  starterCode?: string;
  /** Optional Phase 4 metadata (fileType, runEnv, expected, tryIt) for valid raw snippets */
  starterMeta?: StarterExampleMeta;
  /** Optional worked example & complexity (DSA) */
  workedExample?: { text: string; complexity: string; problemCount: string };
  /** Optional run/test command box (Project) */
  runAndTest?: { file: string; runCmd: string; testHow: string; dbChange: string; verify: string };
  /** Optional rich English breakdown (5 vocab + meanings + examples, 5 spoken, grammar + answer, writing) */
  englishDetail?: {
    vocabItems: EnglishVocabItem[];
    spokenSentences: string[];
    grammarExercise: string;
    grammarAnswer: string;
    writingExercise: string;
    speakingTopic: string;
  };
  /** Optional Phase 3 laptop-friendly Blender specs */
  blenderDetail?: {
    tool: string;
    settings: string;
    selfCheck: string;
  };
  /** Optional 3 understanding questions */
  understandingQuestions?: string[];
  /** Phase 2: 3 curated topic-specific Q&As with hint, answer & verification */
  detailedQuestions?: TopicPracticeQuestion[];
  /** F. What should the result look like? */
  expectedResult: string;
  /** G. Test yourself */
  testYourself: string;
  /** Exact 7-step beginner Action Guide shown right at the top of Today's Diary */
  actionGuide: SimpleActionGuide;
  /** Structured physical-notebook notes template for this exact day & subject */
  notebookGuide: NotebookGuide;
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
  const pyCh = getSubjectChapter('python', plan.dayNumber);
  const dsaCh = getSubjectChapter('dsa', plan.dayNumber);
  const projCh = getSubjectChapter('project', plan.dayNumber);
  const engCh = getSubjectChapter('english', plan.dayNumber);
  const blCh = getSubjectChapter('blender', plan.dayNumber);
  const revCh = getSubjectChapter('revision', plan.dayNumber);

  const starterCode = getStarterCodeExample(plan.dayNumber, plan.theme, lesson.followAlongFile);
  const curatedQAs = getDailyPracticeQuestions(plan.dayNumber);
  const threeQuestions = getThreeUnderstandingQuestions(plan);
  const dsaGuide = getDsaWorkedGuide(plan.dayNumber, dsaPrimary, plan.dsaQuestions.length);
  const projectGuide = getProjectRichGuide(plan, monthInfo.projectTitle, lesson.projectSteps[0] ?? 'project files');
  const englishLesson = getRichEnglishLesson(
    plan.dayNumber,
    plan.theme,
    plan.isSunday,
    plan.isSaturday
  );
  const blenderGuide = getBlenderRichGuide(plan, lesson.blenderFileName);
  const richBlender = getRichBlenderLesson(plan.dayNumber);
  const projectDb = getProjectDbSpec(plan.dayNumber);

  const prevDsaTitle = prevPlan?.dsaQuestions[0]?.title;
  const prevRevLine = prevPlan
    ? `Recall Day ${prevPlan.dayNumber}: ${prevPlan.theme} (${prevPlan.subtopics[0] ?? prevPlan.theme}).`
    : 'Day 1 baseline — recall today’s main idea in 2 sentences before closing.';

  const dsaQuestionsList = plan.dsaQuestions.map((q) => {
    const isRev = q.title.toLowerCase().includes('revision');
    return `${q.title} (${q.difficulty} · ${q.pattern})${isRev ? ' — solve cold without hints' : ''}`;
  });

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

  const secondaryRevision = plan.dsaQuestions.slice(1).find((q) =>
    q.title.toLowerCase().includes('revision')
  );
  const dsaExtraTip =
    dsaGuide.revisionNote ??
    (secondaryRevision
      ? getDsaWorkedGuide(plan.dayNumber, secondaryRevision, plan.dsaQuestions.length).revisionNote
      : undefined) ??
    dsaGuide.stretchChallenge;

  const dsaPracticeLinks: VerifiedLink[] = [
    dsaGuide.practiceLink,
    ...plan.dsaQuestions.slice(1).map((q) => ({
      title: `${q.title} (${q.difficulty})`,
      section: q.title.toLowerCase().includes('revision')
        ? 'Revision — Solve Cold without opening old code or hints'
        : 'Second problem / warm-up paired with today',
      url: q.url,
      timeLabel: '20–30 min',
      costNote: 'Free problemset (optional paid tiers exist on external platforms).',
    })),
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
      chapterNumber: pyCh.number,
      chapterLabel: pyCh.label,
      topic: plan.theme,
      objective: plan.objective,
      notebookWork: lesson.notesToWrite,
      practiceQuestions: threeQuestions,
      dailyRevision: prevRevLine,
      showGithubCheck: true,
      timeBreakdown: chapterMeta.timeBreakdown,
      plannedMinutes: 90,
      taskSuffixes: ['python', 'exercise'],
      shortSummary: `${chapterMeta.chapter}: ${plan.subtopics[0] ?? plan.theme} (${lesson.followAlongFile}).`,
      accentBg: 'bg-[#f4f8f3]',
      accentBorder: 'border-sage/30',
      accentTitle: 'text-sage-dark',
      whatLearn: `**${chapterMeta.chapter}:** ${plan.theme}. Key parts: ${plan.subtopics.join(', ')}.`,
      whyLearn: `${lesson.decodedTerms[0]?.whyImportant ?? 'You need this to write clean, safe backend code.'} In real apps: ${chapterMeta.realWorldUse}`,
      learnLinks: pythonLearnLinks,
      practiceLinks: pythonPracticeLinks,
      whereLearn: pythonLearnLinks.map((l) => ({ title: l.title, url: l.url })),
      steps: lesson.followAlongSteps,
      createOrPractise: `Create and run \`${lesson.followAlongFile}\`. ${lesson.notesToWrite}`,
      starterCode,
      starterMeta: STARTER_EXAMPLE_META[plan.dayNumber],
      understandingQuestions: threeQuestions,
      detailedQuestions: curatedQAs,
      expectedResult: lesson.expectedOutput,
      testYourself: lesson.independentChallenge,
      actionGuide: {
        whatLearning:
          plan.dayNumber === 1
            ? 'Learn how to print text and store values in variables in Python.'
            : `Learn ${plan.theme} in simple steps.`,
        whatNeed: `VS Code + file \`${lesson.followAlongFile}\` + ${chapterMeta.learn.title}${/free/i.test(chapterMeta.learn.title) ? '' : ' (free)'}.`,
        doFirst:
          plan.dayNumber === 1
            ? 'Open VS Code and create `day01.py`.'
            : `Open VS Code and create or open \`${lesson.followAlongFile}\`.`,
        doNext:
          plan.dayNumber === 1
            ? 'Type `print("Hello World")` and the starter variables below, then run `python day01.py`.'
            : `Read ${chapterMeta.learn.title} (15 min), then type the starter code for **${plan.subtopics[0] ?? plan.theme}**.`,
        tryYourself:
          plan.dayNumber === 1
            ? 'Try printing your own name, age, and college using variables.'
            : plan.codingExercises[0] ?? lesson.independentChallenge,
        checkResult:
          STARTER_EXAMPLE_META[plan.dayNumber]?.expected ??
          (plan.dayNumber === 1
            ? 'Your terminal shows `Hello World` and your name, age, and college on separate lines.'
            : lesson.expectedOutput),
        finishLabel: 'Mark Python Complete',
      },
      notebookGuide: buildPythonNotebookGuide(
        plan,
        lesson,
        starterCode,
        STARTER_EXAMPLE_META[plan.dayNumber],
        threeQuestions,
        curatedQAs
      ),
    },
    {
      subject: 'dsa',
      title: '2. DSA in Python',
      chapter: dsaGuide.chapter,
      chapterNumber: dsaCh.number,
      chapterLabel: dsaCh.label,
      topic: dsaPrimary?.title ?? 'Daily DSA Problem',
      objective: dsaGuide.simpleExplanation.replace(/\*\*/g, ''),
      notebookWork: `Write the pattern rule (${dsaPrimary?.pattern ?? 'Pattern'}), 1 tiny traced input/output example, and the complexity: ${dsaGuide.complexity}`,
      practiceQuestions: dsaQuestionsList,
      dailyRevision: prevDsaTitle
        ? `Recall yesterday’s problem (${prevDsaTitle}): state its pattern and Big-O aloud in 1 sentence.`
        : 'Trace one tiny 3-item example on paper before closing.',
      showGithubCheck: false,
      timeBreakdown: dsaGuide.timeBreakdown,
      plannedMinutes: 60,
      taskSuffixes: ['dsa'],
      shortSummary: `${dsaPrimary?.pattern ?? 'Pattern'}: ${dsaPrimary?.title ?? 'Daily problem'} (${dsaPrimary?.difficulty ?? 'Easy'}).`,
      accentBg: 'bg-[#fbf6ef]',
      accentBorder: 'border-[#dfd0bc]',
      accentTitle: 'text-[#7a5b39]',
      whatLearn: `**${dsaGuide.chapter}** — ${dsaGuide.simpleExplanation} ${lesson.dsaPlainHint}`,
      whyLearn:
        'DSA helps you split big problems into fast, small steps — great for interviews and real apps.',
      learnLinks: [dsaGuide.learnLink],
      practiceLinks: dsaPracticeLinks,
      whereLearn: plan.dsaQuestions.map((q) => ({ title: `${q.title} (${q.difficulty})`, url: q.url })),
      steps: lesson.dsaSteps,
      createOrPractise: `Solve ${plan.dsaQuestions.map((q) => `**${q.title}** (${q.difficulty})`).join(' → ')} in Python. (${dsaGuide.problemCount}) Log any mistake in DSA Tracker.`,
      workedExample: {
        text: dsaGuide.workedExample,
        complexity: dsaGuide.complexity,
        problemCount: dsaGuide.problemCount,
      },
      extraTip: dsaExtraTip,
      expectedResult:
        'Your code passes sample and edge cases (empty, 1 item, duplicates). You can say its Big-O in 1 line.',
      testYourself: dsaGuide.independentChallenge,
      actionGuide: {
        whatLearning: `Learn **${dsaPrimary?.pattern ?? 'today’s pattern'}** by solving **${dsaPrimary?.title ?? 'today’s problem'}** (${dsaPrimary?.difficulty ?? 'Easy'}).`,
        whatNeed: `VS Code (Python) + free problem link: ${dsaPrimary?.title ?? 'DSA problem'}.`,
        doFirst: `Read the pattern rule: ${dsaGuide.simpleExplanation.replace(/\*\*/g, '')}`,
        doNext: `Trace 1 small example on paper: ${dsaGuide.workedExample}`,
        tryYourself: `Solve **${dsaPrimary?.title ?? 'today’s problem'}** in Python. Test empty, 1-item, and duplicate inputs.`,
        checkResult: `Your code passes all sample tests. Target complexity: ${dsaGuide.complexity}`,
        finishLabel: 'Mark DSA Complete',
      },
      notebookGuide: buildDsaNotebookGuide(plan, dsaGuide),
    },
    {
      subject: 'project',
      title: '3. Real-World Project',
      chapter: `Month ${plan.monthIndex} Project · ${monthInfo.projectTitle}`,
      chapterNumber: projCh.number,
      chapterLabel: projCh.label,
      topic: projectGuide.featureName,
      objective: plan.projectAssignment,
      notebookWork: `Record the feature you built (${projectGuide.featureName}), the command to run it (\`${projectGuide.runCommand}\`), and 1 edge case you tested.`,
      practiceQuestions: [
        projectGuide.testInstruction,
        'What breaks if a user passes an empty, negative, or unauthorized input?',
      ],
      dailyRevision: prevPlan
        ? `Confirm yesterday’s slice of ${monthInfo.projectTitle} still works after today’s edit.`
        : 'List the core MVP commands or features your project needs first.',
      showGithubCheck: true,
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
      createOrPractise: `Build and run: ${plan.projectAssignment}`,
      runAndTest: {
        file: lesson.projectSteps[0] ?? 'Your current project module',
        runCmd: projectGuide.runCommand,
        testHow: projectGuide.testInstruction,
        dbChange: projectDb.dbChange,
        verify: projectDb.verify,
      },
      expectedResult: projectGuide.expectedResult,
      testYourself:
        'Try 1 normal input and 1 bad input (empty, negative, or wrong user). Make sure it fails safely.',
      actionGuide: {
        whatLearning: `Build today’s slice of **${monthInfo.projectTitle}**: ${projectGuide.featureName}.`,
        whatNeed: `VS Code + \`${monthInfo.projectTitle}\` folder + terminal (\`${projectGuide.runCommand}\`).`,
        doFirst: (lesson.projectSteps[0] ?? '').toLowerCase().startsWith('open your project folder')
          ? lesson.projectSteps[0]
          : `Open your project folder. ${lesson.projectSteps[0] ?? 'Run `git status` to start clean.'}`,
        doNext: `Build this exact feature: ${plan.projectAssignment}`,
        tryYourself: `Run \`${projectGuide.runCommand}\` and check: ${projectGuide.testInstruction}`,
        checkResult: `${projectGuide.expectedResult} Database: ${projectDb.dbChange}`,
        finishLabel: 'Mark Project Complete',
      },
      notebookGuide: buildProjectNotebookGuide(
        plan,
        projectGuide,
        projectDb.dbChange,
        projectDb.verify
      ),
    },
    {
      subject: 'english',
      title: '4. English Communication',
      chapter: 'Daily Spoken, Workplace & Interview English',
      chapterNumber: engCh.number,
      chapterLabel: engCh.label,
      topic: `5 words · Grammar · ${plan.isSunday ? 'Reflection' : plan.isSaturday ? 'Mock Interview' : 'Speaking'}`,
      objective: 'Practise 5 new words, 1 grammar tip, and speak aloud for 2 minutes.',
      notebookWork: `Write today’s 5 words, meanings, 2 own sentences, and the fixed sentence.`,
      practiceQuestions: [
        `Grammar: ${englishLesson.grammarExercise}`,
        `Writing: ${englishLesson.writingExercise}`,
        `Sentence fix: “${englishLesson.correctionWrong}”`,
      ],
      dailyRevision: prevPlan
        ? 'Use 1 word from yesterday’s English drill naturally in your spoken summary today.'
        : 'Read your 5 spoken sentences aloud once slowly for clear rhythm.',
      showGithubCheck: false,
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
        'Read all 5 words and examples aloud once (8 min).',
        `Listen (10 min): ${englishLesson.listeningInstruction}`,
        `Speak (5 min): ${englishLesson.speakingTopic}`,
        'Write & fix (7 min): Do the writing task and sentence fix below.',
      ],
      englishDetail: {
        vocabItems: englishLesson.vocabItems,
        spokenSentences: englishLesson.spokenSentences,
        grammarExercise: englishLesson.grammarExercise,
        grammarAnswer: englishLesson.grammarAnswer,
        writingExercise: englishLesson.writingExercise,
        speakingTopic: englishLesson.speakingTopic,
      },
      createOrPractise: englishLesson.writingExercise,
      expectedResult:
        'You spoke for 2+ minutes, wrote 3–4 clear sentences, and fixed the mistake.',
      testYourself: `Fix this sentence: “${englishLesson.correctionWrong}”`,
      actionGuide: {
        whatLearning: 'Learn 5 useful English words, practise speaking aloud, and write 1 short paragraph.',
        whatNeed: `${englishLesson.listeningUrl.includes('writeandimprove') ? 'Free writing tool' : 'Free audio'} (${englishLesson.listeningTitle}) + your diary notebook.`,
        doFirst: `${englishLesson.listeningUrl.includes('writeandimprove') ? 'Write (10 min):' : 'Listen (10 min):'} ${englishLesson.listeningInstruction}`,
        doNext: `Learn these 5 words aloud: ${englishLesson.vocabItems.map((v) => `**${v.word}**`).join(', ')}.`,
        tryYourself: `Speak 5 sentences aloud (topic: ${englishLesson.speakingTopic}). Then write: ${englishLesson.writingExercise}`,
        checkResult: `Sentence fix: “${englishLesson.correctionWrong}” → “${englishLesson.correctionRight}”`,
        finishLabel: 'Mark English Complete',
      },
      notebookGuide: buildEnglishNotebookGuide(englishLesson),
      extraTip: `Correction: “${englishLesson.correctionRight}”`,
    },
    {
      subject: 'blender',
      title: '5. Blender 3D Animation',
      chapter: blenderGuide.chapter,
      chapterNumber: blCh.number,
      chapterLabel: blCh.label,
      topic: blenderGuide.toolName,
      objective: plan.blenderDrill.task,
      notebookWork: `Jot down today’s tool (${blenderGuide.toolName}), 2 keyboard shortcuts you used, and save filename \`${lesson.blenderFileName}\`.`,
      practiceQuestions: [blenderGuide.independentChallenge],
      dailyRevision: prevPlan
        ? 'Open yesterday’s `.blend` file briefly if building on the same scene and check naming/scale.'
        : 'Practice orbit, pan, and zoom smoothly for 1 minute before saving.',
      showGithubCheck: false,
      timeBreakdown: blenderGuide.timeBreakdown,
      plannedMinutes: 45,
      taskSuffixes: ['blender'],
      shortSummary: `${richBlender.tool} — save ${lesson.blenderFileName}.`,
      accentBg: 'bg-[#faf3f0]',
      accentBorder: 'border-[#e4cbc0]',
      accentTitle: 'text-terracotta',
      whatLearn: `**Tool & shortcut:** ${richBlender.tool}. ${richBlender.task}`,
      whyLearn: `${blenderGuide.simpleExplanation} Tailored to run smoothly on Ryzen 5, 16GB RAM, AMD graphics.`,
      learnLinks: [blenderGuide.learnLink],
      practiceLinks: [
        {
          title: richBlender.resourceTitle,
          section: blenderGuide.practiceNote,
          url: richBlender.resourceUrl,
          timeLabel: '35 min',
          costNote: 'Free — Blender & official manual are 100% open source.',
        },
      ],
      whereLearn: [{ title: richBlender.resourceTitle, url: richBlender.resourceUrl }],
      steps: [
        `Open Blender. Save as \`${lesson.blenderFileName}\`.`,
        `Tool: **${richBlender.tool}** — ${richBlender.task}`,
        `Setting: ${richBlender.settings}`,
        `Check: ${richBlender.selfCheck}`,
      ],
      blenderDetail: {
        tool: richBlender.tool,
        settings: richBlender.settings,
        selfCheck: richBlender.selfCheck,
      },
      createOrPractise: `Save \`${lesson.blenderFileName}\`. Goal: ${richBlender.deliverable}`,
      expectedResult: richBlender.deliverable,
      testYourself: richBlender.selfCheck,
      actionGuide: {
        whatLearning: `Use **${richBlender.tool}** to create: ${richBlender.deliverable.replace(/\.+$/, '')}.`,
        whatNeed: `Blender + new file \`${lesson.blenderFileName}\`.`,
        doFirst: `Open Blender and save a new file named \`${lesson.blenderFileName}\`.`,
        doNext: `Select tool **${richBlender.tool}**. Set: ${richBlender.settings}`,
        tryYourself: richBlender.task,
        checkResult: richBlender.selfCheck,
        finishLabel: 'Mark Blender Complete',
      },
      notebookGuide: buildBlenderNotebookGuide(lesson, richBlender),
    },
    {
      subject: 'revision',
      title: '6. Revision and GitHub',
      chapter: prevPlan ? `Revise Day ${prevPlan.dayNumber}: ${prevPlan.theme}` : 'Day 1 Setup & First Commit',
      chapterNumber: revCh.number,
      chapterLabel: revCh.label,
      topic: prevPlan ? `Recall Day ${prevPlan.dayNumber} & push Day ${plan.dayNumber}` : 'First active recall & git init',
      objective: `Recall earlier concepts aloud without notes and save today’s clean progress on GitHub (${plan.githubTask}).`,
      notebookWork: `Note any question you hesitated on and write the 1 git command you used today (\`${getSimpleGitCommands(plan.dayNumber)}\`).`,
      practiceQuestions: curatedQAs.map((item) => item.q),
      detailedQuestions: curatedQAs,
      dailyRevision: prevRevLine,
      showGithubCheck: true,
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
        'Answer today’s 3 recall questions aloud without notes (10 min).',
        `Check \`${prevPlan ? `day${String(prevPlan.dayNumber).padStart(2, '0')}` : 'day01'}\` or \`${lesson.followAlongFile}\` for clean names.`,
        `Push to GitHub: ${plan.githubTask}`,
      ],
      createOrPractise: `Check \`git status\` has NO secrets or \`.env\` files. Then run the Git commands below.`,
      expectedResult:
        'Your commit shows on GitHub with a clear message and zero secret files.',
      testYourself: plan.revisionQuestions[0] ?? 'Explain today’s main topic in 2 plain-English sentences without looking at notes.',
      actionGuide: {
        whatLearning: prevPlan
          ? `Revise **Day ${prevPlan.dayNumber} (${prevPlan.theme})** and push today’s work to GitHub.`
          : 'Review today’s main ideas and make your very first clean Git commit.',
        whatNeed: `Terminal (Git) + GitHub repo + your notes.`,
        doFirst: 'Close your notes and answer today’s 3 Quick Test questions aloud (10 min).',
        doNext: `Open \`${prevPlan ? `day${String(prevPlan.dayNumber).padStart(2, '0')}` : 'day01'}\` or \`${lesson.followAlongFile}\` and check for clean names.`,
        tryYourself: `Run \`git status\` (confirm NO \`.env\` or secret files), then: ${getSimpleGitCommands(plan.dayNumber)} (${plan.githubTask}).`,
        checkResult: 'Your latest commit appears on GitHub with a clear message and no secrets.',
        finishLabel: 'Mark Revision Complete',
      },
      notebookGuide: buildRevisionNotebookGuide(
        plan,
        prevPlan,
        getSimpleGitCommands(plan.dayNumber),
        curatedQAs.map((item) => item.q),
        curatedQAs
      ),
      extraTip: `Git commands: ${getSimpleGitCommands(plan.dayNumber)}`,
    },
  ];
}
