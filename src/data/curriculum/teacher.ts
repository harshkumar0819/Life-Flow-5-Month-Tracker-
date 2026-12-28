import { DayPlan } from '../../types/journal';
import { findMatchingGlossary, GlossaryEntry } from './glossary';
import { BeginnerWalkthrough, WALKTHROUGHS_PART_1 } from './walkthroughsPart1';
import { WALKTHROUGHS_PART_2 } from './walkthroughsPart2';
import { WALKTHROUGHS_PART_3 } from './walkthroughsPart3';

const ALL_WALKTHROUGHS: Record<number, BeginnerWalkthrough> = {
  ...WALKTHROUGHS_PART_1,
  ...WALKTHROUGHS_PART_2,
  ...WALKTHROUGHS_PART_3,
};

export function getBeginnerWalkthrough(dayNumber: number): BeginnerWalkthrough | undefined {
  return ALL_WALKTHROUGHS[dayNumber];
}

export interface TeacherLesson {
  missionPlain: string;
  whatYouWillLearn: string[];
  theoryParagraphs: string[];
  decodedTerms: GlossaryEntry[];
  whatToKnowFirst: string;
  whereToLearn: { title: string; url: string; instruction: string }[];
  followAlongFile: string;
  followAlongSteps: string[];
  expectedOutput: string;
  notesToWrite: string;
  independentChallenge: string;
  howToTestIndependently: string;
  dsaPlainHint: string;
  dsaSteps: string[];
  projectConnection: string;
  projectSteps: string[];
  blenderFileName: string;
  blenderSteps: string[];
  blenderExpectedResult: string;
  selfTestHowToCheck: string;
  deliverablesList: string[];
}

function getSuggestedFileName(dayNumber: number, theme: string): string {
  const pad = String(dayNumber).padStart(2, '0');
  const lower = theme.toLowerCase();
  if (dayNumber >= 36 && dayNumber <= 44) return `day${pad}_queries.sql`;
  if (dayNumber >= 50 && dayNumber <= 52) return `day${pad}_api_notes.md`;
  if (dayNumber >= 57 && dayNumber <= 87) return `day${pad}_fastapi_step.py`;
  if (dayNumber >= 88 && dayNumber <= 94) return `test_day${pad}.py`;
  if (dayNumber >= 95 && dayNumber <= 101) return `Dockerfile / compose.yaml`;
  if (dayNumber >= 102 && dayNumber <= 109) return `day${pad}_cloud_notes.md`;
  if (dayNumber >= 110 && dayNumber <= 117) return `ci_day${pad}.yml`;
  if (dayNumber >= 118 && dayNumber <= 125) return `day${pad}_ai_rag.py`;
  if (lower.includes('git')) return `day${pad}_git_practice.md`;
  return `day${pad}_practice.py`;
}

function getExactResourceInstruction(url: string, theme: string): string {
  if (url.includes('docs.python.org/3/tutorial/')) {
    return `Open the section related to "${theme}". Read slowly and type every small example yourself instead of copy-pasting.`;
  }
  if (url.includes('realpython.com')) {
    return 'Read the first half with the examples open side by side in VS Code. Skip advanced side-notes on your first pass.';
  }
  if (url.includes('sqlbolt.com')) {
    return 'Open the matching lesson number and complete the interactive exercises right in the browser until every checkmark turns green.';
  }
  if (url.includes('postgresql.org/docs')) {
    return 'Read the short intro and example queries, then run a similar query in your own local `psql` terminal.';
  }
  if (url.includes('fastapi.tiangolo.com')) {
    return 'Follow the official step-by-step snippet on the page and immediately test the endpoint inside `http://127.0.0.1:8000/docs`.';
  }
  if (url.includes('docs.pytest.org')) {
    return 'Read the "Get Started" / example section and run `pytest` in your terminal after writing each tiny test.';
  }
  if (url.includes('docs.docker.com')) {
    return 'Follow the commands carefully one by one and notice what each command prints in your terminal.';
  }
  if (url.includes('docs.aws.amazon.com')) {
    return 'Skim the overview and security best-practices box first so you stay safely inside free tier and least privilege.';
  }
  if (url.includes('docs.github.com')) {
    return 'Read the quickstart guide and apply the exact step inside your own project repository.';
  }
  if (url.includes('leetcode.com') || url.includes('neetcode.io')) {
    return 'Read the problem statement twice, test an example on paper first, and try for 20 minutes before looking at any hint.';
  }
  return 'Read the main beginner section carefully, take 3 short bullet notes in your own words, and try one small example.';
}

