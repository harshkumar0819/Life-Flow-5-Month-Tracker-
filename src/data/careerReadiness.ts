import { getAllDayPlans } from './curriculum';
import { getProjectProgress } from '../lib/analytics';
import { JournalState } from '../types/journal';

export interface ScopeTier {
  tier: 'Deep Mastery' | 'Working Proficiency' | 'Foundation Level';
  honestyNote: string;
  accentClass: string;
  skills: string[];
}

export const REALISTIC_SCOPE_MAP: ScopeTier[] = [
  {
    tier: 'Deep Mastery',
    honestyNote: 'Build strong enough to code, debug, and explain independently under interview pressure.',
    accentClass: 'border-sage/40 bg-sage-soft/55 text-sage-dark',
    skills: [
      'Python core, OOP, dataclasses, exceptions, file I/O & clean code',
      'DSA foundations (100–150 deeply understood problems, not copied)',
      'SQL & PostgreSQL (schema design, JOINs, indexes, ACID transactions)',
      'FastAPI REST APIs, Pydantic v2 validation & modular architecture',
      'Authentication, JWT, RBAC & ownership/BOLA security checks',
      'Automated testing with Pytest (unit + integration tests)',
    ],
  },
  {
    tier: 'Working Proficiency',
    honestyNote: 'Build real working setups in your projects and explain the core tradeoffs clearly.',
    accentClass: 'border-[#c5d7e3] bg-pastel-blue/55 text-pastel-blue-ink',
    skills: [
      'Git branching, PRs, code reviews & meaningful commit history',
      'Docker, Dockerfile & Docker Compose multi-container setups',
      'GitHub Actions CI/CD pipelines (lint + Postgres integration tests)',
      'Linux CLI basics, permissions, processes & logs',
      'CS Fundamentals: DBMS, OS, Computer Networks & OOP principles',
      'Technical communication & STAR project explanations in English',
    ],
  },
  {
    tier: 'Foundation Level',
    honestyNote: 'Be honest in interviews — present these as hands-on foundations, never falsely claim Senior/Advanced.',
    accentClass: 'border-[#dfd0bc] bg-[#faf2e6] text-[#7a5b39]',
    skills: [
      'AWS fundamentals (IAM least-privilege, EC2, S3, RDS free tier)',
      'System Design foundations (scaling, caching, queues, rate limits, URL shortener)',
      'GenAI API integration, Pydantic structured outputs, tool calling & basic RAG',
      'Advanced DSA topics (complex Graphs / multi-dimensional DP beyond core patterns)',
    ],
  },
];

export interface DSARoadmapTopic {
  topic: string;
  matchKeywords: string[];
  targetProblems: string;
  depth: 'Core Deep' | 'Working' | 'Foundation';
  conceptCue: string;
}

