import { TopicPracticeQuestion } from './questionsPart1';

/** Topic-specific practice Q&As (3 per day) for Days 45–88. */
export const QUESTIONS_PART_2: Record<number, TopicPracticeQuestion[]> = {
  45: [
    { q: 'Why do f-string SQL queries cause SQL injection?', hint: 'Code vs user data.', answer: 'User input gets parsed as SQL syntax instead of plain data; `%s` parameter binding separates them safely.', verify: 'Pass `"abc\' OR 1=1 --"` as a `%s` parameter and confirm 0 extra rows leak.' },
    { q: 'What does `with conn:` do on exit in `psycopg 3`?', hint: 'Automatic commit or rollback.', answer: 'It commits automatically when the block finishes cleanly and rolls back if an exception occurs.', verify: 'Raise a test error inside `with conn:` and verify the insert was rolled back.' },
    { q: 'Why read `DATABASE_URL` from environment variables instead of hardcoding?', hint: 'Security & environments.', answer: 'It keeps secrets out of Git and lets the exact same code connect to dev, test, or prod databases.', verify: 'Check `git grep` shows no hardcoded passwords in `connection.py`.' },
  ],
  46: [
    { q: 'What does `RETURNING id` save you from doing?', hint: 'Extra SELECT query.', answer: 'It returns the newly generated primary key right inside the `INSERT` statement in one round-trip.', verify: 'Run `INSERT INTO orders (...) VALUES (...) RETURNING id;` in `psql`.' },
    { q: 'Why keep an append-only stock movement ledger instead of only overwriting `qty`?', hint: 'Auditability.', answer: 'Every restock, sale, and cancellation stays traceable so discrepancies can be investigated later.', verify: 'Sum all movement deltas for a product and confirm it equals `stock_qty`.' },
    { q: 'How do you restock safely if an order is cancelled?', hint: 'Same transaction.', answer: 'In one transaction: mark order `CANCELLED`, add stock back, and insert a positive movement row.', verify: 'Cancel a test order and confirm stock returns to its original value.' },
  ],
  47: [
    { q: 'When should you use `git merge` vs `git rebase`?', hint: 'Shared vs local branch.', answer: 'Use `merge` on shared branches to preserve history; use `rebase` only on your own unshared feature branch to keep history linear.', verify: 'Check `git log --oneline --graph -10` on a scratch repo.' },
    { q: 'What does `git status` tell you during a merge conflict?', hint: 'Which files need editing.', answer: 'It lists the exact conflicted files under “both modified” waiting for you to edit, `git add`, and finish committing.', verify: 'Trigger a tiny test conflict on `README.md` and run `git status`.' },
    { q: 'Why avoid rebasing `main` after teammates have pulled it?', hint: 'Rewriting shared commits.', answer: 'Rebasing changes commit hashes and breaks every teammate’s branch history.', verify: 'Confirm your team rule: never force-push or rebase `main`.' },
  ],
  48: [
    { q: 'Why does committing and later deleting `.env` still leak your key?', hint: 'Git stores full history.', answer: 'The secret remains visible inside the earlier commit forever; always rotate any accidentally committed key.', verify: 'Run `git log --stat -- .env` to verify `.env` was never committed.' },
    { q: 'What makes a Pull Request easy to review?', hint: 'Scope and context.', answer: 'Small focused diff, clear problem/solution summary, linked issue, and exact test results.', verify: 'Check your `.github/pull_request_template.md` includes those sections.' },
    { q: 'Why run `git diff --staged` right before `git commit`?', hint: 'Last safety check.', answer: 'It shows the exact lines about to be recorded so stray debug prints or keys never slip in.', verify: 'Stage a change and inspect `git diff --staged` before committing.' },
  ],
  49: [
    { q: 'Why does inorder traversal of a BST produce sorted values?', hint: 'Left < Root < Right.', answer: 'Visiting left subtree (smaller), then root, then right subtree (larger) outputs keys in ascending order.', verify: 'Trace inorder on `Node(4, Node(2, Node(1), Node(3)), Node(6))` → `[1, 2, 3, 4, 6]`.' },
    { q: 'What did `EXPLAIN ANALYZE` show before vs after adding your index?', hint: 'Seq Scan vs Index Scan.', answer: 'It reveals whether Postgres switched from scanning all rows to jumping directly via the index and actual runtime.', verify: 'Re-read your `docs/query-benchmarks.md` timing comparison.' },
    { q: 'What happens if an error fires between `BEGIN` and `COMMIT`?', hint: 'ACID Atomicity.', answer: 'The transaction rolls back all pending changes so no partial write survives.', verify: 'Explain the flow aloud in 2 sentences without notes.' },
  ],
  50: [
    { q: 'What is the difference between `PUT` and `PATCH`?', hint: 'Full replace vs partial edit.', answer: '`PUT` replaces the entire resource; `PATCH` updates only the fields provided.', verify: 'Inspect both methods inside your `docs/http-trace.md`.' },
    { q: 'What does “idempotent” mean for network retries?', hint: 'Running the same request twice.', answer: 'Repeating an idempotent request (`GET`, `PUT`, `DELETE`) yields the same server state as running it once; `POST` may create duplicates.', verify: 'Compare calling `DELETE /products/5` twice vs `POST /orders` twice.' },
    { q: 'Which header tells an API server the body is JSON?', hint: 'Check `curl -v`.', answer: '`Content-Type: application/json`.', verify: 'Run `curl -i https://httpbin.org/get` and read the response `content-type` header.' },
  ],
  51: [
    { q: 'When should an API return `409 Conflict` vs `422 Unprocessable Entity`?', hint: 'Business conflict vs schema validation.', answer: '`422` means input format/validation failed; `409` means valid data clashes with current state (like duplicate SKU or low stock).', verify: 'Map 3 errors in `docs/api-contract.md` to exact status codes.' },
    { q: 'Why avoid verbs like `/createOrder` in REST URLs?', hint: 'HTTP methods carry the verb.', answer: 'Use resource nouns like `POST /api/v1/orders` so `GET`, `POST`, `PATCH`, and `DELETE` stay consistent.', verify: 'Review every URL in `docs/api-contract.md` for clean noun paths.' },
    { q: 'What is the difference between `401 Unauthorized` and `403 Forbidden`?', hint: 'Identity vs permission.', answer: '`401` means “who are you?” (missing/invalid auth); `403` means “I know you, but you lack permission.”', verify: 'Trace an unauthenticated request vs a customer calling an admin route.' },
  ],
  52: [
    { q: 'Why can you never interpolate `ORDER BY {user_input}` directly?', hint: 'SQL injection via column name.', answer: 'SQL parameters cannot bind column names, so raw interpolation allows injection; validate against a strict allow-list dict.', verify: 'Pass `sort_by="price; DROP TABLE products"` and confirm your allow-list rejects it.' },
    { q: 'When is cursor (keyset) pagination faster than `OFFSET`?', hint: 'Deep pages like page 5,000.', answer: '`OFFSET 100000` still scans and discards 100,000 rows, while keyset (`WHERE id > :last_id LIMIT 20`) jumps via an index.', verify: 'Compare `EXPLAIN` output on `OFFSET` vs `WHERE id > 1000`.' },
    { q: 'Why cap `limit` with a maximum (e.g. `<= 100`)?', hint: 'Protect DB & memory.', answer: 'It stops a client from requesting 1,000,000 rows in one HTTP call and exhausting RAM.', verify: 'Test requesting `limit=5000` in your contract validator.' },
  ],
  53: [
    { q: 'Why mark nodes visited when pushing to the BFS queue instead of when popping?', hint: 'Avoid duplicate queue entries.', answer: 'Marking on enqueue prevents the same neighbor from being pushed multiple times and wasting time/RAM.', verify: 'Trace a diamond graph `A→B, A→C, B→D, C→D` and check `D` is queued only once.' },
    { q: 'What is the time complexity of BFS on `V` vertices and `E` edges?', hint: 'Visit each node & edge.', answer: 'O(V + E) using an adjacency list and visited set.', verify: 'Count queue pushes and edge checks on a 4-node graph.' },
    { q: 'When should you prefer BFS over DFS?', hint: 'Unweighted shortest path.', answer: 'When finding the fewest-hops shortest path in an unweighted graph because BFS explores layer by layer.', verify: 'Trace finding shortest route from `A` to `D` in `sample`.' },
  ],
  54: [
    { q: 'How does Kahn’s algorithm detect a cycle?', hint: 'Compare processed count vs total nodes.', answer: 'Nodes inside a cycle never reach `indegree == 0`, so `len(order) < len(tasks)`.', verify: 'Add a reverse edge `("deploy", "design")` to Day 54’s snippet and check `len(order)`.' },
    { q: 'Name two real backend tools that rely on topological sort.', hint: 'Order of dependencies.', answer: 'Database migration chains, CI/CD build pipelines, and package dependency installers.', verify: 'Check your DB init order `001_schema → 002_seed → 003_indexes`.' },
    { q: 'What is a DAG, and why is it needed for topological sort?', hint: 'Expand the acronym and think about cycles.', answer: 'A Directed Acyclic Graph — arrows have direction and zero cycles exist, guaranteeing a valid linear ordering.', verify: 'Verify your SQL scripts have no circular dependency.' },
  ],
  55: [
    { q: 'What do interviewers check first in a backend DB project?', hint: 'More than CRUD.', answer: 'Schema normalization, foreign keys/constraints, parameterized queries, atomic transactions, and indexing benchmarks.', verify: 'Check all 5 are visible in `inventory-order-system/README.md`.' },
    { q: 'Walk through preventing overselling when two users buy the last item.', hint: 'Atomic update / row lock.', answer: 'Run `UPDATE products SET stock_qty = stock_qty - :q WHERE id = :id AND stock_qty >= :q` inside a transaction.', verify: 'Explain what happens to the second buyer (0 rows updated → `409 Conflict`).' },
    { q: 'Why does multi-source BFS fit Rotting Oranges?', hint: 'All rotten oranges spread simultaneously.', answer: 'Queueing every initially rotten cell at minute 0 lets BFS advance all waves evenly minute by minute.', verify: 'Trace a 2×2 grid with 1 rotten and 1 fresh orange.' },
  ],
  56: [
    { q: 'Explain ACID in one crisp sentence.', hint: '4 guarantees.', answer: 'Atomicity (all-or-nothing), Consistency (valid rules), Isolation (safe concurrency), Durability (survives crashes).', verify: 'Recall all 4 letters without peeking.' },
    { q: 'How does a B-tree index speed up `WHERE sku = ?`?', hint: 'Logarithmic search.', answer: 'It searches sorted keys in O(log n) tree hops instead of scanning every row sequentially.', verify: 'Check `Index Scan` vs `Seq Scan` in your Month 2 benchmark.' },
    { q: 'Why will your repository layer plug cleanly into FastAPI next month?', hint: 'Separation of concerns.', answer: 'SQL logic already lives in repositories, so FastAPI routes simply validate JSON and call services.', verify: 'Confirm your `order_repo.py` imports no terminal `input()` calls.' },
  ],
  57: [
    { q: 'What is the difference between WSGI and ASGI?', hint: 'Sync vs async.', answer: 'WSGI handles synchronous requests (Flask/Django classic); ASGI supports async I/O, WebSockets, and high concurrency (FastAPI/Uvicorn).', verify: 'Check Uvicorn serves `app.main:app` as an ASGI server.' },
    { q: 'Where does FastAPI serve interactive Swagger docs?', hint: 'Auto-generated from type hints.', answer: 'At `/docs` (and raw OpenAPI JSON at `/openapi.json`).', verify: 'Open `http://127.0.0.1:8000/docs` while Uvicorn runs.' },
    { q: 'Which two libraries power FastAPI under the hood?', hint: 'HTTP + validation.', answer: 'Starlette (ASGI/routing) and Pydantic (data validation & serialization).', verify: 'Inspect `fastapi` dependencies or docs overview.' },
  ],
  58: [
    { q: 'What HTTP status does FastAPI return when a query param fails validation?', hint: 'Automatic Pydantic error.', answer: '`422 Unprocessable Entity` with JSON details naming the exact bad field.', verify: 'Call `/api/v1/products?limit=999` and read the `422` JSON body.' },
    { q: 'When should a value be a path param vs a query param?', hint: 'Identity vs filter.', answer: 'Use path params to identify a specific resource (`/orders/42`) and query params for optional filters/paging (`?limit=20`).', verify: 'Compare `/products/5` vs `/products?category=books`.' },
    { q: 'How does `Query(default=20, ge=1, le=100)` protect your server?', hint: 'Bounds checking.', answer: 'It rejects negative, zero, or huge page sizes automatically before your handler runs.', verify: 'Test `limit=0` and `limit=101` in `/docs`.' },
  ],
  59: [
    { q: 'What is a mass-assignment vulnerability?', hint: 'Passing raw request JSON straight into DB model.', answer: 'Attackers can sneak extra fields like `"role": "admin"` or `"price": 0` unless an explicit input DTO restricts allowed fields.', verify: 'Confirm `ProductCreate` exposes only safe editable fields.' },
    { q: 'Why is `model_dump(exclude_unset=True)` crucial for `PATCH` updates?', hint: 'Partial updates.', answer: 'It outputs only fields the client actually sent so omitted fields do not get overwritten with `None` or defaults.', verify: 'Call `ProductUpdate(price=99).model_dump(exclude_unset=True)` → `{"price": 99}`.' },
    { q: 'Why separate `UserCreate` from `UserOut`?', hint: 'Password field.', answer: '`UserCreate` accepts a password; `UserOut` intentionally omits `hashed_password` so it can never leak.', verify: 'Check `UserOut.model_fields` has no password field.' },
  ],
  60: [
    { q: 'Why return `204 No Content` on a successful `DELETE`?', hint: 'Nothing left to send back.', answer: 'The deletion succeeded and there is no response body needed.', verify: 'Inspect a `DELETE` response in Swagger `/docs`.' },
    { q: 'How does `response_model=` prevent accidental field leaks?', hint: 'Output filtering.', answer: 'FastAPI serializes strictly the fields declared in `response_model` and strips any extra DB attributes.', verify: 'Confirm internal fields never appear in JSON responses.' },
    { q: 'Why use a uniform error envelope like `{error, code, detail}`?', hint: 'Predictable clients.', answer: 'Frontend and mobile apps can display consistent error messages using one shared handler.', verify: 'Trigger a `404` and inspect the JSON keys returned.' },
  ],
  61: [
    { q: 'Where should an “insufficient stock” check live: router or service?', hint: 'Thin controllers.', answer: 'Inside the service layer so the rule works cleanly from HTTP routes, CLI scripts, or unit tests.', verify: 'Check your `products` and `orders` routers contain zero SQL math.' },
    { q: 'How does layering make unit testing fast?', hint: 'Swapping repo.', answer: 'You can pass a fake in-memory repo to `ProductService` and test rules in milliseconds without booting Postgres or HTTP.', verify: 'Call `ProductService(fake_repo).get_in_stock(1)` in a tiny test.' },
    { q: 'What is the single job of an `APIRouter` handler?', hint: 'HTTP glue.', answer: 'Parse/validate HTTP inputs, invoke the service, and map domain results/errors to HTTP status codes.', verify: 'Verify each route function stays short and readable.' },
  ],
  62: [
    { q: 'How can you share one `/api/v1` version prefix across multiple routers?', hint: 'Top-level router.', answer: 'Create an `api_v1 = APIRouter(prefix="/api/v1")` and include `products` and `orders` routers on it.', verify: 'Check `/docs` shows all routes neatly under `/api/v1/...`.' },
    { q: 'Why test `POST` then `GET` in your Sprint curl check?', hint: 'Round-trip verification.', answer: 'Confirming a created resource can be read back proves both serialization and storage agree.', verify: 'Run Day 62’s `curl` POST followed by GET `/api/v1/products`.' },
    { q: 'Why does `First Bad Version` use `mid = left + (right - left) // 2`?', hint: 'Monotonic boolean array.', answer: 'Once versions turn bad, every later version is bad too — binary search finds the first `True` in O(log n).', verify: 'Trace `[F, F, T, T, T]` and confirm index `2` is returned.' },
  ],
  63: [
    { q: 'What is the difference between `422` and `400` in FastAPI?', hint: 'Schema vs business logic.', answer: 'FastAPI automatically returns `422` when types/constraints fail; raise `400` for logical request errors outside schema rules.', verify: 'Compare sending `limit="abc"` (`422`) vs invalid state transition (`400`/`409`).' },
    { q: 'Trace one `POST /orders` request from client to DB in order.', hint: '7 quick hops.', answer: 'Client → Uvicorn → Middleware → Pydantic validation → `Depends()` → Router → Service → Repo → PostgreSQL.', verify: 'Sketch that line from memory in your notebook.' },
    { q: 'How does `Valid Palindrome II` handle one allowed deletion?', hint: 'First mismatch.', answer: 'When `s[l] != s[r]`, check whether skipping `s[l]` OR skipping `s[r]` leaves a valid palindrome.', verify: 'Trace `"abca"` → mismatch `b` vs `c` → `"c"` or `"b"` is palindrome!' },
  ],
  64: [
    { q: 'Why does FastAPI run plain `def` endpoints in a worker threadpool?', hint: 'Protect the event loop.', answer: 'Synchronous blocking calls inside `def` would otherwise freeze the single async event loop for all users.', verify: 'Note the rule: use `async def` only with truly async libraries (`await`).' },
    { q: 'What happens if you call `time.sleep(5)` inside an `async def` route?', hint: 'Single event loop thread.', answer: 'Every other concurrent request freezes for 5 full seconds; use `await asyncio.sleep(5)` or plain `def`.', verify: 'Recall why sync SQLAlchemy belongs in `def` routes.' },
    { q: 'Why must every recursive function have a base case?', hint: 'Think about `fib(n)`.', answer: 'Without a stopping base case, recursion runs forever until Python raises `RecursionError`.', verify: 'Check `fib(0) == 0` and `fib(1) == 1` stop recursion immediately.' },
  ],
  65: [
    { q: 'Why fail immediately on startup if `DATABASE_URL` or `JWT_SECRET` is missing?', hint: 'Fail fast.', answer: 'Crashing loudly on boot catches misconfiguration immediately instead of failing halfway through a real user request.', verify: 'Instantiate `Settings()` with a missing env var and confirm Pydantic raises a clear error.' },
    { q: 'How does `yield` work inside a FastAPI dependency?', hint: 'Setup and teardown.', answer: 'Code before `yield` runs before the endpoint; code after `yield` (in `finally`) runs after the response is sent.', verify: 'Check `get_db()` closes the session cleanly after `yield db`.' },
    { q: 'How do you swap a real dependency during tests?', hint: 'Built-in FastAPI hook.', answer: 'Assign `app.dependency_overrides[get_settings] = fake_settings`.', verify: 'Verify you do not need to edit endpoint code to test fakes.' },
  ],
  66: [
    { q: 'What is the N+1 query problem?', hint: '1 list query + N child queries.', answer: 'Fetching 50 orders runs 1 query, then lazy-loading each order’s items runs 50 extra queries; fix with `selectinload()`.', verify: 'Watch echoed SQL count drop from 51 to 2.' },
    { q: 'Why prefer SQLAlchemy 2.0 `select()` style over legacy `query()`?', hint: 'Modern typed API.', answer: 'It gives stronger type checking, explicit async/sync consistency, and cleaner composable SQL expressions.', verify: 'Confirm your models use `DeclarativeBase` and `Mapped[...]`. ' },
    { q: 'Why use `Numeric(10, 2)` instead of `Float` on ORM money columns?', hint: 'Exact cents/paise.', answer: 'Avoids binary float rounding drift inside both Python (`Decimal`) and PostgreSQL.', verify: 'Inspect `Product.price` column type in `day66` model.' },
  ],
  67: [
    { q: 'What does `pool_pre_ping=True` protect against?', hint: 'Stale idle connections.', answer: 'It checks a pooled connection is still alive before handing it to your request, avoiding dropped-connection crashes.', verify: 'Confirm `create_engine(..., pool_pre_ping=True)` is configured.' },
    { q: 'Why close DB sessions inside `finally:`?', hint: 'Exception paths.', answer: 'Even if your route raises an error, the connection returns to the pool immediately instead of leaking.', verify: 'Review Day 67’s `get_db` snippet and trace an exception inside `yield db`.' },
    { q: 'Why use a connection pool instead of opening TCP per request?', hint: 'Handshake overhead.', answer: 'Reusing open connections avoids slow TCP + auth handshakes on every HTTP request.', verify: 'Check pool defaults stay sane (e.g., `pool_size=5`).' },
  ],
  68: [
    { q: 'Why is `Base.metadata.create_all()` unsafe for production apps?', hint: 'Schema evolution.', answer: 'It only creates missing tables and cannot safely alter columns, add constraints, or roll back existing production data.', verify: 'Confirm your app uses `alembic upgrade head` instead.' },
    { q: 'How do you roll back the last migration in Alembic?', hint: 'Relative step.', answer: 'Run `alembic downgrade -1`.', verify: 'Test `upgrade head → downgrade -1 → upgrade head` on your local dev DB.' },
    { q: 'Why must you inspect every autogenerated Alembic file before running it?', hint: 'Autogenerate limits.', answer: 'Alembic can misread column renames as drop+add (losing data!) or miss custom SQL constraints.', verify: 'Open your latest file in `alembic/versions/` and read both `upgrade()` and `downgrade()`.' },
  ],
  69: [
    { q: 'How do you map a duplicate-SKU `IntegrityError` to HTTP cleanly?', hint: 'Catch and translate.', answer: 'Catch `sqlalchemy.exc.IntegrityError`, roll back the session, and return `409 Conflict` with a friendly detail.', verify: 'POST the same SKU twice and confirm `409` instead of `500`.' },
    { q: 'Why avoid reading stock in Python, subtracting, and writing back separately?', hint: 'Race condition.', answer: 'Two concurrent orders can both read `stock = 1` and oversell; use one conditional `UPDATE ... WHERE stock >= :qty RETURNING`.', verify: 'Trace two concurrent requests against Day 69’s SQL statement.' },
    { q: 'Why does `RETURNING id, stock` catch insufficient stock reliably?', hint: 'Zero rows updated.', answer: 'If 0 rows return from the conditional update, stock was insufficient and you roll back safely.', verify: 'Verify the `WHERE id = :id AND stock >= :qty` guard.' },
  ],
  70: [
    { q: 'What is the difference between a migration tool (Alembic) and `create_all()`?', hint: 'Versioned history.', answer: 'Alembic tracks ordered, reversible schema changes in Git so production data evolves safely.', verify: 'Confirm `alembic current` prints your head revision.' },
    { q: 'How do you spot an N+1 query inside SQLAlchemy during dev?', hint: 'Echo SQL.', answer: 'Enable `echo=True` temporarily, call `GET /orders`, and count how many `SELECT` lines appear.', verify: 'Verify `selectinload()` collapses repeated per-row queries.' },
    { q: 'In `Path Sum II`, why pop the current node after exploring left and right?', hint: 'Backtracking cleanup.', answer: 'Undoing the choice restores the shared `path` list so sibling branches stay clean.', verify: 'Trace a 3-node tree checking `path` before and after `path.pop()`.' },
  ],
  71: [
    { q: 'Why cap pagination `size` with `le=100`?', hint: 'DoS prevention.', answer: 'Prevents clients from fetching the whole table in one request and stalling DB/RAM.', verify: 'Send `?size=500` and confirm FastAPI returns `422`.' },
    { q: 'How does a generic `Page[T]` schema reduce repetition?', hint: 'Reuse across resources.', answer: 'One schema wraps `items: list[T]`, `total`, `page`, `size`, and `pages` for products, orders, and users alike.', verify: 'Use both `Page[ProductOut]` and `Page[OrderOut]`.' },
    { q: 'Why use `ilike` for product search in PostgreSQL?', hint: 'Case-insensitive matching.', answer: 'Users typing `"notebook"` should still match `"Notebook Pro"`.', verify: 'Test searching uppercase and lowercase terms.' },
  ],
  72: [
    { q: 'Can anyone decode the payload of a JWT without the secret key?', hint: 'Base64URL ≠ encryption.', answer: 'Yes — JWT payloads are merely Base64URL-encoded (signed, not encrypted). Never place passwords or secrets inside.', verify: 'Decode Day 72’s sample payload string in Python with `base64.urlsafe_b64decode`.' },
    { q: 'What is the main advantage of refresh tokens?', hint: 'Short access lifetime.', answer: 'Access tokens stay short-lived (15–30 min) to limit leak damage, while refresh tokens keep users logged in smoothly and can be revoked.', verify: 'Review your `docs/auth-flow.md` lifetimes.' },
    { q: 'What is the difference between AuthN and AuthZ?', hint: 'Who vs allowed.', answer: 'Authentication (AuthN) verifies who you are; Authorization (AuthZ) checks what you are allowed to do.', verify: 'Label login as AuthN and admin-only product creation as AuthZ.' },
  ],
  73: [
    { q: 'Why is SHA-256 unsafe for password storage even with a salt?', hint: 'Speed hurts here.', answer: 'GPUs compute billions of SHA-256 hashes/sec; Argon2/bcrypt are intentionally slow and memory-hard to resist brute force.', verify: 'Confirm `security.py` uses Argon2 or bcrypt, never `hashlib.sha256` for passwords.' },
    { q: 'Why normalize emails to lowercase before storing or checking?', hint: 'Duplicate accounts.', answer: 'Prevents `User@Example.com` and `user@example.com` from registering as two separate accounts.', verify: 'Try registering the same email in uppercase and expect `409 Conflict`.' },
    { q: 'How does DP turn `Climbing Stairs` from O(2^n) to O(n)?', hint: 'Save earlier answers.', answer: 'Each step `n` only needs `ways(n-1) + ways(n-2)`, which you cache/reuse instead of recomputing.', verify: 'Compute ways for `n = 1..5` → `1, 2, 3, 5, 8`.' },
  ],
  74: [
    { q: 'What happens if you omit the `exp` claim from a JWT?', hint: 'Forever valid.', answer: 'A leaked token stays valid indefinitely, leaving no automatic expiry protection.', verify: 'Decode your issued token and confirm an `exp` timestamp exists.' },
    { q: 'Why must `JWT_SECRET_KEY` be at least 32 random bytes?', hint: 'Resist guessing.', answer: 'Short or dictionary secrets can be brute-forced offline to forge valid tokens with `role: "admin"`.', verify: 'Generate a strong local test secret with `secrets.token_urlsafe(32)`.' },
    { q: 'Why return `401` with a generic message on wrong password?', hint: 'User enumeration.', answer: 'Returning `"Invalid credentials"` avoids revealing whether an email exists in your database.', verify: 'Test wrong email and wrong password — both return `401`.' },
  ],
  75: [
    { q: 'What should `get_current_user` do if the user was deleted after the JWT was issued?', hint: 'Look up DB record.', answer: 'Return `401 Unauthorized` because the token’s `sub` no longer maps to an active user.', verify: 'Test a valid-signature token whose user ID is missing or `is_active=False`.' },
    { q: 'Which header carries a JWT bearer token?', hint: 'Standard HTTP header.', answer: '`Authorization: Bearer <token>`.', verify: 'Check `curl -H "Authorization: Bearer ..."` in your auth test.' },
    { q: 'Why handle `ExpiredSignatureError` explicitly?', hint: 'Clear client handling.', answer: 'Returning clean `401` tells clients to refresh or log in again instead of throwing a `500` error.', verify: 'Test an expired token and confirm HTTP `401`.' },
  ],
  76: [
    { q: 'Explain BOLA / IDOR with a concrete example.', hint: 'Changing URL ID.', answer: 'User B guessing `GET /orders/101` belonging to User A and seeing it because the endpoint checked login but forgot `owner_id == user.id`.', verify: 'Verify User B gets `403` (or `404`) when fetching User A’s order.' },
    { q: 'Why check `role == "admin"` on `POST /products` instead of hiding the button in frontend?', hint: 'Anyone can call curl.', answer: 'Frontend UI hiding is convenience only; attackers call API endpoints directly so backend authorization is mandatory.', verify: 'Call `POST /products` with a customer token and expect `403`.' },
    { q: 'When is `403 Forbidden` right instead of `401 Unauthorized`?', hint: 'Logged in, lacking access.', answer: 'When authentication succeeded (`user` is known) but permissions/ownership check failed.', verify: 'Compare missing token (`401`) vs wrong owner (`403`).' },
  ],
  77: [
    { q: 'How do you make sure zero API routes accidentally skipped auth?', hint: 'Audit matrix.', answer: 'List every route in `docs/security-matrix.md` and explicitly mark Anonymous, Customer, or Admin.', verify: 'Check every router endpoint appears in your table.' },
    { q: 'Why is logging the `Authorization` header dangerous?', hint: 'Live bearer tokens.', answer: 'Anyone reading logs can replay that token immediately until it expires.', verify: 'Confirm logging middleware skips sensitive headers.' },
    { q: 'How does House Robber II handle the circular array?', hint: 'First and last cannot both be robbed.', answer: 'Run standard House Robber twice — once on `nums[:-1]` and once on `nums[1:]` — and return `max`.', verify: 'Trace `[2, 3, 2]` → `max(rob([2,3]), rob([3,2])) == 3`.' },
  ],
  78: [
    { q: 'Why hash refresh tokens in the DB just like passwords?', hint: 'DB leak defense.', answer: 'If the database leaks, attackers cannot replay raw hashed values to mint fresh access tokens.', verify: 'Check Day 78’s snippet stores `hashlib.sha256(raw).hexdigest()`, never `raw`.' },
    { q: 'What happens when a user reuses an old rotated refresh token?', hint: 'Token rotation.', answer: 'The server rejects it with `401` because it was revoked during the previous refresh.', verify: 'Refresh twice with the first refresh token and expect `401` on the 2nd attempt.' },
    { q: 'Why keep access tokens short-lived when you have refresh tokens?', hint: 'Revocation window.', answer: 'Because stateless access JWTs remain valid until expiry even after logout.', verify: 'Compare 15–30 min access lifetime vs 7–30 day refresh lifetime.' },
  ],
  79: [
    { q: 'Does CORS stop someone calling your API with Postman or `curl`?', hint: 'Browser-enforced policy.', answer: 'No — CORS is enforced only by web browsers; always rely on auth/RBAC on the server for real protection.', verify: 'Notice `curl` sends requests with zero preflight `OPTIONS` check.' },
    { q: 'Why is `allow_origins=["*"]` with `allow_credentials=True` invalid and unsafe?', hint: 'Wildcard + cookies/auth.', answer: 'Browsers block it and allowing every origin with credentials invites cross-site abuse; list explicit frontend origins.', verify: 'Check `CORSMiddleware` uses `["http://localhost:5173"]` or env allow-list.' },
    { q: 'What does `X-Content-Type-Options: nosniff` prevent?', hint: 'MIME sniffing.', answer: 'It stops browsers from guessing/executing uploaded text/files as scripts.', verify: 'Check response headers with `curl -i`.' },
  ],
  80: [
    { q: 'Why should `/readyz` check PostgreSQL while `/healthz` stays lightweight?', hint: 'Liveness vs readiness.', answer: 'Restarting a container won’t fix a down database; `/readyz` stops traffic routing until DB responds while `/healthz` confirms the process is alive.', verify: 'Compare both endpoints when Postgres is stopped.' },
    { q: 'How does `X-Request-ID` help debug production errors?', hint: 'Correlating logs.', answer: 'It tags every log line from one request so you can trace a single failed order instantly.', verify: 'Confirm `curl -i` response includes an `x-request-id` header.' },
    { q: 'Why never log request bodies on `/auth/login`?', hint: 'Plaintext passwords.', answer: 'Login bodies contain raw user passwords.', verify: 'Check middleware logs only method, path, status, duration_ms, and request_id.' },
  ],
  81: [
    { q: 'When should you graduate from FastAPI `BackgroundTasks` to a real queue (Celery/SQS)?', hint: 'Crash durability.', answer: 'Whenever a task must NOT be lost on server crash/restart (e.g., payments, invoices, critical emails).', verify: 'Note `BackgroundTasks` runs in-memory inside the web worker.' },
    { q: 'Why use `@asynccontextmanager` `lifespan` instead of ignoring shutdown?', hint: 'Clean resource release.', answer: 'It initializes shared resources once on boot and disposes DB pools cleanly when shutting down.', verify: 'Stop Uvicorn and watch your shutdown log print cleanly.' },
    { q: 'What makes a Greedy choice valid in `Assign Cookies`?', hint: 'Sort both lists.', answer: 'Giving the smallest cookie that satisfies the least-greedy child saves larger cookies for greedier children.', verify: 'Trace `g = [1, 2, 3], s = [1, 1]` → `1`.' },
  ],
  82: [
    { q: 'What is a path traversal attack on uploaded filenames?', hint: '`../../etc/passwd`.', answer: 'Trusting user filenames can let attackers overwrite files outside the upload folder; always generate a UUID filename.', verify: 'Sanitize/replace uploaded filename with `f"{uuid4()}{ext}"`.' },
    { q: 'Why set explicit connect + read timeouts on `httpx`?', hint: 'Slow third-party APIs.', answer: 'Without timeouts, one hanging external service stalls your workers until the whole API feels frozen.', verify: 'Confirm `httpx.Timeout(...)` is passed explicitly.' },
    { q: 'Why check file size AND MIME/extension before saving uploads?', hint: 'Disk & safety.', answer: 'Stops attackers filling your disk or uploading executable files disguised as images.', verify: 'Upload an oversized test file and confirm rejection.' },
  ],
  83: [
    { q: 'How do you authenticate requests inside FastAPI Swagger UI (`/docs`)?', hint: 'Authorize button.', answer: 'Click the green **Authorize** button, paste your token or login credentials, and Swagger attaches the header automatically.', verify: 'Test `/api/v1/auth/me` from `/docs` after authorizing.' },
    { q: 'Why keep a `docs/api.http` file in your repo?', hint: 'Repeatable smoke flow.', answer: 'Anyone can replay register → login → create product → order → cancel in one click.', verify: 'Check `docs/api.http` covers the full happy path.' },
    { q: 'In `Non-overlapping Intervals`, why sort by end time?', hint: 'Greedy finish earliest.', answer: 'Keeping the interval that finishes earliest leaves maximum room for upcoming intervals.', verify: 'Trace `[[1,2],[2,3],[1,3]]` → remove 1 interval (`[1,3]`).' },
  ],
  84: [
    { q: 'Why refactor small smells BEFORE adding CI/CD?', hint: 'Clean baseline.', answer: 'Fixing unused imports and lint warnings locally makes your first GitHub Actions pipeline start green.', verify: 'Run `ruff check app/ tests/` and confirm zero warnings.' },
    { q: 'Why re-run tests after EVERY small refactor step?', hint: 'Instant feedback.', answer: 'If behavior breaks, you immediately know the exact 3 lines that caused it.', verify: 'Run `pytest -q` after your cleanup commit.' },
    { q: 'How do you merge a new interval into a sorted non-overlapping list?', hint: '3 phases.', answer: 'Push intervals ending before `new`, merge overlapping ones (`min start, max end`), then push the rest.', verify: 'Trace inserting `[2, 5]` into `[[1,3],[6,9]]` → `[[1,5],[6,9]]`.' },
  ],
  85: [
    { q: 'Why does Dijkstra fail with negative edge weights?', hint: 'Greedy pop assumption.', answer: 'Once popped, Dijkstra assumes a node’s distance can never decrease — a negative edge later breaks that guarantee.', verify: 'Sketch a 3-node triangle with one `-5` edge to see it fail.' },
    { q: 'Why does plain BFS fail on weighted shortest paths?', hint: 'Fewer hops ≠ smaller cost.', answer: 'A 2-hop path of cost `1 + 1 = 2` beats a 1-hop path of cost `10`.', verify: 'Compare hop count vs total weight on that 3-node example.' },
    { q: 'What is lazy deletion in Python’s `heapq` Dijkstra?', hint: 'Skip stale entries.', answer: 'Push updated `(dist, node)` pairs and skip popped entries when `dist > best[node]`.', verify: 'Check `if d > dist[u]: continue` inside your template.' },
  ],
  86: [
    { q: 'Why write `docs/test-plan.md` before writing Pytest fixtures?', hint: 'Focus on business risk.', answer: 'Planning happy, error, and security cases first keeps tests focused on bugs that actually hurt users.', verify: 'Check your test plan covers Auth, RBAC, Products, and Orders.' },
    { q: 'In `Can Place Flowers`, why check both left and right neighbors?', hint: 'No adjacent flowers.', answer: 'An empty plot `0` can take a flower only if its left (or edge) and right (or edge) are both `0`.', verify: 'Trace `[1, 0, 0, 0, 1], n = 1` → `True`.' },
    { q: 'What are the top 3 bugs automated tests catch best in your API?', hint: 'Auth, validation, rollback.', answer: 'Broken RBAC/ownership, unhandled 422/409 errors, and partial order writes on low stock.', verify: 'Confirm all 3 appear in `docs/test-plan.md`.' },
  ],
  87: [
    { q: 'What is the full flow of creating an order in your Month 3 API?', hint: 'Auth → validate → atomic DB.', answer: 'Verify JWT → check user → validate Pydantic items → service checks stock → atomic DB transaction → return `201`.', verify: 'Trace the flow aloud without opening `orders.py`.' },
    { q: 'How does `Target Sum` relate to subset-sum DP?', hint: 'Assign `+` or `-`.', answer: 'Each number either adds or subtracts; memoizing `(index, current_sum)` avoids recomputing duplicate states.', verify: 'Check brute force is O(2^n) while memoized states are bounded by `n × sum_range`.' },
    { q: 'Why publish Release `v1.0.0` before adding Docker & CI/CD?', hint: 'Working checkpoint.', answer: 'It locks a clean, manually verified milestone before layering automation on top.', verify: 'Confirm tag `v1.0.0` exists on GitHub.' },
  ],
  88: [
    { q: 'Why use `@pytest.mark.parametrize` instead of copy-pasting 5 test functions?', hint: 'DRY clear cases.', answer: 'It runs the same assertion logic over a table of inputs and reports each failing case individually.', verify: 'Parametrize 4 invalid tokens inside `test_security.py`.' },
    { q: 'What is the test pyramid?', hint: 'Unit → Integration → E2E.', answer: 'Many fast unit tests at the base, fewer integration tests in the middle, and a small set of end-to-end checks at the top.', verify: 'Label your `unit/` vs `integration/` folders accordingly.' },
    { q: 'What do Arrange–Act–Assert represent?', hint: '3 clean sections.', answer: 'Set up data (Arrange), call the function under test (Act), verify the outcome (Assert).', verify: 'Check each test in `test_security.py` follows that order.' },
  ],
};
