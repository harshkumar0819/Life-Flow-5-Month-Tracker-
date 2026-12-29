export type SubjectKey =
  | 'python'
  | 'dsa'
  | 'project'
  | 'english'
  | 'blender'
  | 'revision';

export type NavTab =
  | 'journal'
  | 'future'
  | 'discipline'
  | 'reflection'
  | 'career'
  | 'practice'
  | 'roadmap'
  | 'dsa'
  | 'english'
  | 'blender'
  | 'projects'
  | 'analytics'
  | 'coach'
  | 'college'
  | 'sync';

export interface LearningResource {
  title: string;
  url: string;
  kind: 'docs' | 'practice' | 'video' | 'guide';
}

export interface DSAPracticeItem {
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  pattern: string;
  url: string;
}

export interface EnglishDailyDrill {
  vocab: string[]; // 3-5 concrete words with brief cues
  phrases: string[]; // 2-3 natural expressions
  listeningTask: string;
  listeningUrl: string;
  speakingPrompt: string;
  sentenceFixWrong: string;
  sentenceFixRight: string;
}

export interface BlenderDailyDrill {
  phase: string;
  task: string;
  deliverable: string;
  resourceTitle: string;
  resourceUrl: string;
}

export interface DailyTask {
  id: string;
  date: string; // YYYY-MM-DD
  subject: SubjectKey;
  title: string;
  detail?: string;
  plannedMinutes: number;
  isCustom?: boolean;
  /** Optional category tag for granular daily checklist items */
  kind?:
    | 'study'
    | 'exercise'
    | 'dsa'
    | 'project'
    | 'english'
    | 'blender'
    | 'revision'
    | 'github';
}

export interface DayPlan {
  date: string; // YYYY-MM-DD
  dayNumber: number; // 1..132
  weekday: string; // Monday..Sunday
  weekdayShort: string; // Mon..Sun
  monthIndex: number; // 1..5 (program month)
  weekNumber: number; // 1..19
  isSunday: boolean;
  isSaturday: boolean;
  phaseTitle: string;
  theme: string;
  /** 1. Learning objective */
  objective: string;
  /** 2. Exact topics and subtopics */
  subtopics: string[];
  /** 3. Theory/concepts to understand */
  theoryConcepts: string[];
  /** 4. Practical coding exercises */
  codingExercises: string[];
  /** 5. DSA questions with difficulty and practice links */
  dsaQuestions: DSAPracticeItem[];
  /** 6. Real-world project assignment */
  projectAssignment: string;
  /** 7. English daily drill */
  englishDrill: EnglishDailyDrill;
  /** 8. Blender practical task */
  blenderDrill: BlenderDailyDrill;
  /** 9. Free learning resources with working direct links */
  resources: LearningResource[];
  /** 10. Revision questions */
  revisionQuestions: string[];
  /** 11. GitHub submission task */
  githubTask: string;
  /** 15. Definition of completing the day */
  definitionOfDone: string[];
  mainTargets: string[];
  tasks: DailyTask[];
  totalPlannedMinutes: number;
}

export interface WeekGoal {
  weekNumber: number;
  monthIndex: number;
  dateRangeLabel: string;
  title: string;
  goal: string;
  deliverable: string;
}

export interface SectionLog {
  notes?: string;
  understood?: string;
  revise?: string;
  actualMinutes?: number;
}

export type TaskStatusFlag = 'not-started' | 'in-progress' | 'done' | 'delayed' | 'not-done';

export type TaskConfirmation = 'completed' | 'partial' | 'not-completed';

export type TeacherCheckIn = 'understood' | 'more-practice' | 'not-understood';

export interface NotebookChecklistState {
  definition?: boolean;
  importantPoints?: boolean;
  example?: boolean;
  understood?: boolean;
  ownExample?: boolean;
  revisionQuestions?: boolean;
}

export interface ChapterMastery {
  theory?: boolean;
  practical?: boolean;
  independent?: boolean;
  testPassed?: boolean;
  /** Phase 1 optional extended completion checks (do not auto-award XP). */
  notebook?: boolean;
  practiceQuestions?: boolean;
  revisionDone?: boolean;
  githubSaved?: boolean;
}

export interface QuestionAttemptState {
  needsRetry?: boolean;
  mistake?: string;
}

