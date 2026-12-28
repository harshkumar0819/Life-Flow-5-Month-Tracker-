/**
 * Unique, beginner-friendly, runnable/practical starter examples for all 53 days
 * that previously hit the generic `print(f"Day {n} focus:", topic)` fallback.
 *
 * Each snippet includes short plain-English comments covering:
 * what it does, why it matters, how to run it, expected output, and one tweak to try.
 */
export const DAY_STARTER_EXAMPLES: Record<number, string> = {
  8: `# Day 8 — Lists, Slicing & Comprehensions
# Run: python day08_lists.py
expenses = [120, 45, 300, 80, 210]
expenses.append(95)                # add to end: O(1)
big = [x for x in expenses if x >= 100]  # list comprehension filter
print("First:", expenses[0], "Last:", expenses[-1])
print("Top 3 slice:", expenses[:3])
print("Expenses >= 100:", big)
# Expected: First: 120 Last: 95 | Top 3 slice: [120, 45, 300] | >= 100: [120, 300, 210]
# Try: filter expenses < 100 into a new list named small.`,

  9: `# Day 9 — Tuples, Unpacking & Immutability
# Run: python day09_tuples.py
def expense_stats(amounts: list[int]) -> tuple[int, float, int]:
    return sum(amounts), sum(amounts) / len(amounts), max(amounts)

total, avg, highest = expense_stats([100, 250, 150])  # tuple unpacking
monthly_totals = {(2027, 1): total}  # tuples work as dict keys!
print(f"Total={total}, Avg={avg:.1f}, Max={highest}")
print("Jan 2027:", monthly_totals[(2027, 1)])
# Expected: Total=500, Avg=166.7, Max=250 | Jan 2027: 500
# Try: return min(amounts) as a 4th value and unpack it.`,

  11: `# Day 11 — Sets & Fast Membership Algebra
# Run: python day11_sets.py
jan_cats = {"food", "travel", "books"}
feb_cats = {"food", "rent", "books"}
print("Both months:", jan_cats & feb_cats)       # intersection
print("All seen:", jan_cats | feb_cats)          # union
print("Only Feb:", feb_cats - jan_cats)          # difference
# Expected: Both: {'food','books'} | Only Feb: {'rent'}
# Try: print categories unique to ONLY one month using ^.`,

  12: `# Day 12 — Two Pointers Pattern
# Run: python day12_two_pointers.py
def is_palindrome(text: str) -> bool:
    clean = [ch.lower() for ch in text if ch.isalnum()]
    left, right = 0, len(clean) - 1
    while left < right:
        if clean[left] != clean[right]:
            return False
        left += 1
        right -= 1
    return True

print(is_palindrome("A man, a plan, a canal: Panama"))  # True
print(is_palindrome("python"))                          # False
# Try: add a print inside the loop to watch left and right meet.`,

  13: `# Day 13 — Fixed Sliding Window (7-day / k-day rolling average)
# Run: python day13_window.py
def max_window_sum(nums: list[int], k: int) -> int:
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]  # slide: add right, drop left
        best = max(best, window)
    return best

print("Best 3-day spend:", max_window_sum([100, 200, 50, 300, 150], 3))
# Expected: Best 3-day spend: 550 (200 + 50 + 300)
# Try: change k to 2 and verify by hand.`,

  14: `# Day 14 — Week 2 Review: Frequency Dictionary Check
# Run: python day14_review.py
def is_anagram(a: str, b: str) -> bool:
    if len(a) != len(b):
        return False
    counts: dict[str, int] = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        counts[ch] = counts.get(ch, 0) - 1
        if counts[ch] < 0:
            return False
    return True

print(is_anagram("listen", "silent"), is_anagram("cat", "rat"))
# Expected: True False
# Try: rewrite using collections.Counter and compare readability.`,

  17: `# Day 17 — Binary Search (Classic O(log n))
# Run: python day17_binary_search.py
def binary_search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

print(binary_search([1, 3, 5, 7, 9], 7), binary_search([1, 3, 5, 7, 9], 4))
# Expected: 3 -1
# Try: test with an empty list [] and a 1-item list [7].`,

  18: `# Day 18 — Multi-Key Stable Sorting with key=
# Run: python day18_sorting.py
expenses = [
    ("Food", 120),
    ("Travel", 300),
    ("Food", 450),
    ("Books", 250),
]
# Sort alphabetically by category, then highest amount first
ordered = sorted(expenses, key=lambda item: (item[0], -item[1]))
for cat, amt in ordered:
    print(f"{cat:<8} ₹{amt}")
# Expected: Books 250, Food 450, Food 120, Travel 300
# Try: sort purely by amount ascending.`,

  23: `# Day 23 — Safe CSV Writing & Reading (newline="" rule!)
# Run: python day23_csv.py
import csv
from pathlib import Path

out = Path("sample_expenses.csv")
rows = [{"date": "2027-01-23", "category": "Food", "note": "Tea, bun"}]
with out.open("w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["date", "category", "note"])
    writer.writeheader()
    writer.writerows(rows)

with out.open("r", newline="", encoding="utf-8") as f:
    print(list(csv.DictReader(f)))
# Expected: [{'date': '2027-01-23', 'category': 'Food', 'note': 'Tea, bun'}]
# Try: add a second row with quotes inside the note.`,

  24: `# Day 24 — CLI Subcommands with argparse
# Run: python day24_cli.py add 150 food
import argparse

parser = argparse.ArgumentParser(description="Expense Tracker CLI")
sub = parser.add_subparsers(dest="cmd", required=True)
add_p = sub.add_parser("add", help="Add a new expense")
add_p.add_argument("amount", type=float)
add_p.add_argument("category")

args = parser.parse_args()
print(f"Command={args.cmd}, amount={args.amount}, category={args.category}")
# Try: add a second subcommand named "list" with optional --category.`,

  25: `# Day 25 — Structured Logging (better than print!)
# Run: python day25_logging.py
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s",
)
logging.info("Loaded %d expenses", 5)
logging.warning("Budget reached 85%%")
logging.error("Could not parse invalid amount")
# Expected: 3 timestamped log lines showing INFO, WARNING, ERROR.
# Try: change level=logging.WARNING and observe INFO disappears.`,

  26: `# Day 26 — Type Hints & Simple Unit Checks
# Run: python day26_checks.py
from decimal import Decimal

def apply_tax(amount: Decimal, rate: Decimal) -> Decimal:
    return (amount * (Decimal("1") + rate)).quantize(Decimal("0.01"))

assert apply_tax(Decimal("100.00"), Decimal("0.05")) == Decimal("105.00")
assert apply_tax(Decimal("0.00"), Decimal("0.18")) == Decimal("0.00")
print("All starter assertions passed!")
# Try: add one assertion for rate Decimal("0.10").`,

  27: `# Day 27 — Monthly Budget Threshold Check (README Polish)
# Run: python day27_budget.py
def budget_alert(spent: float, limit: float) -> str:
    pct = (spent / limit) * 100
    if pct >= 100:
        return f"ALERT: Over budget ({pct:.0f}%)"
    if pct >= 80:
        return f"WARN: Approaching limit ({pct:.0f}%)"
    return f"OK: {pct:.0f}% used"

for amt in [400, 850, 1200]:
    print(amt, "->", budget_alert(amt, 1000))
# Expected: OK 40% | WARN 85% | ALERT 120%
# Try: raise limit <= 0 guard returning ValueError.`,

  32: `# Day 32 — Custom Context Manager (contextlib)
# Run: python day32_context.py
from contextlib import contextmanager
import time

@contextmanager
def timer(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        ms = (time.perf_counter() - start) * 1000
        print(f"{label}: {ms:.2f} ms")

with timer("Sum 100k numbers"):
    _ = sum(range(100_000))
# Expected: Sum 100k numbers: ~1-5 ms
# Try: raise an error inside the with-block and confirm timing still prints!`,

  33: `# Day 33 — StrEnum & Legal Order Transitions
# Run: python day33_enums.py
from enum import StrEnum

class OrderStatus(StrEnum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    CANCELLED = "cancelled"

ALLOWED = {
    OrderStatus.PENDING: {OrderStatus.CONFIRMED, OrderStatus.CANCELLED},
    OrderStatus.CONFIRMED: {OrderStatus.SHIPPED, OrderStatus.CANCELLED},
    OrderStatus.SHIPPED: set(),
    OrderStatus.CANCELLED: set(),
}
print("Can ship after confirmed?", OrderStatus.SHIPPED in ALLOWED[OrderStatus.CONFIRMED])
print("Can ship after cancelled?", OrderStatus.SHIPPED in ALLOWED[OrderStatus.CANCELLED])
# Expected: True | False`,

  34: `# Day 34 — Mini Integration: Generator + Decorator + Enum
# Run: python day34_pipeline.py
from functools import wraps

def log_call(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print(f"Calling {fn.__name__}...")
        return fn(*args, **kwargs)
    return wrapper

@log_call
def high_value(items: list[int], minimum: int):
    return (x for x in items if x >= minimum)  # lazy generator

print(list(high_value([20, 150, 80, 300], 100)))
# Expected: Calling high_value... | [150, 300]`,

  35: `# Day 35 — Week 5 Recall Check (Decorators preserve __name__)
# Run: python day35_recall.py
from functools import wraps

def tag(fn):
    @wraps(fn)
    def inner(*args, **kwargs):
        return fn(*args, **kwargs)
    return inner

@tag
def greet(name: str) -> str:
    return f"Hello, {name}!"

print(greet("Guru"), "| function name:", greet.__name__)
# Expected: Hello, Guru! | function name: greet`,

  50: `# Day 50 — HTTP Request/Response Inspection (curl)
# Run in terminal (safe public test endpoint or local server):
curl -i https://httpbin.org/get
# Look for:
# 1) Status line: HTTP/2 200
# 2) Response headers: content-type: application/json
# 3) JSON body with your request headers echoed back
# Try: compare with curl -i https://httpbin.org/status/404`,

  53: `# Day 53 — Graph BFS Traversal (Queue)
# Run: python day53_bfs.py
from collections import deque

def bfs(graph: dict[str, list[str]], start: str) -> list[str]:
    visited, order, q = {start}, [], deque([start])
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in graph.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                q.append(nxt)
    return order

sample = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}
print("BFS order:", bfs(sample, "A"))
# Expected: BFS order: ['A', 'B', 'C', 'D']`,

  54: `# Day 54 — Topological Sort (Task Dependencies · Kahn's Algorithm)
# Run: python day54_topo.py
from collections import deque

# Edge u -> v means u must happen before v
tasks = ["design", "code", "test", "deploy"]
edges = [("design", "code"), ("code", "test"), ("test", "deploy")]
indeg = {t: 0 for t in tasks}
adj = {t: [] for t in tasks}
for u, v in edges:
    adj[u].append(v)
    indeg[v] += 1

q = deque([t for t in tasks if indeg[t] == 0])
order = []
while q:
    cur = q.popleft()
    order.append(cur)
    for nxt in adj[cur]:
        indeg[nxt] -= 1
        if indeg[nxt] == 0:
            q.append(nxt)
print("Valid build order:", order)
# Expected: ['design', 'code', 'test', 'deploy']`,

  58: `# Day 58 — FastAPI Path & Query Validation
from fastapi import FastAPI, Query

app = FastAPI()

@app.get("/api/v1/products")
def list_products(
    category: str | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    return {"category": category, "limit": limit, "offset": offset}
# Run: uvicorn day58_params:app --reload
# Try: open /docs and pass limit=999 → FastAPI returns 422 automatically!`,

  61: `# Day 61 — Layered Architecture Sketch (Router -> Service -> Repo)
# Router stays thin: delegates business checks to Service!
class ProductService:
    def __init__(self, repo):
        self.repo = repo

    def get_in_stock(self, product_id: int):
        item = self.repo.get_by_id(product_id)
        if not item:
            raise LookupError("Product not found")
        if item["stock"] <= 0:
            raise ValueError("Out of stock")
        return item
# Why: makes unit testing business logic instant without booting HTTP!`,

  62: `# Day 62 — Quick Curl Verification Against Local FastAPI Sprint
# Run while uvicorn app.main:app --reload is running:
curl -s http://127.0.0.1:8000/health
curl -s "http://127.0.0.1:8000/api/v1/products?limit=10"
curl -s -X POST http://127.0.0.1:8000/api/v1/products \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Notebook","price":120.0,"stock":10}'`,

  65: `# Day 65 — FastAPI Dependency Injection with Depends()
from fastapi import Depends, FastAPI

app = FastAPI()

def get_settings() -> dict[str, str]:
    return {"app_name": "Commerce API", "env": "dev"}

@app.get("/info")
def info(settings: dict[str, str] = Depends(get_settings)):
    return settings
# Why: in tests you can swap get_settings via app.dependency_overrides!`,

  66: `# Day 66 — SQLAlchemy 2.0 ORM Model (Mapped style)
from decimal import Decimal
from sqlalchemy import Numeric, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Product(Base):
    __tablename__ = "products"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
# Notice Numeric(10,2) instead of Float for exact money storage!`,

  67: `# Day 67 — Safe DB Session Dependency (Always Closes!)
from sqlalchemy.orm import Session, sessionmaker

# SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
def get_db(SessionLocal: sessionmaker[Session]):
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()  # prevents leaked connections even on errors!`,

  68: `# Day 68 — Alembic Database Migrations Workflow
# Run inside your FastAPI project folder:
alembic revision --autogenerate -m "create products table"
# Always inspect the generated file under alembic/versions/ before running!
alembic upgrade head
# Verify rollback works safely on local dev DB:
alembic downgrade -1
alembic upgrade head`,

  69: `UPDATE products
SET stock = stock - :qty
WHERE id = :product_id AND stock >= :qty
RETURNING id, stock;`,

  70: `# Day 70 — Binary Tree DFS Inorder Traversal (Week 10 Review)
# Run: python day70_tree.py
class Node:
    def __init__(self, val: int, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def inorder(root: Node | None) -> list[int]:
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)

tree = Node(2, Node(1), Node(3))
print("Inorder (sorted for BST):", inorder(tree))
# Expected: [1, 2, 3]`,

  72: `# Day 72 — Inspecting JWT Structure (Header.Payload.Signature)
# Run: python day72_jwt_parts.py
import base64, json

# Sample unsigned demo structure ONLY (never hardcode real tokens!)
demo_payload = {"sub": "user-42", "role": "customer", "exp": 1800000000}
encoded = base64.urlsafe_b64encode(json.dumps(demo_payload).encode()).decode().rstrip("=")
print("Encoded payload (readable by anyone!):", encoded)
print("Lesson: NEVER put passwords or secrets inside a JWT payload.")`,

  75: `# Day 75 — FastAPI Protected Route Pattern
from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

bearer = HTTPBearer()
app = FastAPI()

def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    if not creds.credentials.startswith("demo-"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    return creds.credentials.removeprefix("demo-")

@app.get("/me")
def me(user_id: str = Depends(get_current_user)):
    return {"user_id": user_id}`,

  76: `# Day 76 — RBAC & BOLA/IDOR Ownership Check
from fastapi import HTTPException, status

def require_order_access(order_owner_id: int, current_user_id: int, role: str) -> None:
    if role == "admin":
        return
    if order_owner_id != current_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this order.",
        )
# Why: prevents User B from guessing /orders/101 belonging to User A!`,

  77: `# Day 77 — Week 11 Security Check: 401 vs 403
# Test these 3 cases in Swagger UI (/docs):
# 1) No Authorization header          -> expect 401 Unauthorized
# 2) Valid token, wrong user's order  -> expect 403 Forbidden (or 404)
# 3) Valid token, own order           -> expect 200 OK
curl -i http://127.0.0.1:8000/api/v1/orders/1`,

  78: `# Day 78 — Refresh Token Hashing (Never store raw refresh tokens!)
# Run: python day78_hash_token.py
import hashlib, secrets

raw_refresh = secrets.token_urlsafe(32)
token_hash = hashlib.sha256(raw_refresh.encode()).hexdigest()
print("Send to user (once):", raw_refresh[:12] + "...")
print("Store ONLY hash in DB:", token_hash[:16] + "...")
# If DB leaks, attacker cannot replay raw refresh tokens!`,

  79: `# Day 79 — Safe CORS & Security Headers Middleware (FastAPI)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # explicit allow-list, NOT "*" with creds!
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)`,

  81: `# Day 81 — FastAPI BackgroundTasks & Lifespan Events
from contextlib import asynccontextmanager
from fastapi import BackgroundTasks, FastAPI

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("Startup: DB pool ready")
    yield
    print("Shutdown: releasing resources cleanly")

app = FastAPI(lifespan=lifespan)

def send_receipt(email: str) -> None:
    print(f"Sending receipt email to {email}")

@app.post("/notify")
def notify(email: str, bg: BackgroundTasks):
    bg.add_task(send_receipt, email)
    return {"queued": True}`,

  84: `# Day 84 — Refactor Checklist: Catching Code Smells
# Run inside your backend project terminal:
# 1) Check unused imports & style:
ruff check app/ tests/
# 2) Verify strict function length & remove dead code:
#    Ask: Does every function do ONE clear job?
# 3) Re-run tests after EVERY small refactor step:
pytest -q`,

  99: `# Day 99 — 12-Factor Env Config with Pydantic Settings
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str
    jwt_secret_key: str
    environment: str = "dev"

    model_config = {"env_file": ".env", "extra": "ignore"}

# Missing required env var fails FAST on startup instead of crashing later!
# settings = Settings()`,

  101: `# Day 101 — Week 14 Clean-Clone Container Verification
# Test reproducibility just like a teammate or CI runner:
git clone <your-repo-url> temp-check && cd temp-check
cp .env.example .env
docker compose up --build -d
curl -f http://127.0.0.1:8000/health
docker compose down -v`,

  102: `# Day 102 — Linux Shell, Pipes & Text Power Tools
# Practice in Git Bash / WSL / Linux terminal:
pwd                        # current folder path
ls -la                     # list files including hidden .env
grep -rn "TODO" src/       # search recursively across code
cat app.log | grep "ERROR" | wc -l   # count error lines with pipes`,

  103: `# Day 103 — Linux Permissions & Process Inspection
chmod 600 ~/.ssh/id_ed25519   # owner read/write ONLY (required for SSH keys)
ls -l ~/.ssh/                 # verify -rw-------
ps aux | grep uvicorn         # inspect running Python API processes
df -h && free -h              # check disk space and RAM usage`,

  104: `# Day 104 — SSH Keys, Ports & Nginx Reverse Proxy Snippet
# Test which local port your app listens on:
ss -tulpn | grep 8000
# Minimal Nginx reverse-proxy block forwarding HTTPS -> FastAPI:
# location / {
#     proxy_pass http://127.0.0.1:8000;
#     proxy_set_header Host $host;
#     proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
# }`,

  105: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::my-app-uploads-bucket/*"
    }
  ]
}`,

  106: `# Day 106 — AWS S3 Presigned Upload Concept (boto3 pattern)
# Keep S3 buckets PRIVATE; generate short-lived presigned URLs on backend:
# import boto3
# s3 = boto3.client("s3")
# url = s3.generate_presigned_url(
#     "get_object",
#     Params={"Bucket": "my-private-bucket", "Key": "receipts/123.pdf"},
#     ExpiresIn=300,  # expires in 5 minutes
# )`,

  107: `# Day 107 — AWS RDS Security Checklist (Zero Public Exposure)
# Verify these 4 items in AWS Console before connecting:
# 1) Public access: NO (keep RDS inside private subnet!)
# 2) Security Group inbound rule: port 5432 ONLY from API Security Group
# 3) Automated backups: enabled (7-day retention)
# 4) SSL enforced: ?sslmode=require in DATABASE_URL`,

  108: `# Day 108 — Week 15 Cloud & Linux Recall Commands
# Run each check without looking at notes:
echo "1) Show current disk & RAM:" && df -h | head -n 2
echo "2) Check SSH key perms:" && ls -la ~/.ssh 2>/dev/null || echo "No ~/.ssh yet"
echo "3) Verify zero secrets tracked in Git:" && git ls-files .env*`,

  109: `# Day 109 — EC2 Live Deployment Smoke Checks
# Run after deploying container/service to EC2:
curl -I http://<your-ec2-ip>:8000/health     # confirm HTTP 200
docker ps                                     # confirm container Up (healthy)
docker logs --tail 30 api                     # confirm zero startup tracebacks
# Remember: enable AWS Billing Alert ($1-$5) so free tier never surprises you!`,

  110: `name: CI
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: pytest -q`,

  112: `name: Build Image
on:
  push:
    branches: [main]
jobs:
  docker-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build production image
        run: docker build -t commerce-api:\${{ github.sha }} .`,

  113: `# Day 113 — PostgreSQL Backup & Restore Drill (Verify It Works!)
# 1) Create backup file:
pg_dump "$DATABASE_URL" > backup_day113.sql
# 2) Restore into a FRESH temporary database:
psql "$RESTORE_TEST_URL" < backup_day113.sql
# 3) Confirm identical row counts:
psql "$RESTORE_TEST_URL" -c "SELECT COUNT(*) FROM orders;"`,

  114: `# Day 114 — Security Audit Commands
# Run inside your backend repository:
git status                         # confirm .env is NOT staged
pip-audit                          # check known Python package CVEs (optional)
ruff check app/                    # catch unused vars / risky patterns
grep -rn "SECRET\|PASSWORD" app/   # ensure zero hardcoded secrets`,

  115: `# Day 115 — Smoke Check & Latency Timing Loop
# Verify 5 consecutive health probes return 200 quickly:
for i in 1 2 3 4 5; do
  curl -s -o /dev/null -w "Probe $i: HTTP %{http_code} in %{time_total}s\n" \\
    http://127.0.0.1:8000/health
done
# Rollback rehearsal: know the exact git tag / previous image SHA to restore!`,

  116: `# Day 116 — Timed Coding Screen Warmup (45 min solo)
# Rules: 1) Repeat problem aloud 2) State brute force + optimal Big-O
#        3) Trace 1 tiny example & 1 edge case BEFORE typing code!
def two_sum_timed(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, val in enumerate(nums):
        need = target - val
        if need in seen:
            return [seen[need], i]
        seen[val] = i
    return []

print(two_sum_timed([2, 7, 11, 15], 9))  # Expected: [0, 1]`,
};
