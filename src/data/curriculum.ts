import {
  BlenderMilestone,
  DailyTask,
  DayPlan,
  MonthRoadmapInfo,
  ProjectDefinition,
  SubjectKey,
  SubjectMeta,
  WeekGoal,
} from '../types/journal';
import {
  getAllProgramDates,
  getDayNumber,
  getProgramMonthIndex,
  getProgramWeekNumber,
  getWeekdayName,
  getWeekdayShort,
} from './dates';
import { getBlenderDailyDrill } from './curriculum/blender';
import { getEnglishDailyDrill } from './curriculum/english';
import { MONTH_1_DAYS } from './curriculum/month1';
import { MONTH_2_DAYS } from './curriculum/month2';
import { MONTH_3_DAYS } from './curriculum/month3';
import { MONTH_4_DAYS } from './curriculum/month4';
import { MONTH_5_DAYS } from './curriculum/month5';
import { CoreDaySpec } from './curriculum/types';
import { WEEK_GOALS } from './curriculum/weekGoals';

export { WEEK_GOALS };

const ALL_CORE_DAYS: CoreDaySpec[] = [
  ...MONTH_1_DAYS,
  ...MONTH_2_DAYS,
  ...MONTH_3_DAYS,
  ...MONTH_4_DAYS,
  ...MONTH_5_DAYS,
];

export const SUBJECT_META: Record<SubjectKey, SubjectMeta> = {
  python: {
    key: 'python',
    label: 'Python Backend',
    shortLabel: 'Python',
    description: '90m/day — Core Python, SQL, FastAPI, Testing, Docker, AWS & GenAI',
    accent: '#5F7A61',
    softBg: '#E6ECE4',
  },
  dsa: {
    key: 'dsa',
    label: 'DSA Practice',
    shortLabel: 'DSA',
    description: '60m/day — Patterns, Python solutions, edge cases & revisions',
    accent: '#8C6B4F',
    softBg: '#F1E8DE',
  },
  project: {
    key: 'project',
    label: 'Project Development',
    shortLabel: 'Project',
    description: '60m/day — Progressive real-world portfolio builds',
    accent: '#556B7A',
    softBg: '#E5ECF0',
  },
  english: {
    key: 'english',
    label: 'English Communication',
    shortLabel: 'English',
    description: '30m/day — Vocab, phrases, listening, speaking & sentence fix',
    accent: '#7A6855',
    softBg: '#EFE9E1',
  },
  blender: {
    key: 'blender',
    label: 'Blender 3D',
    shortLabel: 'Blender',
    description: '45m/day — Beginner fundamentals to final original animated short',
    accent: '#9A6B5D',
    softBg: '#F3E7E3',
  },
  revision: {
    key: 'revision',
    label: 'Revision & GitHub',
    shortLabel: 'Revision',
    description: '25m/day — Active recall questions & daily GitHub submission',
    accent: '#6E7559',
    softBg: '#EBEEE3',
  },
};

export const SUBJECT_ORDER: SubjectKey[] = [
  'python',
  'dsa',
  'project',
  'english',
  'blender',
  'revision',
];

