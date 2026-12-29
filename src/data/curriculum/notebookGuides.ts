import { DayPlan } from '../../types/journal';
import { RichBlenderLesson } from './blender';
import { RichEnglishLesson } from './english';
import { TopicPracticeQuestion } from './practiceQuestions';
import { DSAWorkedGuide, ProjectRichGuide } from './richContent';
import { StarterExampleMeta } from './starterMeta';
import { TeacherLesson } from './teacher';

export interface NotebookSection {
  heading: string;
  content: string;
}

export interface DryRunTable {
  headers: string[];
  rows: string[][];
}

export interface NotebookGuide {
  formatLabel:
    | 'Python Notes'
    | 'DSA Notes'
    | 'SQL & Backend Notes'
    | 'English Notes'
    | 'Blender Notes'
    | 'Revision & GitHub Notes';
  realLifeExample: string;
  /** Ready-to-copy classroom notes (never empty instructions). */
  mustWrite: string[];
  /** Plain-English explanation & step-by-step walkthrough to read and understand. */
  understand: string[];
  /** Real code snippet (where applicable) shown directly inside notes. */
  actualCode?: string;
  /** Line-by-line plain-English explanation of key lines in actualCode. */
  lineExplanations?: string[];
  /** Real filled-in dry-run table for DSA lessons. */
  dryRunTable?: DryRunTable;
  /** Hands-on work (no spoiled answers — Q&As live in practiceQAs below). */
  practice: string[];
  /** Try-first questions with collapsible hints and answers. */
  practiceQAs?: { q: string; hint?: string; answer: string }[];
  /** Concise interview point to note down where relevant. */
  interviewPoint?: string;
  /** Key facts & common mistakes for revision. */
  remember: string[];
  /** Backward-compatible ordered sections covering the full classroom template. */
  sections: NotebookSection[];
  rememberThis: string;
  myOwnExample: string;
}

export interface NotebookChecklistItemDef {
  key: 'definition' | 'importantPoints' | 'example' | 'understood' | 'ownExample' | 'revisionQuestions';
  label: string;
}

export const NOTEBOOK_CHECKLIST_ITEMS: readonly NotebookChecklistItemDef[] = [
  { key: 'definition', label: 'I wrote the definition.' },
  { key: 'importantPoints', label: 'I wrote the important points.' },
  { key: 'example', label: 'I wrote the example.' },
  { key: 'understood', label: 'I understood the example.' },
  { key: 'ownExample', label: 'I wrote my own example.' },
  { key: 'revisionQuestions', label: 'I completed revision questions.' },
];

function extractCodeLines(snippet: string | undefined, max = 6): string[] {
  if (!snippet) return [];
  return snippet
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() && !l.trim().startsWith('#') && !l.trim().startsWith('--'))
    .slice(0, max);
}

