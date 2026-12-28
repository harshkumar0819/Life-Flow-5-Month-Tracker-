import { EnglishDailyDrill } from '../../types/journal';
import {
  EXTRA_GRAMMAR_EXERCISES,
  EXTRA_SENTENCE_FIXES,
  EXTRA_SPOKEN_SENTENCE_SETS,
  EXTRA_VOCAB_ITEM_SETS,
} from './englishVocabExtra';

export interface EnglishVocabItem {
  word: string;
  meaning: string;
  example: string;
}

export interface EnglishRubricCriterion {
  key: 'grammar' | 'fluency' | 'pronunciation' | 'confidence' | 'clarity';
  label: string;
  guide: string;
}

export const ENGLISH_RUBRIC_CRITERIA: EnglishRubricCriterion[] = [
  { key: 'grammar', label: 'Grammar', guide: 'Did you use correct verb tense and simple clean sentences?' },
  { key: 'fluency', label: 'Fluency', guide: 'Did you speak smoothly without long stops or restarting often?' },
  { key: 'pronunciation', label: 'Pronunciation', guide: 'Were tricky or technical words spoken clearly aloud?' },
  { key: 'confidence', label: 'Confidence', guide: 'Did you keep a steady calm voice without rushing?' },
  { key: 'clarity', label: 'Clarity', guide: 'Would a beginner friend easily understand your main point?' },
];

export interface RichEnglishLesson {
  vocabItems: EnglishVocabItem[];
  spokenSentences: string[];
  listeningTitle: string;
  listeningUrl: string;
  listeningInstruction: string;
  listeningFreeNote: string;
  speakingTopic: string;
  writingExercise: string;
  grammarExercise: string;
  grammarAnswer: string;
  correctionWrong: string;
  correctionRight: string;
  timeBreakdown: string;
}