export interface SpacedRevisionState {
  done?: boolean;
  needsRetry?: boolean;
  note?: string;
}

export interface EnglishRubricState {
  grammar?: number; // 1..5
  fluency?: number; // 1..5
  pronunciation?: number; // 1..5
  confidence?: number; // 1..5
  clarity?: number; // 1..5
}

export interface CollegeDailyReport {
  todaysWork?: string;
  topicsLearned?: string;
  practicalWork?: string;
  tasksCompleted?: string;
  projectWork?: string;
  whatILearned?: string;
  totalHours?: string;
  tomorrowPlan?: string;
  updatedAt?: string;
}

export interface DayEntry {
  notes: string;
  doubts?: string;
  reflection: string;
  importantConcepts?: string;
  builtToday?: string;
  howSolved?: string;
  toImprove?: string;
  tomorrowPriorities?: string;
  producedToday?: string;
  questionsSolved?: string;
  mistakesMade?: string;
  /** Phase 2 optional practice-question retry & mistake tracking (e.g. "py:0"). */
  questionAttempts?: Record<string, QuestionAttemptState>;
  /** Phase 2 optional spaced revision checkboxes & retry notes (e.g. "d-3", "d-7", "d-14"). */
  spacedRevisions?: Record<string, SpacedRevisionState>;
  /** Phase 3 optional English self-feedback rubric (1..5 each, zero auto-XP). */
  englishRubric?: EnglishRubricState;
  /** Mentor optional list of missed task IDs explicitly scheduled for later (never auto-completed). */
  deferredTasks?: string[];
  selfRating?: number; // 1..5
  sectionLogs?: Partial<Record<SubjectKey, SectionLog>>;
  taskStatuses?: Record<string, TaskStatusFlag>;
  taskConfirmations?: Record<string, TaskConfirmation>;
  teacherCheckIns?: Partial<Record<SubjectKey, TeacherCheckIn>>;
  outputConfirmed?: Partial<Record<SubjectKey, boolean>>;
  mentorReportConfirmed?: boolean;
  chapterMastery?: Partial<Record<SubjectKey, ChapterMastery>>;
  /** Optional physical notebook checklist per subject (6 items; zero auto-XP). */
  notebookChecklist?: Partial<Record<SubjectKey, NotebookChecklistState>>;
  /** Optional editable College Training Diary daily report (saved & synced with DayEntry). */
  collegeReport?: CollegeDailyReport;
  energy?: 'calm' | 'focused' | 'stretched' | 'low';
  recordedMinutes: number;
  customTasks?: DailyTask[];
  customTargets?: string;
  updatedAt: string;
}

export type DSADifficulty = 'Easy' | 'Medium' | 'Hard';
export type DSAStatus = 'Attempted' | 'Solved' | 'Needs Revision';

export interface DSAProblem {
  id: string;
  title: string;
  topic: string;
  difficulty: DSADifficulty;
  status: DSAStatus;
  date: string; // YYYY-MM-DD
  link?: string;
  mistakes: string;
  revisions: number;
  lastRevisedAt?: string;
}

export interface VocabEntry {
  id: string;
  date: string;
  word: string;
  meaning: string;
  example: string;
}

export interface PhraseEntry {
  id: string;
  date: string;
  phrase: string;
  context: string;
}

export interface WeeklyEnglishEntry {
  weekNumber: number;
  speakingCompleted: boolean;
  mockInterviewCompleted: boolean;
  promptUsed: string;
  notes: string;
  confidence?: number; // 1..5
}

export interface BlenderMilestone {
  id: string;
  phase: string;
  title: string;
  description: string;
  targetWeek: number;
}

export interface BlenderMilestoneState {
  completed: boolean;
  notes: string;
  referenceUrl?: string;
}

export interface ProjectChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface ProjectBug {
  id: string;
  title: string;
  status: 'open' | 'fixed';
  note?: string;
}

export interface ProjectDefinition {
  id: string;
  monthIndex: number;
  title: string;
  subtitle: string;
  stack: string;
  description: string;
  defaultDeliverables: string[];
  defaultFeatures: string[];
  defaultTests: string[];
}