export const DSA_ROADMAP_13: DSARoadmapTopic[] = [
  { topic: 'Arrays & Strings', matchKeywords: ['array', 'string'], targetProblems: '14–18', depth: 'Core Deep', conceptCue: 'Indexing, prefix sums, slicing & immutability.' },
  { topic: 'Hashing', matchKeywords: ['hash', 'frequency', 'dict', 'set'], targetProblems: '12–16', depth: 'Core Deep', conceptCue: 'O(1) lookup, counting, grouping & complements.' },
  { topic: 'Searching & Sorting', matchKeywords: ['binary search', 'sort', 'bisect'], targetProblems: '10–14', depth: 'Core Deep', conceptCue: 'Boundary search, Timsort stability & search-on-answer.' },
  { topic: 'Two Pointers', matchKeywords: ['two pointer', 'pointer'], targetProblems: '10–12', depth: 'Core Deep', conceptCue: 'Opposite-end convergence & slow/fast compaction.' },
  { topic: 'Sliding Window', matchKeywords: ['sliding', 'window'], targetProblems: '8–12', depth: 'Core Deep', conceptCue: 'Fixed & variable valid window shrinking.' },
  { topic: 'Stack & Queue', matchKeywords: ['stack', 'queue', 'deque', 'monotonic'], targetProblems: '8–12', depth: 'Core Deep', conceptCue: 'LIFO/FIFO, bracket matching & monotonic stack.' },
  { topic: 'Linked Lists', matchKeywords: ['linked list', 'list'], targetProblems: '8–10', depth: 'Core Deep', conceptCue: 'Reversal, fast/slow cycle detection & dummy heads.' },
  { topic: 'Recursion & Backtracking', matchKeywords: ['recurs', 'backtrack'], targetProblems: '8–10', depth: 'Working', conceptCue: 'Base cases, choice trees, subsets & permutations.' },
  { topic: 'Trees & BST', matchKeywords: ['tree', 'bst'], targetProblems: '10–14', depth: 'Core Deep', conceptCue: 'DFS/BFS traversals, height, LCA & BST invariants.' },
  { topic: 'Heaps / Priority Queues', matchKeywords: ['heap', 'priority', 'top k'], targetProblems: '6–8', depth: 'Working', conceptCue: '`heapq` min-heap, Top-K & streaming median.' },
  { topic: 'Graphs', matchKeywords: ['graph', 'bfs', 'dfs', 'topo', 'island'], targetProblems: '8–12', depth: 'Working', conceptCue: 'Adjacency lists, grid DFS/BFS & cycle/topological sort.' },
  { topic: 'Greedy Algorithms', matchKeywords: ['greedy', 'interval'], targetProblems: '6–8', depth: 'Foundation', conceptCue: 'Intervals, jump games & local optimal choice proofs.' },
  { topic: 'Dynamic Programming', matchKeywords: ['dp', 'dynamic', 'coin', 'knapsack'], targetProblems: '8–12', depth: 'Foundation', conceptCue: '1D memoization, state definition & bottom-up transitions.' },
];

export interface CSInterviewCard {
  subject: 'DBMS' | 'OS' | 'Networks' | 'OOP';
  question: string;
  answer: string;
}

export const CS_INTERVIEW_PACK: CSInterviewCard[] = [
  { subject: 'DBMS', question: 'What is ACID in transactions?', answer: 'Atomicity (all or nothing), Consistency (rules stay valid), Isolation (concurrent transactions stay safe), Durability (committed data survives crashes).' },
  { subject: 'DBMS', question: 'Why can too many indexes slow down a database?', answer: 'Indexes speed up SELECT reads using B-trees, but every INSERT, UPDATE, and DELETE must also update each index.' },
  { subject: 'DBMS', question: 'What does MVCC solve in PostgreSQL?', answer: 'Multi-Version Concurrency Control lets readers see a consistent snapshot without blocking writers.' },
  { subject: 'DBMS', question: 'Difference between Primary Key and Foreign Key?', answer: 'Primary Key uniquely identifies each row; Foreign Key links to a row in another table to keep data valid.' },
  { subject: 'OS', question: 'Process vs Thread (and Python GIL)?', answer: 'Processes have isolated memory; threads share memory inside a process. In CPython, the GIL lets threads overlap I/O wait, while multiprocessing gives true multi-core CPU speed.' },
  { subject: 'OS', question: 'What are the 4 deadlock conditions?', answer: 'Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Break any one to prevent deadlock.' },
  { subject: 'OS', question: 'What is virtual memory / paging?', answer: 'Maps logical program addresses to physical RAM pages so programs stay isolated and can run larger than free RAM.' },
  { subject: 'Networks', question: 'Trace what happens when you call an HTTPS URL.', answer: 'DNS resolves domain → IP, TCP completes 3-way handshake, TLS negotiates encrypted keys, client sends HTTP request, server returns status + response.' },
  { subject: 'Networks', question: 'Difference between TCP and UDP?', answer: 'TCP guarantees ordered, reliable delivery (used by HTTP/1.1 & PostgreSQL). UDP is faster without guarantees (used by DNS & video calls).' },
  { subject: 'Networks', question: 'Difference between 401 and 403?', answer: '401 Unauthorized means missing or invalid authentication (who are you?). 403 Forbidden means logged in, but not allowed (you lack permission).' },
  { subject: 'OOP', question: 'Composition vs Inheritance?', answer: 'Composition ("has-a") combines small reusable parts and stays flexible; deep inheritance ("is-a") creates fragile tight coupling.' },
  { subject: 'OOP', question: 'What does Single Responsibility (S in SOLID) mean?', answer: 'Each class or module should have one clear reason to change — for example, separating HTTP routing, business logic, and SQL queries.' },
];

