export interface PracticePlatform {
  id: string;
  category: 'DSA' | 'Python' | 'SQL' | 'Backend & Cloud' | 'GenAI & Design';
  name: string;
  url: string;
  whatToDo: string;
}

export interface MonthlyAssessmentSpec {
  monthIndex: number;
  title: string;
  passingCriteria: string[];
  practicalPrompt: string;
}

export const PRACTICE_PLATFORMS: PracticePlatform[] = [
  {
    id: 'leetcode',
    category: 'DSA',
    name: 'LeetCode (Free Tier)',
    url: 'https://leetcode.com/problemset/',
    whatToDo: 'Solve the exact daily problem linked in your diary page in Python. Write time/space complexity in your DSA Tracker before checking any editorial.',
  },
  {
    id: 'neetcode',
    category: 'DSA',
    name: 'NeetCode Roadmap',
    url: 'https://neetcode.io/roadmap',
    whatToDo: 'Follow the pattern tree (Arrays → Two Pointers → Sliding Window → Stack → Binary Search → Trees → Graphs → DP). Watch explanations only after attempting for 20 min.',
  },
  {
    id: 'exercism-py',
    category: 'Python',
    name: 'Exercism Python Track',
    url: 'https://exercism.org/tracks/python',
    whatToDo: 'Complete 1–2 short exercises per week for idiomatic Python, functions, OOP, exceptions, and reading mentor-style community solutions.',
  },
  {
    id: 'codewars',
    category: 'Python',
    name: 'Codewars (8–5 kyu)',
    url: 'https://www.codewars.com/',
    whatToDo: 'Sharpen loops, strings, comprehensions, and debugging speed with 10-minute warmups during Weeks 1–5.',
  },
  {
    id: 'sqlbolt',
    category: 'SQL',
    name: 'SQLBolt Interactive SQL',
    url: 'https://sqlbolt.com/',
    whatToDo: 'Complete all lessons 1–18 in Month 2. Practice SELECT, WHERE, JOINs, GROUP BY, HAVING, and subqueries directly in the browser.',
  },
  {
    id: 'pgexercises',
    category: 'SQL',
    name: 'PostgreSQL Exercises (pgexercises)',
    url: 'https://pgexercises.com/',
    whatToDo: 'Solve real PostgreSQL-dialect queries covering joins, aggregates, dates, CTEs, and window functions.',
  },
  {
    id: 'fastapi-docs',
    category: 'Backend & Cloud',
    name: 'FastAPI Interactive Swagger (/docs)',
    url: 'https://fastapi.tiangolo.com/tutorial/',
    whatToDo: 'Test every route you build locally on `http://127.0.0.1:8000/docs`, verifying status codes (200, 201, 401, 403, 404, 409, 422).',
  },
  {
    id: 'killercoda',
    category: 'Backend & Cloud',
    name: 'Linux Journey (Hands-on Guide)',
    url: 'https://linuxjourney.com/',
    whatToDo: 'Work through shell, permissions, networking, and process chapters while practising every command inside your Docker/Linux terminal.',
  },
  {
    id: 'sd-primer',
    category: 'GenAI & Design',
    name: 'System Design Primer',
    url: 'https://github.com/donnemartin/system-design-primer',
    whatToDo: 'Study caching, load balancing, databases, and URL Shortener walkthroughs; sketch your own diagram on paper before reading the solution.',
  },
];

export const MONTHLY_ASSESSMENTS: MonthlyAssessmentSpec[] = [
  {
    monthIndex: 1,
    title: 'Month 1 Practical Assessment · CLI Expense Tracker',
    passingCriteria: [
      'Add, list, filter, edit, delete & CSV export commands run cleanly',
      'Uses Decimal-safe math, dataclasses, custom exceptions & atomic JSON save',
      'At least 6 automated unit tests pass',
      'GitHub Release v1.0.0 published with clear README',
    ],
    practicalPrompt:
      'Build from a fresh clone using only your README, corrupt the JSON file once to prove graceful recovery, and re-solve 2 Month 1 DSA problems cold.',
  },
  {
    monthIndex: 2,
    title: 'Month 2 Practical Assessment · Inventory & Order DB',
    passingCriteria: [
      '6-table normalized PostgreSQL schema rebuilds cleanly from SQL scripts',
      'Atomic place/cancel order transaction prevents negative stock / overselling',
      'Before/after EXPLAIN ANALYZE captured for at least 1 composite index',
      'Merged at least 2 Pull Requests cleanly on GitHub',
    ],
    practicalPrompt:
      'Simulate a multi-item order where item #2 lacks stock and verify item #1 is rolled back completely. Run 3 reporting queries using JOINs and CTEs.',
  },
  {
    monthIndex: 3,
    title: 'Month 3 Practical Assessment · Production Backend API',
    passingCriteria: [
      'Layered FastAPI architecture (routers/services/repositories/schemas)',
      'Alembic upgrade & downgrade run cleanly against PostgreSQL',
      'JWT login, refresh rotation, RBAC & BOLA/IDOR ownership checks enforced',
      'Global error envelopes, CORS, security headers & `/readyz` verified',
    ],
    practicalPrompt:
      'Create User A and User B, prove User B receives 403/404 reading User A’s order, and run your complete `.http` API collection end to end.',
  },
  {
    monthIndex: 4,
    title: 'Month 4 Practical Assessment · Testing, Docker & Cloud',
    passingCriteria: [
      'Pytest unit + Postgres integration suite passes with ≥80% critical coverage',
      'Fresh clone runs via `docker compose up --build` (non-root image)',
      'GitHub Actions CI passes lint + Postgres tests automatically on PR',
      'Verified `pg_dump` restore drill + live deployed HTTPS health probe',
    ],
    practicalPrompt:
      'Break a test assertion temporarily to prove CI blocks bad code, restore it to green, and verify a backup restores identical row counts into a clean DB.',
  },
  {
    monthIndex: 5,
    title: 'Month 5 Final Assessment · AI Knowledge Assistant & Interviews',
    passingCriteria: [
      'Document ingestion → chunking → embeddings → pgvector RAG cites real chunks',
      'Pydantic-validated structured outputs handle malformed JSON gracefully',
      'Golden 10-question eval script records Hit@K, JSON validity & latency',
      'Completed final mock interview + System Design URL shortener sketch',
    ],
    practicalPrompt:
      'Ask 2 out-of-scope questions to prove honest refusal, demo your final capstone end to end, and export a permanent JSON backup of your 2027 journal.',
  },
];

/** Recommend the exact free practice platform for any day in the 132-day curriculum. */
export function getWhereToPractice(dayNumber: number): { label: string; url: string } {
  if (dayNumber <= 35) {
    return { label: 'Local Python venv + Exercism Python Track', url: 'https://exercism.org/tracks/python' };
  }
  if (dayNumber <= 49) {
    return { label: 'Local PostgreSQL (psql) + SQLBolt / pgexercises', url: 'https://sqlbolt.com/' };
  }
  if (dayNumber <= 87) {
    return { label: 'Local FastAPI Swagger UI (/docs) + GitHub repo', url: 'https://fastapi.tiangolo.com/tutorial/' };
  }
  if (dayNumber <= 101) {
    return { label: 'Local Pytest + Docker Desktop / Engine', url: 'https://docs.docker.com/get-started/' };
  }
  if (dayNumber <= 117) {
    return { label: 'Linux Shell / AWS Free Tier + GitHub Actions', url: 'https://docs.github.com/en/actions' };
  }
  return { label: 'Local FastAPI + pgvector + System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' };
}
