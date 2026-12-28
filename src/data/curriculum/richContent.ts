import { DayPlan, DSAPracticeItem } from '../../types/journal';
import { getDailyPracticeQuestions } from './practiceQuestions';
import { DAY_STARTER_EXAMPLES } from './starterExamples';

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
  revisionNote?: string;
  stretchChallenge?: string;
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
        section: isSecurity ? 'OAuth2 Password + JWT Bearer flow' : isDb ? 'Sessions, ORM Models & Migrations' : lower.includes('pydantic') || lower.includes('body') ? 'Request Body & Validation section' : lower.includes('param') ? 'Path & Query Parameters section' : lower.includes('cors') ? 'CORS Middleware section' : `Guide section: ${theme}`,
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
        title: lower.includes('linux') ? 'Linux Journey (Free Guide)' : lower.includes('s3') ? 'AWS S3 User Guide' : lower.includes('rds') ? 'AWS RDS User Guide' : lower.includes('ec2') ? 'AWS EC2 User Guide' : 'AWS IAM User Guide',
        section: lower.includes('linux') ? 'Command Line, Permissions & Processes' : lower.includes('s3') ? 'Buckets, Block Public Access & Presigned URLs' : lower.includes('rds') ? 'Managed PostgreSQL, Backups & Security Groups' : lower.includes('ec2') ? 'Free-Tier Ubuntu Launch & Security Groups' : 'Users, Roles, Policies & Least Privilege',
        url: lower.includes('linux') ? 'https://linuxjourney.com/' : lower.includes('s3') ? 'https://docs.aws.amazon.com/s3/' : lower.includes('rds') ? 'https://docs.aws.amazon.com/rds/' : lower.includes('ec2') ? 'https://docs.aws.amazon.com/ec2/' : 'https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html',
        timeLabel: '25 min',
        costNote: lower.includes('linux') ? 'Free open guide.' : 'Free official AWS documentation.',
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
  const specific = DAY_STARTER_EXAMPLES[dayNumber];
  if (specific) return specific;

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

/** Returns 3 unique, topic-specific understanding questions for every day (zero generic filler). */
export function getThreeUnderstandingQuestions(plan: DayPlan): string[] {
  const curated = getDailyPracticeQuestions(plan.dayNumber);
  if (curated.length >= 3) {
    return curated.slice(0, 3).map((item) => item.q);
  }
  return plan.revisionQuestions.slice(0, 3);
}