export const MONTH_ROADMAP: MonthRoadmapInfo[] = [
  {
    monthIndex: 1,
    label: 'Month 1 · Foundations',
    shortLabel: 'Month 1',
    dateRangeLabel: '4 Jan – 31 Jan 2027',
    startDate: '2027-01-04',
    endDate: '2027-01-31',
    title: 'Python Core, OOP & DSA Foundations',
    summary:
      'Build rock-solid Python fluency, OOP, exceptions, file handling, and core DSA patterns — shipping your CLI Expense Tracker.',
    topics: [
      'Python fundamentals, types, Decimal precision, control flow & functions',
      'Collections, hashing internals, Two Pointers & Sliding Window',
      'OOP, dataclasses, composition, Protocols & custom exceptions',
      'File handling (pathlib, atomic writes, JSON/CSV), argparse & logging',
      'DSA foundations: Arrays, Strings, Hash Maps, Stack, Binary Search & Linked Lists',
    ],
    projectId: 'cli-expense-tracker',
    projectTitle: 'CLI Expense Tracker',
  },
  {
    monthIndex: 2,
    label: 'Month 2 · Data & Web Core',
    shortLabel: 'Month 2',
    dateRangeLabel: '1 Feb – 28 Feb 2027',
    startDate: '2027-02-01',
    endDate: '2027-02-28',
    title: 'Advanced Python, PostgreSQL, Git & HTTP',
    summary:
      'Master generators, decorators, SQL, PostgreSQL transactions, indexing, Git PR workflows, and REST design — building an Inventory & Order Management System.',
    topics: [
      'Iterators, generators, decorators, context managers & advanced typing',
      'SQL querying, JOINs, CTEs, window functions & 3NF normalization',
      'PostgreSQL constraints, B-tree indexes, EXPLAIN ANALYZE & ACID transactions',
      'Git branching, conflict resolution, PR reviews & secret hygiene',
      'HTTP lifecycle, status codes, REST contracts, pagination & graph traversal',
    ],
    projectId: 'inventory-management',
    projectTitle: 'Inventory & Order Management System',
  },
  {
    monthIndex: 3,
    label: 'Month 3 · Backend APIs',
    shortLabel: 'Month 3',
    dateRangeLabel: '1 Mar – 31 Mar 2027',
    startDate: '2027-03-01',
    endDate: '2027-03-31',
    title: 'FastAPI, REST APIs, Auth & PostgreSQL',
    summary:
      'Architect a layered production-style FastAPI backend with Pydantic v2 validation, SQLAlchemy/Alembic, JWT auth, RBAC, and security hardening.',
    topics: [
      'FastAPI routing, Pydantic v2 DTOs, error envelopes & async vs sync rules',
      'Dependency injection, SQLAlchemy 2.0 ORM, pooling & Alembic migrations',
      'Password hashing (Argon2/bcrypt), JWT access tokens & refresh rotation',
      'RBAC authorization, BOLA/IDOR protection & OWASP API Top 10',
      'CORS, security headers, request IDs, health probes & OpenAPI polish',
    ],
    projectId: 'production-rest-api',
    projectTitle: 'Production Backend API',
  },
  {
    monthIndex: 4,
    label: 'Month 4 · Testing & Cloud',
    shortLabel: 'Month 4',
    dateRangeLabel: '1 Apr – 30 Apr 2027',
    startDate: '2027-04-01',
    endDate: '2027-04-30',
    title: 'Pytest, Docker, Linux, AWS & CI/CD',
    summary:
      'Make your backend production-ready with isolated integration tests, slim non-root Docker builds, Linux ops, AWS IAM/EC2/S3/RDS, and GitHub Actions CI/CD.',
    topics: [
      'Pytest fixtures, mocking, FastAPI integration tests & ≥80% coverage',
      'Multi-stage non-root Dockerfiles & Docker Compose with healthchecks',
      'Linux CLI, permissions, SSH, Nginx/Caddy reverse proxy & HTTPS',
      'AWS IAM least privilege, billing alerts, S3, RDS & EC2 deployment',
      'GitHub Actions CI (Postgres service), GHCR builds, backups & security audit',
    ],
    projectId: 'deployed-backend-app',
    projectTitle: 'Production-Ready Deployed Backend',
  },
  {
    monthIndex: 5,
    label: 'Month 5 · AI & Systems',
    shortLabel: 'Month 5',
    dateRangeLabel: '1 May – 15 May 2027',
    startDate: '2027-05-01',
    endDate: '2027-05-15',
    title: 'GenAI, RAG, System Design & CS Core',
    summary:
      'Combine backend mastery with structured GenAI APIs, tool calling, embeddings, grounded RAG, System Design, DBMS/OS/Networks, and interview readiness.',
    topics: [
      'GenAI APIs, prompt versioning, prompt-injection defense & Pydantic outputs',
      'Safe tool calling, embeddings, chunking & PostgreSQL pgvector retrieval',
      'Grounded RAG with citations & golden evaluation scripts',
      'System Design (scaling, caching, queues, URL shortener & rate limiting)',
      'DBMS internals, OS, Computer Networks & final mock interviews',
    ],
    projectId: 'ai-powered-app',
    projectTitle: 'AI-Powered Final Project',
  },
];