/** Explains actual lines of code in simple Class-10-friendly English. */
function explainCodeLines(lines: string[]): string[] {
  const out: string[] = [];
  for (const raw of lines.slice(0, 5)) {
    const line = raw.trim();
    if (/^(from\s+\S+\s+import|import\s+)/.test(line)) {
      out.push(`\`${line}\` → Brings in a ready-made Python tool so you don't rebuild it from scratch.`);
    } else if (/^@dataclass/.test(line)) {
      out.push(`\`${line}\` → Tells Python to automatically create a neat data-holding class.`);
    } else if (/^@app\.(get|post|put|patch|delete)/.test(line)) {
      out.push(`\`${line}\` → Creates a web URL address (API route) that browsers or apps can call.`);
    } else if (/^class\s+/.test(line)) {
      out.push(`\`${line}\` → Defines a blueprint (class) describing data and behavior together.`);
    } else if (/^def\s+test_/.test(line)) {
      out.push(`\`${line}\` → Creates an automated Pytest check to verify your code works.`);
    } else if (/^async\s+def\s+/.test(line)) {
      out.push(`\`${line}\` → Creates a function that can pause while waiting for I/O without freezing others.`);
    } else if (/^def\s+/.test(line)) {
      out.push(`\`${line}\` → Defines a reusable function with a clear name and inputs.`);
    } else if (/^if\s+/.test(line)) {
      out.push(`\`${line}\` → Checks a condition first and runs the block only when it is True.`);
    } else if (/^for\s+/.test(line)) {
      out.push(`\`${line}\` → Repeats the indented code once for every item in the group.`);
    } else if (/^while\s+/.test(line)) {
      out.push(`\`${line}\` → Keeps repeating as long as the condition stays True.`);
    } else if (/^return\s+/.test(line)) {
      out.push(`\`${line}\` → Sends the final answer back out of the function.`);
    } else if (/^yield\s+/.test(line)) {
      out.push(`\`${line}\` → Hands out one item at a time instead of loading everything into memory.`);
    } else if (/^print\(/.test(line)) {
      out.push(`\`${line}\` → Displays the result on your terminal screen.`);
    } else if (/^assert\s+/.test(line)) {
      out.push(`\`${line}\` → Fails loudly if the result is not what you expected.`);
    } else if (/^SELECT\s+/i.test(line)) {
      out.push(`\`${line}\` → Chooses which columns/calculations the database should show.`);
    } else if (/^FROM\s+/i.test(line)) {
      out.push(`\`${line}\` → Picks the database table (or Docker base image) to start from.`);
    } else if (/^WHERE\s+/i.test(line)) {
      out.push(`\`${line}\` → Filters rows so only matching records are included.`);
    } else if (/^JOIN\s+/i.test(line)) {
      out.push(`\`${line}\` → Matches related rows across two tables using a shared key.`);
    } else if (/^GROUP BY\s+/i.test(line)) {
      out.push(`\`${line}\` → Groups rows with the same value so counts/sums work per group.`);
    } else if (/^BEGIN|^COMMIT|^ROLLBACK/i.test(line)) {
      out.push(`\`${line}\` → Controls an all-or-nothing database transaction safely.`);
    } else if (/^curl\s+/i.test(line)) {
      out.push(`\`${line}\` → Sends an HTTP request from your terminal and shows the server’s status/JSON reply.`);
    } else if (/^alembic\s+/i.test(line)) {
      out.push(`\`${line}\` → Creates or runs a versioned database table migration safely.`);
    } else if (/^ruff\s+/i.test(line)) {
      out.push(`\`${line}\` → Scans your Python files for style issues, unused imports, and bugs.`);
    } else if (/^git\s+/i.test(line)) {
      out.push(`\`${line}\` → Runs a Git version-control command to check, clone, save, or upload code.`);
    } else if (/^docker\s+/i.test(line)) {
      out.push(`\`${line}\` → Builds, inspects, or runs your app inside a portable container.`);
    } else if (/^pg_dump\s+/i.test(line)) {
      out.push(`\`${line}\` → Saves a full SQL backup copy of your PostgreSQL database.`);
    } else if (/^(pwd|ls|cd|grep|awk|cat|chmod|ss|df|free|echo)\b/.test(line)) {
      out.push(`\`${line.split('#')[0].trim()}\` → Linux terminal command to inspect folders, permissions, ports, or logs.`);
    } else if (/^(name|on|jobs|steps|uses|run):/.test(line)) {
      out.push(`\`${line}\` → YAML setting telling GitHub Actions what to name, trigger, or run automatically.`);
    } else if (/^\{$/.test(line) || /^"[^"]+":/.test(line)) {
      out.push(`\`${line}\` → JSON key/value rule describing configuration or IAM permissions.`);
    } else if (/^[a-zA-Z_][a-zA-Z0-9_]*\s*=[^=]/.test(line)) {
      const name = line.split('=')[0].trim();
      out.push(`\`${line}\` → Saves the value on the right inside the variable \`${name}\`.`);
    }
  }
  return out;
}

function getRealLifeAnalogy(topicText: string): string {
  const lower = topicText.toLowerCase();
  if (lower.includes('variable') || lower.includes('print')) return 'Like a labelled kitchen jar: the label is the variable name and the sugar inside is the value.';
  if (lower.includes('decimal') || lower.includes('operator') || lower.includes('type')) return 'Like a shop receipt: text like "50" cannot be added until you treat it as the number 50.';
  if (lower.includes('conditional') || lower.includes('guard')) return 'Like a traffic signal or school gatekeeper: check the rule first before letting anything through.';
  if (lower.includes('loop')) return 'Like checking every student’s notebook in a row from roll number 1 to the end.';
  if (lower.includes('function') || lower.includes('scope')) return 'Like a mixer grinder button: put inputs in, get output out without rebuilding it each time.';
  if (lower.includes('string')) return 'Like beads on a necklace: every letter has its own fixed position (index 0, 1, 2…).';
  if (lower.includes('dict') || lower.includes('hash')) return 'Like a phone contact list: type a friend’s name (key) to jump straight to their number (value).';
  if (lower.includes('set')) return 'Like a guest list that refuses duplicate names so every person appears only once.';
  if (lower.includes('class') || lower.includes('oop') || lower.includes('dataclass')) return 'Like a school ID card blueprint: every student gets their own card with name, roll number, and class.';
  if (lower.includes('exception') || lower.includes('error')) return 'Like a car seatbelt: if something goes wrong, it catches the problem instead of crashing the whole app.';
  if (lower.includes('json') || lower.includes('csv') || lower.includes('file')) return 'Like a printed notebook saved on disk so your data stays even after closing Python.';
  if (lower.includes('generator')) return 'Like a water tap filling one glass at a time instead of pouring the whole tank onto the floor.';
  if (lower.includes('decorator')) return 'Like wrapping a gift box: you add a ribbon (extra feature) without changing the gift inside.';
  if (lower.includes('sql') || lower.includes('postgres') || lower.includes('table')) return 'Like a super-organized Excel register where every column has strict rules.';
  if (lower.includes('join')) return 'Like matching a student’s roll number in the Attendance register to their name in the Marks register.';
  if (lower.includes('index')) return 'Like the index pages at the back of a textbook: jump straight to the right page instead of flipping every sheet.';
  if (lower.includes('transaction')) return 'Like moving ₹500 between two bank accounts: both subtract and add succeed together, or neither happens.';
  if (lower.includes('git')) return 'Like video game save checkpoints: try new ideas safely and jump back if something breaks.';
  if (lower.includes('fastapi') || lower.includes('rest') || lower.includes('http')) return 'Like a restaurant waiter: you send a clear order (request), kitchen works, waiter brings your plate (response).';
  if (lower.includes('pydantic')) return 'Like a form checker at a bank counter rejecting missing phone numbers before saving your form.';
  if (lower.includes('jwt') || lower.includes('auth') || lower.includes('password') || lower.includes('rbac')) return 'Like a stamped school pass: proves who you are and which rooms you are allowed to enter.';
  if (lower.includes('pytest') || lower.includes('test') || lower.includes('mock')) return 'Like checking a calculator with 2+2=4 after every repair before selling it.';
  if (lower.includes('docker')) return 'Like a sealed tiffin box packing your food, spoon, and napkin so it tastes the same anywhere.';
  if (lower.includes('linux')) return 'Like typing exact direct notes to the server room manager instead of clicking icons.';
  if (lower.includes('aws') || lower.includes('s3') || lower.includes('rds') || lower.includes('ec2')) return 'Like renting reliable electricity and rooms instead of buying your own power plant at home.';
  if (lower.includes('ci/cd') || lower.includes('action')) return 'Like an automatic teacher checking every homework submission the moment you hand it in.';
  if (lower.includes('embedding') || lower.includes('rag') || lower.includes('llm') || lower.includes('prompt')) return 'Like an open-book exam: look up the right textbook page FIRST, then answer using real facts.';
  if (lower.includes('cache') || lower.includes('redis') || lower.includes('lru')) return 'Like keeping today’s textbook on your desk instead of walking to the library every 5 minutes.';
  if (lower.includes('list') || lower.includes('slic') || lower.includes('comprehension')) return 'Like a numbered school bench row: seat 0 is first, seat 1 is second, and slicing picks a section of seats.';
  if (lower.includes('two pointer')) return 'Like two fingers reading a book from both ends toward the middle at the same time.';
  if (lower.includes('sliding')) return 'Like a photo frame sliding across a wall of pictures — add the new one on the right and drop the old one on the left.';
  if (lower.includes('module') || lower.includes('package')) return 'Like organizing clothes into separate drawers so you find socks immediately instead of one giant pile.';
  if (lower.includes('binary search')) return 'Like opening a dictionary right in the middle to jump straight to the half where the word lives.';
  if (lower.includes('sorting')) return 'Like arranging playing cards or exam papers from smallest number to largest.';
  if (lower.includes('argparse') || lower.includes('cli')) return 'Like giving clear instructions at a drive-through window: "add 150 food" instead of filling out a popup form.';
  if (lower.includes('iterator') || lower.includes('iterable')) return 'Like a TV remote "Next" button that gives you one channel at a time without showing all 500 channels at once.';
  if (lower.includes('context manager') || lower.includes('contextlib')) return 'Like an automatic door closer: even if you drop your books inside, the door still closes safely behind you.';
  if (lower.includes('protocol') || lower.includes('generic') || lower.includes('enum') || lower.includes('typing')) return 'Like labelling lunchbox sections (Only Fruit, Only Rice) so nothing wrong slips into the wrong slot.';
  if (lower.includes('normaliz') || lower.includes('er design')) return 'Like keeping a student’s phone number in ONE master sheet so updating it once fixes every register.';
  if (lower.includes('bfs') || lower.includes('dfs') || lower.includes('graph')) return 'Like exploring a city metro map: BFS checks closest stations first; DFS follows one line as far as it goes.';
  if (lower.includes('topological') || lower.includes('dependency')) return 'Like getting dressed in order: socks BEFORE shoes — prerequisites always come first.';
  if (lower.includes('layered') || lower.includes('router') || lower.includes('service') || lower.includes('repositor')) return 'Like a restaurant kitchen: waiter takes orders (router), chef checks recipe rules (service), storekeeper fetches ingredients (repo).';
  if (lower.includes('alembic') || lower.includes('migration')) return 'Like numbered upgrade pages added to a manual so you improve database tables without wiping saved rows.';
  if (lower.includes('refresh token') || lower.includes('rotation')) return 'Like getting a fresh daily wristband at a festival while cancelling yesterday’s old band.';
  if (lower.includes('cors') || lower.includes('rate limit')) return 'Like a school gate security list (only approved visitors allowed, and max entries per minute).';
  if (lower.includes('background task') || lower.includes('lifespan')) return 'Like dropping off laundry while you keep shopping instead of standing beside the machine waiting.';
  if (lower.includes('openapi') || lower.includes('postman') || lower.includes('thunder')) return 'Like a restaurant menu showing every dish, price, and what comes back on the plate.';
  if (lower.includes('refactor') || lower.includes('code smell')) return 'Like tidying your study desk without throwing away any useful notebooks.';
  if (lower.includes('system design') || lower.includes('scaling') || lower.includes('queue')) return 'Like adding extra ticket counters and a waiting line at a railway station during festival rush.';
  if (lower.includes('mock interview') || lower.includes('portfolio')) return 'Like playing a practice match before the final tournament so game day feels calm.';
  if (lower.includes('network') || lower.includes('dns') || lower.includes('tls')) return 'Like looking up a house address in a phonebook (DNS), knocking (TCP), and locking the envelope (TLS) before mailing.';
  if (lower.includes('operating system') || lower.includes('gil') || lower.includes('thread') || lower.includes('deadlock')) return 'Like two cooks sharing one stove: taking turns avoids collisions and keeps the kitchen moving.';
  if (lower.includes('mvcc') || lower.includes('dbms')) return 'Like reading a photocopy of a register while the teacher updates the master page — nobody blocks anyone.';
  if (lower.includes('config') || lower.includes('secret') || lower.includes('env') || lower.includes('12-factor')) return 'Like keeping house keys in your pocket instead of taping them onto the front door.';
  if (lower.includes('ssh') || lower.includes('port') || lower.includes('proxy')) return 'Like a reception desk directing visitors to the right room while keeping storage rooms locked.';
  if (lower.includes('backup') || lower.includes('restore') || lower.includes('observability')) return 'Like keeping a spare photocopy of your exam notes AND checking you can actually read it.';
  if (lower.includes('security') || lower.includes('hardening') || lower.includes('audit')) return 'Like locking every window and checking the latch before going on vacation.';
  if (lower.includes('load') || lower.includes('smoke') || lower.includes('rollback')) return 'Like testing a bridge with sandbags first and keeping a detour road ready.';
  if (lower.includes('coding screen') || lower.includes('interview')) return 'Like explaining your math solution step by step on a blackboard so the examiner follows your thinking.';
  if (lower.includes('eval')) return 'Like grading homework with a fixed answer key instead of guessing which essay feels better.';
  if (lower.includes('chunk') || lower.includes('pgvector') || lower.includes('vector')) return 'Like cutting a huge textbook into index cards so you grab the exact right paragraph fast.';
  if (lower.includes('review') || lower.includes('capstone') || lower.includes('integration') || lower.includes('polish') || lower.includes('sprint') || lower.includes('release')) return 'Like revising all chapters before a unit test so separate topics connect into one clear picture.';
  return 'Like learning one small tool at a time in a workshop: understand its job, test it on a tiny piece, then use it in real work.';
}

function buildDsaDryRunTable(pattern: string, title = ''): DryRunTable {
  const p = pattern.toLowerCase();
  const t = title.toLowerCase();
  if (t.includes('lru cache') || p.includes('lru') || p.includes('cache design') || p.includes('revision · design')) {
    return {
      headers: ['Action', 'Cache Order (oldest→newest)', 'Evicted'],
      rows: [
        ['put(1, A)', '[1:A]', '-'],
        ['put(2, B)', '[1:A, 2:B]', '-'],
        ['get(1) → A', '[2:B, 1:A]', '-'],
        ['put(3, C)', '[1:A, 3:C]', '2 (least used)'],
      ],
    };
  }
  if (p.includes('arithmetic')) {
    return {
      headers: ['Step', 'Variables', 'Calculation', 'Output'],
      rows: [
        ['1', 'a=4, b=6, c=8', 'Store 3 numbers', '-'],
        ['2', 'total = 18', '4 + 6 + 8', '-'],
        ['3', 'avg = 6.0', '18 / 3', 'Prints 18 and 6.0'],
      ],
    };
  }
  if (p.includes('functions & loops')) {
    return {
      headers: ['Step', 'n', 'n % 10 (last digit)', 'total'],
      rows: [
        ['1', '247', '7', '7'],
        ['2', '24', '4', '11'],
        ['3', '2', '2', '13 (done!)'],
      ],
    };
  }
  if (p.includes('string framing') || t.includes('encode and decode')) {
    return {
      headers: ['Input Words', 'Length + # + Word', 'Encoded String'],
      rows: [
        ['"hi"', '2 + "#" + "hi"', '"2#hi"'],
        ['"a#b"', '3 + "#" + "a#b"', '"3#a#b"'],
        ['Combined', 'Read len before #', '"2#hi3#a#b"'],
      ],
    };
  }
  if (p.includes('strings')) {
    return {
      headers: ['Step', 'String State', 'Result'],
      rows: [
        ['Raw', '"  fly me to moon  "', 'extra spaces'],
        ['.strip().split()', '["fly","me","to","moon"]', 'word list'],
        ['len(words[-1])', '"moon"', '4'],
      ],
    };
  }
  if (p.includes('array basics')) {
    return {
      headers: ['Index i', 'nums[i]', 'Output built'],
      rows: [
        ['0', '1', '[1]'],
        ['1', '2', '[1, 2]'],
        ['Pass 2', '1, 2', '[1, 2, 1, 2]'],
      ],
    };
  }
  if (p.includes('prefix/suffix')) {
    return {
      headers: ['Index i', 'Left product', 'Right product', 'Answer[i]'],
      rows: [
        ['0', '1', '2×3×4 = 24', '24'],
        ['1', '1', '3×4 = 12', '12'],
        ['2', '1×2 = 2', '4', '8'],
      ],
    };
  }
  if (p.includes('prefix')) {
    return {
      headers: ['Index i', 'num', 'running += num', 'Output'],
      rows: [
        ['0', '1', '1', '[1]'],
        ['1', '2', '3', '[1, 3]'],
        ['2', '3', '6', '[1, 3, 6]'],
      ],
    };
  }
  if (p.includes('interval')) {
    return {
      headers: ['Interval', 'Overlap w/ last?', 'Merged List'],
      rows: [
        ['[1, 3]', 'Start', '[[1, 3]]'],
        ['[2, 6]', '2 <= 3 (Yes!)', '[[1, 6]]'],
        ['[8, 10]', '8 > 6 (No)', '[[1, 6], [8, 10]]'],
      ],
    };
  }
  if (p.includes('queue')) {
    return {
      headers: ['Op', 'in_stack', 'out_stack', 'Front (FIFO)'],
      rows: [
        ['push(1)', '[1]', '[]', '1'],
        ['push(2)', '[1, 2]', '[]', '1'],
        ['pop()', '[]', '[2]', 'Returns 1!'],
      ],
    };
  }
  if (p.includes('heap')) {
    return {
      headers: ['Action', 'Min-Heap Top (smallest)', 'Heap Size'],
      rows: [
        ['push 3', '3', '1'],
        ['push 1', '1', '2'],
        ['push 5', '1', '3'],
        ['heappop()', 'Returns 1 → top is 3', '2'],
      ],
    };
  }
  if (p.includes('recursion') || p.includes('backtracking')) {
    return {
      headers: ['Step', 'Choice Made', 'Path', 'Action'],
      rows: [
        ['1', 'Base case n<=1', '-', 'Stop & return n'],
        ['2', 'Include 1', '[1]', 'Explore next'],
        ['3', 'Undo 1 (pop)', '[]', 'Try skipping 1'],
      ],
    };
  }
  if (p.includes('greedy')) {
    return {
      headers: ['Step', 'Current Option', 'Best Local Choice', 'Result'],
      rows: [
        ['1', 'Check smallest/earliest', 'Pick it now', 'Leaves max room'],
        ['2', 'Next compatible item', 'Accept or skip', 'Updated count'],
      ],
    };
  }
  if (p.includes('personal recap')) {
    return {
      headers: ['Step', 'What You Do', 'Check'],
      rows: [
        ['1', 'Pick 1 Month 1–2 problem', 'No old code open'],
        ['2', 'Write brute force → optimal', 'Pass 2 edge cases'],
        ['3', 'State time & space Big-O', 'Say it aloud'],
      ],
    };
  }
  if (p.includes('loops & conditionals')) {
    return {
      headers: ['i', 'i % 15 == 0?', 'i % 3 == 0?', 'i % 5 == 0?', 'Printed'],
      rows: [
        ['1', 'No', 'No', 'No', '"1"'],
        ['3', 'No', 'Yes', 'No', '"Fizz"'],
        ['5', 'No', 'No', 'Yes', '"Buzz"'],
        ['15', 'Yes', '-', '-', '"FizzBuzz"'],
      ],
    };
  }
  if (p.includes('conditional')) {
    return {
      headers: ['n', 'n % 2 != 0?', 'Range check', 'Output'],
      rows: [
        ['3', 'Yes (odd)', '-', '"Weird"'],
        ['4', 'No (even)', '2 <= 4 <= 5', '"Not Weird"'],
        ['18', 'No (even)', '6 <= 18 <= 20', '"Weird"'],
      ],
    };
  }
  if (t.includes('valid palindrome')) {
    return {
      headers: ['Step', 'left (char)', 'right (char)', 'Match?', 'Move'],
      rows: [
        ['1', '0 (r)', '6 (r)', 'Yes', 'l=1, r=5'],
        ['2', '1 (a)', '5 (a)', 'Yes', 'l=2, r=4'],
        ['3', '2 (c)', '4 (c)', 'Yes', 'l=3, r=3 → True'],
      ],
    };
  }
  if (p.includes('two pointer') || p.includes('expand center')) {
    return {
      headers: ['Step', 'Left / Slow', 'Right / Fast', 'Compare & Move'],
      rows: [
        ['1', 'Start index', 'End / Next index', 'Check rule → update answer'],
        ['2', 'Move inward / +1', 'Move inward / +1', 'Discard worse side'],
        ['3', 'Pointers meet', 'Done', 'Return best result'],
      ],
    };
  }
  if (p.includes('sliding')) {
    return {
      headers: ['Window', 'Elements', 'Sum', 'Best so far'],
      rows: [
        ['[0..1]', '1, 3', '4', '4'],
        ['[1..2]', '3, 2', '5', '5'],
        ['[2..3]', '2, 6', '8', '8'],
      ],
    };
  }
  if (p.includes('lru')) {
    return {
      headers: ['Action', 'Cache Order (oldest→newest)', 'Evicted'],
      rows: [
        ['put(1, A)', '[1:A]', '-'],
        ['put(2, B)', '[1:A, 2:B]', '-'],
        ['get(1) → A', '[2:B, 1:A]', '-'],
        ['put(3, C)', '[1:A, 3:C]', '2 (least used)'],
      ],
    };
  }
  if (t.includes('two sum')) {
    return {
      headers: ['i', 'num', 'need (9-num)', 'seen dict', 'Result'],
      rows: [
        ['0', '2', '7', '{} → {2:0}', 'keep going'],
        ['1', '7', '2', 'Found 2 at 0!', 'return [0, 1]'],
      ],
    };
  }
  if (p.includes('hash') || p.includes('frequency') || p.includes('set')) {
    return {
      headers: ['Item', 'Lookup in dict/set', 'Updated state'],
      rows: [
        ['1st item', 'Not seen yet', 'Add key → count 1 (or add to set)'],
        ['New item', 'Not seen yet', 'Store key in O(1) time'],
        ['Repeat item', 'Found instantly!', 'Increment count / flag duplicate'],
      ],
    };
  }
  if (p.includes('stack') || p.includes('monotonic')) {
    return {
      headers: ['Char', 'Action', 'Stack'],
      rows: [
        ['(', 'Push', '["("]'],
        [')', 'Matches "(" → Pop', '[]'],
        ['End', 'Empty?', 'True (Valid)'],
      ],
    };
  }
  if (p.includes('binary search')) {
    return {
      headers: ['Step', 'low', 'mid (val)', 'high', 'Action'],
      rows: [
        ['1', '0', '2 (5)', '4', '7 > 5 → low = 3'],
        ['2', '3', '3 (7)', '4', 'Found at index 3!'],
      ],
    };
  }
  if (p.includes('linked list') || p.includes('fast/slow')) {
    return {
      headers: ['Step', 'prev', 'curr', 'nxt (saved)'],
      rows: [
        ['Start', 'None', '1→2→3', '-'],
        ['1', '1→None', '2→3', '2→3'],
        ['2', '2→1→None', '3', '3'],
        ['3', '3→2→1→None', 'None', 'None (Done)'],
      ],
    };
  }
  if (p.includes('kadane') || p.includes('dp') || p.includes('dynamic')) {
    return {
      headers: ['Step (x)', 'max(x, cur+x)', 'cur', 'best'],
      rows: [
        ['-2', '-2', '-2', '-2'],
        ['1', 'max(1, -1)=1', '1', '1'],
        ['4', 'max(4, 5)=5', '5', '5'],
      ],
    };
  }
  if (p.includes('tree') || p.includes('bst') || p.includes('trie')) {
    return {
      headers: ['Order', 'Visit Sequence on 2(left=1, right=3)', 'Useful For'],
      rows: [
        ['Preorder', '2 → 1 → 3 (Root-L-R)', 'Copy tree'],
        ['Inorder', '1 → 2 → 3 (L-Root-R)', 'Sorted BST values'],
        ['Postorder', '1 → 3 → 2 (L-R-Root)', 'Delete children first'],
      ],
    };
  }
  if (p.includes('bfs') || p.includes('dfs') || p.includes('graph') || p.includes('dijkstra') || p.includes('topo')) {
    return {
      headers: ['Step', 'Popped Node', 'Queue / Heap', 'Visited'],
      rows: [
        ['1', 'A', '[B, C]', '{A, B, C}'],
        ['2', 'B', '[C, D]', '{A, B, C, D}'],
        ['3', 'C', '[D]', '{A, B, C, D}'],
      ],
    };
  }
  if (p.includes('sorting')) {
    return {
      headers: ['Pass', 'List State', 'Why'],
      rows: [
        ['Start', '[3, 2, 1]', 'Unsorted input'],
        ['Pass 1', '[2, 1, 3]', 'Largest (3) moved to end'],
        ['Pass 2', '[1, 2, 3]', 'Sorted!'],
      ],
    };
  }
  if (p.includes('union-find') || p.includes('dsu')) {
    return {
      headers: ['Edge', 'find(u) vs find(v)', 'Action'],
      rows: [
        ['(1, 2)', '1 ≠ 2', 'Union → group {1, 2}'],
        ['(2, 3)', '1 ≠ 3', 'Union → group {1, 2, 3}'],
        ['(1, 3)', '1 == 1', 'Already connected (Cycle!)'],
      ],
    };
  }
  return {
    headers: ['Step', 'Input / Position', 'State', 'Output'],
    rows: [
      ['1', 'First item', 'Initialize tracking variable', 'updated'],
      ['2', 'Middle item', 'Apply pattern rule', 'updated'],
      ['3', 'Last item', 'Return final answer', 'matches test'],
    ],
  };
}

function extractShortcut(toolLabel: string, taskText = ''): string {
  const m = toolLabel.match(/\(([^)]+)\)/);
  if (m) return m[1];
  const keys = taskText.match(/`((?:Shift|Ctrl|Alt)\+[A-Za-z0-9.+_-]+|Numpad [0-9.]|Spacebar|Tab|[A-Z])`/g);
  if (keys && keys.length > 0) {
    return Array.from(new Set(keys.map((k) => k.replace(/`/g, '')))).slice(0, 3).join(', ');
  }
  return 'Tool panel / menu (no hotkey needed)';
}

function extractBlenderLocation(stagePhase: string): string {
  const lower = stagePhase.toLowerCase();
  if (lower.includes('material') || lower.includes('shader')) return 'Top bar → Shading tab / Material Properties (red sphere)';
  if (lower.includes('lighting')) return '3D Viewport (Shift+A → Light) & Light Properties (green bulb)';
  if (lower.includes('camera')) return '3D Viewport (Shift+A → Camera) & Camera Properties (green camera)';
  if (lower.includes('rigging')) return '3D Viewport (Shift+A → Armature) & Pose Mode';
  if (lower.includes('animation')) return 'Bottom Timeline / Graph Editor / Dope Sheet';
  if (lower.includes('render') || lower.includes('compositing')) return 'Top bar → Compositing tab / Output Properties (printer icon)';
  if (lower.includes('modelling')) return '3D Viewport → Edit Mode (Tab) / Wrench icon (Modifiers)';
  return '3D Viewport & Outliner (top right panel)';
}

function isSqlOrBackendDay(dayNumber: number): boolean {
  return (dayNumber >= 36 && dayNumber <= 87) || (dayNumber >= 95 && dayNumber <= 132);
}

function formatPracticeQAs(questions: TopicPracticeQuestion[], fallback: string[]): string[] {
  if (questions.length >= 3) {
    return questions.slice(0, 3).map((q, i) => `Q${i + 1}: ${q.q} — *Answer:* ${q.answer}`);
  }
  return fallback.slice(0, 3).map((q, i) => `Q${i + 1}: ${q}`);
}

export function buildPythonNotebookGuide(
  plan: DayPlan,
  lesson: TeacherLesson,
  starterCode: string | undefined,
  starterMeta: StarterExampleMeta | undefined,
  questions: string[],
  curatedQAs: TopicPracticeQuestion[] = []
): NotebookGuide {
  const firstTopic = plan.subtopics[0] ?? plan.theme;
  const isBackend = isSqlOrBackendDay(plan.dayNumber);
  const codeLines = extractCodeLines(starterCode, 6);
  const actualCode = codeLines.length > 0 ? codeLines.join('\n') : starterCode;
  const lineExplanations = explainCodeLines(codeLines);
  const simpleDef =
    lesson.decodedTerms[0]?.simpleMeaning ??
    lesson.theoryParagraphs[0]?.replace(/\*\*/g, '') ??
    plan.objective;
  const mistake =
    lesson.theoryParagraphs.find((p) => p.includes('Common mistake'))?.replace(/\*\*/g, '') ??
    'Common mistake: skipping edge-case tests or copying code without typing and running it yourself.';
  const outputLine = starterMeta?.expected ?? lesson.expectedOutput;
  const realLife = getRealLifeAnalogy(`${plan.theme} ${firstTopic}`);
  const qaLines = formatPracticeQAs(curatedQAs, questions);
  const syntaxText = codeLines[0] ?? `file: ${lesson.followAlongFile}`;

  const mustWrite = [
    `Chapter & Topic: ${plan.theme} (Day ${plan.dayNumber})`,
    `Definition: ${simpleDef}`,
    `Syntax: \`${syntaxText}\``,
    `Expected Output: ${outputLine}`,
    `Key Points: ${plan.subtopics.slice(0, 4).join(' · ')}`,
  ];

  const understand = [
    `What it means: ${plan.objective}`,
    `Real-life example: ${realLife}`,
    ...lesson.theoryParagraphs.slice(0, 3).map((p) => p.replace(/\*\*/g, '')),
    ...(isBackend ? [`Why backend apps need it: ${lesson.projectConnection}`] : []),
  ];

  const practice = [
    `Do independently: ${lesson.independentChallenge}`,
    `How to test yourself: ${lesson.howToTestIndependently}`,
  ];
  const practiceQAs =
    curatedQAs.length > 0
      ? curatedQAs.slice(0, 3).map((q) => ({ q: q.q, hint: q.hint, answer: q.answer }))
      : questions.slice(0, 3).map((q) => ({ q, answer: `Review today's notes for **${firstTopic}** and explain it in 2 simple sentences.` }));
  const interviewPoint = isBackend
    ? `Interview point: Explain **${firstTopic}**, 1 real bug it prevents, and how you tested it locally.`
    : `Interview point: Be ready to write a tiny **${firstTopic}** example without notes and explain what it prints.`;

  const remember = [
    mistake,
    `Always test 1 normal input and 1 invalid/edge input.`,
    `Quick revision: close your screen and explain **${firstTopic}** in 2 simple sentences.`,
  ];

  return {
    formatLabel: isBackend ? 'SQL & Backend Notes' : 'Python Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    actualCode,
    lineExplanations,
    practice,
    practiceQAs,
    interviewPoint,
    remember,
    sections: [
      { heading: isBackend ? '1. Concept name' : '1. Topic name', content: `${plan.theme} (Day ${plan.dayNumber})` },
      { heading: '2. Simple definition', content: simpleDef },
      { heading: isBackend ? '3. Why it is used' : '3. Important points', content: isBackend ? lesson.projectConnection : plan.subtopics.slice(0, 3).join(' · ') },
      { heading: '4. Syntax', content: `\`${syntaxText}\`` },
      { heading: isBackend ? '5. Small example' : '5. Code example', content: actualCode ? `\`${codeLines.slice(0, 3).join('  |  ')}\`` : `\`${lesson.followAlongFile}\`` },
      { heading: isBackend ? '6. Expected result' : '6. Output', content: outputLine },
      { heading: isBackend ? '7. Step-by-step explanation' : '7. Explanation of the code', content: lineExplanations[0] ?? realLife },
      { heading: isBackend ? '8. Important points' : '8. Common mistakes', content: isBackend ? plan.subtopics.slice(0, 3).join(' · ') : mistake },
      { heading: isBackend ? '9. Common mistakes' : '9. One example written by me', content: isBackend ? mistake : lesson.independentChallenge },
      { heading: isBackend ? '10. Revision questions' : '10. Three quick revision questions', content: qaLines.join('  ') },
    ],
    rememberThis: `${firstTopic}: ${mistake}`,
    myOwnExample: `Close your editor and write a tiny 3–5 line example of **${firstTopic}** using your own data.`,
  };
}

export function buildDsaNotebookGuide(
  plan: DayPlan,
  dsaGuide: DSAWorkedGuide
): NotebookGuide {
  const primary = plan.dsaQuestions[0];
  const title = primary?.title ?? 'Daily DSA Problem';
  const pattern = primary?.pattern ?? 'Pattern';
  const realLife = getRealLifeAnalogy(`${pattern} ${title}`);
  const dryRunTable = buildDsaDryRunTable(pattern, title);

  const mustWrite = [
    `Problem: ${title} (${primary?.difficulty ?? 'Easy'} · ${pattern})`,
    `Simple meaning: ${dsaGuide.simpleExplanation.replace(/\*\*/g, '')}`,
    `Worked example: ${dsaGuide.workedExample}`,
    `Complexity: ${dsaGuide.complexity}`,
    `Approach: Read input → apply **${pattern}** rule → update state → check edge cases.`,
  ];

  const understand = [
    `Real-life example: ${realLife}`,
    `Why it is useful: Avoids slow nested loops and handles large inputs cleanly.`,
    `Step-by-step idea: Start with brute force on paper, see what repeats, then replace repeated work using **${pattern}**.`,
  ];

  const practice = [
    `Solve **${title}** in Python without looking at the solution first.`,
    `Test edge cases: empty input, 1 item, and duplicate values.`,
  ];
  const dsaQAs = [
    { q: `What pattern solves ${title}?`, hint: 'Look at the chapter label above.', answer: pattern },
    { q: 'What is the target time & space complexity?', hint: 'Count how many passes your code makes over the input.', answer: dsaGuide.complexity },
    { q: 'Name one edge-case input that breaks careless code.', hint: 'Think smallest possible input.', answer: 'Empty list, 1 single item, or duplicate values.' },
  ];
  const dsaInterviewPoint = `Interview point: State the **${pattern}** idea and ${dsaGuide.complexity} *before* writing code.`;

  const remember = [
    `Don't memorize code lines — remember the **${pattern}** rule and dry-run table.`,
    `Common mistake: skipping base cases, forgetting \`visited\` in graphs, or off-by-one loop bounds.`,
  ];

  return {
    formatLabel: 'DSA Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    dryRunTable,
    practice,
    practiceQAs: dsaQAs,
    interviewPoint: dsaInterviewPoint,
    remember,
    sections: [
      { heading: '1. Problem or concept name', content: `${title} (${primary?.difficulty ?? 'Easy'} · ${pattern})` },
      { heading: '2. Simple meaning', content: dsaGuide.simpleExplanation.replace(/\*\*/g, '') },
      { heading: '3. Why it is useful', content: `Solves **${pattern}** fast without slow nested loops.` },
      { heading: '4. How it works, step by step', content: 'Read input → spot pattern rule → update state → return answer.' },
      { heading: '5. Small example', content: dsaGuide.workedExample },
      { heading: '6. Dry run in a table', content: dryRunTable.rows.map((r) => r.join(' | ')).join('  →  ') },
      { heading: '7. Algorithm or approach', content: dsaGuide.simpleExplanation.replace(/\*\*/g, '') },
      { heading: '8. Time & space complexity', content: dsaGuide.complexity },
      { heading: '9. Common mistakes', content: 'Empty list, 1-item input, duplicates, or off-by-one bounds.' },
      { heading: '10. Revision questions', content: dsaQAs.map((q, i) => `Q${i + 1}: ${q.q}`).join('  ') },
    ],
    rememberThis: `Remember the **${pattern}** rule and trace 3 rows by hand before typing.`,
    myOwnExample: `Invent your own 4-item input for **${title}** and trace the answer in a table.`,
  };
}

export function buildProjectNotebookGuide(
  plan: DayPlan,
  projectGuide: ProjectRichGuide,
  dbChange: string,
  verify: string
): NotebookGuide {
  const realLife = getRealLifeAnalogy(`${projectGuide.projectName} ${plan.projectAssignment}`);

  const mustWrite = [
    `Project & Feature: ${projectGuide.projectName} — ${projectGuide.featureName}`,
    `Task: ${plan.projectAssignment}`,
    `File to create/edit: ${projectGuide.fileToEdit}`,
    `Run command: \`${projectGuide.runCommand}\``,
    `Database change: ${dbChange}`,
    `Expected result: ${projectGuide.expectedResult}`,
  ];

  const understand = [
    `Why we build this: ${projectGuide.whyRequired.replace(/\*\*/g, '')}`,
    `Real-life comparison: ${realLife}`,
    `How to verify it works: ${verify}`,
  ];

  const practice = [
    `Build today’s slice cleanly without deleting yesterday’s working code.`,
    `Run \`${projectGuide.runCommand}\` and test 1 valid input plus 1 bad/empty input.`,
  ];
  const projQAs = [
    { q: 'Which file changed today?', answer: projectGuide.fileToEdit },
    { q: 'Did the database schema change?', answer: dbChange },
    { q: 'How do I check that today’s feature works?', answer: projectGuide.testInstruction },
  ];

  const remember = [
    `Common mistake: committing \`.env\` secrets or skipping error checks on invalid input.`,
    `Always run the project locally before pushing to GitHub.`,
  ];

  return {
    formatLabel: 'SQL & Backend Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    actualCode: projectGuide.runCommand,
    lineExplanations: [`\`${projectGuide.runCommand}\` → Starts or verifies your project feature locally.`],
    practice,
    practiceQAs: projQAs,
    interviewPoint: `Interview point: Summarize **${projectGuide.featureName}** in 2 lines: problem solved + how you verified it.`,
    remember,
    sections: [
      { heading: '1. Concept name', content: `${projectGuide.projectName} — ${projectGuide.featureName}` },
      { heading: '2. Simple definition', content: plan.projectAssignment },
      { heading: '3. Why it is used', content: projectGuide.whyRequired.replace(/\*\*/g, '') },
      { heading: '4. Syntax / Command', content: `\`${projectGuide.runCommand}\`` },
      { heading: '5. Small example', content: `${projectGuide.fileToEdit} · DB: ${dbChange}` },
      { heading: '6. Expected result', content: projectGuide.expectedResult },
      { heading: '7. Step-by-step explanation', content: `Edit file → run command → ${verify}` },
      { heading: '8. Important points', content: 'Test 1 normal input and 1 invalid/unauthorized input.' },
      { heading: '9. Common mistakes', content: 'Forgetting error handling or leaving secrets in Git.' },
      { heading: '10. Revision questions', content: projQAs.map((q, i) => `Q${i + 1}: ${q.q}`).join('  ') },
    ],
    rememberThis: `Run \`${projectGuide.runCommand}\` and check both valid and invalid inputs before committing.`,
    myOwnExample: `Write 1 extra test case for **${projectGuide.featureName}** in your notebook.`,
  };
}

export function buildEnglishNotebookGuide(
  englishLesson: RichEnglishLesson
): NotebookGuide {
  const wordDefs = englishLesson.vocabItems.map((v) => `**${v.word}**: ${v.meaning} — “${v.example}”`);
  const realLife = 'Like learning a song: saying sentences aloud trains your mouth and memory together.';

  const mustWrite = [
    ...wordDefs,
    `Grammar drill: ${englishLesson.grammarExercise}`,
    `Incorrect sentence to fix: “${englishLesson.correctionWrong}”`,
  ];

  const understand = [
    `Why we practise this: Clear simple English helps you explain your code calmly in interviews and teams.`,
    realLife,
    `Speaking tip: Pause naturally after short sentences instead of rushing.`,
  ];

  const practice = [
    `Speak aloud (2 min): ${englishLesson.speakingTopic}`,
    `Write in your notebook: ${englishLesson.writingExercise}`,
    `Words to revise: ${englishLesson.vocabItems.map((v) => v.word).join(', ')}.`,
  ];
  const engQAs = [
    { q: `Fix this sentence: “${englishLesson.correctionWrong}”`, answer: `“${englishLesson.correctionRight}”` },
    { q: `Grammar check: ${englishLesson.grammarExercise}`, answer: englishLesson.grammarAnswer },
  ];

  const remember = [
    `Never translate word-for-word from another language — keep sentences short (subject + verb + object).`,
    `After checking the answer, say the corrected sentence aloud twice.`,
  ];

  return {
    formatLabel: 'English Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    practice,
    practiceQAs: engQAs,
    interviewPoint: `Interview point: Use clear short sentences — clarity beats fancy vocabulary.`,
    remember,
    sections: [
      { heading: '1. Word or grammar topic', content: `5 words + ${englishLesson.grammarExercise}` },
      { heading: '2. Simple meaning or rule', content: englishLesson.vocabItems.map((v) => `${v.word} (${v.meaning})`).join(' · ') },
      { heading: '3. Example sentences', content: englishLesson.vocabItems.slice(0, 2).map((v) => `“${v.example}”`).join('  ') },
      { heading: '4. Correct & incorrect examples', content: `Wrong: “${englishLesson.correctionWrong}” → Right: “${englishLesson.correctionRight}”` },
      { heading: '5. My own sentences', content: englishLesson.writingExercise },
      { heading: '6. Words to revise', content: englishLesson.vocabItems.map((v) => v.word).join(', ') },
    ],
    rememberThis: `Say each new sentence aloud twice — speaking builds confidence faster than silent reading.`,
    myOwnExample: `Write 2 short sentences about your day using any 2 words from above.`,
  };
}

export function buildBlenderNotebookGuide(
  lesson: TeacherLesson,
  richBlender: RichBlenderLesson
): NotebookGuide {
  const where = extractBlenderLocation(richBlender.phase);
  const shortcut = extractShortcut(richBlender.tool, richBlender.task);
  const realLife = 'Like sculpting with digital clay: build the big simple shape first before adding tiny details.';

  const mustWrite = [
    `Tool: **${richBlender.tool}**`,
    `Where to find it: ${where}`,
    `Shortcut key: \`${shortcut}\``,
    `What it does: ${richBlender.task}`,
    `Settings (laptop friendly): ${richBlender.settings}`,
    `Expected screen result: ${richBlender.deliverable}`,
  ];

  const understand = [
    realLife,
    `Visual self-check: ${richBlender.selfCheck}`,
    `File to save: \`${lesson.blenderFileName}\` (keep older versions safe!).`,
  ];

  const practice = [
    `Open Blender, save \`${lesson.blenderFileName}\`, and follow: ${richBlender.task}`,
    `Orbit around your scene from 2 angles (middle mouse drag) to inspect clean shapes.`,
  ];
  const blenderQAs = [
    { q: 'What shortcut did I use today?', answer: shortcut },
    { q: 'Where is this tool located?', answer: where },
  ];

  const remember = [
    `Keep viewport shading light (Solid / EEVEE) so Ryzen 5 + 16GB RAM + AMD graphics stays smooth.`,
    `Common mistake: forgetting to save a fresh \`.blend\` file before heavy edits.`,
  ];

  return {
    formatLabel: 'Blender Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    practice,
    practiceQAs: blenderQAs,
    interviewPoint: `Portfolio tip: Save 1 clean screenshot of \`${lesson.blenderFileName}\` to show steady progress.`,
    remember,
    sections: [
      { heading: '1. Tool or feature name', content: richBlender.tool },
      { heading: '2. What it does', content: richBlender.task },
      { heading: '3. Where to find it', content: where },
      { heading: '4. Shortcut key', content: shortcut },
      { heading: '5. Steps to use it', content: `Save \`${lesson.blenderFileName}\` → apply tool → set: ${richBlender.settings}` },
      { heading: '6. Expected visual result', content: richBlender.deliverable },
      { heading: '7. Important tips', content: `${richBlender.selfCheck} (Ryzen 5 / AMD friendly.)` },
    ],
    rememberThis: `Save \`${lesson.blenderFileName}\` early and keep EEVEE/Solid mode on for smooth speed.`,
    myOwnExample: `Add 1 small creative detail of your own (size, spacing, or light angle).`,
  };
}

export function buildRevisionNotebookGuide(
  plan: DayPlan,
  prevPlan: DayPlan | null,
  gitCommands: string,
  questions: string[],
  curatedQAs: TopicPracticeQuestion[] = []
): NotebookGuide {
  const recallTopic = prevPlan ? `Day ${prevPlan.dayNumber}: ${prevPlan.theme}` : `Day 1: ${plan.theme}`;
  const realLife = 'Like saving your progress at a checkpoint in a game before entering the next level.';
  const qaLines = formatPracticeQAs(curatedQAs, questions);

  const mustWrite = [
    `Topic recalled: ${recallTopic}`,
    `Git commands: \`${gitCommands}\``,
    `Git purpose: \`status\` checks changes · \`add\` stages files · \`commit\` saves snapshot · \`push\` uploads to GitHub.`,
    `Safety rule: Confirm NO \`.env\`, passwords, or API keys appear in \`git status\`.`,
  ];

  const understand = [
    realLife,
    `Why recall helps: Pulling an answer out of your own head locks memory much better than silently re-reading.`,
    `GitHub goal today: ${plan.githubTask}`,
  ];

  const practice = [
    `Close notes for 5 minutes and explain **${recallTopic}** aloud in 2 simple sentences.`,
    `Check \`git status\`, then run your commit and push commands.`,
  ];
  const revQAs =
    curatedQAs.length > 0
      ? curatedQAs.slice(0, 3).map((q) => ({ q: q.q, hint: q.hint, answer: q.answer }))
      : questions.slice(0, 3).map((q) => ({ q, answer: `Check your notes for ${recallTopic}.` }));

  const remember = [
    `Common mistake: running \`git add .\` without checking \`git status\` first.`,
    `Two minutes of honest recall beats twenty minutes of passive re-reading.`,
  ];

  return {
    formatLabel: 'Revision & GitHub Notes',
    realLifeExample: realLife,
    mustWrite,
    understand,
    actualCode: gitCommands,
    lineExplanations: [
      '`git status` → Shows which files changed (check for `.env`!).',
      '`git add .` → Prepares your clean files for saving.',
      '`git commit -m "..."` → Saves a named checkpoint on your laptop.',
      '`git push` → Uploads your checkpoint safely to GitHub.',
    ],
    practice,
    practiceQAs: revQAs,
    interviewPoint: `Interview point: Clean commit messages show teammates how you think step by step.`,
    remember,
    sections: [
      { heading: '1. Concept recalled', content: recallTopic },
      { heading: '2. Simple takeaway', content: 'Write 2 plain-English lines without opening old notes.' },
      { heading: '3. Git command used', content: `\`${gitCommands}\`` },
      { heading: '4. Safety rule', content: 'Check `git status` shows zero `.env` or secret files.' },
      { heading: '5. Common mistake', content: 'Running `git add .` blindly without checking modified files.' },
      { heading: '6. Revision questions', content: qaLines.join('  ') },
    ],
    rememberThis: `Never push without running \`git status\` first — zero secrets in GitHub!`,
    myOwnExample: `Write 1 mistake you spotted today and how you will avoid it tomorrow.`,
  };
}
