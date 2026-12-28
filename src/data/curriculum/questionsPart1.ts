export interface TopicPracticeQuestion {
  q: string;
  hint: string;
  answer: string;
  verify: string;
}

/** Topic-specific practice Q&As (3 per day) for Days 1–44. */
export const QUESTIONS_PART_1: Record<number, TopicPracticeQuestion[]> = {
  1: [
    { q: 'What is a variable in simple words?', hint: 'Picture a labeled jar holding a value.', answer: 'A variable is a named storage slot that holds a value so you can reuse or update it later.', verify: 'Create `city = "Delhi"`, print it, reassign `city = "Pune"`, and print again.' },
    { q: 'What is the difference between `"20"` (str) and `20` (int)?', hint: 'Think about what happens when you add `+ 5`.', answer: '`"20"` is text (string), while `20` is a whole number (int) that supports math like `20 + 5 == 25`.', verify: 'Run `print(type("20"), type(20))` in Python and check the two types printed.' },
    { q: 'Why is O(n) preferred over O(n²) as data grows?', hint: 'Compare `n = 1000` for both.', answer: 'At `n = 1000`, O(n) does ~1,000 steps while O(n²) does ~1,000,000 steps — much slower.', verify: 'Calculate steps for `n = 10` and `n = 100` on paper for both.' },
  ],
  2: [
    { q: 'Why does `input()` return a string instead of a number?', hint: 'Users can type letters, spaces, or digits.', answer: '`input()` cannot guess whether you expect text or math, so it always gives `str` until you convert it.', verify: 'Run `type(input("Num: "))` after typing `42`.' },
    { q: 'Why should money never be stored as raw binary float?', hint: 'Check what `0.1 + 0.2` prints.', answer: 'Binary floats cannot represent base-10 decimals exactly, causing errors like `0.30000000000000004`.', verify: 'Compare `print(0.1 + 0.2)` against `Decimal("0.10") + Decimal("0.20")`.' },
    { q: 'What values evaluate to False in Python?', hint: 'Think about empty containers and zero.', answer: '`False`, `None`, `0`, `0.0`, `""`, `[]`, `{}`, and `set()` are all falsy.', verify: 'Run `bool("")`, `bool(0)`, `bool([])`, and `bool("hi")` in Python.' },
  ],
  3: [
    { q: 'What does `"" or "fallback"` evaluate to?', hint: '`or` returns the first truthy value, not always a boolean.', answer: 'It returns `"fallback"` because `""` is falsy so Python moves to the second operand.', verify: 'Run `print("" or "fallback")` and `print("ok" or "fallback")`.' },
    { q: 'How do guard clauses make code safer to edit?', hint: 'Think about early `return` at the top.', answer: 'Checking invalid inputs first and returning early flattens deep nested `if` blocks so each rule is clear.', verify: 'Rewrite a nested 3-level `if` with early returns and test both valid and invalid inputs.' },
    { q: 'What happens if you use `=` instead of `==` inside an `if` condition?', hint: 'One assigns; the other compares.', answer: 'Python raises a `SyntaxError` because `=` is assignment, not equality comparison `==`.', verify: 'Test `x = 5` followed by `print(x == 5)` in the terminal.' },
  ],
  4: [
    { q: 'When does a `for ... else` block execute in Python?', hint: 'Does `break` affect it?', answer: 'The `else` block runs only if the loop finishes normally without hitting `break`.', verify: 'Write a tiny search loop with and without `break` and print inside `else:`.' },
    { q: 'What is the time complexity of two nested loops over length n?', hint: 'Inner loop runs `n` times for each of `n` outer steps.', answer: 'O(n²) because total iterations scale like `n × n`.', verify: 'Count total `print` iterations for `n = 4` (16 total).' },
    { q: 'When is `enumerate(items)` cleaner than `range(len(items))`?', hint: 'Think about readability and off-by-one bugs.', answer: 'When you need both the index and the item value without manually indexing `items[i]`.', verify: 'Loop `for idx, val in enumerate(["a", "b"], start=1): print(idx, val)`.' },
  ],
  5: [
    { q: 'Why is `def f(items=[]):` dangerous?', hint: 'Default values are evaluated once, not per call.', answer: 'Every call that omits `items` shares the exact same list object, leaking values across calls.', verify: 'Call `f(1)` then `f(2)` with `items=[]` and inspect the returned list growing unexpectedly.' },
    { q: 'What is the lookup order of LEGB?', hint: 'Inside out toward Python built-ins.', answer: 'Local → Enclosing → Global → Built-in.', verify: 'Define a global `x = "G"` and a local `x = "L"` inside a function; print `x` inside and outside.' },
    { q: 'What is the difference between a pure function and one with side effects?', hint: 'Think about printing, saving files, or editing globals.', answer: 'A pure function returns a value using only its inputs without modifying external state.', verify: 'Check whether `def add(a, b): return a + b` changes anything outside itself.' },
  ],
  6: [
    { q: 'Why are strings immutable in Python?', hint: 'Can you run `s[0] = "X"`?', answer: 'Strings cannot be modified in place; any method like `.strip()` returns a new string, making them hashable and safe.', verify: 'Try `s = "abc"; s.upper(); print(s)` and observe `s` stays `"abc"`.' },
    { q: 'Why is `"".join(parts)` better than `s += part` inside large loops?', hint: 'Remember immutability copies the string each time.', answer: 'Repeated `+=` can create many copies (up to O(n²)); `"".join(parts)` allocates once in O(n).', verify: 'Join `["a", "b", "c"]` with `"-".join(...)` and confirm `"a-b-c"`.' },
    { q: 'Why prefer `.casefold()` over `.lower()` for case-insensitive matching?', hint: 'Think about international text like `"ß"`.', answer: '`.casefold()` applies stronger Unicode normalization rules so comparisons stay consistent across languages.', verify: 'Compare `"  Food ".strip().casefold()` with `"FOOD".casefold()`.' },
  ],
  7: [
    { q: 'Explain `O(1)` vs `O(n)` with an example from your Expense Tracker.', hint: 'Checking 1 item vs summing every item.', answer: 'Accessing `expenses[0]` is O(1); adding up all saved expenses is O(n) because you touch each record.', verify: 'Double your sample list from 5 to 10 items and check which helper does double the steps.' },
    { q: 'Why does separating `validators.py` from the menu loop help?', hint: 'Think about testing and reusing logic.', answer: 'You can test and reuse validation rules independently without typing into `input()` prompts.', verify: 'Import one validator function inside a quick `python -c` command and test `-10`.' },
    { q: 'What bug can happen if you convert `input()` straight to `int()` without checking?', hint: 'What if the user types `"abc"`?', answer: 'Python raises `ValueError` and crashes the program unless validated or caught.', verify: 'Test `int("abc")` in a Python shell and read the exception name.' },
  ],
  8: [
    { q: 'Why does `b = a` mutate `a` when you call `b.append(1)`?', hint: 'Does `=` copy the list or the reference?', answer: 'Both names point to the exact same list object in memory; use `a.copy()` or `a[:]` for a shallow copy.', verify: 'Run `a = [1]; b = a; b.append(2); print(a)` vs `b = a.copy()`.' },
    { q: 'When is a regular `for` loop clearer than a list comprehension?', hint: 'Think about multi-line logic or side effects.', answer: 'When you have multiple conditions, nested steps, or error handling where a one-liner hurts readability.', verify: 'Compare a 2-level nested comprehension against a plain loop with another reader in mind.' },
    { q: 'Why is `list.insert(0, x)` O(n) while `list.append(x)` is amortized O(1)?', hint: 'Think about shifting existing elements right.', answer: 'Inserting at index 0 must shift every element one slot right, whereas appending adds at the end.', verify: 'Trace the elements moved when inserting `9` at index 0 of `[1, 2, 3, 4]`.' },
  ],
  9: [
    { q: 'Why can a tuple be a dictionary key while a list cannot?', hint: 'Dictionaries rely on stable hashes.', answer: 'Tuples (of immutable items) cannot change after creation, so their hash stays fixed; mutable lists are unhashable.', verify: 'Try `{(2027, 1): 500}` vs `{[2027, 1]: 500}` in Python.' },
    { q: 'What does `a, b = b, a` do under the hood?', hint: 'Look at the right-hand side first.', answer: 'Python packs `(b, a)` into a temporary tuple, then unpacks it into `a` and `b` cleanly without a temp variable.', verify: 'Run `a, b = 10, 20; a, b = b, a; print(a, b)`.' },
    { q: 'What does `first, *middle, last = [1, 2, 3, 4]` assign?', hint: 'The `*` collects remaining items into a list.', answer: '`first = 1`, `middle = [2, 3]`, and `last = 4`.', verify: 'Print all three variables in Python.' },
  ],
  10: [
    { q: 'What happens conceptually during a hash collision?', hint: 'Two keys map to the same bucket slot.', answer: 'The dict stores/probes carefully inside the hash table and compares actual keys with `==` to return the right value.', verify: 'Confirm `d = {1: "a", 1.0: "b"}` has length 1 because `1 == 1.0` and share the same hash.' },
    { q: 'When should you prefer `.get(k, default)` over `d[k]`?', hint: 'Think about missing keys.', answer: 'When a key might be absent and you want a safe default instead of a `KeyError` crash.', verify: 'Run `{"food": 10}.get("rent", 0)` and compare with `{"food": 10}["rent"]`.' },
    { q: 'How does `collections.Counter` simplify word-frequency counting?', hint: 'No manual `if word in counts:` check needed.', answer: '`Counter(words)` builds `{word: count}` directly in O(n) time in one readable line.', verify: 'Run `from collections import Counter; print(Counter(["a", "b", "a"]))`.' },
  ],
  11: [
    { q: 'How do you create an empty set (why not `{}`)?', hint: 'Dictionaries already claimed curly braces.', answer: 'Use `set()`, because `{}` creates an empty dictionary (`dict`).', verify: 'Run `print(type({}), type(set()))`.' },
    { q: 'What is the time complexity of checking `x in my_set` vs `x in my_list`?', hint: 'Hash lookup vs linear scan.', answer: '`x in my_set` is O(1) average; `x in my_list` is O(n).', verify: 'Recall why loops checking `in my_list` silently degrade to O(n²).' },
    { q: 'What does `a ^ b` return for two sets?', hint: 'Symmetric difference.', answer: 'Items present in either `a` or `b`, but NOT in both.', verify: 'Run `print({1, 2, 3} ^ {2, 3, 4})` and expect `{1, 4}`.' },
  ],
  12: [
    { q: 'How do left and right pointers move in a palindrome check?', hint: 'Start at opposite ends.', answer: 'Compare `s[left]` and `s[right]`; if equal, move `left += 1` and `right -= 1` until `left >= right`.', verify: 'Trace `"racecar"` step by step on paper.' },
    { q: 'When do you use slow/fast pointers instead of opposite-end pointers?', hint: 'Think about compacting in-place like Move Zeroes.', answer: 'When preserving order while filtering/compacting elements or detecting a cycle in one forward pass.', verify: 'Trace `move_zeroes([0, 1, 0, 3])` marking `write` and `read` indices.' },
    { q: 'Why do two pointers avoid nested O(n²) loops?', hint: 'Each pointer only crosses the array once.', answer: 'Together `left` and `right` visit each element at most once, keeping total time O(n) and space O(1).', verify: 'Count pointer moves on a 6-item list.' },
  ],
  13: [
    { q: 'Why does `if __name__ == "__main__":` matter?', hint: 'Compare running a file vs importing it.', answer: 'It ensures demo/CLI code runs only when executed directly, not when another module imports your helpers.', verify: 'Add a print under that guard and import the file from another script.' },
    { q: 'What causes circular imports and how do you break them?', hint: 'File A imports B, and B imports A.', answer: 'Two modules depending on each other at top level; break the cycle by moving shared types into a third module.', verify: 'Check your `expense_tracker/` imports form a simple one-way tree.' },
    { q: 'How does fixed sliding window compute sums in O(n) instead of O(n·k)?', hint: 'Update by dropping left and adding right.', answer: 'Instead of re-summing all `k` elements, subtract the element leaving the window and add the new entering element.', verify: 'Verify `[100, 200, 50, 300]` with `k=2` gives sums `300, 250, 350`.' },
  ],
  14: [
    { q: 'Which Python collection gives O(1) average membership checks?', hint: 'Uses hashing instead of scanning.', answer: '`set` (and dictionary keys) give O(1) average lookup.', verify: 'Confirm `"food" in {"food", "rent"}` works without loops.' },
    { q: 'Why is a frequency dict useful for Valid Anagram?', hint: 'Same letters with identical counts.', answer: 'Increment counts for string `a`, decrement for string `b`; all counts equal 0 iff they are anagrams.', verify: 'Test `is_anagram("listen", "silent")` and `is_anagram("ab", "abc")`.' },
    { q: 'When should you prefer a `tuple` over a `list`?', hint: 'Fixed record vs growing collection.', answer: 'Use a tuple for fixed heterogeneous records like `(year, month)` and lists for mutable growing items.', verify: 'Check your monthly rollup key uses `(year, month)`.' },
  ],
  15: [
    { q: 'What happens if you define `items = []` directly on a class body?', hint: 'Shared mutable state across instances.', answer: 'Every instance shares that single list, so adding to one object mutates all of them; assign `self.items = []` inside `__init__`.', verify: 'Create 2 instances and confirm appending to `a.items` does not touch `b.items`.' },
    { q: 'Why validate inside `__init__`?', hint: 'Invalid objects should never exist.', answer: 'Validating at creation protects class invariants so later methods can trust the data is valid.', verify: 'Try creating `Expense(amount=-5, ...)` and confirm it raises `ValueError`.' },
    { q: 'What does `self` refer to inside an instance method?', hint: 'Look at `book.add(item)`.', answer: 'It refers to the specific instance (`book`) calling the method.', verify: 'Print `id(self)` inside a method and compare with `id(book)`.' },
  ],
  16: [
    { q: 'When should a dataclass use `field(default_factory=list)`?', hint: 'Mutable default trap inside dataclasses.', answer: 'Whenever a field defaults to a mutable container like `list`, `dict`, or `set` so each instance gets its own copy.', verify: 'Create two dataclass instances and confirm mutating one list leaves the other empty.' },
    { q: 'What is the difference between `__repr__` and `__str__`?', hint: 'Developer debugging vs end-user display.', answer: '`__repr__` aims for unambiguous developer representation; `__str__` aims for clean human-readable output.', verify: 'Compare `repr(obj)` and `str(obj)` in Python.' },
    { q: 'What benefit does `frozen=True` give a value-object dataclass?', hint: 'Prevents accidental mutation.', answer: 'Attributes cannot be reassigned after creation, and the object becomes hashable when its fields are immutable.', verify: 'Try reassigning a field on a `frozen=True` dataclass and observe `FrozenInstanceError`.' },
  ],
  17: [
    { q: 'Give one reason to prefer composition over deep inheritance.', hint: 'Has-a vs tightly coupled is-a.', answer: 'Composition lets you swap helper components (like storage backends) cleanly without brittle base-class changes.', verify: 'Check `ExpenseBook` receives a `StorageBackend` instead of inheriting from a file class.' },
    { q: 'What happens in Binary Search if you write `left = mid` instead of `left = mid + 1`?', hint: 'Watch a 2-item list.', answer: 'It can enter an infinite loop because `mid` never advances past `left`.', verify: 'Trace `nums = [1, 3], target = 3` on paper with both formulas.' },
    { q: 'Why does `left + (right - left) // 2` avoid overflow in fixed-width languages?', hint: 'No huge `left + right` sum.', answer: 'It finds the exact same midpoint safely without adding two large indices together.', verify: 'Check `left = 2, right = 8` gives `5` with both formulas.' },
  ],
  18: [
    { q: 'What does “stable sort” mean?', hint: 'Look at items with equal sort keys.', answer: 'Equal items keep their exact original relative order after sorting (Python Timsort is stable).', verify: 'Sort `[("Food", 1), ("Food", 2)]` by category and verify order stays `1, 2`.' },
    { q: 'Why does searching the left boundary set `right = mid - 1` even on a match?', hint: 'An earlier match may exist.', answer: 'Recording `ans = mid` and continuing left guarantees finding the very first occurrence.', verify: 'Trace `[2, 2, 2, 5]` targeting `2` and confirm index `0` is returned.' },
    { q: 'Why does Insertion Sort run in O(n) on nearly sorted data?', hint: 'Watch the inner `while` loop.', answer: 'When items are already in order, the inner shift loop barely runs.', verify: 'Run Insertion Sort trace on `[1, 2, 3, 4]` and count swaps (0).' },
  ],
  19: [
    { q: 'Why is `except Exception: pass` dangerous?', hint: 'Silent failures hide real bugs.', answer: 'It swallows unexpected bugs silently, leaving corrupt state or mysterious empty results with zero clues.', verify: 'Catch only specific exceptions like `ValueError` and log or raise a clear message.' },
    { q: 'When does the `else` block inside `try / except / else / finally` run?', hint: 'Does it run when an error occurred?', answer: '`else` runs only if the `try` block succeeded with NO exception; `finally` always runs.', verify: 'Test a small `try/except/else/finally` with both `"10"` and `"bad"`.' },
    { q: 'Why create custom subclasses like `ValidationError(ExpenseError)`?', hint: 'Domain-specific handling.', answer: 'Callers can catch all app errors via `ExpenseError` or handle specific cases like `NotFoundError` differently.', verify: 'Catch `ValidationError` separately from `StorageError` in a test call.' },
  ],
  20: [
    { q: 'Why should you always pass `encoding="utf-8"` when opening text files?', hint: 'Windows vs Linux defaults differ.', answer: 'Platform defaults vary (e.g., cp1252 on Windows); explicit UTF-8 prevents crashes on symbols like `₹`.', verify: 'Write and read back `"₹250 Coffee"` using `encoding="utf-8"`.' },
    { q: 'What prevents partial corrupt files during a crash?', hint: 'Write temp first, then rename.', answer: 'Atomic save: write to a temporary file first, then swap it in place with `Path.replace()`.', verify: 'Confirm original file stays intact if an error occurs before `replace()`.' },
    { q: 'Why use `pathlib.Path` over manual string path concatenation?', hint: 'Windows `\\` vs macOS/Linux `/`.', answer: '`Path` handles OS separators safely and offers readable methods like `.exists()` and `.mkdir(parents=True)`.', verify: 'Print `Path("docs") / "spec.md"` in Python.' },
  ],
  21: [
    { q: 'Why does Floyd’s slow/fast pointer always meet inside a cycle?', hint: 'Compare their relative speed.', answer: 'Inside a cycle, fast gains 1 node per step on slow, so it cannot skip past slow without landing on it.', verify: 'Trace a 3-node cycle `1 → 2 → 3 → 2` step by step.' },
    { q: 'What is the space complexity of recursive vs iterative linked list reversal?', hint: 'Call stack frames.', answer: 'Iterative uses O(1) extra space; recursive uses O(n) call-stack frames.', verify: 'Compare pointer variables vs recursive depth on a 5-node list.' },
    { q: 'Why do you save `nxt = curr.next` before flipping `curr.next = prev`?', hint: 'Avoid losing the rest of the list.', answer: 'Overwriting `curr.next` first would drop the reference to all remaining nodes.', verify: 'Trace flipping `1 → 2 → 3` on paper.' },
  ],
  22: [
    { q: 'Why serialize `Decimal` as a string in JSON?', hint: 'JSON only has floating-point numbers.', answer: 'Storing `"10.20"` as text avoids JSON float rounding errors and restores cleanly via `Decimal(...)`.', verify: 'Round-trip `Decimal("10.20")` through `json.dumps` and `json.loads`.' },
    { q: 'What does `indent=2` do when saving JSON?', hint: 'Readability vs file size.', answer: 'It pretty-prints JSON with 2-space indentation so humans can inspect saved data easily.', verify: 'Open your saved JSON file and confirm readable multi-line formatting.' },
    { q: 'Why include a `schema_version` field in saved JSON?', hint: 'Future migrations.', answer: 'It lets newer versions of your app detect old formats and upgrade them safely without losing data.', verify: 'Inspect `version: 1` inside your exported LifeFlow backup.' },
  ],
  23: [
    { q: 'Why must you pass `newline=""` when opening CSV files in Python?', hint: 'Avoid blank lines on Windows.', answer: 'The `csv` module handles line endings itself; omitting `newline=""` causes double-spaced blank rows on Windows.', verify: 'Write 2 rows with and without `newline=""` and inspect the raw file.' },
    { q: 'Why does `line.split(",")` break on real CSV notes?', hint: 'Think about `"Tea, bun"`.', answer: 'Commas inside quoted text split into extra fake columns; `csv.DictReader` parses quotes properly.', verify: 'Test importing a row containing `"Tea, bun"` via `DictReader`.' },
    { q: 'How should a bulk importer handle 1 bad row among 50 valid rows?', hint: 'Don’t silently drop or crash.', answer: 'Skip the invalid row, record the line number and reason, and report `(imported_count, skipped_rows)`.', verify: 'Put 1 negative amount row in your test CSV and verify the summary report.' },
  ],
  24: [
    { q: 'Why send error messages to `stderr` instead of `stdout`?', hint: 'Think about Unix pipes.', answer: '`stdout` carries program data; sending errors to `stderr` keeps piped data clean.', verify: 'Redirect `stdout` with `> out.txt` while triggering an error and confirm the error prints on screen.' },
    { q: 'What exit code signals success in Unix/Windows CLIs?', hint: 'Zero vs non-zero.', answer: 'Exit code `0` means success; non-zero (e.g., `1` or `2`) signals an error.', verify: 'Run `python day24_cli.py --help` and check `$LASTEXITCODE` / `$?` is `0`.' },
    { q: 'How do subparsers make a CLI easier to learn?', hint: 'Compare flags vs verbs.', answer: 'Subcommands (`add`, `list`, `delete`) give each action its own focused flags and `--help` page.', verify: 'Run `python day24_cli.py add --help`.' },
  ],
  25: [
    { q: 'When should you use `WARNING` vs `ERROR`?', hint: 'Did the operation still succeed?', answer: '`WARNING` flags unusual but recoverable events (85% budget); `ERROR` flags failed operations.', verify: 'Review your log lines and confirm only failed tasks use `ERROR`.' },
    { q: 'How does `logging` keep diagnostics from polluting `stdout`?', hint: 'Handlers and levels.', answer: 'You can send logs to a file or `stderr` and hide `DEBUG` noise unless `--verbose` is passed.', verify: 'Run with `level=logging.WARNING` and confirm `INFO` lines disappear.' },
    { q: 'Why must passwords and API keys never be logged?', hint: 'Logs are often shared or stored longer.', answer: 'Anyone with log access or bug-report copies could steal leaked credentials immediately.', verify: 'Scan your `logging.*` calls to confirm zero secrets are formatted in.' },
  ],
  26: [
    { q: 'What does `str | None` mean in Python 3.10+?', hint: 'Union type hint.', answer: 'The value may be either a `str` or `None` (optional text).', verify: 'Annotate a function `def greet(name: str | None) -> str:` and check it reads clearly.' },
    { q: 'Why can Python still run when a type hint is wrong at runtime?', hint: 'Dynamic typing vs static checking.', answer: 'Python ignores most annotations at runtime; tools like `mypy` or `pyright` catch mismatches before running.', verify: 'Notice `x: int = "hello"` runs in Python without raising a `TypeError`.' },
    { q: 'Why test pure calculation logic separately from file I/O?', hint: 'Speed and reliability.', answer: 'Pure tests run in milliseconds with zero temp files or flaky disk failures.', verify: 'Run your `assert apply_tax(...)` checks with zero file writes.' },
  ],
  27: [
    { q: 'Can a stranger run your project in under 60 seconds using your README?', hint: 'Think about fresh clone steps.', answer: 'A strong README lists exact install, run, test, and sample output commands with zero guesswork.', verify: 'Clone your repo into a temp folder and follow ONLY your README.' },
    { q: 'Walk through Kadane’s algorithm state update.', hint: 'Extend previous subarray or restart here?', answer: '`curr = max(x, curr + x)` decides whether adding `x` helps or restarting fresh is better; `best = max(best, curr)`.', verify: 'Trace `[-2, 1, -3, 4, -1, 2, 1]` and verify `best == 6`.' },
    { q: 'Why test empty DB and year-rollover edge cases before releasing?', hint: 'First-time users hit empty state immediately.', answer: 'Most beginner crashes happen on zero rows (`ZeroDivisionError`) or Dec→Jan transitions.', verify: 'Run `summary` on an empty tracker and confirm no crash.' },
  ],
  28: [
    { q: 'Why would JSON file storage fail if 50 users edited expenses simultaneously?', hint: 'Overwrites and race conditions.', answer: 'Two writers loading and overwriting the same file silently erase each other’s changes; databases handle concurrency with transactions.', verify: 'Picture User A and B saving at the exact same second.' },
    { q: 'What problem does tagging a GitHub Release (`v1.0.0`) solve?', hint: 'Fixed milestone snapshot.', answer: 'It marks a known working version anyone can inspect, download, or roll back to later.', verify: 'Check your repo Releases page shows `v1.0.0`.' },
    { q: 'Why test sliding window with duplicate values like `[1, 2, 3, 1]`?', hint: 'Remember `Contains Duplicate II`.', answer: 'Keeping a set of size at most `k` detects nearby duplicates in O(n) without scanning backwards.', verify: 'Trace `k = 3` on `[1, 2, 3, 1]` and confirm the second `1` hits the window set.' },
  ],
  29: [
    { q: 'What is the difference between an iterable and an iterator?', hint: '`__iter__` vs `__next__`.', answer: 'An iterable (like a list) can produce fresh iterators repeatedly; an iterator produces one item per `next()` until exhausted.', verify: 'Call `it = iter([1, 2])`, exhaust with `list(it)`, then check `list(it)` is `[]`.' },
    { q: 'Why does looping over an iterator a second time yield nothing?', hint: 'Internal cursor.', answer: 'Once it raises `StopIteration`, its internal position stays at the end forever.', verify: 'Loop over `BatchIterator` twice and confirm the second loop prints nothing.' },
    { q: 'Why is streaming a huge log file safer than `.readlines()`?', hint: 'RAM usage.', answer: 'Line-by-line iteration holds one line in memory at a time (O(1) RAM) instead of loading the entire file.', verify: 'Explain what happens if a 10 GB file is loaded into RAM on an 8 GB laptop.' },
  ],
  30: [
    { q: 'Why does `sys.getsizeof((x for x in range(10**6)))` stay tiny?', hint: 'Lazy generation.', answer: 'A generator expression stores only the rule to compute the next item, not all 1,000,000 values in RAM.', verify: 'Compare `sys.getsizeof` of a list comprehension vs generator expression for 10,000 items.' },
    { q: 'When should you convert a generator to a `list`?', hint: 'Need `len()` or multiple passes?', answer: 'When you must iterate multiple times, index into results, or know the total length upfront.', verify: 'Try `len((x for x in range(3)))` and note Python raises `TypeError`.' },
    { q: 'What happens to a generator function’s local variables at `yield`?', hint: 'Paused frame state.', answer: 'Python pauses the function and keeps all local variables intact until the next `next()` call resumes it.', verify: 'Put a `print("step")` before and after `yield` and step through with `next()`.' },
  ],
  31: [
    { q: 'What does a closure capture?', hint: 'Outer function scope.', answer: 'An inner function remembers variables from its enclosing function even after the outer function finishes.', verify: 'Write `make_adder(n)` returning `lambda x: x + n` and test `add5(3) == 8`.' },
    { q: 'Why is `@functools.wraps(fn)` essential in production decorators?', hint: 'Check `__name__` and `__doc__`.', answer: 'Without it, the wrapped function loses its real name and docstring, breaking logs, FastAPI docs, and debugging.', verify: 'Print `greet.__name__` with and without `@wraps`.' },
    { q: 'What is a parameterized decorator (like `@retry(max_attempts=3)`)?', hint: 'Three nested levels.', answer: 'A factory function taking config args that returns the actual decorator function.', verify: 'Trace `@retry(3)` returning `decorator`, which wraps `fn`.' },
  ],
  32: [
    { q: 'What happens if `__exit__` returns `True`?', hint: 'Exception propagation.', answer: 'It suppresses (hides) any exception raised inside the `with` block — usually dangerous unless intentional.', verify: 'Confirm returning `False` or `None` lets errors propagate after cleanup.' },
    { q: 'Why put `rollback()` inside the `except` of a transaction context manager?', hint: 'Partial writes.', answer: 'If step 2 fails, rolling back undoes step 1 so the database never ends up half-updated.', verify: 'Raise `RuntimeError` inside your mock `with db_transaction():` and verify rollback prints.' },
    { q: 'How does `@contextmanager` replace writing a full class?', hint: 'Code before vs after `yield`.', answer: 'Lines before `yield` act as `__enter__`; lines inside `finally` after `yield` act as `__exit__`.', verify: 'Raise an error inside `with timer("test"):` and verify timing still prints.' },
  ],
  33: [
    { q: 'Why use `StrEnum` for API/DB status values?', hint: 'Catch typos like `"shiped"`.', answer: '`StrEnum` restricts values to valid constants while still behaving like clean strings in JSON and logs.', verify: 'Check `OrderStatus.PENDING == "pending"` is `True`.' },
    { q: 'How is `Protocol` different from inheriting an ABC?', hint: 'Structural vs nominal typing.', answer: 'Any class with the matching methods satisfies a `Protocol` automatically without explicitly inheriting from it.', verify: 'Check whether a class needs `(Repository)` inheritance to satisfy a `Protocol`.' },
    { q: 'Why enforce allowed order state transitions in one map?', hint: 'Prevent `CANCELLED → SHIPPED`.', answer: 'Centralizing transitions guarantees invalid jumps are rejected everywhere consistently.', verify: 'Check `OrderStatus.SHIPPED in ALLOWED[OrderStatus.CANCELLED]` is `False`.' },
  ],
  34: [
    { q: 'Explain the difference between a generator and a decorator in one line each.', hint: 'Values vs behavior wrapping.', answer: 'A generator produces values lazily one by one; a decorator wraps a function to add behavior around calls.', verify: 'Check your `day34_pipeline.py` uses both `@log_call` and `(x for x in ...)`. ' },
    { q: 'Why does length-prefix framing (`"4#code"`) avoid delimiter bugs?', hint: 'What if the word itself contains `#`?', answer: 'Reading exact character count tells the decoder where the string ends regardless of inner symbols.', verify: 'Encode `["a#b", "c"]` as `"3#a#b1#c"` and trace decoding.' },
    { q: 'When should you prefer a plain function over a fancy decorator?', hint: 'Readability first.', answer: 'When the behavior is used only once or hides important control flow that readers need to see directly.', verify: 'Review one helper and confirm it reads plainly without extra magic.' },
  ],
  35: [
    { q: 'How does Longest Consecutive Sequence run in O(n) without sorting?', hint: 'Only start counting at sequence beginnings.', answer: 'Put all numbers in a `set`, then start counting upward only when `n - 1` is NOT in the set.', verify: 'Trace `[100, 4, 200, 1, 3, 2]` — only `1`, `100`, `200` start loops.' },
    { q: 'Which Python construct guarantees closing a DB connection even after an exception?', hint: 'Uses `with` statement.', answer: 'A context manager (`__enter__` / `__exit__` or `@contextmanager` with `finally`).', verify: 'Re-read your `db_transaction()` snippet from Day 32.' },
    { q: 'Why finalize domain entities before writing SQL DDL?', hint: 'Avoid messy table rewrites.', answer: 'Clear entities and relationships prevent missing foreign keys and duplicate data later.', verify: 'Check all 6 entities (`products`, `suppliers`, `customers`, `orders`, `order_items`, `stock_movements`) are listed.' },
  ],
  36: [
    { q: 'Why must you write `WHERE deleted_at IS NULL` instead of `= NULL`?', hint: 'SQL 3-valued logic.', answer: 'In SQL, `NULL` means unknown, so `NULL = NULL` evaluates to `UNKNOWN` (filtered out), never `TRUE`.', verify: 'Run `SELECT NULL = NULL, NULL IS NULL;` in Postgres.' },
    { q: 'Why use `NUMERIC(10, 2)` instead of `REAL` for prices?', hint: 'Exact base-10 storage.', answer: '`NUMERIC` stores exact decimal digits without binary floating-point rounding drift.', verify: 'Compare summing `0.1::REAL` vs `0.1::NUMERIC` in `psql`.' },
    { q: 'What is the logical execution order of a basic SQL query?', hint: 'Notice `SELECT` runs after `WHERE`.', answer: '`FROM → WHERE → SELECT → ORDER BY → LIMIT`.', verify: 'Confirm you cannot reference a `SELECT` alias inside `WHERE` in Postgres.' },
  ],
  37: [
    { q: 'Can you put `COUNT(*) > 5` inside a `WHERE` clause? Why not?', hint: 'Before vs after grouping.', answer: 'No — `WHERE` filters raw rows before grouping; use `HAVING COUNT(*) > 5` after `GROUP BY`.', verify: 'Run both queries in SQLBolt/`psql` and read the Postgres error message.' },
    { q: 'How does `COUNT(column)` differ from `COUNT(*)`?', hint: 'NULL values.', answer: '`COUNT(*)` counts every row; `COUNT(column)` skips rows where that column is `NULL`.', verify: 'Test on a row with `note = NULL`.' },
    { q: 'What does `COALESCE(discount, 0)` return when `discount` is `NULL`?', hint: 'Fallback value.', answer: 'It returns `0` — the first non-NULL argument.', verify: 'Run `SELECT COALESCE(NULL, 0), COALESCE(5, 0);`.' },
  ],
  38: [
    { q: 'When does a `LEFT JOIN` behave identically to an `INNER JOIN`?', hint: 'Filtering the right table in `WHERE`.', answer: 'When you filter a right-table column in `WHERE` (e.g., `WHERE r.status = \'ok\'`) without allowing `NULL`, dropping unmatched rows.', verify: 'Put that condition in `ON` vs `WHERE` and compare row counts.' },
    { q: 'How do you find customers who never placed an order?', hint: 'Anti-join pattern.', answer: '`LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL`.', verify: 'Insert 1 customer with no orders and confirm the query returns only that customer.' },
    { q: 'Why can joining a 1-to-many table before `SUM()` double-count totals?', hint: 'Row fan-out.', answer: 'Each parent row repeats once per child row, multiplying parent columns inside `SUM()`.', verify: 'Aggregate child totals in a CTE first before joining parent columns.' },
  ],
  39: [
    { q: 'What is the difference between `RANK()`, `DENSE_RANK()`, and `ROW_NUMBER()`?', hint: 'Watch ties: `100, 100, 90`.', answer: '`ROW_NUMBER` gives `1,2,3`; `RANK` gives `1,1,3` (skips 2); `DENSE_RANK` gives `1,1,2`.', verify: 'Test all 3 on tied prices in `psql`.' },
    { q: 'Why are CTEs (`WITH ... AS`) easier to debug than deeply nested subqueries?', hint: 'Top-to-bottom readability.', answer: 'You can name each step clearly and run any single CTE standalone to inspect its rows.', verify: 'Rewrite a nested subquery as a 2-step `WITH` query.' },
    { q: 'How do window functions differ from `GROUP BY`?', hint: 'Number of output rows.', answer: '`GROUP BY` collapses rows into one per group; window functions keep every original row while adding computed values.', verify: 'Run `SELECT name, price, AVG(price) OVER () FROM products;`.' },
  ],
  40: [
    { q: 'Why must `order_items` copy `unit_price_at_purchase` instead of joining `products.price`?', hint: 'Prices change next month.', answer: 'Otherwise updating a product’s price would silently rewrite every historical customer invoice.', verify: 'Update a product price and verify old orders keep their snapshotted price.' },
    { q: 'What problem does a junction table solve for many-to-many relationships?', hint: 'Orders ↔ Products.', answer: 'It breaks one many-to-many link into two clean one-to-many foreign keys (e.g., `order_items`).', verify: 'Check `order_items` links `order_id` and `product_id` in your ER diagram.' },
    { q: 'What is an update anomaly in an unnormalized table?', hint: 'Repeating supplier address on 50 product rows.', answer: 'Updating one supplier’s address requires editing 50 rows; missing one leaves conflicting data.', verify: 'Confirm `suppliers` lives in its own table in your schema.' },
  ],
  41: [
    { q: 'Why should `orders` almost never use `ON DELETE CASCADE` from `products`?', hint: 'Accidental invoice deletion.', answer: 'Deleting a discontinued product would erase historical customer orders; prefer `ON DELETE RESTRICT` or soft delete.', verify: 'Confirm your FK constraint blocks deleting an ordered product.' },
    { q: 'What does `CHECK (stock_qty >= 0)` guarantee?', hint: 'Defense in depth.', answer: 'PostgreSQL itself refuses any insert or update that would leave negative inventory — even from a buggy script.', verify: 'Run `UPDATE products SET stock_qty = -1 WHERE id = 1;` and confirm Postgres rejects it.' },
    { q: 'Why prefer `NOT NULL` and `DEFAULT now()` on `created_at`?', hint: 'Auditability.', answer: 'Every row gets a trustworthy creation timestamp automatically without risking missing values.', verify: 'Insert a row omitting `created_at` and inspect the populated timestamp.' },
  ],
  42: [
    { q: 'How do you prove your SQL schema scripts are truly reproducible?', hint: 'Start from an empty database.', answer: 'Drop and recreate the DB from `001_schema.sql` + `002_seed.sql` and confirm zero errors.', verify: 'Run the clean setup once from a fresh test DB.' },
    { q: 'How do you find the middle of a linked list in one pass?', hint: 'Slow moves 1, fast moves 2.', answer: 'When `fast` reaches the end (`None` or `fast.next is None`), `slow` sits right at the middle.', verify: 'Trace `[1, 2, 3, 4, 5]` and `[1, 2, 3, 4]` on paper.' },
    { q: 'Why use `IS NULL` instead of `= NULL` when auditing empty fields?', hint: 'Recall 3-valued logic.', answer: '`= NULL` never matches rows in SQL; only `IS NULL` checks for missing values.', verify: 'Query rows with optional notes missing using `WHERE note IS NULL`.' },
  ],
  43: [
    { q: 'Does PostgreSQL automatically create indexes on foreign key columns?', hint: 'Common interview surprise.', answer: 'No — Postgres auto-indexes PK and UNIQUE columns, NOT foreign keys; index FKs manually when joined often.', verify: 'Inspect `\\d order_items` in `psql` to confirm.' },
    { q: 'Why does column order matter in a composite index `(a, b)`?', hint: 'Leftmost-prefix rule.', answer: 'It speeds up queries filtering by `a` or `(a, b)`, usually NOT queries filtering only by `b`.', verify: 'Run `EXPLAIN ANALYZE` filtering on `b` alone vs `(a, b)`.' },
    { q: 'What is the main tradeoff of adding too many indexes?', hint: 'Reads vs writes.', answer: 'Every `INSERT`, `UPDATE`, and `DELETE` must also update each index, slowing writes and using disk space.', verify: 'Note index count and write speed in your benchmark doc.' },
  ],
  44: [
    { q: 'What does “Atomicity” mean when creating an order with 3 items?', hint: 'All or nothing.', answer: 'Either all 3 stock decrements and the order record succeed together, or none of them are saved.', verify: 'Force item #2 to fail and confirm item #1’s stock did NOT drop.' },
    { q: 'Why does `UPDATE products SET stock = stock - :q WHERE id = :id AND stock >= :q` beat read-then-write?', hint: 'Two buyers click at once.', answer: 'It checks and deducts stock in one atomic DB operation, preventing concurrent overselling.', verify: 'Run with `stock = 1` and `:q = 2` and confirm 0 rows update.' },
    { q: 'When should you call `ROLLBACK` inside a transaction?', hint: 'Any failure mid-flow.', answer: 'Whenever any validation, constraint, or business rule fails before `COMMIT`.', verify: 'Test `BEGIN; UPDATE ...; ROLLBACK;` and confirm the row stayed unchanged.' },
  ],
};
