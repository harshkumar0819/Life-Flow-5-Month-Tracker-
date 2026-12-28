import { DayPlan, DSAPracticeItem } from '../../types/journal';

export interface VerifiedLink {
  title: string;
  section: string;
  url: string;
  timeLabel: string;
  costNote: string;
}

export interface ChapterMeta {
  chapter: string;
  learn: VerifiedLink;
  practice: VerifiedLink;
  realWorldUse: string;
  timeBreakdown: string;
}

export interface DSAWorkedGuide {
  chapter: string;
  simpleExplanation: string;
  workedExample: string;
  complexity: string;
  learnLink: VerifiedLink;
  practiceLink: VerifiedLink;
  problemCount: string;
  independentChallenge: string;
  timeBreakdown: string;
}

export interface ProjectRichGuide {
  projectName: string;
  featureName: string;
  whyRequired: string;
  fileToEdit: string;
  runCommand: string;
  testInstruction: string;
  expectedResult: string;
  timeBreakdown: string;
}

export interface BlenderRichGuide {
  chapter: string;
  toolName: string;
  simpleExplanation: string;
  learnLink: VerifiedLink;
  practiceNote: string;
  objectToCreate: string;
  independentChallenge: string;
  timeBreakdown: string;
}

export function getChapterMeta(dayNumber: number, _monthIndex: number, theme: string): ChapterMeta {
  const lower = theme.toLowerCase();

  // Month 1 chapters (Days 1–28)
  if (dayNumber <= 7) {
    const isDay1 = dayNumber === 1;
    const isDay2 = dayNumber === 2;
    const isDay3 = dayNumber === 3;
    const isDay4 = dayNumber === 4;
    const isDay5 = dayNumber === 5;
    const isDay6 = dayNumber === 6;

    const learnSection = isDay1
      ? 'Section 1–3: Introduction & First Steps (text lesson — no invented video timestamps)'
      : isDay2
        ? 'Section 3.1.1–3.1.2: Numbers, Strings & Types (text lesson)'
        : isDay3
          ? 'Section 4.1: if Statements & Guard Clauses (text lesson)'
          : isDay4
            ? 'Section 4.2–4.5: for Statements, range() & Loop Control (text lesson)'
            : isDay5
              ? 'Section 4.7–4.9: Defining Functions & Arguments (text lesson)'
              : isDay6
                ? 'Section 3.1.2: Text & String Methods (text lesson)'
                : 'Week 1 Review: Python Introduction & Control Flow recap';

    const learnUrl =
      isDay3 || isDay4 || isDay5
        ? 'https://docs.python.org/3/tutorial/controlflow.html'
        : 'https://docs.python.org/3/tutorial/introduction.html';

    return {
      chapter: isDay1 || isDay2 ? 'Python Fundamentals' : isDay3 || isDay4 ? 'Control Flow & Decisions' : isDay5 ? 'Functions & Scope' : isDay6 ? 'Strings & Text Parsing' : 'Week 1 Consolidation',
      learn: {
        title: isDay1 ? 'Official Python Tutorial + W3Schools Python' : 'Official Python Tutorial',
        section: learnSection,
        url: isDay1 ? 'https://www.w3schools.com/python/' : learnUrl,
        timeLabel: '25 min',
        costNote: 'Free — official text tutorial (no paid tier required).',
      },
      practice: {
        title: 'Exercism Python Track',
        section: isDay1 ? 'Concept exercise: "Hello World" or "Guido\'s Gorgeous Lasagna" intro' : 'Complete 1 matching beginner exercise in Python',
        url: 'https://exercism.org/tracks/python',
        timeLabel: '25 min',
        costNote: 'Free — requires a free account to submit.',
      },
      realWorldUse: 'Every Python backend service starts with clean variables, input validation, loops, and small testable functions.',
      timeBreakdown: '25m learn & theory · 30m follow-along code · 25m independent practice · 10m 3-question check',
    };
  }

  if (dayNumber <= 14) {
    return {
      chapter: 'Collections & Data Structures',
      learn: {
        title: 'Python Data Structures Tutorial',
        section: lower.includes('dict') ? 'Section 5.5: Dictionaries' : lower.includes('set') ? 'Section 5.4: Sets' : lower.includes('tuple') ? 'Section 5.3: Tuples & Sequences' : 'Section 5.1–5.2: Lists & Comprehensions',
        url: 'https://docs.python.org/3/tutorial/datastructures.html',
        timeLabel: '25 min',
        costNote: 'Free — official Python docs.',
      },
      practice: {
        title: 'Exercism Python Track',
        section: 'Choose 1 Lists / Dictionaries / Sets exercise matching today',
        url: 'https://exercism.org/tracks/python',
        timeLabel: '25 min',
        costNote: 'Free (no paid tier required).',
      },
      realWorldUse: 'Backend APIs constantly group records with dicts, deduplicate IDs with sets, and transform results with lists.',
      timeBreakdown: '25m learn & theory · 30m follow-along code · 25m independent practice · 10m 3-question check',
    };
  }

  if (dayNumber <= 21) {
    return {
      chapter: 'Object-Oriented Python (OOP)',
      learn: {
        title: lower.includes('dataclass') ? 'Python dataclasses Official Docs' : 'Python Classes & OOP Tutorial',
        section: lower.includes('dataclass') ? 'Overview & __post_init__ section' : 'Section 9.2–9.5: Classes, Objects & Inheritance',
        url: lower.includes('dataclass') ? 'https://docs.python.org/3/library/dataclasses.html' : 'https://docs.python.org/3/tutorial/classes.html',
        timeLabel: '25 min',
        costNote: 'Free — official Python docs.',
      },
      practice: {
        title: 'Exercism Python Track',
        section: 'Pick 1 Classes / OOP modeling exercise',
        url: 'https://exercism.org/tracks/python',
        timeLabel: '25 min',
        costNote: 'Free (account needed to submit).',
      },
      realWorldUse: 'Real applications model users, expenses, orders, and services as clean classes or dataclasses with clear rules.',
      timeBreakdown: '25m learn & theory · 30m follow-along code · 25m independent practice · 10m 3-question check',
    };
  }

  if (dayNumber <= 28) {
    return {
      chapter: 'Exceptions, Files & CLI Engineering',
      learn: {
        title: lower.includes('json') ? 'Python json Module Docs' : lower.includes('exception') || lower.includes('error') ? 'Python Errors & Exceptions' : 'Python pathlib & File I/O',
        section: lower.includes('json') ? 'Basic Usage: dump / load' : lower.includes('exception') || lower.includes('error') ? 'Section 8.1–8.6: Handling & Raising Exceptions' : 'Reading & Writing Files safely with Path',
        url: lower.includes('json') ? 'https://docs.python.org/3/library/json.html' : lower.includes('exception') || lower.includes('error') ? 'https://docs.python.org/3/tutorial/errors.html' : 'https://docs.python.org/3/library/pathlib.html',
        timeLabel: '25 min',
        costNote: 'Free — official Python docs.',
      },
      practice: {
        title: 'Exercism Python Track',
        section: 'File/exception handling drill + local CLI Expense Tracker test',
        url: 'https://exercism.org/tracks/python',
        timeLabel: '25 min',
        costNote: 'Free.',
      },
      realWorldUse: 'Production tools must save files safely without corrupting data and show friendly errors instead of crashing.',
      timeBreakdown: '25m learn & theory · 30m follow-along code · 25m independent practice · 10m 3-question check',
    };
  }

  // Month 2 chapters (Days 29–56)
  if (dayNumber <= 35) {
    return {
      chapter: 'Advanced Python Patterns',
      learn: {
        title: 'Official Python Tutorial & Typing Docs',
        section: lower.includes('decorat') ? 'Real Python Primer on Decorators' : lower.includes('context') ? 'Python contextlib overview' : 'Iterators, Generators & Typing section',
        url: lower.includes('decorat') ? 'https://realpython.com/primer-on-python-decorators/' : lower.includes('context') ? 'https://docs.python.org/3/library/contextlib.html' : 'https://docs.python.org/3/library/typing.html',
        timeLabel: '25 min',
        costNote: 'Free to read online (Real Python offers optional paid membership).',
      },
      practice: {
        title: 'Exercism Python Track',
        section: '1 Medium Python exercise using clean typing/generators',
        url: 'https://exercism.org/tracks/python',
        timeLabel: '25 min',
        costNote: 'Free.',
      },
      realWorldUse: 'FastAPI, Pytest, and SQLAlchemy rely heavily on decorators, context managers, type hints, and generators.',
      timeBreakdown: '25m learn & theory · 30m follow-along code · 25m independent practice · 10m 3-question check',
    };
  }

  if (dayNumber <= 49) {
    return {
      chapter: 'SQL & PostgreSQL Database Design',
      learn: {
        title: 'PostgreSQL Official Tutorial',
        section: lower.includes('index') || lower.includes('explain') ? 'Indexes & EXPLAIN Query Plan' : lower.includes('transaction') ? 'Transactions (BEGIN / COMMIT / ROLLBACK)' : 'SQL Tutorial: Tables, Joins & Aggregates',
        url: lower.includes('index') || lower.includes('explain') ? 'https://www.postgresql.org/docs/current/using-explain.html' : lower.includes('transaction') ? 'https://www.postgresql.org/docs/current/tutorial-transactions.html' : 'https://www.postgresql.org/docs/current/tutorial.html',
        timeLabel: '25 min',
        costNote: 'Free — official PostgreSQL docs.',
      },
      practice: {
        title: dayNumber <= 42 ? 'SQLBolt Interactive SQL' : 'PostgreSQL Exercises (pgexercises)',
        section: dayNumber <= 42 ? `Complete lessons matching "${theme}" in browser` : 'Solve 2–3 matching PostgreSQL queries',
        url: dayNumber <= 42 ? 'https://sqlbolt.com/' : 'https://pgexercises.com/',
        timeLabel: '25 min',
        costNote: 'Free — browser-based SQL practice.',
      },
      realWorldUse: 'Almost every real backend stores users, orders, and inventory inside a relational database like PostgreSQL.',
      timeBreakdown: '25m learn & theory · 30m follow-along SQL · 25m independent queries · 10m 3-question check',
    };
  }

  if (dayNumber <= 56) {
    return {
      chapter: 'Git, HTTP & REST API Foundations',
      learn: {
        title: lower.includes('git') ? 'Pro Git Book (Free)' : 'MDN Web Docs — HTTP Overview',
        section: lower.includes('git') ? 'Branching, Pull Requests & Review workflow' : 'HTTP Methods, Status Codes & REST design',
        url: lower.includes('git') ? 'https://git-scm.com/book/en/v2' : 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview',
        timeLabel: '25 min',
        costNote: 'Free — official open docs.',
      },
      practice: {
        title: 'Local Git Repo + HTTP Request Check',
        section: 'Run `git` branch/PR flow or test HTTP endpoints locally',
        url: 'https://docs.github.com/en/pull-requests',
        timeLabel: '25 min',
        costNote: 'Free on GitHub Free Tier.',
      },
      realWorldUse: 'Understanding HTTP verbs, status codes, and clean Git pull requests is daily life for every software engineer.',
      timeBreakdown: '25m learn & theory · 30m follow-along drill · 25m independent practice · 10m 3-question check',
    };
  }

  // Month 3 chapters (Days 57–87)
  if (dayNumber <= 87) {
    const isSecurity = lower.includes('jwt') || lower.includes('auth') || lower.includes('rbac') || lower.includes('security') || lower.includes('password');
    const isDb = lower.includes('sqlalchemy') || lower.includes('alembic') || lower.includes('migration') || lower.includes('postgres');
    return {
      chapter: isSecurity ? 'Authentication, JWT & API Security' : isDb ? 'FastAPI + SQLAlchemy & Migrations' : 'FastAPI & REST API Engineering',
      learn: {
        title: isSecurity ? 'FastAPI Security Tutorial' : isDb ? 'FastAPI SQL Databases Guide' : 'FastAPI Official Tutorial',
        section: isSecurity ? 'OAuth2 Password + JWT Bearer flow' : isDb ? 'Sessions, ORM Models & Migrations' : `Topic matching "${theme}"`,
        url: isSecurity ? 'https://fastapi.tiangolo.com/tutorial/security/' : isDb ? 'https://fastapi.tiangolo.com/tutorial/sql-databases/' : 'https://fastapi.tiangolo.com/tutorial/',
        timeLabel: '25 min',
        costNote: 'Free — official FastAPI docs.',
      },
      practice: {
        title: 'Local FastAPI Swagger UI (/docs)',
        section: 'Build today’s endpoint locally and test 200/400/401/403/404 cases',
        url: 'https://fastapi.tiangolo.com/tutorial/',
        timeLabel: '25 min',
        costNote: 'Free (runs locally on your laptop).',
      },
      realWorldUse: 'FastAPI powers fast, validated, self-documented production APIs for web apps, mobile apps, and AI backends.',
      timeBreakdown: '25m learn & theory · 30m follow-along endpoint · 25m independent test · 10m 3-question check',
    };
  }

  // Month 4 chapters (Days 88–117)
  if (dayNumber <= 94) {
    return {
      chapter: 'Automated Testing with Pytest',
      learn: {
        title: 'Pytest Official Documentation',
        section: 'Get Started, Fixtures & Parametrize sections',
        url: 'https://docs.pytest.org/en/stable/',
        timeLabel: '25 min',
        costNote: 'Free — official docs.',
      },
      practice: {
        title: 'Local Pytest Test Suite',
        section: 'Run `pytest -v` and add 2–3 isolated edge-case assertions',
        url: 'https://fastapi.tiangolo.com/tutorial/testing/',
        timeLabel: '25 min',
        costNote: 'Free.',
      },
      realWorldUse: 'Automated tests let you change code confidently without breaking login, payments, or customer data.',
      timeBreakdown: '25m learn & theory · 30m write tests · 25m edge-case tests · 10m 3-question check',
    };
  }

  if (dayNumber <= 101) {
    return {
      chapter: 'Docker & Docker Compose',
      learn: {
        title: 'Docker Getting Started Guide',
        section: lower.includes('compose') ? 'Multi-container Compose guide' : 'Build & Run a Container Image',
        url: lower.includes('compose') ? 'https://docs.docker.com/compose/' : 'https://docs.docker.com/get-started/',
        timeLabel: '25 min',
        costNote: 'Free for personal/learning use.',
      },
      practice: {
        title: 'Local Docker Engine / Compose',
        section: 'Build image, inspect logs, verify clean startup & healthcheck',
        url: 'https://docs.docker.com/get-started/',
        timeLabel: '25 min',
        costNote: 'Free locally.',
      },
      realWorldUse: 'Docker removes "it worked on my laptop" bugs by packaging your API, Python version, and dependencies identically everywhere.',
      timeBreakdown: '25m learn & theory · 30m build/run container · 25m independent verify · 10m 3-question check',
    };
  }

  if (dayNumber <= 109) {
    return {
      chapter: 'Linux & AWS Cloud Fundamentals',
      learn: {
        title: lower.includes('linux') ? 'Linux Journey (Free Guide)' : 'AWS Skill Builder (Free Courses)',
        section: lower.includes('linux') ? 'Command Line, Permissions & Processes' : `Intro modules matching "${theme}"`,
        url: lower.includes('linux') ? 'https://linuxjourney.com/' : 'https://skillbuilder.aws/',
        timeLabel: '25 min',
        costNote: lower.includes('linux') ? 'Free open guide.' : 'Free tier courses available (some exam/lab tiers are paid).',
      },
      practice: {
        title: 'AWS Free Tier Docs / Local Linux Shell',
        section: 'Apply least-privilege checklist or practice Linux commands safely',
        url: lower.includes('linux') ? 'https://linuxjourney.com/' : 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
        timeLabel: '25 min',
        costNote: 'Free (watch billing alerts if creating live AWS resources).',
      },
      realWorldUse: 'Cloud backends run on Linux servers behind IAM security, object storage (S3), and managed databases (RDS).',
      timeBreakdown: '25m learn & theory · 30m hands-on lab/notes · 25m independent drill · 10m 3-question check',
    };
  }

  if (dayNumber <= 117) {
    return {
      chapter: 'CI/CD with GitHub Actions & Deployment',
      learn: {
        title: 'GitHub Actions Official Docs',
        section: 'Workflow syntax, jobs & PostgreSQL service container',
        url: 'https://docs.github.com/en/actions',
        timeLabel: '25 min',
        costNote: 'Free for public repos (monthly free minutes on private repos).',
      },
      practice: {
        title: 'Your GitHub Repository Actions Tab',
        section: 'Push a workflow change and verify green CI checks on a PR',
        url: 'https://docs.github.com/en/actions',
        timeLabel: '25 min',
        costNote: 'Free tier.',
      },
      realWorldUse: 'CI/CD automatically lints, tests, and ships every pull request so broken code never reaches users silently.',
      timeBreakdown: '25m learn & theory · 30m configure workflow · 25m test failing/passing run · 10m 3-question check',
    };
  }

  // Month 5 chapters (Days 118–132)
  const isAi = dayNumber <= 125;
  return {
    chapter: isAi ? 'GenAI APIs, Structured Outputs & RAG' : 'System Design, CS Core & Interviews',
    learn: {
      title: isAi ? 'Google Gemini API Docs' : 'System Design Primer (Free)',
      section: isAi ? `Structured output, tools or embeddings for "${theme}"` : `Architecture & interview walkthrough: "${theme}"`,
      url: isAi ? 'https://ai.google.dev/gemini-api/docs' : 'https://github.com/donnemartin/system-design-primer',
      timeLabel: '25 min',
      costNote: isAi ? 'Free developer tier available (rate-limited).' : 'Free open-source repository.',
    },
    practice: {
      title: isAi ? 'Local FastAPI + pgvector AI App' : 'Tech Interview Handbook (Free)',
      section: isAi ? 'Run your local `/api/v1/ask` check & inspect JSON citations' : 'Sketch design diagram & practice answering aloud',
      url: isAi ? 'https://github.com/pgvector/pgvector' : 'https://www.techinterviewhandbook.org/',
      timeLabel: '25 min',
      costNote: 'Free.',
    },
    realWorldUse: isAi
      ? 'Modern software engineers integrate LLMs safely using strict Pydantic validation, grounded RAG citations, and evaluation sets.'
      : 'System Design, DBMS, OS, and networking prepare you to pass backend interviews and reason clearly about real scale.',
    timeBreakdown: '25m learn & theory · 30m build/sketch · 25m independent test · 10m 3-question check',
  };
}