// 12 curated sets of 5 practical words (simple meaning + real everyday/workplace/interview example).
const VOCAB_ITEM_SETS: EnglishVocabItem[][] = [
  [
    { word: 'articulate', meaning: 'express an idea clearly', example: 'She can articulate complex backend flows in simple words.' },
    { word: 'concise', meaning: 'short and clear without extra fluff', example: 'Keep your standup update concise — under one minute.' },
    { word: 'iterate', meaning: 'repeat and improve step by step', example: 'We iterate on the design after testing it with users.' },
    { word: 'pragmatic', meaning: 'practical and realistic', example: 'Starting with a simple JSON file is a pragmatic choice for Day 1.' },
    { word: 'resilient', meaning: 'recovers well from errors or setbacks', example: 'A resilient app handles bad input without crashing.' },
  ],
  [
    { word: 'constraint', meaning: 'a limiting rule you must follow', example: 'Our daily study constraint is 5 hours 30 minutes.' },
    { word: 'ambiguity', meaning: 'unclear meaning with more than one guess', example: 'I asked one question to remove ambiguity before coding.' },
    { word: 'bottleneck', meaning: 'the slowest step blocking everything else', example: 'The missing database index became our main bottleneck.' },
    { word: 'robust', meaning: 'strong and handles unusual cases safely', example: 'Input checks make our expense tracker much more robust.' },
    { word: 'tradeoff', meaning: 'gaining one benefit while giving up another', example: 'Adding an index speeds up reads, with a small write tradeoff.' },
  ],
  [
    { word: 'modular', meaning: 'built from small separate parts', example: 'A modular codebase is easy to read and fix.' },
    { word: 'deterministic', meaning: 'gives the exact same result every time', example: 'Good unit tests are fast and deterministic.' },
    { word: 'scalable', meaning: 'continues working well as users grow', example: 'Pagination keeps list endpoints scalable.' },
    { word: 'coherent', meaning: 'logical and clearly connected', example: 'Write a coherent README so anyone can run your project.' },
    { word: 'explicit', meaning: 'stated clearly, not hidden', example: 'Explicit error messages save hours of debugging.' },
  ],
  [
    { word: 'diagnose', meaning: 'find the real cause of a problem', example: 'Read the last line of the error to diagnose the bug.' },
    { word: 'validate', meaning: 'check that data is correct before using it', example: 'Always validate user emails and amounts on the server.' },
    { word: 'delegate', meaning: 'hand off a task to a helper or module', example: 'The router should delegate business rules to the service layer.' },
    { word: 'clarify', meaning: 'make something easier to understand', example: 'Let me clarify what this endpoint returns when empty.' },
    { word: 'streamline', meaning: 'simplify by removing unnecessary steps', example: 'Fixtures streamline our test setup.' },
  ],
  [
    { word: 'persistent', meaning: 'stays saved after closing the app', example: 'PostgreSQL gives us persistent storage for orders.' },
    { word: 'transient', meaning: 'temporary and gone soon', example: 'A brief network blip is usually a transient error.' },
    { word: 'atomic', meaning: 'all steps succeed together or none do', example: 'Creating an order and reducing stock must be atomic.' },
    { word: 'idempotent', meaning: 'safe to run twice with the same result', example: 'PUT requests should be idempotent.' },
    { word: 'concurrent', meaning: 'happening at the same time', example: 'Two concurrent buyers must not oversell the last item.' },
  ],
  [
    { word: 'mitigate', meaning: 'reduce the risk or damage', example: 'Backups mitigate the risk of accidental data loss.' },
    { word: 'refactor', meaning: 'clean up code without changing behavior', example: 'I refactored the long function into two clear helpers.' },
    { word: 'benchmark', meaning: 'measure speed with real numbers', example: 'Let us benchmark both loops before optimizing.' },
    { word: 'deprecate', meaning: 'mark an old feature for future removal', example: 'We should deprecate v1 only after v2 is ready.' },
    { word: 'propagate', meaning: 'pass along or spread through layers', example: 'Let database errors propagate to one clean handler.' },
  ],
  [
    { word: 'hypothesis', meaning: 'a testable guess about a bug or speed', example: 'My hypothesis is that the loop runs one extra time.' },
    { word: 'edge case', meaning: 'an unusual or boundary input', example: 'Zero items and negative prices are classic edge cases.' },
    { word: 'invariant', meaning: 'a rule that must always stay true', example: 'Stock quantity must never drop below zero — that is our invariant.' },
    { word: 'latency', meaning: 'time spent waiting for a response', example: 'Caching cut API latency from 400 ms to 40 ms.' },
    { word: 'throughput', meaning: 'how much work finishes per second', example: 'Higher throughput means serving more requests each minute.' },
  ],
  [
    { word: 'empathy', meaning: 'understanding how another person feels', example: 'Good teammates debug together with empathy.' },
    { word: 'nuance', meaning: 'a small important difference in meaning', example: 'There is a clear nuance between 401 and 403 status codes.' },
    { word: 'credibility', meaning: 'trust earned through honest work', example: 'Tested, documented code builds strong credibility.' },
    { word: 'initiative', meaning: 'starting helpful work without waiting', example: 'She took the initiative to write a missing test.' },
    { word: 'composure', meaning: 'staying calm under pressure', example: 'Keep your composure in interviews when you get stuck.' },
  ],
  [
    { word: 'provision', meaning: 'set up servers or cloud resources', example: 'Use least-privilege roles when you provision cloud access.' },
    { word: 'orchestrate', meaning: 'coordinate multiple services together', example: 'Docker Compose helps orchestrate the API and database.' },
    { word: 'isolate', meaning: 'keep parts separate so errors stay contained', example: 'Virtual environments isolate each Python project.' },
    { word: 'encapsulate', meaning: 'keep internal details safely inside', example: 'A class helps encapsulate data and validation rules.' },
    { word: 'normalize', meaning: 'organize data cleanly to avoid duplicates', example: 'We normalize orders into separate tables in PostgreSQL.' },
  ],
  [
    { word: 'hallucinate', meaning: 'when an AI invents untrue facts', example: 'Tell the model to refuse rather than hallucinate.' },
    { word: 'grounded', meaning: 'backed by real retrieved evidence', example: 'RAG keeps answers grounded in your actual notes.' },
    { word: 'evaluate', meaning: 'score quality using real test cases', example: 'Always evaluate AI answers on a small golden set.' },
    { word: 'synthesize', meaning: 'combine several facts into one clear answer', example: 'The assistant synthesizes key points from three docs.' },
    { word: 'summarize', meaning: 'shorten to only the main ideas', example: 'Can you summarize today’s study notes in three lines?' },
  ],
  [
    { word: 'eloquent', meaning: 'fluent, natural, and convincing', example: 'Practice aloud daily to become more eloquent.' },
    { word: 'methodical', meaning: 'working in a calm, ordered way', example: 'Be methodical: trace the example before typing code.' },
    { word: 'thorough', meaning: 'careful and checks every detail', example: 'A thorough pull request description helps reviewers.' },
    { word: 'versatile', meaning: 'useful in many different situations', example: 'Python is a versatile language for APIs and AI.' },
    { word: 'accountable', meaning: 'takes ownership of results and fixes', example: 'Strong engineers stay accountable when a bug slips out.' },
  ],
  [
    { word: 'prioritize', meaning: 'put the most important task first', example: 'Prioritize correctness before micro-optimizing.' },
    { word: 'scope', meaning: 'the clear boundary of what you will build', example: 'Keeping MVP scope small helps you actually finish.' },
    { word: 'deliverable', meaning: 'a concrete working result you produce', example: 'Today’s deliverable is one passing Python file.' },
    { word: 'milestone', meaning: 'an important checkpoint on a project', example: 'Publishing v1.0 is our Month 1 milestone.' },
    { word: 'retrospective', meaning: 'a calm review of what worked and what did not', example: 'Sunday’s retrospective keeps our plan realistic.' },
  ],
];