export const SYSTEM_DESIGN_DIAGRAM = `Client (Laptop / Mobile)
        │
        ▼
  Load Balancer  (distributes traffic + TLS)
        │
        ▼
Stateless FastAPI Servers  (horizontal scaling + rate limit)
   │           │
   ▼           ▼
Redis Cache   PostgreSQL Primary ──► Read Replicas
 (hot reads)   (source of truth)
        │
        ▼
Background Queue  (emails, PDF chunking, AI jobs)`;

export const SYSTEM_DESIGN_STEPS = [
  '1. Clarify requirements: functional features (read/write) + non-functional goals (latency, scale, availability).',
  '2. Estimate quick math: QPS (requests/sec) and rough 5-year storage before picking tools.',
  '3. Design clean APIs & core database tables first (e.g., short_code PK, original_url, created_at).',
  '4. Spot bottlenecks: add caching (cache-aside TTL) for read-heavy paths, queues for slow async work, and rate limits to stop abuse.',
  '5. State tradeoffs honestly (e.g., eventual consistency on replicas, cache invalidation risk).',
];

export const FINAL_MONTH_JOB_PREP_ITEMS: { id: string; label: string; category: string }[] = [
  { id: 'resume', label: '1-page ATS-friendly Python Backend resume updated with real metrics', category: 'Profile' },
  { id: 'github', label: 'GitHub profile README polished & top 3–5 repos pinned with screenshots', category: 'Profile' },
  { id: 'explain-p1', label: 'Explain Project 1 (CLI Expense Tracker) architecture & tradeoffs aloud', category: 'Projects' },
  { id: 'explain-p2', label: 'Explain Project 2 (Inventory DB, ACID rollback & EXPLAIN index) aloud', category: 'Projects' },
  { id: 'explain-p3', label: 'Explain Project 3 (FastAPI, JWT refresh, RBAC & BOLA checks) aloud', category: 'Projects' },
  { id: 'explain-p4', label: 'Explain Project 4 (Pytest, Docker Compose, CI & backup restore) aloud', category: 'Projects' },
  { id: 'explain-p5', label: 'Explain Project 5 (GenAI structured JSON, RAG citations & evals) aloud', category: 'Projects' },
  { id: 'dsa-mock', label: 'Complete 3 timed unseen DSA mock sessions (45 min each)', category: 'Interviews' },
  { id: 'sql-py-qa', label: 'Revise top 20 Python + SQL + FastAPI interview questions aloud', category: 'Interviews' },
  { id: 'cs-rev', label: 'Revise DBMS, OS, Networks & OOP notes closed-book', category: 'Interviews' },
  { id: 'hr-star', label: 'Prepare 4 concise STAR behavioral stories (conflict, bug, deadline, pride)', category: 'HR' },
];

export interface ReadinessBenchmark {
  id: string;
  label: string;
  currentText: string;
  percent: number;
  honestStatus: string;
}

