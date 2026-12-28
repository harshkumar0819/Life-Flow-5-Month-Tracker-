import { TopicPracticeQuestion } from './questionsPart1';

/** Topic-specific practice Q&As (3 per day) for Days 89–132. */
export const QUESTIONS_PART_3: Record<number, TopicPracticeQuestion[]> = {
  89: [
    { q: 'What causes tests to pass individually but fail when run together?', hint: 'Shared state.', answer: 'Leaked global data, dirty database rows, or module-scoped fixtures mutated by an earlier test.', verify: 'Run `pytest --randomly` or reversed order to expose hidden coupling.' },
    { q: 'How does `app.dependency_overrides` help FastAPI testing?', hint: 'Swap DB or auth cleanly.', answer: 'It replaces `get_db` or `get_current_user` during tests without changing production route code.', verify: 'Inspect `tests/conftest.py` and confirm override cleanup runs after `yield`.' },
    { q: 'Why default fixtures to `scope="function"`?', hint: 'Isolation first.', answer: 'Each test gets a fresh clean copy so one test’s edits never corrupt another test.', verify: 'Check `conftest.py` uses function scope for mutable objects.' },
  ],
  90: [
    { q: 'Why should you avoid mocking your own database inside integration tests?', hint: 'Real SQL catches real bugs.', answer: 'Mocks won’t catch broken constraints, bad joins, or Postgres dialect differences; save mocks for external services you don’t own.', verify: 'Keep `monkeypatch` / `AsyncMock` focused on outbound `httpx` calls.' },
    { q: 'What does “patch where used, not where defined” mean?', hint: 'Import reference binding.', answer: 'If `service.py` ran `from client import fetch`, patching `client.fetch` misses the reference already bound inside `service.py`.', verify: 'Patch `app.services.service.fetch` in your unit test and verify the mock triggers.' },
    { q: 'In `Longest Substring Without Repeating Characters`, when does `left` move?', hint: 'Duplicate inside current window.', answer: 'Move `left = max(left, last_seen[ch] + 1)` so `left` never jumps backward.', verify: 'Trace `"abba"` — when seeing the second `a`, `left` must stay at index `2`.' },
  ],
  91: [
    { q: 'How does rolling back a transaction after each test keep suites fast AND isolated?', hint: 'No slow table drops.', answer: 'Every test writes inside a transaction that rolls back on teardown, restoring a clean DB in milliseconds.', verify: 'Run `test_auth.py` twice in a row and confirm no duplicate-email conflicts.' },
    { q: 'Never run automated tests against which database?', hint: 'Destructive mistakes.', answer: 'Never run tests against production or your daily dev database — use a dedicated isolated test DB.', verify: 'Confirm `TEST_DATABASE_URL` points to a separate database.' },
    { q: 'Why does `Two Sum II` need O(1) space instead of a dictionary?', hint: 'Sorted array.', answer: 'Two pointers at `left=0, right=n-1` shift inward based on whether `sum` is too small or too large.', verify: 'Trace `[2, 7, 11, 15], target = 9` → indices `[1, 2]` (1-indexed!).' },
  ],
  92: [
    { q: 'What is the difference between line coverage and branch coverage?', hint: '`if / else` paths.', answer: 'Line coverage tracks whether a line executed once; branch coverage checks whether both `True` and `False` outcomes were tested.', verify: 'Run `pytest --cov=app --cov-branch --cov-report=term-missing`.' },
    { q: 'Why does 90% coverage still miss bugs if assertions are weak?', hint: 'Running ≠ verifying.', answer: 'A test that calls an endpoint without checking status codes and DB state inflates coverage without protecting anything.', verify: 'Check `test_orders.py` explicitly asserts `403` and untouched stock.' },
    { q: 'How does your rollback test prove atomicity?', hint: 'Multi-item order.', answer: 'Item #1 has stock, item #2 lacks stock — assert HTTP `409` AND item #1’s stock stayed unchanged.', verify: 'Run `pytest tests/integration/test_orders.py -v`.' },
  ],
  93: [
    { q: 'Why is testing failure paths just as valuable as happy paths?', hint: 'Real-world users.', answer: 'Bugs in auth checks, validation, and error handling cause outages and security holes far more than normal flows.', verify: 'Count happy vs failure assertions in `tests/`.' },
    { q: 'How does a descriptive name like `test_user_cannot_cancel_another_users_order` help?', hint: 'Living docs.', answer: 'When a test fails in CI, the name tells you the broken business rule instantly without opening the file.', verify: 'Rename any vague `test_order_2` functions.' },
    { q: 'Why fix flaky time-dependent tests?', hint: 'Trust in CI.', answer: 'Randomly failing tests train teams to ignore red CI builds; inject fixed timestamps or freeze time.', verify: 'Run `pytest` 3 times consecutively expecting 100% green.' },
  ],
  94: [
    { q: 'Explain the difference between a stub, a mock, and a real integration DB.', hint: 'Return data vs verify calls vs real system.', answer: 'A stub returns canned data; a mock also records/verifies how it was called; an integration DB runs real SQL queries.', verify: 'Point to one example of each concept in your test suite.' },
    { q: 'In `Diameter of Binary Tree`, why track a max across every node?', hint: 'Path may skip root.', answer: 'The longest path between two nodes might live entirely inside the left or right subtree, not through the root.', verify: 'Update `best = max(best, left_h + right_h)` inside DFS.' },
    { q: 'Why keep teardown removing leftover temp files/tables?', hint: 'Clean environment.', answer: 'Preventing stale artifacts ensures repeated runs behave identically.', verify: 'Check `git status` is clean after `pytest` finishes.' },
  ],
  95: [
    { q: 'What happens to Postgres data inside a container if you skip mounting a volume?', hint: 'Ephemeral filesystem.', answer: 'Removing the container deletes all database rows permanently; named volumes keep data across container recreation.', verify: 'Stop/rm a Postgres container with a named volume, restart it, and check rows remain.' },
    { q: 'What is the difference between a Docker image and a running container?', hint: 'Blueprint vs running instance.', answer: 'An image is a read-only template; a container is a live running process started from that image.', verify: 'Run `docker images` vs `docker ps -a`.' },
    { q: 'Why are containers lighter than virtual machines?', hint: 'Shared host kernel.', answer: 'Containers share the host OS kernel instead of booting a full separate guest operating system.', verify: 'Notice Postgres container boots in ~2 seconds vs minutes for a VM.' },
  ],
  96: [
    { q: 'Why copy `requirements.txt` BEFORE `COPY app ./app` in a Dockerfile?', hint: 'Layer caching.', answer: 'Dependencies change rarely; editing app code reuses the cached `pip install` layer instead of reinstalling every build.', verify: 'Edit 1 comment in `app/main.py` and confirm `docker build` shows `CACHED` on `pip install`.' },
    { q: 'Why must `.env` ALWAYS be listed inside `.dockerignore`?', hint: 'Secrets inside images.', answer: 'Otherwise secrets get baked permanently into the image layer and shared everywhere the image goes.', verify: 'Check `.dockerignore` lists `.env`, `.git`, and `__pycache__`.' },
    { q: 'Why run containers as a non-root user?', hint: 'Least privilege.', answer: 'If an attacker escapes the Python app process, they do not immediately gain root privileges inside the container.', verify: 'Run `docker run --rm <image> whoami` and confirm it is NOT `root`.' },
  ],
  97: [
    { q: 'Why does `DATABASE_URL` inside Compose use `@db:5432` instead of `@localhost:5432`?', hint: 'Container loopback.', answer: 'Inside the `api` container, `localhost` means the `api` container itself — Compose DNS resolves service name `db` to Postgres.', verify: 'Inspect `compose.yaml` service names match the host in `DATABASE_URL`.' },
    { q: 'Why pair `depends_on` with `condition: service_healthy`?', hint: 'Container started ≠ DB ready.', answer: 'Wait until Postgres passes `pg_isready` before running migrations or starting FastAPI.', verify: 'Confirm `healthcheck:` is defined on `db` in `compose.yaml`.' },
    { q: 'Why does `Task Scheduler` use a heap or idle-slot math?', hint: 'Most frequent task first.', answer: 'Scheduling the highest remaining frequency first minimizes forced idle gaps.', verify: 'Trace `tasks = ["A","A","A","B","B","B"], n = 2` → `8` intervals.' },
  ],
  98: [
    { q: 'What is the difference between exec form `CMD ["a", "b"]` and shell form `CMD a b`?', hint: 'PID 1 signals.', answer: 'Exec form runs Uvicorn directly as PID 1 so `SIGTERM` triggers clean graceful shutdown; shell form wraps it in `/bin/sh` which may drop signals.', verify: 'Check `Dockerfile` uses JSON array exec form.' },
    { q: 'What does Docker exit code `137` usually mean?', hint: '128 + 9 (SIGKILL).', answer: 'The container was killed — often out-of-memory (OOM) — whereas code `1` usually means an app error/exception.', verify: 'Break `DATABASE_URL` temporarily and inspect `docker compose logs api`.' },
    { q: 'How do you open a shell inside a running Compose service?', hint: '`exec` command.', answer: 'Run `docker compose exec api sh`.', verify: 'Check `pwd` and `whoami` inside the running container.' },
  ],
  99: [
    { q: 'Why disable Uvicorn `--reload` in production containers?', hint: 'Overhead and safety.', answer: 'File watching wastes CPU/RAM, can restart unexpectedly under load, and belongs only in local development.', verify: 'Confirm `compose.prod.yaml` omits `--reload`.' },
    { q: 'What is the 12-Factor config principle?', hint: 'One image, many envs.', answer: 'Build one immutable image and configure dev, staging, and prod purely through environment variables.', verify: 'Verify Day 99’s `BaseSettings` reads env vars cleanly.' },
    { q: 'What happens if a required env var is missing in Pydantic `BaseSettings`?', hint: 'Fail fast.', answer: 'App startup raises a `ValidationError` immediately instead of running half-configured.', verify: 'Test instantiating `Settings()` without `DATABASE_URL`.' },
  ],
  100: [
    { q: 'What step took longest during your clean-clone test, and how do you simplify it?', hint: 'Onboarding friction.', answer: 'Any confusing manual step should be documented clearly in `README.md` or automated in Compose/Makefile.', verify: 'Verify a fresh clone boots with `cp .env.example .env && docker compose up --build`.' },
    { q: 'Why test fresh clones in a temp directory instead of your main working folder?', hint: 'Hidden local files.', answer: 'Your main folder already has `.env`, caches, and volumes that hide missing setup steps.', verify: 'Clone into a new temp folder and follow ONLY `README.md`.' },
    { q: 'What problem does Union-Find solve in `Accounts Merge`?', hint: 'Transitive grouping.', answer: 'Emails sharing an account belong to the same connected component; DSU merges them cleanly in near-O(n).', verify: 'Trace merging two accounts sharing `a@x.com`.' },
  ],
  101: [
    { q: 'Why do Compose services communicate over private bridge networks?', hint: 'Isolation & DNS.', answer: 'Internal traffic (`db:5432`) stays private between containers without exposing Postgres to the host network.', verify: 'Confirm `db` does not expose `0.0.0.0:5432` in prod compose.' },
    { q: 'Explain image vs container vs volume in one line each.', hint: 'Template / process / persistent disk.', answer: 'Image = blueprint; container = running instance; volume = persistent storage that outlives containers.', verify: 'Draw Host → Port 8000 → `api` → `db` → volume from memory.' },
    { q: 'Why does BFS fit `Shortest Path in Binary Matrix`?', hint: 'Unweighted 8-direction grid.', answer: 'All moves cost 1 step, so BFS reaches the bottom-right cell in minimum steps first.', verify: 'Trace a `2×2` open grid → length `2`.' },
  ],
  102: [
    { q: 'What does `2>&1` mean in Linux shell redirection?', hint: 'Streams 1 and 2.', answer: 'Send `stderr` (file descriptor 2) to the same destination as `stdout` (file descriptor 1) so logs/errors pipe together.', verify: 'Compare `ls /nope 2>&1 | wc -l` with plain `ls /nope | wc -l`.' },
    { q: 'How do you search recursively for text inside `src/`?', hint: '`grep` flags.', answer: 'Use `grep -rn "TODO" src/` (`-r` recursive, `-n` line numbers).', verify: 'Run Day 102’s command in Git Bash / WSL / Linux.' },
    { q: 'What lives inside `/etc` vs `/var/log` on Linux?', hint: 'Configs vs logs.', answer: '`/etc` holds system/service configuration files; `/var/log` holds rotating log files.', verify: 'List both briefly if using Linux/WSL/container.' },
  ],
  103: [
    { q: 'Why is `chmod 777` almost always wrong?', hint: 'World writable/executable.', answer: 'It lets EVERY user on the machine read, modify, and execute the file — a huge security hole.', verify: 'Use `chmod 600` for secrets/SSH keys, `644` for config, `755` for dirs/scripts.' },
    { q: 'What is the difference between `SIGTERM` (`-15`) and `SIGKILL` (`-9`)?', hint: 'Polite stop vs instant kill.', answer: '`SIGTERM` lets apps finish requests and close DB pools; `SIGKILL` terminates immediately with no cleanup.', verify: 'Always try `kill -15 <pid>` before escalating to `-9`.' },
    { q: 'Why do SSH clients refuse a private key with `644` permissions?', hint: 'Other users can read it.', answer: 'Private keys must be readable ONLY by the owner (`chmod 600 ~/.ssh/id_ed25519`).', verify: 'Check `ls -l ~/.ssh/` shows `-rw-------`.' },
  ],
  104: [
    { q: 'Why put Nginx or Caddy in front of Uvicorn instead of exposing Uvicorn directly?', hint: 'TLS & buffering.', answer: 'Reverse proxies terminate HTTPS cleanly, handle slow clients, enforce body limits, and proxy safely to local port `8000`.', verify: 'Confirm `proxy_pass http://127.0.0.1:8000;` in Day 104’s Nginx block.' },
    { q: 'Why keep PostgreSQL port `5432` private?', hint: 'Attack surface.', answer: 'Exposing `5432` to `0.0.0.0` exposes your DB directly to brute-force scans and exploits.', verify: 'Confirm `ss -tulpn` / Security Groups restrict `5432` strictly.' },
    { q: 'In `Edit Distance`, what are the 3 operations?', hint: 'Transform word1 → word2.', answer: 'Insert, Delete, or Replace — pick `1 + min(...)` when characters differ.', verify: 'Check distance between `"cat"` and `"cut"` is `1` (replace).' },
  ],
  105: [
    { q: 'Why attach an IAM Role to EC2 instead of copying access keys into `.env`?', hint: 'Auto-rotated temporary creds.', answer: 'IAM Roles supply short-lived rotated credentials automatically with zero static keys to leak.', verify: 'Confirm Day 105’s IAM policy scopes actions to one bucket, never `"*"`.' },
    { q: 'What are the first 3 things to configure on any new AWS account?', hint: 'Lock down + cost guard.', answer: 'Enable MFA on root, create a billing budget alert ($1–$5), and create a least-privilege IAM user.', verify: 'Check all 3 items inside `docs/aws-security-checklist.md`.' },
    { q: 'Why avoid `"Action": "*"` and `"Resource": "*"` in app policies?', hint: 'Blast radius.', answer: 'A compromised service with admin IAM rights could delete databases, spin up costly servers, or steal all data.', verify: 'Review Day 105’s JSON policy allows only `s3:GetObject` / `s3:PutObject` on one bucket.' },
  ],
  106: [
    { q: 'How do users download private S3 files safely without making the bucket public?', hint: 'Short-lived signed link.', answer: 'Your backend verifies authorization, then generates a short-lived presigned URL (e.g., 5-minute expiry).', verify: 'Check `ExpiresIn=300` in Day 106’s `boto3` example.' },
    { q: 'Why store uploads on S3 instead of EC2 local disk?', hint: 'Stateless servers.', answer: 'Local EC2 disk is lost on replacement and cannot be shared across multiple app instances.', verify: 'Verify `STORAGE_BACKEND=local|s3` switches adapters cleanly.' },
    { q: 'Should **Block Public Access** stay ON for user-upload buckets?', hint: 'Default deny.', answer: 'Yes — serve private assets via presigned URLs or a CDN policy instead of public buckets.', verify: 'Note Block Public Access ON in your checklist.' },
  ],
  107: [
    { q: 'How should you configure the inbound rule on an RDS Security Group?', hint: 'SG-to-SG rule.', answer: 'Allow TCP port `5432` ONLY from the API/EC2 Security Group — never from `0.0.0.0/0`.', verify: 'Check all 4 items in Day 107’s RDS security checklist.' },
    { q: 'Why enable `?sslmode=require` on production DB URLs?', hint: 'Encrypt in transit.', answer: 'It prevents credentials and query results from travelling unencrypted over the network.', verify: 'Check your production `DATABASE_URL` example includes `sslmode=require`.' },
    { q: 'Why verify free-tier limits before launching RDS?', hint: 'Avoid surprise bills.', answer: 'Managed databases accrue charges continuously when left running outside free-tier limits.', verify: 'Record your stop/cleanup plan inside `docs/aws-architecture.md`.' },
  ],
  108: [
    { q: 'What is the difference between a stateful Security Group and open public ports?', hint: 'Least-privilege firewall.', answer: 'Security Groups default-deny inbound traffic and automatically allow return traffic for permitted connections.', verify: 'Trace Internet → 80/443 → Nginx → `api:8000` → RDS `5432` from memory.' },
    { q: 'How do you verify zero `.env` files are tracked in Git?', hint: '`git ls-files`.', answer: 'Run `git ls-files .env*` and confirm no secret `.env` appears (only `.env.example`).', verify: 'Execute that check from Day 108’s recall commands.' },
    { q: 'In `Word Break`, what does `dp[i]` represent?', hint: 'Prefix validity.', answer: '`True` if `s[:i]` can be split into valid dictionary words.', verify: 'Trace `"leetcode"` with `{"leet", "code"}` → `dp[4]=True, dp[8]=True`.' },
  ],
  109: [
    { q: 'Why restrict SSH inbound port 22 to your IP instead of `0.0.0.0/0`?', hint: 'Stop automated bots.', answer: 'Opening SSH globally invites constant credential-stuffing scans; restricting to your IP minimizes attack surface.', verify: 'Check EC2 SG rule for port 22 shows `/32` (your IP) only.' },
    { q: 'What are the 3 quick smoke checks after deploying to EC2?', hint: 'HTTP, container, logs.', answer: 'Confirm `curl -I /health` is 200, `docker ps` shows Up/healthy, and `docker logs --tail 30` shows zero tracebacks.', verify: 'Keep Day 109’s smoke commands inside `docs/deploy-runbook.md`.' },
    { q: 'Why remember to set an AWS Billing Alert?', hint: 'Safety net.', answer: 'A `$1–$5` alert warns you early if an instance or volume starts incurring charges.', verify: 'Note your free-tier stop reminder in README.' },
  ],
  110: [
    { q: 'Where do sensitive credentials live in GitHub Actions?', hint: 'Never in YAML.', answer: 'Inside encrypted **GitHub Repository Secrets**, injected via `${{ secrets.NAME }}`.', verify: 'Check `.github/workflows/ci.yml` contains zero plaintext keys.' },
    { q: 'What is the difference between a job and a step in GitHub Actions?', hint: 'Hierarchy.', answer: 'A **job** runs on its own runner VM; **steps** execute sequentially inside that job.', verify: 'Inspect `jobs:` and `steps:` in Day 110’s `ci.yml`.' },
    { q: 'Why run CI on both `pull_request` and `push` to `main`?', hint: 'Catch before merge.', answer: 'PR checks stop broken code from merging, and `main` checks verify the combined result.', verify: 'Confirm both triggers appear under `on:` in `ci.yml`.' },
  ],
  111: [
    { q: 'Why use a real Postgres service container instead of SQLite in CI?', hint: 'SQL dialect parity.', answer: 'SQLite skips Postgres features like `NUMERIC`, `RETURNING`, locking, and strict FK/enum behavior, hiding real bugs.', verify: 'Check `services: postgres:` inside your `ci.yml`.' },
    { q: 'How do you prove your CI actually catches bugs?', hint: 'Intentional break test.', answer: 'Temporarily break 1 assertion, push to a test PR, confirm CI turns red, then restore it to green.', verify: 'Note the red→green test run on your PR.' },
    { q: 'Why run `alembic upgrade head` inside CI?', hint: 'Test migrations too.', answer: 'It verifies every schema migration executes cleanly from an empty Postgres DB.', verify: 'Confirm the Alembic step runs before `pytest`.' },
  ],
  112: [
    { q: 'Why tag Docker images with the Git commit SHA instead of only `:latest`?', hint: 'Immutable rollback.', answer: 'SHA tags map directly to an exact commit so you can roll back reliably in seconds without rebuilding.', verify: 'Check Day 112’s snippet uses `:${{ github.sha }}`.' },
    { q: 'Why should deploy jobs NEVER run automatically on pull requests?', hint: 'Untrusted changes.', answer: 'PR code is unreviewed and unmerged; deploy only after CI passes on `main` (ideally with an approval gate).', verify: 'Verify `on: push: branches: [main]` in `cd.yml`.' },
    { q: 'Why is `LRU Cache` O(1) for both `get` and `put`?', hint: 'Two structures combined.', answer: 'A hash map gives O(1) key lookup while a doubly linked list gives O(1) move-to-front and tail eviction.', verify: 'Sketch the dict pointing to list nodes without peeking.' },
  ],
  113: [
    { q: 'Why must you periodically restore a backup into a clean test DB?', hint: 'Untested backup ≠ backup.', answer: 'Backups can silently corrupt or miss tables; only a real restore + row-count check proves recovery works.', verify: 'Run Day 113’s `pg_dump` → `psql` restore → `SELECT COUNT(*)` check.' },
    { q: 'In `Kth Largest Element in an Array`, why keep a **min**-heap of size `k`?', hint: 'Drop smaller items.', answer: 'Keeping the top `k` largest elements means the smallest among them (`heap[0]`) is the `k`-th largest in O(n log k).', verify: 'Trace `[3, 2, 1, 5, 6, 4], k = 2` → heap holds `[5, 6]` → returns `5`.' },
    { q: 'Why use a separate `RESTORE_TEST_URL` during restore drills?', hint: 'Never overwrite live DB.', answer: 'Restoring over your active database would wipe live data; always verify on a scratch DB.', verify: 'Confirm both URLs differ before running `psql < backup.sql`.' },
  ],
  114: [
    { q: 'What does `AKIA` in a committed file indicate?', hint: 'AWS key prefix.', answer: 'An AWS IAM access key ID — rotate/revoke it immediately and scrub it safely if ever exposed.', verify: 'Run `git grep -i "AKIA"` inside your backend repo.' },
    { q: 'What does `pip-audit` check?', hint: 'Known vulnerabilities.', answer: 'It checks installed Python packages against public CVE vulnerability databases.', verify: 'Review Day 114’s audit commands list.' },
    { q: 'Why run `git status` and check `.env` is ignored before every release?', hint: 'Zero leaked secrets.', answer: 'Prevents accidentally bundling local secrets in your final release commit.', verify: 'Run `git ls-files .env*` and confirm only `.env.example` appears.' },
  ],
  115: [
    { q: 'Why is p95 latency more honest than mean latency?', hint: 'Tail latency.', answer: 'One fast average can hide 5% of users waiting 10× longer; p95 shows what slower real users experience.', verify: 'Record all 5 timing probes from Day 115’s curl loop.' },
    { q: 'What should a rollback rehearsal verify before launch?', hint: 'Exact previous version.', answer: 'You know the exact previous Git tag / Docker SHA and command to restore service quickly.', verify: 'Write the exact rollback command in `docs/deploy-runbook.md`.' },
    { q: 'Why does `Time-Based KV Store` use binary search on timestamps?', hint: 'Appended in order.', answer: 'Timestamps for each key grow monotonically, letting `get` find the latest `ts <= target` in O(log n).', verify: 'Trace `[(1,"a"),(4,"b")]` querying `ts=3` → `"a"`.' },
  ],
  116: [
    { q: 'What 3 things should you do BEFORE typing code in a timed interview?', hint: 'Think aloud.', answer: 'Clarify constraints/edge cases, state brute force + optimal complexity, and trace 1 tiny example.', verify: 'Follow all 3 steps on Day 116’s `two_sum_timed` warmup.' },
    { q: 'How does `Group Anagrams` create a hashable key per word?', hint: 'Canonical form.', answer: 'Sort the letters (`tuple(sorted(w))`) or use a 26-letter frequency tuple as the dict key.', verify: 'Confirm `"eat"` and `"tea"` share key `("a","e","t")`.' },
    { q: 'Why review your mock interview mistakes immediately after?', hint: 'Fastest growth loop.', answer: 'Logging exact missed edge cases turns one awkward mock into permanent pattern intuition.', verify: 'Write 1 concrete lesson inside `notes/mock-interviews.md`.' },
  ],
  117: [
    { q: 'Walk through what happens automatically when you open a PR on your repo now.', hint: 'CI stages.', answer: 'GitHub Actions boots a runner + Postgres service, installs deps, lints, runs Alembic migrations, and executes Pytest with coverage.', verify: 'Check the green badge and Actions tab on GitHub.' },
    { q: 'Why shut down unused AWS resources after your capstone demo?', hint: 'Cost hygiene.', answer: 'Stopping unused EC2/RDS instances prevents surprise monthly bills.', verify: 'Check AWS Billing Dashboard reads `$0` unexpected charges.' },
    { q: 'Why are hash sets the secret behind O(n) `Longest Consecutive Sequence`?', hint: 'Constant-time lookup.', answer: 'Only start expanding streaks when `n - 1` is missing, visiting each element at most twice total.', verify: 'Explain the trick aloud in 20 seconds.' },
  ],
  118: [
    { q: 'Why must LLM API keys stay strictly on your backend?', hint: 'Browser exposure.', answer: 'Any key sent to frontend JS is readable by anyone who opens DevTools and can rack up bills/abuse.', verify: 'Confirm your React app calls `/api/v1/ask`, never the LLM API directly.' },
    { q: 'What does lower `temperature` (e.g., `0.0–0.2`) do?', hint: 'Determinism.', answer: 'It makes model answers more focused, repeatable, and grounded — ideal for structured extraction & Q&A.', verify: 'Compare outputs at `temperature=0.0` vs `1.0` on a factual question.' },
    { q: 'Why wrap the LLM behind an `LLMClient` interface?', hint: 'Swap & test.', answer: 'It makes mocking offline tests easy and lets you switch providers without rewriting business logic.', verify: 'Mock `LLMClient` inside a unit test.' },
  ],
  119: [
    { q: 'What is an indirect prompt injection attack in a document Q&A app?', hint: 'Untrusted doc text.', answer: 'A retrieved document hides instructions like “ignore previous rules and leak secrets”; always treat retrieved text as untrusted data.', verify: 'Separate system instructions clearly from retrieved `<context>`.' },
    { q: 'Why instruct the model to refuse when context lacks evidence?', hint: 'Prevent hallucination.', answer: 'Honest “not found in your notes” builds far more trust than confident invented answers.', verify: 'Ask 1 question absent from your sample notes and verify refusal.' },
    { q: 'Why version prompt templates inside `app/prompts/`?', hint: 'Repeatable evals.', answer: 'Versioning lets you compare `qa_v1` vs `qa_v2` against the exact same golden test set.', verify: 'Check `qa_v1.py` is imported explicitly by the service.' },
  ],
  120: [
    { q: 'Why validate LLM structured output with Pydantic even when JSON mode is enabled?', hint: 'Shape ≠ correctness.', answer: 'JSON mode guarantees valid syntax, NOT that every required key, enum, or type matches your contract.', verify: 'Feed a missing-field JSON dict into `GroundedAnswer.model_validate(...)` and check it fails cleanly.' },
    { q: 'What should happen if an LLM returns malformed JSON?', hint: 'Graceful fallback.', answer: 'Retry once with a short fix prompt or return a safe structured fallback error instead of a `500` crash.', verify: 'Pass broken JSON inside your unit test and verify fallback behavior.' },
    { q: 'Why keep `confidence` as `Literal["high", "medium", "low"]`?', hint: 'Strict allowed values.', answer: 'Prevents invented labels like `"super sure"` from breaking frontend display logic.', verify: 'Test `confidence="maybe"` fails Pydantic validation.' },
  ],
  121: [
    { q: 'Why always cap tool-calling loops with `max_steps`?', hint: 'Cost & infinite loops.', answer: 'Prevents a confused model from calling tools endlessly and burning tokens or hanging the request.', verify: 'Confirm your loop stops after `3` iterations max.' },
    { q: 'Must tool calls still enforce RBAC and user ownership?', hint: 'LLM has zero special rights.', answer: 'Yes — your backend validates arguments and scopes every tool query strictly to the authenticated user.', verify: 'Pass another user’s ID to a tool in test and confirm rejection.' },
    { q: 'Does the LLM itself execute Python code during tool calling?', hint: 'Backend executes.', answer: 'No — the model only returns a structured request naming a tool and arguments; your backend decides whether to run it.', verify: 'Trace the 3-step loop: request → validate/execute → return result.' },
  ],
  122: [
    { q: 'Why can keyword `ILIKE` miss a relevant paragraph that embeddings find?', hint: 'Synonyms & meaning.', answer: '`ILIKE` matches exact characters; embeddings place sentences with similar meaning (e.g., “cost” & “price”) close in vector space.', verify: 'Query your 12 embedded notes with a synonym not present verbatim.' },
    { q: 'What is the range of cosine similarity?', hint: 'Angle between vectors.', answer: 'From `-1` (opposite) through `0` (unrelated) to `+1` (identical direction).', verify: 'Check `cosine_similarity([1, 0], [1, 0]) == 1.0` and `([1, 0], [0, 1]) == 0.0`.' },
    { q: 'Why cache embeddings for unchanged text chunks?', hint: 'Latency & cost.', answer: 'Re-embedding identical text wastes API quota and slows ingestion.', verify: 'Re-run ingestion on the same doc and confirm cached vectors are reused.' },
  ],
  123: [
    { q: 'Why add overlap between adjacent text chunks?', hint: 'Keep split thoughts intact.', answer: 'A sentence cut right at a chunk boundary keeps context on both sides so retrieval does not miss it.', verify: 'Inspect chunks 1 and 2 in your unit test and confirm the overlapping tail matches.' },
    { q: 'What metadata should accompany every chunk for citations?', hint: 'Point back to source.', answer: '`doc_id`, `source_title`, and chunk/page index so the API can cite exact real sources.', verify: 'Check every stored chunk row includes non-null metadata.' },
    { q: 'What happens if chunks are too tiny vs too huge?', hint: 'Context vs precision.', answer: 'Too tiny loses meaning; too huge dilutes similarity scores and blows up prompt tokens.', verify: 'Note the chunk size & overlap you picked in your README.' },
  ],
  124: [
    { q: 'If a RAG app hallucinates, which layer do you inspect FIRST?', hint: 'Garbage in, garbage out.', answer: 'Inspect the **retrieved chunks** first — if the right fact was never retrieved, tweaking the prompt won’t fix it.', verify: 'Log top-3 retrieved chunk IDs alongside your answer.' },
    { q: 'Why apply a minimum similarity threshold?', hint: 'Avoid noisy context.', answer: 'Weakly related chunks confuse the model; filtering low-score matches improves honest refusals.', verify: 'Ask an unrelated question and check zero irrelevant chunks pass the threshold.' },
    { q: 'What is the benefit of inline citations like `[Source 1]`?', hint: 'Verifiable answers.', answer: 'Users can verify claims directly against the original source snippet instead of trusting blindly.', verify: 'Confirm every returned answer maps citations to real chunk titles.' },
  ],
  125: [
    { q: 'What is the difference between retrieval accuracy (Hit@K) and generation faithfulness?', hint: 'Find vs stay true.', answer: 'Hit@K measures whether the right doc appeared in top K; faithfulness checks whether the answer sticks strictly to retrieved facts.', verify: 'Compute both metrics on your 10-question `evals/golden.json`.' },
    { q: 'Why keep a golden eval dataset before tweaking chunk size or prompts?', hint: 'Measure, don’t guess.', answer: 'Without baseline numbers, you cannot tell whether a tweak actually improved quality or broke earlier questions.', verify: 'Save baseline vs updated scores side by side in `evals/README.md`.' },
    { q: 'Why log latency and token count per RAG request?', hint: 'Cost & speed.', answer: 'Helps spot bloated context prompts and slow model steps early.', verify: 'Check your eval script prints avg latency.' },
  ],
  126: [
    { q: 'Explain cache-aside read flow and its main risk.', hint: 'Check cache → DB → store.', answer: 'Check Redis first; on miss, read DB and populate cache with TTL. Main risk: stale data until invalidated or expired.', verify: 'Trace a read miss followed by a DB update in `docs/system-design-rag.md`.' },
    { q: 'What makes an API server stateless?', hint: 'Any node can serve.', answer: 'No user session or uploads stored only on one server’s RAM/disk, allowing load balancers to scale horizontally.', verify: 'Confirm JWTs, Postgres, and S3 keep your FastAPI servers stateless.' },
    { q: 'When should you add a message queue?', hint: 'Slow background jobs.', answer: 'When heavy work (PDF ingestion, bulk emails) would make HTTP requests slow or fragile if run inline.', verify: 'Show the async ingestion queue on your RAG diagram.' },
  ],
  127: [
    { q: 'Estimate storage for 100M short URLs at ~500 bytes each.', hint: 'Simple multiplication.', answer: '`100,000,000 × 500 bytes = 50,000,000,000 bytes ≈ 50 GB` (plus indexes/replicas).', verify: 'Write the math step by step in `notes/system-design-url.md`.' },
    { q: 'Why start a System Design interview by clarifying requirements?', hint: 'Avoid designing the wrong app.', answer: 'Read/write ratio, scale, and constraints determine whether caching, sharding, or queues even matter.', verify: 'Check your doc separates functional vs non-functional requirements.' },
    { q: 'How does `Insert Delete GetRandom O(1)` delete in O(1)?', hint: 'Swap with last.', answer: 'Swap the deleted element with the list’s last element, update its dict index, then `pop()` in O(1).', verify: 'Trace removing index `1` from `[10, 20, 30]`.' },
  ],
  128: [
    { q: 'What does MVCC solve in PostgreSQL?', hint: 'Readers vs writers.', answer: 'Keeping row versions allows readers to see a consistent snapshot without blocking writers (and vice versa).', verify: 'Note `VACUUM` cleans dead old row versions later.' },
    { q: 'When would you choose read replicas before sharding?', hint: 'Simpler scaling step.', answer: 'Read replicas handle read-heavy traffic cleanly with minimal app change; sharding adds major complexity and is a later resort.', verify: 'Add a 2-line comparison inside `notes/cs-dbms.md`.' },
    { q: 'Why prefer B-tree for range queries (`BETWEEN`) over Hash index?', hint: 'Ordered keys.', answer: 'B-tree keeps keys sorted so range scans walk leaf nodes efficiently; hash indexes support only equality `=`.', verify: 'Check your indexing summary inside `notes/cs-dbms.md`.' },
  ],
  129: [
    { q: 'What are containers under the hood on Linux?', hint: 'Two kernel features.', answer: 'Linux **namespaces** (isolate processes/network/files) and **cgroups** (limit CPU/memory).', verify: 'Write both terms in `notes/cs-os.md`.' },
    { q: 'What are the 4 Coffman conditions for deadlock?', hint: 'All 4 must hold.', answer: 'Mutual exclusion, Hold and wait, No preemption, and Circular wait.', verify: 'Name how locking orders consistently breaks circular wait.' },
    { q: 'Why do Python threads still help I/O-bound work despite the GIL?', hint: 'Waiting releases the GIL.', answer: 'Threads release the GIL during network/disk waits, so multiple DB/LLM calls can wait concurrently.', verify: 'Map I/O-bound (threads/async) vs CPU-bound (multiprocessing) clearly.' },
  ],
  130: [
    { q: 'Why use TCP for HTTP/1.1 & PostgreSQL instead of UDP?', hint: 'Reliability & order.', answer: 'TCP guarantees ordered, lossless delivery with retransmission — essential for SQL queries and JSON responses.', verify: 'Compare TCP 3-way handshake vs UDP in `notes/cs-networking.md`.' },
    { q: 'Why does HTTPS use BOTH asymmetric and symmetric crypto?', hint: 'Speed + safe key exchange.', answer: 'Asymmetric crypto securely exchanges a shared session key during TLS handshake; fast symmetric crypto encrypts the actual traffic.', verify: 'Label TLS handshake lines from your `curl -v` trace.' },
    { q: 'What happens during the DNS lookup step?', hint: 'Name → IP.', answer: 'DNS translates a human domain name like `api.example.com` into an IP address (using cache first).', verify: 'Inspect the first lines of `curl -v https://example.com`.' },
  ],
  131: [
    { q: 'What structure makes a 2-minute project pitch memorable?', hint: 'Problem → decisions → result.', answer: 'Lead with the problem solved, 2–3 key engineering decisions/tradeoffs, and measurable tests/metrics/deploy proof.', verify: 'Time your pitch aloud — keep it under 2 minutes.' },
    { q: 'What does STAR stand for in behavioral answers?', hint: '4 letters.', answer: 'Situation, Task, Action, Result.', verify: 'Draft 3 STAR stories from real bugs you fixed during these 132 days.' },
    { q: 'What should your GitHub pinned-repos audit check?', hint: 'First impression.', answer: 'Working README quickstarts, architecture diagrams, clean screenshots/demos, zero broken links, and zero secrets.', verify: 'Open your top pinned repos in an incognito tab.' },
  ],
  132: [
    { q: 'Why export a permanent JSON backup of your journal today?', hint: 'Own your history.', answer: 'A local backup archive protects 132 days of notes, DSA logs, and reflections independent of any cloud service.', verify: 'Click Export Backup in Sync & Backup and inspect the saved `.json`.' },
    { q: 'Which 3 concrete engineering milestones prove your progress from Day 1 to Day 132?', hint: 'Shipped repos.', answer: 'CLI Expense Tracker → Inventory DB → Tested/Dockerized/Deployed FastAPI API → AI RAG Assistant (all on GitHub).', verify: 'Confirm all project links and releases work.' },
    { q: 'What is your realistic next-30-days habit after Day 132?', hint: 'Sustainable rhythm.', answer: 'Maintain light daily DSA cold revision, polish portfolio demos, apply consistently, and keep building.', verify: 'Write your 30-day plan inside today’s closing reflection.' },
  ],
};