/**
 * Generates a warm, plain-English, step-by-step teacher guide for EVERY one of the 132 days.
 * Days 1–3 carry extra handcrafted beginner walkthrough prose.
 */
export function buildTeacherLesson(plan: DayPlan, prevPlan: DayPlan | null): TeacherLesson {
  const fileName = getSuggestedFileName(plan.dayNumber, plan.theme);
  const blenderFile = `day${String(plan.dayNumber).padStart(2, '0')}_blender.blend`;
  const searchBlob = `${plan.theme} ${plan.objective} ${plan.subtopics.join(' ')} ${plan.theoryConcepts.join(' ')} ${plan.dsaQuestions.map((d) => d.pattern).join(' ')}`;
  const matchedTerms = findMatchingGlossary(searchBlob);

  // Extra handcrafted beginner-friendly Day 1 lesson (NO installation/venv setup!)
  if (plan.dayNumber === 1) {
    return {
      missionPlain:
        'Since your Python setup is already ready, today jumps straight into coding in `day01.py`! You will learn what Python is, how `print()` displays output, how variables store values, clean naming rules, and basic data types (`str`, `int`, `float`, `bool`).',
      whatYouWillLearn: [
        'What Python is and how `print()` displays text and numbers on screen.',
        'How to create variables following clean naming rules (`lowercase_with_underscores`).',
        'The difference between `str` (text), `int` (whole number), `float` (decimal), and `bool` (True/False).',
        'Simple Big-O intuition: why `O(n)` grows slowly while `O(n²)` gets slow quickly.',
      ],
      theoryParagraphs: [
        'A **variable** is simply a named jar holding one value — for example, `name = "Guru"` puts your name inside a jar labelled `name`. Later, `print(name)` shows whatever is inside on screen.',
        'Variable **naming rules**: start with a letter or `_`, use only letters/numbers/`_`, avoid spaces, and pick clear names like `student_age` instead of `x`.',
        'Python has 4 everyday **data types**: `str` (text inside quotes like `"Chennai"`), `int` (whole numbers like `20`), `float` (decimals like `4.5`), and `bool` (`True` or `False`).',
      ],
      decodedTerms: matchedTerms.length > 0 ? matchedTerms : findMatchingGlossary('variable interpreter'),
      whatToKnowFirst: 'Nothing! Your Python and VS Code setup are already complete.',
      whereToLearn: [
        {
          title: 'W3Schools Python — Variables & Data Types',
          url: 'https://www.w3schools.com/python/',
          instruction: 'Open "Python Variables" and "Python Data Types" on the left menu and read the short examples slowly.',
        },
        {
          title: 'Official Python Tutorial — Introduction',
          url: 'https://docs.python.org/3/tutorial/introduction.html',
          instruction: 'Read "Using Python as a Calculator" and "First Steps Towards Programming". Skip anything advanced today.',
        },
      ],
      followAlongFile: 'day01.py',
      followAlongSteps: [
        'Open VS Code inside your `expense-tracker-cli` folder and create a new file named `day01.py`.',
        'Type the Starter Example Code creating `name` (`str`), `age` (`int`), and `college` (`str`).',
        'Run `python day01.py` in the VS Code terminal and read every printed line.',
        'Change all three values to new details, save (`Ctrl + S`), and run `python day01.py` again.',
      ],
      expectedOutput: 'Your terminal prints your name, age, and college on three clean lines — and updates when you change the values.',
      notesToWrite: 'Write 3 short sentences in your diary: (1) What is a variable? (2) Difference between `"20"` and `20`. (3) Two good variable naming rules.',
      independentChallenge: 'Without copying, create a small student-details program storing `student_name`, `student_age`, `course`, and `semester`, then display all four values neatly.',
      howToTestIndependently: 'Close the example, change `semester` to a different number, run the file again, and confirm the output updates cleanly.',
      dsaPlainHint: 'Start simple today: store 3 numbers in variables (`a = 10`, `b = 20`, `c = 30`), compute their sum (`a + b + c`) and average (`/ 3`), and print both clearly.',
      dsaSteps: [
        'Store 3 numbers in variables and calculate `total = a + b + c`.',
        'Calculate `average = total / 3` and print both values with clear labels.',
        'Change the numbers and confirm your output updates accurately.',
        'Note the time complexity (`O(1)` because it does the exact same 3 steps every time).',
      ],
      projectConnection: 'Your Month 1 project is a **CLI Expense Tracker** — a terminal app that saves and summarizes your spending. Today you write a tiny `docs/spec.md` list naming the commands (`add`, `list`, `update`, `delete`, `summary`).',
      projectSteps: [
        'Inside `expense-tracker-cli`, create a `.gitignore` file ignoring `__pycache__/` and `.env`.',
        'Create `docs/spec.md` listing the 5 simple features your Expense Tracker will support.',
        'Initialize Git (`git init`) and save your first clean commit.',
      ],
      blenderFileName: 'day01_basics.blend',
      blenderSteps: [
        'Open Blender and press `Escape` to clear the splash screen.',
        'Practice moving your view: middle-mouse drag to orbit, `Shift` + middle-mouse to pan, scroll wheel to zoom.',
        'Select the default cube and try `G` (move), `R` (rotate), and `S` (scale). Press `Esc` to cancel.',
        'Add 2 more shapes (`Shift + A` → Mesh → Sphere / Cylinder) and arrange them neatly side by side.',
        'Save your file as `day01_basics.blend`.',
      ],
      blenderExpectedResult: 'Three clean shapes sitting side by side in your viewport, and comfortable camera orbiting.',
      selfTestHowToCheck: 'Close your notes and answer each question aloud in plain English. Re-read only the line you stumble on.',
      deliverablesList: [
        'Working `day01.py` printing your details cleanly',
        'Student-details independent program working',
        '1 Easy arithmetic & print drill solved',
        '`docs/spec.md` saved & committed to GitHub',
        'Saved `day01_basics.blend` file',
      ],
    };
  }

  // Handcrafted beginner-friendly Day 2 lesson
  if (plan.dayNumber === 2) {
    return {
      missionPlain:
        'Today you will learn the 4 basic kinds of data Python understands (whole numbers, decimals, true/false, and text), why money needs special careful math, and how to print neat formatted receipts.',
      whatYouWillLearn: [
        'The difference between `int` (whole number), `float` (decimal), `bool` (True/False), `str` (text), and `None` (empty).',
        'Why normal decimals (`0.1 + 0.2`) surprise beginners — and how `Decimal` fixes money math.',
        'How to convert text input like `"150"` into a real number so you can add it.',
        'How to format clean output sentences using Python f-strings (`f"Total: {amount}"`).',
      ],
      theoryParagraphs: [
        'Every piece of data in Python has a **type** so Python knows what you can do with it. You can add two numbers (`10 + 5 = 15`), while adding two pieces of text joins them together (`"10" + "5" = "105"`).',
        'Normal decimal numbers (`float`) sometimes show tiny errors like `0.1 + 0.2 = 0.30000000000000004` because computers count in binary (0s and 1s). For an **Expense Tracker**, Python gives us `Decimal("0.10")` which calculates money accurately.',
        'An **f-string** lets you drop variables straight inside text safely: `f"Spent ₹{total:.2f} on {category}"` shows exactly two decimal places every time.',
      ],
      decodedTerms: matchedTerms.length > 0 ? matchedTerms : findMatchingGlossary('Decimal variable'),
      whatToKnowFirst: 'From Day 1: how to create a variable, run a `.py` file, and use `print()`.',
      whereToLearn: [
        {
          title: 'Official Python Tutorial — Numbers & Strings',
          url: 'https://docs.python.org/3/tutorial/introduction.html',
          instruction: 'Read sections 3.1.1 (Numbers) and 3.1.2 (Text) and try 3 quick examples in your terminal.',
        },
        {
          title: 'LeetCode Problemset — Running Sum',
          url: 'https://leetcode.com/problems/running-sum-of-1d-array/',
          instruction: 'Open the problem only when starting your 60-minute DSA block.',
        },
      ],
      followAlongFile: 'day02.py',
      followAlongSteps: [
        'Create `day02.py` inside your `practice` folder.',
        'Try `print(0.1 + 0.2)` to see the surprising float output with your own eyes.',
        'Import `Decimal` (`from decimal import Decimal`) and try `print(Decimal("0.10") + Decimal("0.20"))`.',
        'Store 3 pretend expenses (amount, category, date) and print a neat aligned receipt using f-strings.',
        'Run `python practice/day02.py` and verify every total has exactly 2 decimal places.',
      ],
      expectedOutput: 'You see `0.30000000000000004` vs clean `0.30`, followed by a tidy 3-line receipt with aligned Rupee/Dollar totals.',
      notesToWrite: 'Write one simple sentence explaining why `"10" + "20"` gives `"1020"` instead of `30`, and why `Decimal` matters for money.',
      independentChallenge: 'Build a tiny cafe bill calculator in `day02.py` that asks for 2 item prices (as text via `input()`), converts them safely to `Decimal`, adds 5% tax, and prints the final total rounded to 2 decimal places.',
      howToTestIndependently: 'Try entering `10.10` and `20.20`. Confirm your program prints exact `30.30` before tax, not a messy long float.',
      dsaPlainHint: 'For "Solve Me First", read two integers using `int(input())`, add them together (`a + b`), and print the sum.',
      dsaSteps: [
        'Open the HackerRank link below and read the two sample inputs.',
        'Convert input text to whole numbers using `int(...)`.',
        'Print the sum and confirm your solution passes on HackerRank (`O(1)` time).',
      ],
      projectConnection: 'In your **CLI Expense Tracker**, every expense stores an `id`, exact `amount`, `category`, `date`, and `note`. Today’s `Decimal` formatting keeps your future monthly totals 100% accurate.',
      projectSteps: [
        'Create `src/formatting.py` with a tiny `format_money(amount)` function returning neat 2-decimal text.',
        'Add the 5 expense fields (`id`, `amount`, `category`, `date`, `note`) to `docs/spec.md`.',
        'Run a quick terminal check calling `format_money(Decimal("49.5"))` and confirm it prints exact 2-decimal output (`49.50`).',
      ],
      blenderFileName: 'day02_scene_order.blend',
      blenderSteps: [
        'Open yesterday’s `day01_basics.blend` file.',
        'Practice renaming every object cleanly in the Outliner (top right): `Cube` → `TableBlock`, `Sphere` → `LampGlobe`.',
        'Press `N` to inspect Location/Scale and practice snapping objects neatly onto the floor (`Z = 0`).',
        'Save as `day02_scene_order.blend`.',
      ],
      blenderExpectedResult: 'No messy unnamed objects like `Cube.001` — everything named cleanly and resting smoothly on the ground.',
      selfTestHowToCheck: 'Try answering each question without opening `day02.py`. If you forget `Decimal` syntax, write it once more from memory in Python.',
      deliverablesList: [
        'Working `day02.py` showing float vs Decimal & cafe bill',
        'Solved `Solve Me First` on HackerRank',
        'Committed `src/formatting.py` and updated `docs/spec.md`',
        'Saved `day02_scene_order.blend`',
      ],
    };
  }

  // Handcrafted beginner-friendly Day 3 lesson
  if (plan.dayNumber === 3) {
    return {
      missionPlain:
        'Today you will teach your program how to make smart decisions using `if / elif / else` and clean early-exit checks (guard clauses) so invalid user input never breaks your code.',
      whatYouWillLearn: [
        'How Python checks conditions (`==`, `!=`, `>`, `<`, `and`, `or`, `not`).',
        'How `if`, `elif`, and `else` pick exactly one branch to run.',
        'What a guard clause is (rejecting bad input at the top instead of nesting messy boxes).',
        'How to validate amounts, categories, and dates safely.',
      ],
      theoryParagraphs: [
        'Think of `if / elif / else` like a railway track switch. Python checks a question (like “Is the expense amount greater than 0?”). If `True`, it takes that path; otherwise it checks the next `elif` or falls back to `else`.',
        'Beginners often put an `if` inside another `if` inside another `if` — that becomes hard to read. A **guard clause** checks what is *wrong* first and immediately stops or returns an error message (`if amount <= 0: return "Invalid"`).',
        'Validating input right at the doorway keeps the rest of your app calm and bug-free because later functions can trust the data is clean.',
      ],
      decodedTerms: matchedTerms.length > 0 ? matchedTerms : findMatchingGlossary('guard clause function'),
      whatToKnowFirst: 'From Day 2: basic types (`int`, `Decimal`, `str`, `bool`) and f-string printing.',
      whereToLearn: [
        {
          title: 'Official Python Tutorial — Control Flow (`if` Statements)',
          url: 'https://docs.python.org/3/tutorial/controlflow.html',
          instruction: 'Read section 4.1 (`if` Statements) carefully and test 3 conditions of your own.',
        },
        {
          title: 'PEP 8 — Readability Tips',
          url: 'https://peps.python.org/pep-0008/',
          instruction: 'Just note how clean 4-space indentation keeps `if` blocks readable.',
        },
      ],
      followAlongFile: 'day03.py',
      followAlongSteps: [
        'Create `day03.py` inside `practice/`.',
        'Write a function `check_budget(spent, limit)` that prints "Safe", "Getting close (80%+)", or "Over budget!".',
        'Add a guard clause at the very top: if `limit <= 0`, return `"Budget must be positive"` right away.',
        'Test calling `check_budget` with 4 cases: negative limit, 50% spent, 85% spent, and 110% spent.',
      ],
      expectedOutput: 'Each of your 4 test calls prints its exact friendly status message cleanly with no nested mess.',
      notesToWrite: 'Write down in your own words: what makes a guard clause easier to read than 3 nested `if` blocks?',
      independentChallenge: 'Write a `validate_expense(amount, category)` function from scratch that rejects amounts `<= 0` and blank categories (`""` or `"   "`), returning a helpful message saying exactly what needs fixing.',
      howToTestIndependently: 'Call your function with `0`, `-50`, `""`, `"   "`, and `(120, "Food")`. Only the last one should succeed.',
      dsaPlainHint: 'For "Python If-Else", check odd vs even first using `n % 2 != 0`, then check the exact number ranges using `elif` and `else`.',
      dsaSteps: [
        'Test `n = 3`, `n = 4`, `n = 18`, and `n = 24` on paper first.',
        'Write clean `if / elif / else` branches using `and` / range comparisons.',
        'Submit on HackerRank and verify all test cases pass.',
      ],
      projectConnection: 'Your **CLI Expense Tracker** needs to reject silly inputs like `-100` or empty categories before saving anything. Today you build its real `src/validators.py` gatekeeper!',
      projectSteps: [
        'Create `src/validators.py` with clean functions for validating amount, category, and `YYYY-MM-DD` date.',
        'Run a quick terminal check showing valid input passes and bad input gets rejected clearly.',
        'Check `git status` and verify only clean `.py` and `.md` files are ready to commit (no `.venv/` or cache files).',
      ],
      blenderFileName: 'day03_edit_mode.blend',
      blenderSteps: [
        'Start a fresh file in Blender, select the default Cube, and press `Tab` to enter **Edit Mode**.',
        'Try keys `1` (vertices/dots), `2` (edges/lines), `3` (faces/flat sides).',
        'Select the top face, press `E` to **Extrude** upward, and press `S` to scale slightly inward to form a simple cup blockout.',
        'Save as `day03_edit_mode.blend`.',
      ],
      blenderExpectedResult: 'A clean stepped blockout shape created by editing faces inside Edit Mode.',
      selfTestHowToCheck: 'Close your code editor and sketch the 3 branches of `check_budget` on paper, starting with the guard clause.',
      deliverablesList: [
        'Working `day03.py` passing all 4 budget tests',
        'Solved `Python If-Else` on HackerRank',
        'Committed `src/validators.py` to GitHub',
        'Saved `day03_edit_mode.blend`',
      ],
    };
  }

  // Systematic, warm, beginner-friendly teacher guide for ALL remaining Days 4–132
  const firstTopic = plan.subtopics[0] ?? plan.theme;
  const secondTopic = plan.subtopics[1] ?? 'practical implementation';
  const prevTopicNote = prevPlan
    ? `From Day ${prevPlan.dayNumber}: ${prevPlan.theme} (${prevPlan.subtopics[0]}).`
    : 'No earlier lesson needed.';

  const walkthrough = ALL_WALKTHROUGHS[plan.dayNumber];
  const glossaryNotes: GlossaryEntry[] = matchedTerms.slice(0, 3);
  const theoryParagraphs: string[] = walkthrough
    ? [
        `**What is this?** ${walkthrough.what}`,
        `**Why do we need it?** ${walkthrough.why}`,
        `**How does it work?** ${walkthrough.how}`,
        `**Simple example:** ${walkthrough.example}`,
        `**Common mistake to avoid:** ${walkthrough.commonMistake}`,
      ]
    : [
        `Today's lesson focuses on **${plan.theme}** in simple, practical steps.`,
        ...plan.theoryConcepts.map((concept) => `**Key idea to grasp:** ${concept}.`),
      ];

  const whereToLearn = plan.resources.map((res) => ({
    title: res.title,
    url: res.url,
    instruction: getExactResourceInstruction(res.url, plan.theme),
  }));

  const followAlongSteps = [
    `Open your project workspace (or create a small scratch file named \`${fileName}\`).`,
    `Read the first free resource above for 15–20 minutes and note down the main idea of **${firstTopic}** in plain words.`,
    `Now build the guided exercise step by step: ${plan.codingExercises[0]}`,
    plan.codingExercises[1]
      ? `Next, complete the second part: ${plan.codingExercises[1]}`
      : `Run your file from the terminal and verify every output matches what you expected.`,
    `Pause and fix any error message yourself by reading the *last line* of the error first — that is where Python tells you what actually broke.`,
  ];

  const dsaPrimary = plan.dsaQuestions[0];
  const dsaPlainHint = dsaPrimary
    ? `Today's pattern is **${dsaPrimary.pattern}**. Don't jump straight into typing — trace one tiny example (3–5 items) on paper first to see the pattern naturally.`
    : 'Trace one tiny example on paper first before writing Python code.';

  const dsaSteps = [
    'Open the problem link and read the input/output examples slowly twice.',
    'Write a simple brute-force idea on paper first, then spot what repeated work you can avoid.',
    'Code your solution in Python cleanly and test empty input, 1-item input, and duplicate values.',
    'Write down the time and space complexity in one line inside your DSA Tracker.',
  ];

  const projectSteps = [
    `Open your current monthly project repository and pull the latest changes (\`git status\`).`,
    `Complete today's exact slice: ${plan.projectAssignment}`,
    `Test that your new code works without breaking yesterday's features.`,
  ];

  const blenderSteps = [
    `Open Blender and save a fresh version named \`${blenderFile}\` (never overwrite yesterday's good save!).`,
    `Follow today's exact exercise slowly: ${plan.blenderDrill.task}`,
    `Orbit around your scene from 2–3 angles to check clean shape, lighting, or motion before closing.`,
  ];

  return {
    missionPlain: `${plan.objective} Take it one calm step at a time — finish today's small example before moving to the next section.`,
    whatYouWillLearn: plan.subtopics.map(
      (s, i) => `Step ${i + 1}: Understand **${s}** in simple terms and see where it fits in real code.`
    ),
    theoryParagraphs,
    decodedTerms: glossaryNotes,
    whatToKnowFirst: prevTopicNote,
    whereToLearn,
    followAlongFile: fileName,
    followAlongSteps,
    expectedOutput: `Your \`${fileName}\` (or workspace step) runs cleanly with zero unexpected errors and demonstrates ${firstTopic} and ${secondTopic} working on real test inputs.`,
    notesToWrite: `Write 2–3 simple sentences explaining **${firstTopic}** as if you were teaching a beginner friend — plus 1 mistake you want to avoid.`,
    independentChallenge: `Without looking at your notes or copying code, modify today's example with new test data (or a stricter edge case like empty/negative input) and make it handle the change cleanly.`,
    howToTestIndependently: `Run your code on 1 normal input, 1 empty/boundary input, and 1 intentionally invalid input. Confirm the output behaves clearly in all three cases.`,
    dsaPlainHint,
    dsaSteps,
    projectConnection: `Every small step today builds directly into your Month ${plan.monthIndex} portfolio project — so you learn the concept once and apply it immediately in a real codebase instead of forgetting it after watching a tutorial.`,
    projectSteps,
    blenderFileName: blenderFile,
    blenderSteps,
    blenderExpectedResult: plan.blenderDrill.deliverable,
    selfTestHowToCheck: 'Close your code and resource tabs, then answer each question aloud in simple English. For anything fuzzy, re-read that single bullet in Step 3 (Simple Theory) and try one 3-line example.',
    deliverablesList: [
      ...plan.definitionOfDone,
      `Saved Blender file: \`${blenderFile}\``,
      `Updated notes & reflection inside this diary page`,
    ],
  };
}