export const PROJECT_DEFINITIONS: ProjectDefinition[] = [
  {
    id: 'cli-expense-tracker',
    monthIndex: 1,
    title: 'CLI Expense Tracker',
    subtitle: 'Month 1 Portfolio Project',
    stack: 'Python · OOP · Decimal · JSON/CSV · argparse',
    description:
      'A clean command-line personal expense manager supporting categories, date filtering, budget warnings, atomic persistence, CSV import/export, and logging.',
    defaultDeliverables: [
      'Define commands, data model & folder structure',
      'Build working add/list/filter/delete CLI commands',
      'Implement atomic JSON/CSV persistence with safe error handling',
      'Add monthly category summary & budget warnings',
      'Publish Release v1.0.0 with README, tests & terminal demo',
    ],
    defaultFeatures: [
      'Add expense with Decimal-safe amount, category, date & note',
      'List, sort & filter expenses by month, date range, or category',
      'Edit or delete an expense by ID',
      'Monthly summary & category totals',
      'Export/import reports via CSV safely',
    ],
    defaultTests: [
      'Invalid amount or date input handled cleanly',
      'Missing or corrupt JSON file raises controlled error',
      'Summary totals verified against sample entries',
    ],
  },
  {
    id: 'inventory-management',
    monthIndex: 2,
    title: 'Inventory & Order Management System',
    subtitle: 'Month 2 Portfolio Project',
    stack: 'Python · PostgreSQL · SQL · psycopg 3 · Git/GitHub',
    description:
      'A normalized relational inventory and order system modeling suppliers, products, customers, orders, line-item price snapshots, and atomic stock movements.',
    defaultDeliverables: [
      'Draw 3NF ER diagram & write reproducible DDL + seed scripts',
      'Add B-tree indexes & document EXPLAIN ANALYZE benchmarks',
      'Implement atomic place/cancel order transactions in psycopg 3',
      'Add low-stock alert & top-products SQL CTE reports',
      'Publish Release v1.0.0 with API contract & PR history',
    ],
    defaultFeatures: [
      'Product catalog with SKU, NUMERIC price & reorder level',
      'Supplier & customer records linked via foreign keys',
      'Atomic stock-in / stock-out movement ledger',
      'Low-stock, valuation & top-selling SQL reports',
      'Parameterized queries & safe sort allow-list',
    ],
    defaultTests: [
      'Overselling / negative stock rejected atomically',
      'Partial multi-item order rolls back cleanly on failure',
      'Composite index confirmed via EXPLAIN ANALYZE',
    ],
  },
  {
    id: 'production-rest-api',
    monthIndex: 3,
    title: 'Production Backend API',
    subtitle: 'Month 3 Portfolio Project',
    stack: 'FastAPI · Pydantic v2 · SQLAlchemy 2.0 · Alembic · JWT',
    description:
      'A layered REST API featuring strict DTO separation, Alembic migrations, password hashing, JWT access/refresh rotation, RBAC, ownership guards, and observability.',
    defaultDeliverables: [
      'Set up Router → Service → Repository FastAPI architecture',
      'Configure SQLAlchemy 2.0 + Alembic migrations',
      'Implement register, login, refresh rotation, logout & `/me`',
      'Add pagination, security headers, CORS & request-ID logging',
      'Publish Release v1.0.0 with OpenAPI docs, `.http` suite & security matrix',
    ],
    defaultFeatures: [
      'User auth with Argon2/bcrypt hashing & expiring JWTs',
      'Refresh token revocation & RBAC (`admin` / `customer`)',
      'Strict BOLA/IDOR object ownership enforcement',
      'Paginated CRUD with uniform error JSON envelopes',
      'Liveness (`/healthz`) & DB readiness (`/readyz`) probes',
    ],
    defaultTests: [
      'Missing/expired JWTs rejected with 401',
      'Cross-user order reads blocked with 403/404',
      'Validation failures return structured 422 responses',
    ],
  },
  {
    id: 'deployed-backend-app',
    monthIndex: 4,
    title: 'Production-Ready Deployed Backend',
    subtitle: 'Month 4 Portfolio Project',
    stack: 'Pytest · Docker Compose · Linux · AWS · GitHub Actions',
    description:
      'Harden and ship your FastAPI backend with automated Postgres integration tests, slim non-root containers, CI/CD pipelines, backup drills, and live AWS deployment.',
    defaultDeliverables: [
      'Write unit & integration tests (≥80% critical path coverage)',
      'Create multi-stage non-root Dockerfile & Compose stack',
      'Configure GitHub Actions CI (ruff + Postgres service + Pytest)',
      'Deploy to AWS EC2/RDS (or free cloud) with HTTPS proxy',
      'Complete `pg_dump` restore drill, security audit & Release v2.0.0',
    ],
    defaultFeatures: [
      'Isolated test DB with per-test transaction rollback',
      'One-command boot via `docker compose up`',
      'Zero baked secrets + env-driven config',
      'GHCR SHA-tagged image builds on `main`',
      'Public HTTPS health probe & p50/p95 smoke benchmark',
    ],
    defaultTests: [
      'Fresh clone boots cleanly with Docker Compose',
      'All unit & integration tests pass in GitHub Actions CI',
      'Live HTTPS auth & order smoke test passed',
    ],
  },
  {
    id: 'ai-powered-app',
    monthIndex: 5,
    title: 'AI-Powered Final Project',
    subtitle: 'Month 5 Capstone Project',
    stack: 'FastAPI · GenAI API · Pydantic · pgvector · RAG',
    description:
      'A portfolio-ready AI knowledge assistant combining document chunking, embeddings, pgvector semantic search, grounded citations, safe tool calling, and evaluations.',
    defaultDeliverables: [
      'Design system architecture, prompt templates & golden eval set',
      'Build document ingestion, chunking & pgvector embedding pipeline',
      'Implement grounded RAG endpoint with inline source citations',
      'Add Pydantic-validated structured JSON outputs & safe tool calls',
      'Publish Release v1.0.0 with eval results, diagram & demo walkthrough',
    ],
    defaultFeatures: [
      'Upload/index notes with cached embeddings & vector search',
      'Grounded Q&A refusing honestly when evidence is missing',
      'Structured `GroundedAnswer` JSON validation & fallback',
      'Auth-scoped read-only tool calling with `max_steps` guard',
      'Automated Hit@K, JSON validity & latency eval script',
    ],
    defaultTests: [
      'Out-of-scope questions admit lack of context',
      'Malformed LLM JSON falls back cleanly without 500',
      'Golden evaluation script metrics recorded in README',
    ],
  },
];