const SPOKEN_SENTENCE_SETS: string[][] = [
  [
    'Let me break that down step by step.',
    'To clarify my understanding, do you mean this?',
    'Here is a simple example that helped me.',
    'Could you give me a moment to think?',
    'Let me explain that in a simpler way.',
  ],
  [
    'The main tradeoff with this approach is…',
    'I initially tried one idea, then switched because…',
    'Let me double-check the edge cases first.',
    'I tested it once, and here is what happened.',
    'That keeps the code easy to read and change.',
  ],
  [
    'From a user perspective, what matters most is…',
    'Could you confirm the expected input format?',
    'I kept this module small so it is easy to test.',
    'I want to make sure I understood the requirement.',
    'This works well for both small and growing data.',
  ],
  [
    'What actually caused the bug was…',
    'To prevent this from happening again, I added a test.',
    'Let me reproduce the issue before changing any code.',
    'I read the error traceback carefully from the bottom.',
    'The fix is small and verified with two test cases.',
  ],
  [
    'Under the hood, this works by…',
    'If traffic grows tenfold, the first bottleneck would be…',
    'This operation needs to stay safe on retries.',
    'Let me trace a small example on paper first.',
    'I separated storage logic from business rules.',
  ],
  [
    'In plain English, think of it like…',
    'I prioritized correctness first, then measured speed.',
    'That sounds reasonable — here is one risk to watch.',
    'I avoided guessing and checked the official docs.',
    'Today I will finish one clean working slice.',
  ],
];

const GRAMMAR_EXERCISES: { focus: string; task: string; exampleAnswer: string }[] = [
  { focus: 'Simple Present (facts & habits)', task: 'Write 2 sentences describing what your Python program does every time it runs.', exampleAnswer: 'My Python program reads each expense. It calculates the total accurately.' },
  { focus: 'Simple Past (finished actions)', task: 'Write 2 sentences about one bug or concept you completed yesterday.', exampleAnswer: 'Yesterday I fixed a rounding bug. I tested my script on three cases.' },
  { focus: 'Present Perfect (experience/recent progress)', task: 'Write 2 sentences starting with "I have learned..." and "I have built...".', exampleAnswer: 'I have learned how dictionaries work. I have built a small CLI tracker.' },
  { focus: 'Clear Conditionals (if + present, will)', task: 'Write 2 sentences explaining what happens if a user enters invalid input.', exampleAnswer: 'If a user enters a negative amount, the app will reject it safely.' },
  { focus: 'Cause & Effect (because / so)', task: 'Write 2 sentences explaining why you chose a specific data structure or tool.', exampleAnswer: 'I used a set because lookup is O(1). So duplicate checks stay fast.' },
  { focus: 'Polite Questions (Could you / Would it)', task: 'Write 2 polite questions you could ask a senior engineer during a code review.', exampleAnswer: 'Could you share one simpler way to structure this helper? Would extra tests help here?' },
  { focus: 'Comparison (faster than / simpler than)', task: 'Write 2 sentences comparing two approaches (for example, list vs set, or float vs Decimal).', exampleAnswer: 'A set is faster than a list for membership checks. Decimal is safer than float for money.' },
  ...EXTRA_GRAMMAR_EXERCISES,
];