/** Provides a genuine, concise, runnable example code snippet matched to the exact day/topic. */
export function getStarterCodeExample(dayNumber: number, theme: string, fileName: string): string {
  const lower = theme.toLowerCase();

  if (dayNumber === 1) {
    return `# ${fileName} — Day 1: Variables and print()
name = "Guru"
age = 20
college = "My College"

print("Name:", name)
print("Age:", age)
print("College:", college)`;
  }
  if (dayNumber === 2) {
    return `# ${fileName} — Day 2: Exact money math with Decimal
from decimal import Decimal

price_a = Decimal("10.10")
price_b = Decimal("20.20")
total = price_a + price_b

print(f"Float surprise: {0.1 + 0.2}")
print(f"Clean Decimal total: ₹{total:.2f}")`;
  }
  if (dayNumber === 3) {
    return `# ${fileName} — Day 3: Guard clause + clean if/elif/else
def check_budget(spent: float, limit: float) -> str:
    if limit <= 0:
        return "Limit must be positive."
    if spent > limit:
        return "Over budget!"
    if spent >= limit * 0.8:
        return "Getting close (80%+)."
    return "Safe!"

print(check_budget(500, 1000))
print(check_budget(900, 1000))`;
  }
  if (dayNumber === 4) {
    return `# ${fileName} — Loops with enumerate()
expenses = [("Food", 150), ("Travel", 80), ("Books", 300)]
total = 0

for index, (category, amount) in enumerate(expenses, start=1):
    total += amount
    print(f"{index}. {category}: ₹{amount} (running: ₹{total})")`;
  }
  if (dayNumber === 5) {
    return `# ${fileName} — Pure function with clean signature
def total_expenses(amounts: list[float]) -> float:
    return sum(amounts)

print("Total:", total_expenses([120, 80, 250]))`;
  }
  if (dayNumber === 6) {
    return `# ${fileName} — Cleaning & normalizing user text
raw = "   Food   "
clean = raw.strip().casefold()
print("Normalized:", clean)`;
  }
  if (dayNumber === 7) {
    return `# ${fileName} — Week 1 self-check helper
def is_valid_amount(value: float) -> bool:
    return value > 0

for test_val in [100, 0, -25]:
    print(test_val, "->", is_valid_amount(test_val))`;
  }
  if (dayNumber === 28) {
    return `# Month 1 Release v1.0.0 — Final CLI check
# Run from your expense-tracker-cli folder:
# python -m expense_tracker add 150 food "Lunch"
# python -m expense_tracker list
# pytest -v`;
  }
  if (dayNumber === 56) {
    return `-- Month 2 Final Check: Atomic Order Transaction (PostgreSQL)
BEGIN;
UPDATE products SET stock = stock - 2 WHERE id = 1 AND stock >= 2;
INSERT INTO orders (user_id, total_amount) VALUES (1, 500.00);
COMMIT;`;
  }
  if (dayNumber === 87) {
    return `# Month 3 Release Check: FastAPI Protected Endpoint
from fastapi import Depends, HTTPException

# Example ownership guard:
def check_owner(record_owner_id: int, current_user_id: int):
    if record_owner_id != current_user_id:
        raise HTTPException(status_code=403, detail="Forbidden")`;
  }
  if (dayNumber === 117) {
    return `# Month 4 Release Check: CI & Backup Verification
# 1) Run test suite:    pytest --cov=app
# 2) Build container:   docker compose up --build -d
# 3) Verify backup:     pg_dump "$DB_URL" > backup.sql`;
  }
  if (dayNumber === 132) {
    return `# Day 132 Final Showcase — Evaluation Summary Check
def compute_hit_rate(hits: int, total: int) -> float:
    return round((hits / total) * 100, 1) if total else 0.0

print("RAG Hit@3 (%):", compute_hit_rate(8, 10))`;
  }

  // Topic-aware concise starter snippets for all other days
  if (dayNumber >= 36 && dayNumber <= 49) {
    return `-- ${fileName} — PostgreSQL starter query for: ${theme}
SELECT category, COUNT(*) AS items, SUM(amount) AS total
FROM expenses
GROUP BY category
ORDER BY total DESC;`;
  }
  if (lower.includes('class') || lower.includes('oop') || lower.includes('dataclass')) {
    return `# ${fileName} — OOP starter model
from dataclasses import dataclass

@dataclass
class Item:
    name: str
    amount: float

sample = Item("Notebook", 120.0)
print(sample)`;
  }
  if (lower.includes('dict') || lower.includes('hash') || lower.includes('counter')) {
    return `# ${fileName} — Dictionary grouping starter
totals: dict[str, int] = {}
for cat, amt in [("Food", 100), ("Travel", 50), ("Food", 75)]:
    totals[cat] = totals.get(cat, 0) + amt
print(totals)`;
  }
  if (lower.includes('fastapi') || lower.includes('pydantic') || lower.includes('endpoint') || lower.includes('api')) {
    return `# ${fileName} — FastAPI route starter
from fastapi import FastAPI

app = FastAPI()

@app.get("/health")
def health():
    return {"status": "ok"}`;
  }
  if (lower.includes('pytest') || lower.includes('test')) {
    return `# ${fileName} — Pytest Arrange-Act-Assert starter
def test_sample_addition():
    # Arrange
    a, b = 2, 3
    # Act
    result = a + b
    # Assert
    assert result == 5`;
  }
  if (lower.includes('docker') || lower.includes('compose')) {
    return `# ${fileName} — Minimal Dockerfile pattern
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`;
  }
  if (lower.includes('exception') || lower.includes('error') || lower.includes('file') || lower.includes('json')) {
    return `# ${fileName} — Safe error handling starter
try:
    amount = float("abc")
except ValueError as exc:
    print("Invalid number entered:", exc)`;
  }
  if (lower.includes('generator') || lower.includes('iterat')) {
    return `# ${fileName} — Memory-friendly generator starter
def countdown(n: int):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(3)))`;
  }
  if (dayNumber >= 118 && dayNumber <= 125) {
    return `# ${fileName} — Structured AI output schema (Pydantic)
from pydantic import BaseModel

class GroundedAnswer(BaseModel):
    answer: str
    citations: list[str]
    confidence: str`;
  }
  if (dayNumber >= 126) {
    return `# ${fileName} — Quick complexity / interview note check
# Topic: ${theme}
# Draw: Client -> API -> Cache/DB
# State: 1 bottleneck, 1 tradeoff, 1 failure recovery plan.`;
  }
  return `# ${fileName} — Practice starter for Day ${dayNumber}
def main() -> None:
    topic = "${theme.replace(/"/g, "'")}"
    print(f"Day {${dayNumber}} focus:", topic)

if __name__ == "__main__":
    main()`;
}

