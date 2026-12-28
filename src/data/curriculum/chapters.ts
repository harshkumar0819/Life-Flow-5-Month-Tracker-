import { SubjectKey } from '../../types/journal';

export interface ChapterAssignment {
  number: number;
  title: string;
  label: string; // e.g. "Ch. 1 · Python Fundamentals"
  startDay: number;
  endDay: number;
}

interface ChapterRange {
  number: number;
  title: string;
  startDay: number;
  endDay: number;
}

export const SUBJECT_CHAPTERS: Record<SubjectKey, ChapterRange[]> = {
  python: [
    { number: 1, title: 'Python Fundamentals', startDay: 1, endDay: 7 },
    { number: 2, title: 'Collections & Data Structures', startDay: 8, endDay: 14 },
    { number: 3, title: 'Object-Oriented Python', startDay: 15, endDay: 21 },
    { number: 4, title: 'Exceptions, Files & CLI Engineering', startDay: 22, endDay: 28 },
    { number: 5, title: 'Advanced Python Patterns', startDay: 29, endDay: 35 },
    { number: 6, title: 'SQL & PostgreSQL Database Design', startDay: 36, endDay: 49 },
    { number: 7, title: 'Git, HTTP & REST API Foundations', startDay: 50, endDay: 56 },
    { number: 8, title: 'FastAPI & REST API Engineering', startDay: 57, endDay: 65 },
    { number: 9, title: 'FastAPI + SQLAlchemy & Migrations', startDay: 66, endDay: 71 },
    { number: 10, title: 'Authentication, JWT & API Security', startDay: 72, endDay: 87 },
    { number: 11, title: 'Automated Testing with Pytest', startDay: 88, endDay: 94 },
    { number: 12, title: 'Docker & Docker Compose', startDay: 95, endDay: 101 },
    { number: 13, title: 'Linux & AWS Cloud Fundamentals', startDay: 102, endDay: 109 },
    { number: 14, title: 'CI/CD with GitHub Actions & Deployment', startDay: 110, endDay: 117 },
    { number: 15, title: 'GenAI APIs, Structured Outputs & RAG', startDay: 118, endDay: 125 },
    { number: 16, title: 'System Design, CS Core & Interviews', startDay: 126, endDay: 132 },
  ],
  dsa: [
    { number: 1, title: 'Arithmetic, Conditionals, Loops & Strings', startDay: 1, endDay: 7 },
    { number: 2, title: 'Arrays, Prefix Sum, Hashing & Window', startDay: 8, endDay: 14 },
    { number: 3, title: 'Stack, Sorting, Binary Search & Linked Lists', startDay: 15, endDay: 23 },
    { number: 4, title: 'Intervals, Prefix/Suffix & Subarrays', startDay: 24, endDay: 28 },
    { number: 5, title: 'Two Pointers, Sliding Window & Hashing II', startDay: 29, endDay: 35 },
    { number: 6, title: 'Binary Search II, Monotonic Stack & Linked Lists II', startDay: 36, endDay: 42 },
    { number: 7, title: 'Trees, Recursion, Queue & BST', startDay: 43, endDay: 49 },
    { number: 8, title: 'Heaps & Graph Fundamentals (BFS / DFS / Topo)', startDay: 50, endDay: 56 },
    { number: 9, title: 'Hash Design, Backtracking, Trie & DSU', startDay: 57, endDay: 72 },
    { number: 10, title: 'Dynamic Programming & Greedy', startDay: 73, endDay: 87 },
    { number: 11, title: 'Mixed Interview Practice & Cold Revision', startDay: 88, endDay: 117 },
    { number: 12, title: 'Final Mock Drills & Pattern Synthesis', startDay: 118, endDay: 132 },
  ],
  project: [
    { number: 1, title: 'CLI Expense Tracker', startDay: 1, endDay: 28 },
    { number: 2, title: 'Inventory & Order Management System', startDay: 29, endDay: 56 },
    { number: 3, title: 'Production-Style FastAPI Backend', startDay: 57, endDay: 87 },
    { number: 4, title: 'Tested, Containerized & Deployed Backend', startDay: 88, endDay: 117 },
    { number: 5, title: 'AI Knowledge Assistant with RAG', startDay: 118, endDay: 132 },
  ],
  english: [
    { number: 1, title: 'Clear Everyday Speaking & Simple Sentences', startDay: 1, endDay: 28 },
    { number: 2, title: 'Technical Vocabulary & Explaining Code', startDay: 29, endDay: 56 },
    { number: 3, title: 'Workplace Updates, Questions & Teamwork', startDay: 57, endDay: 87 },
    { number: 4, title: 'Structured Reasoning & Tradeoffs', startDay: 88, endDay: 117 },
    { number: 5, title: 'Interview Storytelling & Calm Delivery', startDay: 118, endDay: 132 },
  ],
  blender: [
    { number: 1, title: 'Beginner Fundamentals', startDay: 1, endDay: 18 },
    { number: 2, title: 'Modelling a Cozy Scene', startDay: 19, endDay: 40 },
    { number: 3, title: 'Materials, UVs & Textures', startDay: 41, endDay: 62 },
    { number: 4, title: 'Lighting & Look Development', startDay: 63, endDay: 80 },
    { number: 5, title: 'Camera Movement & Cinematography', startDay: 81, endDay: 94 },
    { number: 6, title: 'Rigging & Character Setup', startDay: 95, endDay: 108 },
    { number: 7, title: 'Character Animation Principles', startDay: 109, endDay: 122 },
    { number: 8, title: 'Rendering, Compositing & Final Short', startDay: 123, endDay: 132 },
  ],
  revision: [
    { number: 1, title: 'Daily Active Recall & First Git Commits', startDay: 1, endDay: 28 },
    { number: 2, title: 'Branching, PRs & Schema Revision', startDay: 29, endDay: 56 },
    { number: 3, title: 'API Review, Security Hygiene & Tagging', startDay: 57, endDay: 87 },
    { number: 4, title: 'CI Checks, Audits & Production Runbooks', startDay: 88, endDay: 117 },
    { number: 5, title: 'Portfolio Polish & Interview Recall', startDay: 118, endDay: 132 },
  ],
};

/** Returns the deterministic sequential chapter assignment for a subject and day (1..132). */
export function getSubjectChapter(subject: SubjectKey, dayNumber: number): ChapterAssignment {
  const ranges = SUBJECT_CHAPTERS[subject];
  const found =
    ranges.find((r) => dayNumber >= r.startDay && dayNumber <= r.endDay) ??
    ranges[ranges.length - 1];
  return {
    number: found.number,
    title: found.title,
    label: `Ch. ${found.number} · ${found.title}`,
    startDay: found.startDay,
    endDay: found.endDay,
  };
}