export interface ProjectState {
  deliverables: ProjectChecklistItem[];
  features: ProjectChecklistItem[];
  tests: ProjectChecklistItem[];
  bugs: ProjectBug[];
  githubUrl: string;
  deploymentUrl: string;
  commitsCount: number;
  commitNotes: string;
  readmeDone: boolean;
  screenshotsDone: boolean;
  deployedDone: boolean;
  notes: string;
}

export interface JournalPreferences {
  ownerName: string;
  dailyLimitMinutes: number;
  lastOpenedDate?: string;
  mainGoal?: string;
  startDateNote?: string;
  targetDateNote?: string;
  dailyCommitmentNote?: string;
  /** Soft synthesized paper page-turn sound (OFF by default). */
  pageTurnSound?: boolean;
  /** Optional saved conversation links for continuing existing AI chats (official domains only). */
  aiChatLinks?: Partial<Record<'chatgpt' | 'claude' | 'gemini', string>>;
}

export interface AssessmentRecord {
  id: string; // e.g. 'daily:2027-01-04', 'week:1', 'month:1'
  kind: 'daily' | 'weekly' | 'monthly';
  label: string;
  score: number; // 0..100
  notes?: string;
  completedAt: string; // ISO date or timestamp
}

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  dateApplied: string;
  status: 'Applied' | 'OA' | 'Interview' | 'Offer' | 'Rejected';
  link?: string;
  notes?: string;
}

export interface FutureSelfJournal {
  whyStudying?: string;
  oneYearVision?: string;
  careerAmbition?: string;
  habitsToBuild?: string;
  progressLetter?: string;
  updatedAt?: string;
}

export interface SyncTombstones {
  dsaProblems?: Record<string, string>;
  englishVocab?: Record<string, string>;
  englishPhrases?: Record<string, string>;
  customTasks?: Record<string, string>;
  blenderCustomMilestones?: Record<string, string>;
  projectBugs?: Record<string, string>;
  jobApplications?: Record<string, string>;
  assessments?: Record<string, string>;
}

/** Optional backward-compatible sync metadata stored inside existing jsonb state (zero schema changes). */
export interface SyncMeta {
  /** Last-write ISO timestamp per taskId in completedTasks (covers both checking AND unchecking). */
  taskToggles?: Record<string, string>;
  /** Last-write ISO timestamp per boolean toggle (project checklists, blender milestones, career checks, etc.). */
  boolToggles?: Record<string, string>;
  /** Deletion tombstones: collection -> recordId -> deletedAt ISO string. */
  tombstones?: SyncTombstones;
  /** Last-write ISO timestamp per record key (`collection:id`) for resolving delete vs recreate/edit. */
  itemUpdatedAt?: Record<string, string>;
}

export interface JournalState {
  version: 1;
  updatedAt: string;
  completedTasks: Record<string, boolean>;
  dayEntries: Record<string, DayEntry>;
  dsaProblems: DSAProblem[];
  englishVocab: VocabEntry[];
  englishPhrases: PhraseEntry[];
  englishWeekly: Record<string, WeeklyEnglishEntry>;
  blenderMilestones: Record<string, BlenderMilestoneState>;
  blenderCustomMilestones: BlenderMilestone[];
  projects: Record<string, ProjectState>;
  assessments?: Record<string, AssessmentRecord>;
  jobApplications?: JobApplication[];
  careerChecklist?: Record<string, boolean>;
  /** Optional handwritten goal journal ("My Future Self") — backward-compatible. */
  futureSelf?: FutureSelfJournal;
  /** Optional timestamped toggle & deletion metadata for safe cross-device unchecking/deletes. */
  syncMeta?: SyncMeta;
  preferences: JournalPreferences;
}

export interface ProgressCounts {
  completed: number;
  total: number;
  percent: number;
}

export interface MonthRoadmapInfo {
  monthIndex: number;
  label: string;
  shortLabel: string;
  dateRangeLabel: string;
  startDate: string;
  endDate: string;
  title: string;
  summary: string;
  topics: string[];
  projectId: string;
  projectTitle: string;
}

export interface SubjectMeta {
  key: SubjectKey;
  label: string;
  shortLabel: string;
  description: string;
  accent: string;
  softBg: string;
}

export type SyncStatus = 'local' | 'idle' | 'offline' | 'syncing' | 'synced' | 'error';