export const BLENDER_MILESTONES: BlenderMilestone[] = [
  {
    id: 'bl-01',
    phase: 'Stage 1 · Fundamentals',
    title: 'Viewport Fluency & First Low-Poly Prop',
    description: 'Model a clean desk mug, notebook, and lamp using edit mode, extrude, bevel, and loop cuts.',
    targetWeek: 2,
  },
  {
    id: 'bl-02',
    phase: 'Stage 2 · Modelling',
    title: 'Cozy Study Corner Blockout',
    description: 'Compose a real-scale desk, chair, laptop, and storytelling props organized into clean collections.',
    targetWeek: 5,
  },
  {
    id: 'bl-03',
    phase: 'Stage 3 · Materials & UVs',
    title: 'Procedural Shaders & Clean UV Unwrap',
    description: 'Build warm wood, matte cream paper, sage ceramic, and brushed brass shaders matching a cohesive palette.',
    targetWeek: 8,
  },
  {
    id: 'bl-04',
    phase: 'Stage 4 · Lighting',
    title: 'Morning vs Evening Lighting Study',
    description: 'Render two noise-free Cycles AgX moods: golden-hour window light and calm evening lamp light.',
    targetWeek: 11,
  },
  {
    id: 'bl-05',
    phase: 'Stage 5 · Camera & Story',
    title: 'Camera Rig & 4-Shot Storyboard',
    description: 'Test focal lengths, shallow DOF, a tracked slow dolly-in, and lock a 15–25s short shot list.',
    targetWeek: 13,
  },
  {
    id: 'bl-06',
    phase: 'Stage 6 · Rigging',
    title: 'Stylized Mascot / Lamp Armature + IK',
    description: 'Rig a simple character or lamp mascot with clean bone hierarchy, IK, weight paint & 5 key poses.',
    targetWeek: 15,
  },
  {
    id: 'bl-07',
    phase: 'Stage 7 · Animation',
    title: 'Character Blocking & Graph Editor Polish',
    description: 'Complete stepped blocking → smooth Bezier curves with anticipation and secondary motion.',
    targetWeek: 17,
  },
  {
    id: 'bl-08',
    phase: 'Stage 8 · Final Short',
    title: 'Original Final Animated Short (15–25s)',
    description: 'Render PNG sequences, composite warm glare/grade, edit with ambient audio & export portfolio MP4.',
    targetWeek: 19,
  },
];

