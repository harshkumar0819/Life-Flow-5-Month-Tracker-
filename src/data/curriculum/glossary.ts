export interface GlossaryEntry {
  term: string;
  simpleMeaning: string;
  whyImportant: string;
  realProjectUse: string;
}

/**
 * Plain-English explanations for core software engineering concepts across all 132 days.
 * Written for beginners: zero unexplained jargon.
 */
export const CONCEPT_GLOSSARY: GlossaryEntry[] = [
  {
    term: 'interpreter',
    simpleMeaning: 'The Python interpreter is the program on your computer that reads your `.py` code line by line and runs it.',
    whyImportant: 'Knowing how Python reads code helps you fix errors faster and understand why your program runs in order from top to bottom.',
    realProjectUse: 'Every time you run a script, test, or backend API in Python, the interpreter executes it.',
  },
  {
    term: 'virtual environment',
    simpleMeaning: 'A virtual environment (`venv`) is a private, separate folder of Python tools and packages for one single project.',
    whyImportant: 'Different projects often need different library versions; keeping them separate stops one project from breaking another.',
    realProjectUse: 'Teams use isolated environments on laptops, servers, and Docker containers so apps run the exact same way everywhere.',
  },
  {
    term: 'variable',
    simpleMeaning: 'A variable is a named label that holds a piece of data in memory, like a labelled jar holding your name or age.',
    whyImportant: 'Programs need variables to remember user input, store calculations, and update values as things happen.',
    realProjectUse: 'Shopping carts, user profiles, bank balances, and scores all live in variables while an app runs.',
  },
  {
    term: 'Decimal',
    simpleMeaning: '`Decimal` is a Python number type made for exact decimal math (unlike normal `float`, which can give tiny rounding errors like `0.30000000000000004`).',
    whyImportant: 'A one-paisa or one-cent rounding bug adds up fast when working with money.',
    realProjectUse: 'Banking apps, invoices, e-commerce checkouts, and expense trackers store prices and money carefully.',
  },
  {
    term: 'guard clause',
    simpleMeaning: 'A guard clause checks for bad input right at the top of a function and exits early instead of wrapping everything in deep `if/else` layers.',
    whyImportant: 'Flat, simple code is much easier to read, understand, and debug.',
    realProjectUse: 'API handlers reject invalid amounts, missing logins, or empty forms immediately with guard clauses.',
  },
  {
    term: 'function',
    simpleMeaning: 'A function is a small, reusable block of code with a name that does one clear job.',
    whyImportant: 'Functions stop you from copying and pasting the same code over and over.',
    realProjectUse: 'Calculating tax, sending an email, or checking a password is always written as its own clean function.',
  },
  {
    term: 'scope',
    simpleMeaning: 'Scope is the rule that decides where a variable can be seen and used (inside one function vs across the whole file).',
    whyImportant: 'Understanding scope prevents surprising bugs where changing a variable in one place accidentally breaks another.',
    realProjectUse: 'Keeping data inside local function scope makes big codebases safe for teams to edit.',
  },
  {
    term: 'dictionary',
    simpleMeaning: 'A dictionary (`dict`) stores data in `key: value` pairs, like a real phonebook where a name points straight to a number.',
    whyImportant: 'Looking up an item by key takes almost instant time (`O(1)`), even with a million items.',
    realProjectUse: 'JSON responses from web APIs, user sessions, settings, and caches all work like dictionaries.',
  },
  {
    term: 'set',
    simpleMeaning: 'A `set` is a collection that keeps only unique items (no duplicates) and lets you check membership almost instantly.',
    whyImportant: 'Checking if something exists in a huge list is slow, while checking in a set is instant.',
    realProjectUse: 'Finding unique visitors, removing duplicate tags, and checking allowed categories.',
  },
  {
    term: 'two pointers',
    simpleMeaning: 'Two pointers means keeping two index markers moving through a list (for example, one from the start and one from the end) instead of nested loops.',
    whyImportant: 'It often turns a slow `O(n²)` solution into a fast `O(n)` single pass.',
    realProjectUse: 'Checking palindromes, merging sorted data streams, and finding pairs in sorted lists.',
  },
  {
    term: 'sliding window',
    simpleMeaning: 'A sliding window moves a fixed or flexible range across a list/string, updating the answer instead of recalculating from scratch every time.',
    whyImportant: 'It avoids wasting work on overlapping items and makes sequence problems fast.',
    realProjectUse: 'Calculating 7-day rolling averages, rate limiters, and streaming log analysis.',
  },
  {
    term: 'class',
    simpleMeaning: 'A class is a blueprint for creating objects that bundle related data and actions together (like an `Expense` with amount, category, and validation).',
    whyImportant: 'Classes let you model real-world things cleanly so your code matches the problem you are solving.',
    realProjectUse: 'User accounts, orders, database models, and API schemas are almost always built with classes.',
  },
  {
    term: 'dataclass',
    simpleMeaning: 'A `@dataclass` is a Python shortcut that creates clean data-holding classes without forcing you to write repetitive boilerplate code.',
    whyImportant: 'Less boilerplate means fewer typos and easier reading.',
    realProjectUse: 'Passing structured settings, events, or domain records between functions.',
  },
  {
    term: 'binary search',
    simpleMeaning: 'Binary search finds an item in a sorted list by repeatedly cutting the search area in half — just like guessing a page in the middle of a book.',
    whyImportant: 'Instead of checking 1,000,000 items one by one, binary search needs only ~20 checks.',
    realProjectUse: 'Database indexes, Git bisect, autocomplete ranges, and finding timestamps in logs.',
  },
  {
    term: 'exception',
    simpleMeaning: 'An exception is Python’s way of announcing that something went wrong (like bad input or a missing file) so your program can handle it gracefully.',
    whyImportant: 'Without handling exceptions, one small mistake crashes your whole app with a scary error message.',
    realProjectUse: 'Showing friendly error messages when a file is missing, a network call fails, or a user enters invalid data.',
  },
  {
    term: 'JSON',
    simpleMeaning: 'JSON is a simple, human-readable text format (`{"key": "value"}`) used to save data and send messages between apps.',
    whyImportant: 'Almost every website, mobile app, and backend API talks in JSON.',
    realProjectUse: 'Saving local app files, config files, and REST API request/response bodies.',
  },
  {
    term: 'CSV',
    simpleMeaning: 'CSV (Comma-Separated Values) is a plain table saved as text where each line is a row and commas separate columns.',
    whyImportant: 'Anyone can open a CSV in Excel or Google Sheets without special tools.',
    realProjectUse: 'Exporting bank statements, expense reports, and importing product catalogs.',
  },
  {
    term: 'logging',
    simpleMeaning: 'Logging writes structured status messages (INFO, WARNING, ERROR) with timestamps instead of messy temporary `print()` lines.',
    whyImportant: 'When a real app fails at 2 AM, logs tell you exactly what happened and when.',
    realProjectUse: 'Production servers, cloud apps, and debugging background jobs.',
  },
  {
    term: 'generator',
    simpleMeaning: 'A generator produces items one at a time using `yield` instead of building one giant list in memory all at once.',
    whyImportant: 'It saves huge amounts of RAM when processing large files or data streams.',
    realProjectUse: 'Reading multi-gigabyte log files, batch imports, and streaming API responses.',
  },
  {
    term: 'decorator',
    simpleMeaning: 'A decorator wraps an existing function to add extra behavior (like timing, login checks, or retries) without rewriting the function itself.',
    whyImportant: 'It keeps repeated cross-cutting logic in one clean place.',
    realProjectUse: 'FastAPI routes (`@app.get`), Pytest fixtures, caching, and permission checks.',
  },
  {
    term: 'SQL',
    simpleMeaning: 'SQL (Structured Query Language) is the language you use to ask a relational database to store, filter, update, and combine data in tables.',
    whyImportant: 'Almost every serious backend job expects fluent SQL.',
    realProjectUse: 'Storing users, orders, payments, messages, and running business reports.',
  },
  {
    term: 'JOIN',
    simpleMeaning: 'A SQL `JOIN` connects rows from two related tables (for example, matching each order to the customer who placed it).',
    whyImportant: 'Keeping data split into clean tables stops duplication, and JOINs bring it back together safely.',
    realProjectUse: 'Order receipts, social feeds, student-course rosters, and analytics.',
  },
  {
    term: 'normalization',
    simpleMeaning: 'Normalization organizes database tables so the same fact is stored in only one place, avoiding inconsistent or duplicate data.',
    whyImportant: 'If a supplier changes their phone number, you update one row instead of 500.',
    realProjectUse: 'Clean production schemas for inventory, banking, and booking systems.',
  },
  {
    term: 'index',
    simpleMeaning: 'A database index works like the index at the back of a textbook — it lets PostgreSQL jump straight to matching rows instead of scanning the entire table.',
    whyImportant: 'Queries that take seconds can drop to milliseconds with the right index.',
    realProjectUse: 'Fast user login lookup by email, order history per customer, and search filters.',
  },
  {
    term: 'transaction',
    simpleMeaning: 'A transaction groups several database changes into one “all or nothing” unit — either every step succeeds, or none are saved.',
    whyImportant: 'It stops half-finished updates from corrupting data when an error happens midway.',
    realProjectUse: 'Transferring money, placing multi-item orders, and deducting inventory stock.',
  },
  {
    term: 'Git',
    simpleMeaning: 'Git is a history tracker for your code that lets you save snapshots (commits), try ideas safely on branches, and undo mistakes.',
    whyImportant: 'Every software team collaborates through Git and GitHub.',
    realProjectUse: 'Version control, code reviews via Pull Requests, and automated deployments.',
  },
  {
    term: 'HTTP',
    simpleMeaning: 'HTTP is the standard rulebook browsers, mobile apps, and servers use to send requests and receive responses over the internet.',
    whyImportant: 'Understanding HTTP makes APIs, status codes, headers, and debugging feel obvious instead of magical.',
    realProjectUse: 'Loading web pages, calling REST APIs, logins, and file uploads.',
  },
  {
    term: 'REST',
    simpleMeaning: 'REST is a clean, predictable style for designing web APIs around resource URLs (like `/products` and `/orders`) and HTTP methods (GET, POST, PATCH, DELETE).',
    whyImportant: 'Any frontend, mobile app, or partner can understand a REST API quickly.',
    realProjectUse: 'Nearly all backend services powering web and mobile apps.',
  },
  {
    term: 'FastAPI',
    simpleMeaning: 'FastAPI is a modern Python framework for building fast web APIs with automatic input validation and interactive docs (`/docs`).',
    whyImportant: 'It is one of the most popular Python backend frameworks for APIs and AI services today.',
    realProjectUse: 'Production REST APIs, microservices, and GenAI/RAG backend servers.',
  },
  {
    term: 'Pydantic',
    simpleMeaning: 'Pydantic checks that incoming and outgoing data matches the exact types and rules you expect before your code touches it.',
    whyImportant: 'It stops bad or missing data from sneaking deep into your database or crashing your app.',
    realProjectUse: 'FastAPI request/response validation, app settings, and structured AI outputs.',
  },
  {
    term: 'SQLAlchemy',
    simpleMeaning: 'SQLAlchemy is a Python library (ORM) that lets you talk to PostgreSQL using clean Python classes and safe parameterized queries.',
    whyImportant: 'It reduces repetitive SQL boilerplate while still letting you stay in full control of database performance.',
    realProjectUse: 'Backend services connecting Python apps to PostgreSQL, MySQL, or SQLite.',
  },
  {
    term: 'Alembic',
    simpleMeaning: 'Alembic tracks changes to your database tables over time (like Git commits for your database schema).',
    whyImportant: 'You can safely add a new column in production without wiping existing user data.',
    realProjectUse: 'Every professional SQLAlchemy + PostgreSQL backend.',
  },
  {
    term: 'JWT',
    simpleMeaning: 'A JWT (JSON Web Token) is a signed digital pass your server hands to a user after login so they can prove who they are on future requests.',
    whyImportant: 'Notice it is signed, not secret-encrypted — anyone can read its text, but nobody can forge it without your server key.',
    realProjectUse: 'Mobile and web app login authentication across APIs.',
  },
  {
    term: 'RBAC',
    simpleMeaning: 'RBAC (Role-Based Access Control) decides what actions a user is allowed to do based on their role (for example, `admin` vs `customer`).',
    whyImportant: 'Being logged in does not mean a user should be able to delete everyone else’s data.',
    realProjectUse: 'Admin dashboards, company workspaces, and e-commerce management tools.',
  },
  {
    term: 'Pytest',
    simpleMeaning: 'Pytest is a Python tool that automatically runs small checks on your code to prove your features still work every time you make a change.',
    whyImportant: 'Automated tests catch bugs in seconds before real users ever see them.',
    realProjectUse: 'Running safety checks locally and inside GitHub Actions CI pipelines.',
  },
  {
    term: 'Docker',
    simpleMeaning: 'Docker packs your app, Python version, and libraries into a neat box (container) so it runs identically on your laptop and on a cloud server.',
    whyImportant: 'It permanently ends “it works on my computer but broke on the server.”',
    realProjectUse: 'Local dev databases, production deployments, and CI/CD pipelines.',
  },
  {
    term: 'Linux',
    simpleMeaning: 'Linux is the operating system running the vast majority of cloud servers, containers, and developer infrastructure around the world.',
    whyImportant: 'Even basic command-line comfort lets you inspect logs, fix permissions, and deploy confidently.',
    realProjectUse: 'AWS EC2 servers, Docker containers, and GitHub Actions runners.',
  },
  {
    term: 'AWS',
    simpleMeaning: 'AWS (Amazon Web Services) is a cloud platform where you rent servers (EC2), storage (S3), managed databases (RDS), and access controls (IAM) over the internet.',
    whyImportant: 'Knowing the core AWS services lets you take a backend app from your laptop to a real public service.',
    realProjectUse: 'Hosting production websites, APIs, uploads, and PostgreSQL databases.',
  },
  {
    term: 'CI/CD',
    simpleMeaning: 'CI/CD automatically tests, builds, and optionally deploys your code every time you push to GitHub.',
    whyImportant: 'Automation stops human forgetfulness from shipping broken code.',
    realProjectUse: 'GitHub Actions workflows checking Pull Requests and publishing Docker images.',
  },
  {
    term: 'embedding',
    simpleMeaning: 'An embedding turns a sentence or paragraph into a list of numbers representing its meaning, so similar ideas sit mathematically close together.',
    whyImportant: 'It lets apps search by *meaning*, not just exact matching keywords.',
    realProjectUse: 'Semantic note search, recommendations, and RAG AI assistants.',
  },
  {
    term: 'RAG',
    simpleMeaning: 'RAG (Retrieval-Augmented Generation) finds the most relevant snippets from *your own* documents first and hands them to an AI model so it answers accurately with sources.',
    whyImportant: 'It dramatically reduces made-up AI answers and keeps responses grounded in real data.',
    realProjectUse: 'Document Q&A bots, customer support assistants, and company knowledge search.',
  },
  {
    term: 'System Design',
    simpleMeaning: 'System Design is the art of sketching how servers, databases, caches, and queues work together reliably as users grow.',
    whyImportant: 'It helps you choose the simplest architecture that handles real traffic and failures.',
    realProjectUse: 'Planning scalable backends and answering senior/mid-level engineering interviews.',
  },
  {
    term: 'BFS',
    simpleMeaning: 'BFS (Breadth-First Search) explores a tree or graph level by level — like ripples spreading out from a pebble in water.',
    whyImportant: 'It is guaranteed to find the shortest path when every step has equal cost.',
    realProjectUse: 'Grid shortest paths, friend suggestions, and network hops.',
  },
  {
    term: 'DFS',
    simpleMeaning: 'DFS (Depth-First Search) follows one path as deep as it goes before stepping back to try another path — like walking through a maze.',
    whyImportant: 'It is simple, natural with recursion, and solves connectivity and tree structure problems cleanly.',
    realProjectUse: 'File folder traversal, cycle detection, and dependency checks.',
  },
  {
    term: 'union-find',
    simpleMeaning: 'Union-Find (also called DSU — Disjoint Set Union) is a data structure that keeps items in connected groups and quickly checks whether two items are already in the same group.',
    whyImportant: 'It detects cycles in undirected graphs and merges connected accounts almost instantly.',
    realProjectUse: 'Network connectivity, duplicate account merging, and Kruskal’s minimum spanning tree.',
  },
  {
    term: 'dijkstra',
    simpleMeaning: 'Dijkstra’s algorithm finds the cheapest shortest path from a starting point when every road/edge has a non-negative cost.',
    whyImportant: 'Plain BFS only works when every step costs the same; Dijkstra handles real weighted distances.',
    realProjectUse: 'GPS navigation, network packet routing, and delivery route planning.',
  },
  {
    term: 'kadane',
    simpleMeaning: 'Kadane’s algorithm scans a list once while keeping a running sum — dropping the old sum whenever it turns negative so you find the largest contiguous subarray sum.',
    whyImportant: 'Turns a slow nested loop into a clean single-pass O(n) solution.',
    realProjectUse: 'Finding the best streak of profit/loss days or peak signal window in logs.',
  },
  {
    term: 'mvcc',
    simpleMeaning: 'MVCC (Multi-Version Concurrency Control) lets PostgreSQL keep short-lived row versions so readers do not block writers and writers do not block readers.',
    whyImportant: 'It is how real databases stay fast and safe when many users read and write at the same time.',
    realProjectUse: 'PostgreSQL transactions, snapshots, and why `VACUUM` cleans old dead row versions.',
  },
  {
    term: 'pgvector',
    simpleMeaning: 'pgvector is a PostgreSQL extension that lets you store AI embedding vectors and search them by meaning right inside your regular SQL database.',
    whyImportant: 'You do not need a separate paid vector database just to build a clean RAG backend.',
    realProjectUse: 'Semantic document search, recommendations, and RAG knowledge assistants.',
  },
  {
    term: 'bola',
    simpleMeaning: 'BOLA (Broken Object Level Authorization) happens when an API forgets to check whether the logged-in user actually owns the specific item ID they requested.',
    whyImportant: 'It is one of the most common and dangerous real-world API security bugs.',
    realProjectUse: 'Preventing User B from reading `/orders/101` that belongs to User A (return `403 Forbidden`).',
  },
  {
    term: 'idor',
    simpleMeaning: 'IDOR (Insecure Direct Object Reference) is the everyday name for guessing another user’s ID in a URL (like `/invoices/102`) when the server skips an ownership check.',
    whyImportant: 'Checking login (`401`) alone is never enough — always verify ownership (`403`) too.',
    realProjectUse: 'Order APIs, profile downloads, and private document routes.',
  },
  {
    term: 'cors',
    simpleMeaning: 'CORS (Cross-Origin Resource Sharing) is a browser safety rule telling which frontend website addresses are allowed to call your backend API.',
    whyImportant: 'Stops untrusted websites from secretly making API requests using a user’s browser session.',
    realProjectUse: 'Allowing `http://localhost:5173` (or your deployed frontend domain) to talk to FastAPI.',
  },
  {
    term: 'wsgi',
    simpleMeaning: 'WSGI (Web Server Gateway Interface) is the older, synchronous Python standard for connecting web servers (like Gunicorn) to frameworks (like Flask/Django).',
    whyImportant: 'Understanding WSGI vs ASGI helps you pick the right server setup for FastAPI.',
    realProjectUse: 'Traditional synchronous Python web apps that handle one request per worker thread.',
  },
  {
    term: 'asgi',
    simpleMeaning: 'ASGI (Asynchronous Server Gateway Interface) is the modern Python standard that supports both async/await and normal routes, plus WebSockets.',
    whyImportant: 'FastAPI runs on ASGI servers like Uvicorn so it can wait on many network calls concurrently.',
    realProjectUse: 'FastAPI deployments behind Uvicorn/Gunicorn workers.',
  },
  {
    term: 'dto',
    simpleMeaning: 'DTO (Data Transfer Object) is a strict schema object (like a Pydantic `BaseModel`) describing the exact fields allowed in an API request or response.',
    whyImportant: 'Separating input/output DTOs stops sensitive fields like `hashed_password` from leaking.',
    realProjectUse: 'FastAPI `ProductCreate`, `ProductUpdate`, and `UserOut` Pydantic models.',
  },
  {
    term: 'cte',
    simpleMeaning: 'A CTE (Common Table Expression) uses `WITH name AS (...)` at the top of a SQL query to name a temporary result step so complex SQL reads top to bottom.',
    whyImportant: 'Much easier to read and debug than deeply nested subqueries inside `FROM`.',
    realProjectUse: 'Multi-step analytics reports, monthly revenue summaries, and ranking queries.',
  },
  {
    term: 'dag',
    simpleMeaning: 'A DAG (Directed Acyclic Graph) is a set of steps with one-way arrows showing “must happen before” and NO loops/cycles.',
    whyImportant: 'If tasks loop forever in a circle, you can never finish them in order.',
    realProjectUse: 'Database migration sequences, build pipelines, and topological sorting.',
  },
  {
    term: 'ttl',
    simpleMeaning: 'TTL (Time To Live) is the countdown timer after which a cached item automatically expires and gets refreshed from the database.',
    whyImportant: 'Prevents users from seeing stale prices or old data forever while still keeping reads fast.',
    realProjectUse: 'Redis product caches, DNS records, and temporary verification links.',
  },
  {
    term: 'gil',
    simpleMeaning: 'The GIL (Global Interpreter Lock) is a rule in standard CPython allowing only one thread to execute Python bytecode at a time inside a single process.',
    whyImportant: 'Explains why Python threads speed up I/O waiting (APIs/files), while CPU-heavy math needs multiprocessing.',
    realProjectUse: 'Choosing async/threads for web APIs vs multiple worker processes for heavy computation.',
  },
];

export function findMatchingGlossary(text: string): GlossaryEntry[] {
  const lower = text.toLowerCase();
  const matches: GlossaryEntry[] = [];
  for (const entry of CONCEPT_GLOSSARY) {
    if (lower.includes(entry.term.toLowerCase())) {
      matches.push(entry);
    }
    if (matches.length >= 3) break;
  }
  return matches;
}