/** Guarantees 3 clear plain-English understanding questions for every Python lesson. */
export function getThreeUnderstandingQuestions(plan: DayPlan): string[] {
  const base = [...plan.revisionQuestions];
  const extras = [
    `In one simple sentence, what problem does "${plan.subtopics[0] ?? plan.theme}" solve?`,
    'What is one mistake a beginner might make with today’s topic, and how do you avoid it?',
    'Where would this concept actually show up inside your current monthly project?',
  ];
  for (const q of extras) {
    if (base.length >= 3) break;
    if (!base.includes(q)) base.push(q);
  }
  return base.slice(0, 3);
}

export function getDsaWorkedGuide(dayNumber: number, item: DSAPracticeItem): DSAWorkedGuide {
  const p = item.pattern.toLowerCase();
  let workedExample =
    'Input: [2, 4, 6] → Trace each step on paper, write down what variable changes each loop, then confirm your output matches the problem statement.';
  let complexity = 'Typical target: O(n) time, O(1)–O(n) space (verify with your own code).';
  let simpleExplanation = `Today you practise **${item.pattern}**: break the problem into one small repeatable rule instead of guessing random loops.`;

  if (p.includes('array')) {
    workedExample = 'Example: nums = [1, 2, 1]. Walk through once, read each item by index, and build the result [1, 2, 1, 1, 2, 1].';
    complexity = 'Time: O(n) (visit every item once) · Space: O(n) for the output array.';
    simpleExplanation = 'Arrays (Python lists) store items side by side in order. Accessing `nums[i]` by position is instant (`O(1)`).';
  } else if (p.includes('prefix')) {
    workedExample = 'Example: nums = [1, 2, 3, 4]. Keep running = 0 → step 1: 1 → step 2: 3 → step 3: 6 → step 4: 10. Output: [1, 3, 6, 10].';
    complexity = 'Time: O(n) · Space: O(1) extra (excluding output list).';
    simpleExplanation = 'A prefix sum remembers the running total so you never re-add earlier numbers again and again.';
  } else if (p.includes('hash set') || p.includes('set')) {
    workedExample = 'Example: nums = [1, 2, 3, 1]. Start seen = set(). Add 1, 2, 3. On the second 1, it is already in `seen` → return True!';
    complexity = 'Time: O(n) · Space: O(n) for the set.';
    simpleExplanation = 'A Hash Set gives near-instant (`O(1)`) "have I seen this before?" checks.';
  } else if (p.includes('hash')) {
    workedExample = 'Example: nums = [2, 7, 11], target = 9. Save {2: 0}. At 7, check if (9 - 7 = 2) is in dict → YES! Return [0, 1].';
    complexity = 'Time: O(n) · Space: O(n) for the dictionary.';
    simpleExplanation = 'A Hash Map (Python dict) trades a tiny bit of memory for instant key → value lookup.';
  } else if (p.includes('two pointer')) {
    workedExample = 'Example: "racecar". Place `left` at start (r) and `right` at end (r). Match! Move both inward until they cross.';
    complexity = 'Time: O(n) · Space: O(1) extra.';
    simpleExplanation = 'Two pointers move through a list together (opposite ends or slow/fast) to avoid slow nested loops.';
  } else if (p.includes('sliding')) {
    workedExample = 'Example: k = 2, nums = [1, 3, 2, 6]. Window [1,3]=4 → slide right by dropping 1 and adding 2 → [3,2]=5 → [2,6]=8.';
    complexity = 'Time: O(n) · Space: O(1)–O(k).';
    simpleExplanation = 'Sliding window updates a running group by adding the new right item and removing the old left item.';
  } else if (p.includes('stack')) {
    workedExample = 'Example: "()[]". Push `(` → see `)` matches top, pop! Push `[` → see `]` matches top, pop! Empty stack → Valid.';
    complexity = 'Time: O(n) · Space: O(n).';
    simpleExplanation = 'A stack works like a stack of plates: Last In, First Out (`append` and `pop`).';
  } else if (p.includes('binary search')) {
    workedExample = 'Example: [1, 3, 5, 7, 9], target = 7. Check middle (5). Since 7 > 5, discard left half and search [7, 9].';
    complexity = 'Time: O(log n) · Space: O(1).';
    simpleExplanation = 'Binary search cuts a sorted list in half on every step so finding 1 item in a million takes ~20 checks.';
  } else if (p.includes('dp') || p.includes('dynamic')) {
    workedExample = 'Define the smallest base case first (n = 0, n = 1), then write how answer(i) builds from earlier saved answers.';
    complexity = 'Time: O(n) or O(n·m) · Space: optimize after working version.';
    simpleExplanation = 'Dynamic Programming saves answers to small subproblems so you never compute the exact same work twice.';
  }

  return {
    chapter: `DSA Pattern: ${item.pattern}`,
    simpleExplanation,
    workedExample,
    complexity,
    learnLink: {
      title: 'NeetCode Roadmap (Free Pattern Order)',
      section: `Find "${item.pattern}" group before coding`,
      url: 'https://neetcode.io/roadmap',
      timeLabel: '10 min',
      costNote: 'Free roadmap & concept guide.',
    },
    practiceLink: {
      title: `${item.title} (${item.difficulty})`,
      section: dayNumber <= 7 ? 'Free problem — attempt 20 min before hints' : 'Solve in Python & log in DSA Tracker',
      url: item.url,
      timeLabel: '35 min',
      costNote: 'Free problemset (LeetCode has optional paid Premium).',
    },
    problemCount: '1 focused problem today (quality & understanding > rushing 5).',
    independentChallenge: 'Close your browser solution, re-write the function from memory on a blank file, and test empty + 1-item inputs.',
    timeBreakdown: '10m learn pattern · 35m solve problem · 10m independent re-write · 5m complexity note',
  };
}