export function getDsaWorkedGuide(dayNumber: number, item: DSAPracticeItem, totalToday = 1): DSAWorkedGuide {
  const p = item.pattern.toLowerCase();
  const isRevision =
    item.title.toLowerCase().includes('revision') || p.includes('revision');
  let workedExample =
    'Input: [2, 4, 6] → Trace each step on paper, write down what variable changes each loop, then confirm your output matches the problem statement.';
  let complexity = 'Typical target: O(n) time, O(1)–O(n) space (verify with your own code).';
  let simpleExplanation = `Today you practise **${item.pattern}**: break the problem into one small repeatable rule instead of guessing random loops.`;

  if (p.includes('arithmetic')) {
    workedExample =
      'Example: a = 4, b = 6, c = 8. First read/store numbers (`int()` or `float()`), compute total = a + b + c = 18, average = total / 3 = 6.0, then print both clearly.';
    simpleExplanation =
      'Basic arithmetic & I/O teaches the 3 core steps of almost every program: take input → calculate with variables → print a clear output.';
    complexity = 'Time: O(1) (fixed steps) · Space: O(1).';
  } else if (p.includes('loops & conditionals') || p.includes('conditional')) {
    if (p.includes('loops')) {
      workedExample =
        'FizzBuzz trace for n = 1..5: 1→"1", 2→"2", 3→"Fizz" (divisible by 3), 4→"4", 5→"Buzz" (divisible by 5). Check divisible by BOTH 3 and 5 (`% 15 == 0`) FIRST so 15 prints "FizzBuzz"!';
      simpleExplanation =
        'Loops repeat work for every number from 1 to n; conditionals (`if / elif / else`) decide what to output for each case. Always check the strictest rule first.';
      complexity = 'Time: O(n) (one pass 1..n) · Space: O(n) for the output list (or O(1) if printing).';
    } else {
      workedExample =
        'Example: n = 3 → odd → print "Weird". n = 4 → even and between 2..5 → print "Not Weird". Test every branch boundary (2, 5, 6, 20, 21)!';
      simpleExplanation =
        'Conditionals let your program make decisions like a traffic signal. Write the clearest condition first and double-check boundary numbers (`<=` vs `<`).';
      complexity = 'Time: O(1) · Space: O(1).';
    }
  } else if (p.includes('functions & loops')) {
    workedExample =
      'Sum of digits for n = 247: start total = 0. Take last digit `247 % 10 = 7` (total=7), shrink `247 // 10 = 24` → `4` (total=11) → `2` (total=13). Return 13.';
    simpleExplanation =
      'Wrapping a loop inside a clean function lets you reuse the logic for any input without rewriting code. Use `% 10` to peel off the last digit and `// 10` to drop it.';
    complexity = 'Time: O(d) where d = number of digits · Space: O(1).';
  } else if (p.includes('string framing') || p.includes('strings')) {
    if (p.includes('framing') || item.title.toLowerCase().includes('encode')) {
      workedExample =
        'Encode `["hi", "a#b"]` using length-prefix framing → `"2#hi3#a#b"`. Decode reads the number before `#` (2), then takes EXACTLY 2 characters (`"hi"`), even if the string itself contains `#`!';
      simpleExplanation =
        'Joining words with a plain comma breaks when a word itself contains a comma. Prefixing each word with its exact length + `#` makes decoding 100% unambiguous.';
      complexity = 'Time: O(total characters) · Space: O(total characters).';
    } else {
      workedExample =
        'Length of Last Word on `"  fly me  to  moon  "`: call `.strip()` to remove outer spaces, `.split()` to get `["fly", "me", "to", "moon"]`, then return `len(words[-1])` → `4`.';
      simpleExplanation =
        'Strings are sequences of characters. Built-in helpers like `.strip()` and `.split()` (or scanning backwards from the end) handle extra spaces cleanly.';
      complexity = 'Time: O(n) · Space: O(n) with `.split()` (or O(1) scanning from the right).';
    }
  } else if (p.includes('linked list')) {
    workedExample =
      'Reverse `1 → 2 → 3 → None`: keep `prev = None`, `curr = 1`. Each step save `nxt = curr.next`, flip `curr.next = prev`, then shift `prev = curr`, `curr = nxt`. Result: `3 → 2 → 1 → None`.';
    simpleExplanation =
      'A linked list is a chain of nodes where each node holds a value and a `.next` arrow. Always save `curr.next` in a temporary variable BEFORE re-pointing arrows so you never lose the rest of the list!';
    complexity = 'Time: O(n) · Space: O(1) iterative.';
  } else if (p.includes('fast/slow')) {
    workedExample =
      'Tortoise & Hare on `1 → 2 → 3 → 4 → 5`: `slow` moves 1 step, `fast` moves 2 steps. When `fast` reaches the end, `slow` is at the middle (`3`). If there is a cycle, `fast` laps and meets `slow`!';
    simpleExplanation =
      'Fast/Slow pointers use two runners moving at 2× and 1× speed through a linked list — finding the middle or detecting loops without extra memory.';
    complexity = 'Time: O(n) · Space: O(1).';
  } else if (p.includes('kadane')) {
    workedExample =
      'Max Subarray on `[-2, 1, -3, 4, -1, 2, 1]`: keep `cur` and `best`. At each `x`, decide: extend previous sum (`cur + x`) or start fresh at `x`? `cur = max(x, cur + x)` gives best = `6` (`[4, -1, 2, 1]`).';
    simpleExplanation =
      'Kadane’s rule says: if the running sum before today is negative, carrying it forward only hurts you — drop it and start fresh at the current number!';
    complexity = 'Time: O(n) · Space: O(1).';
  } else if (p.includes('expand center')) {
    workedExample =
      'On `"babad"`: treat each index (odd length, `l=r=i`) and each gap (even length, `l=i, r=i+1`) as a center and expand outward while `s[l] == s[r]`. Center `a` expands to `"bab"` (length 3).';
    simpleExplanation =
      'Every palindrome mirrors around its middle. Expanding outward from every possible center is simpler and faster than checking every substring from scratch.';
    complexity = 'Time: O(n²) · Space: O(1) extra.';
  } else if (p.includes('trie')) {
    workedExample =
      'Insert `"cat"` and `"car"`: root → `c` → `a` splits into `t` (end=True) and `r` (end=True). Searching prefix `"ca"` walks just 2 steps instead of checking every word in a list!';
    simpleExplanation =
      'A Trie (prefix tree) shares common starting letters like branches on a tree — making autocomplete and prefix checks super fast.';
    complexity = 'Time: O(L) per insert/search (L = word length) · Space: O(total characters stored).';
  } else if (p.includes('union-find') || p.includes('dsu')) {
    workedExample =
      'Edges `(1,2)`, `(2,3)`, `(1,3)`: union(1,2) puts them in one group, union(2,3) joins 3 to that group. When `(1,3)` arrives, `find(1) == find(3)` → already connected (cycle found)!';
    simpleExplanation =
      'Union-Find (also called DSU — Disjoint Set Union) tracks which items belong to the same group, with fast `find()` (with path compression) and `union()`.';
    complexity = 'Time: ~O(α(n)) (nearly O(1)) per operation · Space: O(n).';
  } else if (p.includes('dijkstra')) {
    workedExample =
      'Roads A→B (cost 10), A→C (cost 2), C→B (cost 3): min-heap pops A(0) → pushes C(2) & B(10) → pops C(2) → pushes better B(5)! Shortest A→B is `5` (not `10`).';
    simpleExplanation =
      'Dijkstra finds the cheapest path when edges have different non-negative weights. Always expand the cheapest unvisited node next using a min-heap (`heapq`).';
    complexity = 'Time: O((V + E) log V) · Space: O(V + E).';
  } else if (p.includes('sorting')) {
    if (dayNumber === 18) {
      workedExample =
        'Insertion Sort trace on [2, 4, 6, 8, 3]: save key = 3, shift 8→right, 6→right, 4→right, then insert 3 after 2 → [2, 3, 4, 6, 8].';
      simpleExplanation =
        'Insertion Sort builds a sorted left section one item at a time — just like arranging playing cards in your hand.';
    } else {
      workedExample =
        'Bubble Sort on [3, 2, 1]: pass 1 swaps adjacent pairs → [2, 1, 3]; pass 2 → [1, 2, 3]. Selection Sort picks the smallest remaining item each pass and swaps it into place.';
      simpleExplanation =
        'Bubble Sort pushes the largest value right via adjacent swaps; Selection Sort selects the minimum value each pass. Both teach loop invariants before Python’s O(n log n) Timsort.';
    }
    complexity = 'Time: O(n²) worst case (Insertion Sort is O(n) when nearly sorted) · Space: O(1) in-place.';
  } else if (p.includes('array')) {
    workedExample = 'Example: nums = [1, 2, 1]. Walk through once, read each item by index, and build the result [1, 2, 1, 1, 2, 1].';
    complexity = 'Time: O(n) (visit every item once) · Space: O(n) for the output array.';
    simpleExplanation = 'Arrays (Python lists) store items side by side in order. Accessing `nums[i]` by position is instant (`O(1)`).';
  } else if (p.includes('prefix')) {
    workedExample = 'Example: nums = [1, 2, 3, 4]. Keep running = 0 → step 1: 1 → step 2: 3 → step 3: 6 → step 4: 10. Output: [1, 3, 6, 10].';
    complexity = 'Time: O(n) · Space: O(1) extra (excluding output list).';
    simpleExplanation = 'A prefix sum remembers the running total so you never re-add earlier numbers again and again.';
  } else if (p.includes('lru') || item.title.toLowerCase().includes('lru cache')) {
    workedExample =
      'LRU Cache (capacity 2): `put(1,A)`, `put(2,B)` → order `[1, 2]`. `get(1)` touches 1 → order `[2, 1]`. `put(3,C)` evicts least-recently-used `2` → order `[1, 3]`. Use a dict + doubly linked list (or Python `OrderedDict`).';
    complexity = 'Time: O(1) for both `get` and `put` · Space: O(capacity).';
    simpleExplanation =
      'An LRU (Least Recently Used) Cache combines a Hash Map (instant lookup by key) with an ordered list (instant move-to-front and evict-oldest) so every operation stays O(1).';
  } else if (p.includes('hash set') || p.includes('set')) {
    workedExample = 'Example: nums = [1, 2, 3, 1]. Start seen = set(). Add 1, 2, 3. On the second 1, it is already in `seen` → return True!';
    complexity = 'Time: O(n) · Space: O(n) for the set.';
    simpleExplanation = 'A Hash Set gives near-instant (`O(1)`) "have I seen this before?" checks.';
  } else if (p.includes('hash') || p.includes('frequency')) {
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
  } else if (p.includes('monotonic')) {
    workedExample = 'Example: [4, 1, 2] → keep decreasing values on a stack; when a bigger value arrives, pop smaller items and record their next greater match.';
    complexity = 'Time: O(n) (each item pushed and popped at most once) · Space: O(n).';
    simpleExplanation = 'A monotonic stack keeps elements in sorted order so you find the “next warmer/bigger element” in one pass.';
  } else if (p.includes('queue')) {
    workedExample = 'Example: enqueue 1, 2, 3 → dequeue returns 1 first (First In, First Out). In Python, use `collections.deque` with `popleft()` for O(1).';
    complexity = 'Time: O(1) per enqueue/dequeue with `deque` · Space: O(n).';
    simpleExplanation = 'A queue works like a ticket line: First In, First Out (FIFO) — the foundation behind BFS.';
  } else if (p.includes('stack')) {
    workedExample = 'Example: "()[]". Push `(` → see `)` matches top, pop! Push `[` → see `]` matches top, pop! Empty stack → Valid.';
    complexity = 'Time: O(n) · Space: O(n).';
    simpleExplanation = 'A stack works like a stack of plates: Last In, First Out (`append` and `pop`).';
  } else if (p.includes('binary search')) {
    workedExample = 'Example: [1, 3, 5, 7, 9], target = 7. Check middle (5). Since 7 > 5, discard left half and search [7, 9].';
    complexity = 'Time: O(log n) · Space: O(1).';
    simpleExplanation = 'Binary search cuts a sorted list in half on every step so finding 1 item in a million takes ~20 checks.';
  } else if (p.includes('recursion') && !p.includes('tree')) {
    workedExample = 'Example: fib(4) = fib(3) + fib(2), stopping at base cases fib(0)=0 and fib(1)=1. Always write the stopping base case FIRST!';
    complexity = 'Naive recursion: O(2^n) time, O(n) call stack · With memo/cache: O(n) time.';
    simpleExplanation = 'Recursion solves a big problem by calling the same function on a smaller input until it hits a clear base case.';
  } else if (p.includes('tree bfs')) {
    workedExample = 'Example: root 1 with children [2, 3]. Queue starts [1] → pop 1, push 2 & 3 → pop level [2, 3]. Output: [[1], [2, 3]].';
    complexity = 'Time: O(n) · Space: O(w) where w is widest tree level.';
    simpleExplanation = 'Tree BFS visits nodes level by level using a FIFO queue (`collections.deque`).';
  } else if (p.includes('tree') || p.includes('bst')) {
    workedExample = '3 DFS orders on Node(2, left=1, right=3): Preorder (Root-L-R) [2,1,3] · Inorder (L-Root-R) [1,2,3] (sorted for BST!) · Postorder (L-R-Root) [1,3,2].';
    complexity = 'Time: O(n) · Space: O(h) recursion stack (h = height).';
    simpleExplanation = 'Tree DFS uses recursion (preorder, inorder, or postorder). In a BST, left < root < right so inorder yields sorted order.';
  } else if (p.includes('bfs') || p.includes('dfs') || p.includes('graph') || p.includes('topo')) {
    workedExample = 'Example: start at node A, mark `visited.add(A)`, then explore neighbors (Queue for BFS shortest path; recursion/Stack for DFS connected components).';
    complexity = 'Time: O(V + E) · Space: O(V).';
    simpleExplanation = 'Graph BFS explores layer-by-layer (shortest unweighted path); Graph DFS dives deep along one path first. Always track `visited`!';
  } else if (p.includes('heap')) {
    workedExample = 'Example: push [3, 1, 5] into Python `heapq` (min-heap). `heap[0]` is always 1 (smallest) in O(1), push/pop in O(log k).';
    complexity = 'Time: O(n log k) · Space: O(k).';
    simpleExplanation = 'A heap lets you fetch the smallest (or largest, using negated values) item quickly without re-sorting everything.';
  } else if (p.includes('greedy')) {
    workedExample = 'Example: Lemonade Change — always give back a $10 + $5 before three $5 bills because smaller bills are more flexible later.';
    complexity = 'Time: O(n) or O(n log n) after sorting · Space: O(1).';
    simpleExplanation = 'Greedy makes the best local choice right now at each step without backtracking.';
  } else if (p.includes('dp') || p.includes('dynamic')) {
    workedExample = 'Climbing Stairs: ways(1)=1, ways(2)=2, ways(n)=ways(n-1)+ways(n-2). Save earlier answers in variables or a list so you compute each step once.';
    complexity = 'Time: O(n) or O(n·m) · Space: O(n) (often optimizable to O(1)).';
    simpleExplanation = 'Dynamic Programming saves answers to small subproblems (memoization or tabulation) so you never compute the exact same work twice.';
  } else if (p.includes('backtracking')) {
    workedExample = 'Choose → Explore → Undo: for subsets of [1, 2], try including 1, recurse, then pop 1 and try skipping 1.';
    complexity = 'Time: exponential (O(2^n) or O(n!)) · Space: O(n) recursion depth.';
    simpleExplanation = 'Backtracking tries every possible choice recursively and undoes the choice after returning.';
  } else if (p.includes('interval')) {
    workedExample = 'Sort intervals by start time: [1,3] and [2,6] overlap because 2 ≤ 3 → merge to [1,6].';
    complexity = 'Time: O(n log n) for sorting · Space: O(n).';
    simpleExplanation = 'Almost every interval problem starts by sorting by start (or end) time, then checking adjacent overlaps.';
  } else if (p.includes('cache') || p.includes('design')) {
    workedExample =
      'LRU Cache (capacity 2): `put(1,A)`, `put(2,B)` → order `[1, 2]`. `get(1)` touches 1 → order `[2, 1]`. `put(3,C)` evicts least-recently-used `2` → order `[1, 3]`. Use a dict + doubly linked list (or Python `OrderedDict`).';
    complexity = 'Time: O(1) for both `get` and `put` · Space: O(capacity).';
    simpleExplanation =
      'An LRU (Least Recently Used) Cache combines a Hash Map (instant lookup by key) with an ordered list (instant move-to-front and evict-oldest) so every operation stays O(1).';
  } else if (p.includes('personal recap')) {
    workedExample =
      'Pick 1 problem you struggled with in Month 1–2 (for example `Two Sum`, `Valid Parentheses`, or `LRU Cache`). Write the brute force first, then your clean optimal Python version with 2 edge-case tests.';
    complexity = 'State your exact time and space Big-O clearly before running your tests.';
    simpleExplanation =
      'Today is your graduation check: proving how much calmer, clearer, and more independent you are compared to Day 1!';
  }

  const stretchByDay: Record<number, string> = {
    90: 'Optional Stretch Challenge (Hard): Once comfortable with Sliding Window, attempt LeetCode 239 — Sliding Window Maximum (Monotonic Deque, https://leetcode.com/problems/sliding-window-maximum/).',
    91: 'Optional Stretch Challenge (Hard): After solving Two Sum II cleanly, attempt LeetCode 42 — Trapping Rain Water (Two Pointers, https://leetcode.com/problems/trapping-rain-water/).',
    101: 'Optional Stretch Challenge (Hard): After Shortest Path in Binary Matrix, explore LeetCode 127 — Word Ladder (BFS Shortest Path, https://leetcode.com/problems/word-ladder/).',
    113: 'Optional Stretch Challenge (Hard): After Kth Largest Element in an Array, explore LeetCode 295 — Find Median from Data Stream (Two Heaps, https://leetcode.com/problems/find-median-from-data-stream/).',
  };

  const revisionNote = isRevision
    ? `**Revision — Solve Cold:** Close previous solutions and notes. Revise the **${item.pattern.replace(/^revision\s*·\s*/i, '')}** pattern from scratch. Expected improvement: solve cleanly without hints, hit target complexity (${complexity}), catch edge cases (empty, 1-item, duplicates), and aim to finish faster than your first attempt.`
    : undefined;

  return {
    chapter: `DSA Pattern: ${item.pattern}`,
    simpleExplanation,
    workedExample,
    complexity,
    learnLink: {
      title: 'NeetCode Roadmap (Free Pattern Order)',
      section: `Find "${item.pattern.replace(/^revision\s*·\s*/i, '')}" group before coding`,
      url: 'https://neetcode.io/roadmap',
      timeLabel: '10 min',
      costNote: 'Free roadmap & concept guide.',
    },
    practiceLink: {
      title: `${item.title} (${item.difficulty})`,
      section: isRevision
        ? 'Revision — Solve Cold without opening old code or hints'
        : dayNumber <= 7
          ? 'Free problem — attempt 20 min before hints'
          : 'Solve in Python & log in DSA Tracker',
      url: item.url,
      timeLabel: totalToday > 1 ? '25–35 min' : '35 min',
      costNote: 'Free problemset (optional paid tiers exist on external platforms).',
    },
    problemCount:
      totalToday > 1
        ? `1 warm-up + 1 main problem today (${totalToday} items — pace calmly within 60 min).`
        : '1 focused problem today (quality & understanding > rushing 5).',
    independentChallenge: isRevision
      ? 'After solving cold, explain out loud why your optimal approach beats brute force and note one improvement over your first attempt.'
      : 'Close your browser solution, re-write the function from memory on a blank file, and test empty + 1-item inputs.',
    timeBreakdown:
      totalToday > 1
        ? '10m review pattern · 15m warm-up · 25m main problem · 10m complexity & edge check'
        : '10m learn pattern · 35m solve problem · 10m independent re-write · 5m complexity note',
    revisionNote,
    stretchChallenge: stretchByDay[dayNumber],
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