export const DSA_TOPICS = [
  'Complexity & Basics',
  'Arrays',
  'Strings',
  'Hash Maps & Sets',
  'Two Pointers',
  'Sliding Window',
  'Stack & Queue',
  'Binary Search',
  'Linked Lists',
  'Recursion & Backtracking',
  'Trees & BST',
  'Heaps & Priority Queue',
  'Graphs',
  'Greedy',
  'Dynamic Programming',
];

export const WEEKLY_ENGLISH_PROMPTS: Record<number, string> = {
  1: 'Introduce yourself and explain why you committed to 132 focused days in 2027.',
  2: 'Explain Python lists vs tuples vs dictionaries to a beginner in 2 minutes.',
  3: 'Walk through how you designed your CLI Expense Tracker classes and error handling.',
  4: 'Mock Interview: Python fundamentals, OOP concepts & one array problem walkthrough.',
  5: 'Explain generators, decorators, and context managers using real analogies.',
  6: 'Describe SQL joins, window functions, and why normalization prevents anomalies.',
  7: 'Explain ACID transactions, B-tree indexing, and resolving a Git merge conflict.',
  8: 'Mock Interview: Inventory & Order System schema, SQL & HTTP lifecycle.',
  9: 'Explain what happens during a FastAPI request from HTTP call to JSON response.',
  10: 'Describe SQLAlchemy session lifecycle, Alembic migrations, and the N+1 problem.',
  11: 'Explain JWT authentication, refresh rotation, and BOLA/IDOR authorization bugs.',
  12: 'Mock Interview: Pitch your Production Backend API architecture & security matrix.',
  13: 'Explain unit vs integration tests, fixtures, and why you test against real Postgres.',
  14: 'Explain Docker images, multi-stage builds, volumes, and Compose networking.',
  15: 'Explain Linux permissions, Nginx HTTPS proxying, and AWS IAM least privilege.',
  16: 'Mock Interview: Debugging a deployed API issue via logs & CI/CD pipeline.',
  17: 'Explain structured JSON outputs, tool calling guards, and backup restore drills.',
  18: 'Explain embeddings, chunking overlap, and how RAG reduces hallucinations.',
  19: 'Final Mock Interview: System Design walkthrough, STAR story & capstone demo.',
};