export function getProjectRichGuide(plan: DayPlan, projectTitle: string, fileNameHint: string): ProjectRichGuide {
  const monthRunMap: Record<number, { run: string; test: string; feature: string }> = {
    1: {
      run: 'python -m expense_tracker',
      test: 'Run `python` with 1 normal input and 1 invalid input (negative amount or blank category).',
      feature: `CLI Expense Tracker — Day ${plan.dayNumber} slice`,
    },
    2: {
      run: 'psql -d inventory_db -f sql/schema.sql',
      test: 'Run 2 sample SQL queries (normal row + edge case like 0 stock) and inspect rows returned.',
      feature: `Inventory & Order DB — Day ${plan.dayNumber} slice`,
    },
    3: {
      run: 'uvicorn app.main:app --reload',
      test: 'Open http://127.0.0.1:8000/docs and test both a valid 200/201 response and an invalid 400/401/403/404 response.',
      feature: `Production REST API — Day ${plan.dayNumber} slice`,
    },
    4: {
      run: 'pytest -v  (or: docker compose up --build)',
      test: 'Confirm every test turns green locally (and check container/CI logs have zero errors).',
      feature: `Tested & Deployed Backend — Day ${plan.dayNumber} slice`,
    },
    5: {
      run: 'uvicorn app.main:app --reload',
      test: 'Send 1 supported question (expect citation) and 1 out-of-scope question (expect honest refusal).',
      feature: `AI Knowledge Assistant — Day ${plan.dayNumber} slice`,
    },
  };
  const info = monthRunMap[plan.monthIndex] ?? monthRunMap[1];

  return {
    projectName: projectTitle,
    featureName: info.feature,
    whyRequired: `Builds one real working piece of **${projectTitle}** so your portfolio grows every single day instead of staying theoretical.`,
    fileToEdit: fileNameHint,
    runCommand: info.run,
    testInstruction: info.test,
    expectedResult: 'The new feature runs cleanly without breaking yesterday’s code and produces predictable output.',
    timeBreakdown: '10m plan today’s slice · 35m build code · 10m test feature · 5m prepare commit',
  };
}