const SENTENCE_FIXES: [string, string][] = [
  ['I am having a doubt in this code.', 'I have a question about this code.'],
  ['Yesterday I didn’t went to study early.', 'Yesterday I didn’t go to study early.'],
  ['He explained me the concept very good.', 'He explained the concept to me very well.'],
  ['I am working on this project since two weeks.', 'I have been working on this project for two weeks.'],
  ['Please revert back with your feedback.', 'Please reply with your feedback.'],
  ['This code is doing same thing again and again.', 'This code repeats the same logic unnecessarily.'],
  ['I discussed about the database schema.', 'I discussed the database schema.'],
  ['More better approach is using a hash map.', 'A better approach is using a hash map.'],
  ['I will cope up with missed tasks tomorrow.', 'I will catch up on missed tasks tomorrow.'],
  ['Can you suggest me a good solution?', 'Can you suggest a good solution to me?'],
  ['We need to fix this issue fastly.', 'We need to fix this issue quickly.'],
  ['I have completed my graduation in 2026.', 'I completed my graduation in 2026.'],
  ['Myself Guru, I am learning Python.', 'I’m Guru, and I’m focusing on Python backend engineering.'],
  ['I am knowing how dictionaries work.', 'I know how dictionaries work.'],
  ['This function didn’t worked because of typo.', 'This function didn’t work because of a typo.'],
  ['Let’s discuss regarding authentication.', 'Let’s discuss authentication.'],
  ['I didn’t understood the recursion base case.', 'I didn’t understand the recursion base case.'],
  ['She told that the API returns 404.', 'She said that the API returns 404.'],
  ['Every developers should write tests.', 'Every developer should write tests.'],
  ['I am looking forward to build this API.', 'I am looking forward to building this API.'],
  ['The query is too much slow right now.', 'The query is too slow right now.'],
  ['I did a small mistake in SQL join.', 'I made a small mistake in the SQL join.'],
  ['Pass me the link of that documentation.', 'Send me the link to that documentation.'],
  ['He suggested to use Docker Compose.', 'He suggested using Docker Compose.'],
  ['If I would have checked logs, I saw it.', 'If I had checked the logs, I would have seen it.'],
  ['Both of them is correct solution.', 'Both of them are correct solutions.'],
];

const LISTENING_SOURCES: { title: string; task: string; url: string; freeNote: string }[] = [
  {
    title: 'BBC Learning English — 6 Minute English',
    task: 'Listen to 1 latest episode (6 min) and replay 2 useful sentences aloud, copying the speaker’s pauses.',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
    freeNote: 'Free — official BBC audio & transcript.',
  },
  {
    title: 'BBC Learning English — The English We Speak',
    task: 'Listen to 1 short clip (3–4 min), note the phrase meaning, and write one workplace example.',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
    freeNote: 'Free — official BBC short audio.',
  },
  {
    title: 'BBC Learning English — Homepage & Audio Courses',
    task: 'Pick one short listening activity at your level and write down 3 natural linking phrases.',
    url: 'https://www.bbc.co.uk/learningenglish',
    freeNote: 'Free — no paid account needed.',
  },
  {
    title: 'Talk Python To Me Podcast (Intro 10 min)',
    task: 'Listen to the first 10 minutes of any episode and write down 3 engineering terms pronounced clearly.',
    url: 'https://talkpython.fm/',
    freeNote: 'Free audio episodes.',
  },
  {
    title: 'Real Python Podcast (Intro 10 min)',
    task: 'Listen to 10 minutes and pause once to summarize the main point aloud in 30 seconds.',
    url: 'https://realpython.com/podcasts/rpp/',
    freeNote: 'Free audio episodes.',
  },
  {
    title: 'TED-Ed Short Video (5–6 min)',
    task: 'Watch one short lesson with English subtitles off once, then on to catch any missed phrases.',
    url: 'https://ed.ted.com/',
    freeNote: 'Free educational videos.',
  },
  {
    title: 'BBC Learning English — Grammar Reference',
    task: 'Read 1 short grammar rule card matching today’s focus and complete the mini quiz below it.',
    url: 'https://www.bbc.co.uk/learningenglish/english/basic_grammar_guide',
    freeNote: 'Free — official BBC grammar drills.',
  },
  {
    title: 'British Council — Free Listening Practice',
    task: 'Pick one B1/B2 audio clip (3–5 min), complete the comprehension check, and repeat 2 sentences aloud.',
    url: 'https://learnenglish.britishcouncil.org/skills/listening',
    freeNote: 'Free — interactive audio exercises.',
  },
  {
    title: 'VOA Learning English — As It Is',
    task: 'Listen to one clear slower-paced news report and summarize the main idea aloud in 2 sentences.',
    url: 'https://learningenglish.voanews.com/',
    freeNote: 'Free — clear pronunciation practice.',
  },
  {
    title: 'Cambridge English — Write & Improve (Free Tier)',
    task: 'Draft 4–5 sentences about today’s study topic and check spelling, punctuation, and tense.',
    url: 'https://writeandimprove.com/',
    freeNote: 'Free automated writing feedback tier.',
  },
];