/** Computes all 10 May 15, 2027 readiness benchmarks strictly from real saved user data. */
export function computeReadinessBenchmarks(state: JournalState): ReadinessBenchmark[] {
  const plans = getAllDayPlans();
  const countDone = (filter: (day: number, theme: string) => boolean, suffix: string) => {
    const matching = plans.filter((p) => filter(p.dayNumber, p.theme.toLowerCase()));
    if (matching.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = matching.filter((p) => Boolean(state.completedTasks[`${p.date}:${suffix}`])).length;
    return { done, total: matching.length, pct: Math.round((done / matching.length) * 100) };
  };

  const pyCore = countDone((d) => d <= 35, 'python');
  const dsaSolved = state.dsaProblems.filter((p) => p.status === 'Solved').length;
  const dsaPct = Math.min(100, Math.round((dsaSolved / 120) * 100));
  const sqlDays = countDone((d) => d >= 36 && d <= 49, 'python');
  const apiDays = countDone((d) => d >= 57 && d <= 87, 'python');
  const secDays = countDone((_d, t) => t.includes('auth') || t.includes('jwt') || t.includes('rbac') || t.includes('security'), 'python');
  const deployDays = countDone((d) => d >= 95 && d <= 117, 'python');
  const csDays = countDone((d) => d >= 126 && d <= 130, 'python');
  const engMocks = Object.values(state.englishWeekly).filter((w) => w.speakingCompleted || w.mockInterviewCompleted).length;
  const engPct = Math.min(100, Math.round((engMocks / 19) * 100));
  const assessmentsCount = Object.keys(state.assessments ?? {}).length;
  const assessPct = Math.min(100, Math.round((assessmentsCount / 19) * 100));
  const projectsDoneAvg = Math.round(
    ['expense-tracker', 'inventory-sql', 'fastapi-prod', 'cloud-devops', 'ai-capstone'].reduce(
      (s, id) => s + getProjectProgress(state.projects[id]).percent,
      0
    ) / 5
  );

  const labelFor = (pct: number) =>
    pct >= 80 ? 'Strong track' : pct >= 40 ? 'Building' : pct > 0 ? 'Started' : 'Not started';

  return [
    { id: 'py', label: '1. Independent Python coding', currentText: `${pyCore.done}/${pyCore.total} core days`, percent: pyCore.pct, honestStatus: labelFor(pyCore.pct) },
    { id: 'dsa', label: '2. Unseen DSA solving (100–150 target)', currentText: `${dsaSolved} logged solved / 120 target`, percent: dsaPct, honestStatus: labelFor(dsaPct) },
    { id: 'db', label: '3. Relational database design (SQL)', currentText: `${sqlDays.done}/${sqlDays.total} SQL days`, percent: sqlDays.pct, honestStatus: labelFor(sqlDays.pct) },
    { id: 'api', label: '4. Backend API development & testing', currentText: `${apiDays.done}/${apiDays.total} FastAPI days`, percent: apiDays.pct, honestStatus: labelFor(apiDays.pct) },
    { id: 'sec', label: '5. Secure authentication & RBAC', currentText: `${secDays.done}/${secDays.total} security days`, percent: secDays.pct, honestStatus: labelFor(secDays.pct) },
    { id: 'docker', label: '6. Docker, Linux, AWS & CI/CD', currentText: `${deployDays.done}/${deployDays.total} infra days`, percent: deployDays.pct, honestStatus: labelFor(deployDays.pct) },
    { id: 'proj', label: '7. Explainable portfolio projects (5)', currentText: `${projectsDoneAvg}% avg project checklist`, percent: projectsDoneAvg, honestStatus: labelFor(projectsDoneAvg) },
    { id: 'cs', label: '8. Core CS interview questions', currentText: `${csDays.done}/${csDays.total} CS review days`, percent: csDays.pct, honestStatus: labelFor(csDays.pct) },
    { id: 'timed', label: '9. Timed assessments & mocks', currentText: `${assessmentsCount} saved scores`, percent: assessPct, honestStatus: labelFor(assessPct) },
    { id: 'eng', label: '10. Confident English presentation', currentText: `${engMocks}/19 weekly drills`, percent: engPct, honestStatus: labelFor(engPct) },
  ];
}