export function getBlenderRichGuide(plan: DayPlan, blenderFile: string): BlenderRichGuide {
  const lower = plan.blenderDrill.task.toLowerCase();
  let toolName = '3D Viewport & Basic Controls';
  if (lower.includes('edit mode') || lower.includes('extrude') || lower.includes('bevel')) toolName = 'Edit Mode (Extrude E, Inset I, Bevel Ctrl+B)';
  else if (lower.includes('modifier') || lower.includes('mirror') || lower.includes('array')) toolName = 'Non-destructive Modifiers (Mirror, Array, Solidify)';
  else if (lower.includes('material') || lower.includes('bsdf') || lower.includes('shader')) toolName = 'Principled BSDF Shader Nodes';
  else if (lower.includes('uv')) toolName = 'UV Unwrapping & Seams';
  else if (lower.includes('light') || lower.includes('hdri') || lower.includes('cycles')) toolName = 'Lighting & Cycles Render';
  else if (lower.includes('camera') || lower.includes('depth of field')) toolName = 'Camera Framing & Depth of Field';
  else if (lower.includes('armature') || lower.includes('rig') || lower.includes('ik')) toolName = 'Armatures, Bones & Inverse Kinematics (IK)';
  else if (lower.includes('animation') || lower.includes('graph editor') || lower.includes('pose')) toolName = 'Keyframes & Graph Editor Animation';
  else if (lower.includes('render') || lower.includes('compositor') || lower.includes('vse')) toolName = 'Compositor & Video Sequence Export';

  return {
    chapter: plan.blenderDrill.phase,
    toolName,
    simpleExplanation: `This tool lets you shape, shade, light, or animate objects cleanly in Blender without destroying earlier work.`,
    learnLink: {
      title: 'Blender Official Tutorials Hub',
      section: `Beginner fundamentals & manual matching "${toolName}"`,
      url: 'https://www.blender.org/support/tutorials/',
      timeLabel: '10 min',
      costNote: 'Free — official Blender Foundation tutorials & docs.',
    },
    practiceNote: `Open Blender locally and save your progress as \`${blenderFile}\`.`,
    objectToCreate: plan.blenderDrill.deliverable,
    independentChallenge: 'Orbit around your scene from 2 angles and make 1 small creative improvement (proportion, spacing, or lighting) without copying a tutorial.',
    timeBreakdown: '10m learn tool · 25m follow-along build · 10m independent tweak',
  };
}