const ALL_VOCAB_ITEM_SETS: EnglishVocabItem[][] = [...VOCAB_ITEM_SETS, ...EXTRA_VOCAB_ITEM_SETS];
const ALL_SPOKEN_SENTENCE_SETS: string[][] = [...SPOKEN_SENTENCE_SETS, ...EXTRA_SPOKEN_SENTENCE_SETS];
const ALL_SENTENCE_FIXES: [string, string][] = [...SENTENCE_FIXES, ...EXTRA_SENTENCE_FIXES];

export function getEnglishPoolCounts() {
  return {
    vocabSets: ALL_VOCAB_ITEM_SETS.length,
    spokenSets: ALL_SPOKEN_SENTENCE_SETS.length,
    grammarExercises: GRAMMAR_EXERCISES.length,
    sentenceFixes: ALL_SENTENCE_FIXES.length,
    listeningSources: LISTENING_SOURCES.length,
  };
}

export function getRichEnglishLesson(
  dayNumber: number,
  dayTheme: string,
  isSunday: boolean,
  isSaturday: boolean
): RichEnglishLesson {
  const vocabItems = ALL_VOCAB_ITEM_SETS[(dayNumber - 1) % ALL_VOCAB_ITEM_SETS.length];
  const spokenSentences = ALL_SPOKEN_SENTENCE_SETS[(dayNumber - 1) % ALL_SPOKEN_SENTENCE_SETS.length];
  const [correctionWrong, correctionRight] = ALL_SENTENCE_FIXES[(dayNumber - 1) % ALL_SENTENCE_FIXES.length];
  const listen = LISTENING_SOURCES[(dayNumber - 1) % LISTENING_SOURCES.length];
  const grammar = GRAMMAR_EXERCISES[(dayNumber - 1) % GRAMMAR_EXERCISES.length];

  const speakingTopic = isSunday
    ? `Sunday calm reflection (2 min aloud): Share one thing you understood clearly this week about "${dayTheme}" and one habit you will keep next week.`
    : isSaturday
      ? `Mock interview practice (3 min aloud): Explain "${dayTheme}" as if speaking to an interviewer — cover the problem, your approach, and one tradeoff.`
      : `Daily explanation drill (2 min aloud): Explain "${dayTheme}" in simple English as if teaching a friend who has never coded.`;

  const writingExercise = `Write a short 3–4 sentence note in your diary using at least 2 of today's vocabulary words (${vocabItems[0].word}, ${vocabItems[1].word}) describing what you studied today.`;

  return {
    vocabItems,
    spokenSentences,
    listeningTitle: listen.title,
    listeningUrl: listen.url,
    listeningInstruction: listen.task,
    listeningFreeNote: listen.freeNote,
    speakingTopic,
    writingExercise,
    grammarExercise: `${grammar.focus}: ${grammar.task}`,
    grammarAnswer: grammar.exampleAnswer,
    correctionWrong,
    correctionRight,
    timeBreakdown: '8m vocab & sentences · 10m listening · 5m speaking · 7m writing, grammar & fix',
  };
}

/** Backward-compatible summary drill used by DayPlan & existing views. */
export function getEnglishDailyDrill(
  dayNumber: number,
  dayTheme: string,
  isSunday: boolean,
  isSaturday: boolean
): EnglishDailyDrill {
  const rich = getRichEnglishLesson(dayNumber, dayTheme, isSunday, isSaturday);
  return {
    vocab: rich.vocabItems.map((v) => `${v.word} (${v.meaning})`),
    phrases: rich.spokenSentences.slice(0, 3),
    listeningTask: rich.listeningInstruction,
    listeningUrl: rich.listeningUrl,
    speakingPrompt: rich.speakingTopic,
    sentenceFixWrong: rich.correctionWrong,
    sentenceFixRight: rich.correctionRight,
  };
}