function buildDayPlan(date: string): DayPlan {
  const dayNumber = getDayNumber(date) ?? 1;
  const monthIndex = getProgramMonthIndex(date);
  const weekNumber = getProgramWeekNumber(date);
  const weekday = getWeekdayName(date);
  const weekdayShort = getWeekdayShort(date);
  const isSunday = weekday === 'Sunday';
  const isSaturday = weekday === 'Saturday';

  const monthInfo = MONTH_ROADMAP.find((m) => m.monthIndex === monthIndex) ?? MONTH_ROADMAP[0];
  const core = ALL_CORE_DAYS[dayNumber - 1] ?? ALL_CORE_DAYS[0];
  const englishDrill = getEnglishDailyDrill(dayNumber, core.theme, isSunday, isSaturday);
  const blenderDrill = getBlenderDailyDrill(dayNumber);

  const primaryDsa = core.dsa[0];
  const dsaTitle =
    core.dsa.length === 1
      ? `${primaryDsa.title} (${primaryDsa.difficulty} · ${primaryDsa.pattern})`
      : core.dsa.map((d) => `${d.title} (${d.difficulty})`).join(' + ');

  // Exact daily time budget requested:
  // Python Backend: 90m (55m study/theory + 35m practical coding exercise)
  // DSA: 60m
  // Real-world Project: 60m
  // English Communication: 30m
  // Blender: 45m
  // Revision & GitHub: 25m (15m recall questions + 10m GitHub submission)
  // Total = 310m (5h 10m) — safely within 5h 30m (330m) daily cap!
  const tasks: DailyTask[] = [
    {
      id: `${date}:python`,
      date,
      subject: 'python',
      kind: 'study',
      title: `Study: ${core.subtopics.slice(0, 3).join(', ')}`,
      detail: core.objective,
      plannedMinutes: 55,
    },
    {
      id: `${date}:exercise`,
      date,
      subject: 'python',
      kind: 'exercise',
      title: `Coding exercise: ${core.exercise[0]}`,
      detail: core.exercise.slice(1).join(' · ') || 'Write and run cleanly without copy-pasting.',
      plannedMinutes: 35,
    },
    {
      id: `${date}:dsa`,
      date,
      subject: 'dsa',
      kind: 'dsa',
      title: `DSA: ${dsaTitle}`,
      detail: 'Solve in Python, state time/space complexity, and log mistakes in the DSA Tracker.',
      plannedMinutes: 60,
    },
    {
      id: `${date}:project`,
      date,
      subject: 'project',
      kind: 'project',
      title: core.projectAssignment,
      detail: `Project: ${monthInfo.projectTitle}`,
      plannedMinutes: 60,
    },
    {
      id: `${date}:english`,
      date,
      subject: 'english',
      kind: 'english',
      title: `English: ${englishDrill.speakingPrompt.slice(0, 78)}${englishDrill.speakingPrompt.length > 78 ? '…' : ''}`,
      detail: `${englishDrill.vocab.length} vocab words · ${englishDrill.phrases.length} phrases · listening · sentence fix.`,
      plannedMinutes: 30,
    },
    {
      id: `${date}:blender`,
      date,
      subject: 'blender',
      kind: 'blender',
      title: `Blender: ${blenderDrill.task}`,
      detail: `Deliverable: ${blenderDrill.deliverable}`,
      plannedMinutes: 45,
    },
    {
      id: `${date}:revision`,
      date,
      subject: 'revision',
      kind: 'revision',
      title: `Answer revision questions aloud (${core.revisionQuestions.length})`,
      detail: core.revisionQuestions[0],
      plannedMinutes: 15,
    },
    {
      id: `${date}:github`,
      date,
      subject: 'revision',
      kind: 'github',
      title: `GitHub: ${core.githubTask}`,
      detail: 'Check `git diff --staged` — confirm zero secrets before pushing.',
      plannedMinutes: 10,
    },
  ];

  const totalPlannedMinutes = tasks.reduce((sum, t) => sum + t.plannedMinutes, 0);

  return {
    date,
    dayNumber,
    weekday,
    weekdayShort,
    monthIndex,
    weekNumber,
    isSunday,
    isSaturday,
    phaseTitle: monthInfo.label,
    theme: core.theme,
    objective: core.objective,
    subtopics: core.subtopics,
    theoryConcepts: core.theory,
    codingExercises: core.exercise,
    dsaQuestions: core.dsa,
    projectAssignment: core.projectAssignment,
    englishDrill,
    blenderDrill,
    resources: core.resources,
    revisionQuestions: core.revisionQuestions,
    githubTask: core.githubTask,
    definitionOfDone: core.definitionOfDone,
    mainTargets: [core.objective, core.projectAssignment, core.githubTask],
    tasks,
    totalPlannedMinutes,
  };
}

let cachedPlans: DayPlan[] | null = null;
let cachedPlanMap: Map<string, DayPlan> | null = null;

/** Programmatically generate and memoize all 132 detailed daily plans. */
export function getAllDayPlans(): DayPlan[] {
  if (!cachedPlans) {
    cachedPlans = getAllProgramDates().map(buildDayPlan);
    cachedPlanMap = new Map(cachedPlans.map((p) => [p.date, p]));
  }
  return cachedPlans;
}

export function getDayPlan(date: string): DayPlan {
  if (!cachedPlanMap) {
    getAllDayPlans();
  }
  return cachedPlanMap!.get(date) ?? getAllDayPlans()[0];
}

export function getWeekPlans(weekNumber: number): DayPlan[] {
  return getAllDayPlans().filter((p) => p.weekNumber === weekNumber);
}

export function getMonthPlans(monthIndex: number): DayPlan[] {
  return getAllDayPlans().filter((p) => p.monthIndex === monthIndex);
}

export function getWeekGoal(weekNumber: number): WeekGoal {
  return WEEK_GOALS.find((w) => w.weekNumber === weekNumber) ?? WEEK_GOALS[0];
}

export function getTotalWeeks(): number {
  const plans = getAllDayPlans();
  return plans[plans.length - 1]?.weekNumber ?? 19;
}
