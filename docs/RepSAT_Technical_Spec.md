# RepSAT V1 — Product & Technical Specification

**Version:** 1.0  
**Authority Hierarchy:** `docs/RepSAT_Project_Bible.md` governs product, brand, copy, and legal boundaries. This specification governs technical architecture, schemas, engine logic, and UI state behavior. If any future prompt conflicts with either document, stop and flag the conflict rather than guessing.

---

## 1. Runtime, Toolchain & Locked Dependencies

### Runtime Baseline
* **Node.js:** `22.22.0` or higher (required by `react-router@8.5.2`).
* **React / React DOM:** `19.2.7` or higher (required by `react-router@8.5.2`).
* **Build Tool:** Vite (TypeScript template, strict mode enabled in `tsconfig.json`).
* **Styling:** Tailwind CSS paired with RepSAT CSS custom properties (`src/styles/tokens.css`). Tailwind handles layout and utility spacing; all brand, neutral, and semantic colors must reference RepSAT CSS variables.
* **Math Rendering:** `katex` bundled locally into the Vite build (CSS and KaTeX font files served from local build assets — zero runtime CDN requests).
* **Fonts:** `Roboto` (400, 500, 700), `Noto Serif` (400, 700), and `STIX Two Text` (400, 600, italic) self-hosted via `@fontsource` or bundled local `.woff2` files so exam screens never block on external font CDNs.

### Locked Third-Party Dependencies
Pin exact versions in `package.json`, commit the lockfile, and install **no unapproved libraries**:

| Purpose | Exact Package | Exact Version | License & Implementation Notes |
|---|---|---|---|
| **Routing** | `react-router` | `8.5.2` | Import `BrowserRouter`, `Routes`, `Route`, `Link`, `useNavigate`, `useLocation` directly from `"react-router"`. Do **not** install or import `react-router-dom`. |
| **Icons** | `lucide-react` | `1.75.0` | ISC license. Import individual icons by name. Standardize on `20px`–`24px` sizing and `2px` stroke width using RepSAT color tokens. Never mix with emoji or other icon sets inside the exam UI. |
| **Calculator Engine** | `mathjs` | `15.2.0` | Apache-2.0 license with a documented CSparse component under LGPL-2.1+. Pre-launch gate: audit bundled modules (`mathjs` tree-shaking / lightweight factory imports) and include required license notices in `/about` or `THIRD_PARTY_NOTICES.txt`. |

### Deployment & SPA Fallback (Netlify Provisional)
Create `public/_redirects` with exact content:
```text
/*    /index.html    200
```
Vite copies `public/_redirects` into `dist/_redirects` automatically so direct visits and refreshes on `/about`, `/privacy`, `/terms`, and `/run/*` resolve cleanly to `index.html`.

---

## 2. Exact Repository & Folder Structure

Every file created in V1 must map to this directory tree:

```text
repsat/
├── docs/
│   ├── RepSAT_Project_Bible.md
│   └── RepSAT_Technical_Spec.md
├── ANTIGRAVITY_PROMPT.md
├── public/
│   ├── _redirects
│   └── favicon.svg
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── config/
│   │   └── site.ts
│   ├── assets/
│   │   ├── repsat-mark.svg
│   │   └── repsat-mark-dark.svg
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── fonts.css
│   │   └── global.css
│   ├── data/
│   │   ├── schemas/
│   │   │   ├── question-schema.ts
│   │   │   └── validate-bank.ts
│   │   ├── questions/
│   │   │   ├── mini-run.json
│   │   │   ├── rw-module-1.json
│   │   │   └── math-module-1.json
│   │   └── reference-sheet-data.ts
│   ├── engine/
│   │   ├── grid-in-validator.ts
│   │   ├── calculator-engine.ts
│   │   ├── highlight-engine.ts
│   │   ├── timer-engine.ts
│   │   └── scoring-engine.ts
│   ├── storage/
│   │   ├── storage-schema.ts
│   │   └── storage-service.ts
│   ├── state/
│   │   └── run-reducer.ts
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PublicHeader.tsx
│   │   │   ├── PublicFooter.tsx
│   │   │   └── LegalDisclaimer.tsx
│   │   ├── home/
│   │   │   ├── ResumeRunBanner.tsx
│   │   │   ├── ModulePicker.tsx
│   │   │   ├── RehearseStrip.tsx
│   │   │   └── RecentRunsList.tsx
│   │   ├── exam/
│   │   │   ├── ExamHeader.tsx
│   │   │   ├── TimerDisplay.tsx
│   │   │   ├── DirectionsPanel.tsx
│   │   │   ├── SplitPane.tsx
│   │   │   ├── PassagePane.tsx
│   │   │   ├── QuestionPane.tsx
│   │   │   ├── McqOptions.tsx
│   │   │   ├── GridInInput.tsx
│   │   │   ├── DiagramFrame.tsx
│   │   │   ├── DiagramZoomModal.tsx
│   │   │   ├── MathText.tsx
│   │   │   ├── ExamFooter.tsx
│   │   │   ├── QuestionNavigator.tsx
│   │   │   ├── MiniRunHint.tsx
│   │   │   └── ConfirmDialog.tsx
│   │   ├── tools/
│   │   │   ├── FloatingPanel.tsx
│   │   │   ├── ScientificCalculator.tsx
│   │   │   ├── ReferenceSheetModal.tsx
│   │   │   └── HighlightPopover.tsx
│   │   └── summary/
│   │       ├── CheckYourWorkScreen.tsx
│   │       ├── ModuleSummaryScreen.tsx
│   │       ├── MiniRunCompleteScreen.tsx
│   │       └── QuestionReviewModal.tsx
│   └── pages/
│       ├── HomePage.tsx
│       ├── AboutPage.tsx
│       ├── PrivacyPage.tsx
│       ├── TermsPage.tsx
│       ├── ExamRunPage.tsx
│       ├── SavedRunReviewPage.tsx
│       └── NotFoundPage.tsx
└── tests/
    ├── smoke.test.ts
    ├── grid-in-validator.test.ts
    ├── calculator-engine.test.ts
    ├── timer-engine.test.ts
    ├── highlight-engine.test.ts
    ├── storage-service.test.ts
    └── question-banks.test.ts
```

---

## 3. Routing & Navigation Contracts

| Path | Component | Purpose & Entry Rules |
|---|---|---|
| `/` | `HomePage` | Public landing page, Resume Banner (if active run exists), Module Picker with Timed/Untimed selector, Rehearse strip, Recent Runs (hidden when empty), Footer. |
| `/about` | `AboutPage` | Dedicated About / How It Works page, Bluebook complement statement, trademark notice, feedback link. |
| `/privacy` | `PrivacyPage` | Dedicated Privacy Note detailing browser-only run storage, no accounts, no cross-device sync, no undisclosed analytics, and explicit external service disclosures (Netlify hosting, Google Form feedback). |
| `/terms` | `TermsPage` | Dedicated Terms of Use, content ownership, score-accuracy disclaimers, and acceptable use. |
| `/run/intro` | `ExamRunPage` | Launches or resumes the 4-question untimed Intro Mini-Run. |
| `/run/rw` | `ExamRunPage` | Launches or resumes the 27-question Reading & Writing module (reads chosen `mode=timed` or `mode=untimed` from query string on fresh launch; defaults to `timed`). |
| `/run/math` | `ExamRunPage` | Launches or resumes the 22-question Math module (`mode=timed` default or `mode=untimed`). |
| `/review/:runId` | `SavedRunReviewPage` | Opens read-only summary and question-by-question review for a completed run stored in `localStorage` history. If `runId` is missing, displays a friendly fallback with a link to `/`. |
| `*` | `NotFoundPage` | Clean 404 screen with link back to `/`. |

### Active-Run Conflict Rule
If a user clicks a new module card on `/` while an unfinished active run already exists in `localStorage`, show a `ConfirmDialog`:
* Title: `"Replace unfinished run?"`
* Body: `"Starting a new run will discard your unfinished [Module Name] progress."`
* Actions: `"Resume existing run"` (primary) and `"Discard and start new"` (destructive secondary).

---

## 4. TypeScript Question Schema & Validation

### `src/data/schemas/question-schema.ts`

```ts
export type SectionType = "rw" | "math";
export type RunType = "intro" | "rw" | "math";
export type DifficultyLevel = "easy" | "medium" | "hard";
export type QuestionType = "mcq" | "grid-in";

export type RWDomain =
  | "Craft and Structure"
  | "Information and Ideas"
  | "Standard English Conventions"
  | "Expression of Ideas";

export type MathDomain =
  | "Algebra"
  | "Advanced Math"
  | "Problem-Solving and Data Analysis"
  | "Geometry and Trigonometry";

export interface QuestionChoice {
  id: "A" | "B" | "C" | "D";
  text: string; // Supports inline KaTeX delimited by $...$
}

export interface QuestionAsset {
  id: string;
  kind: "svg" | "table";
  title: string;
  altText: string; // Required for accessibility
  zoomable: boolean;
  /** Inline trusted SVG markup authored in repo (when kind === "svg") */
  svgMarkup?: string;
  /** Structured semantic table data (when kind === "table") */
  tableData?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
}

export interface GridInAnswerSpec {
  /** Exact canonical value as simplified integer or fraction string, e.g. "1/2", "-1/3", "14" */
  exactRational?: string;
  /** Explicit accepted decimal/truncated strings for repeating or irrational-truncated answers, e.g. ["-0.333", "-.3333"] */
  acceptedDecimals: string[];
  /** Human-readable display form shown on the review screen, e.g. "1/2 (or 0.5)" */
  displayAnswer: string;
  /** Optional multiple valid roots/solutions (e.g. quadratic with two valid positive roots) */
  alternativeRationals?: string[];
}

export interface BaseQuestion {
  id: string; // Unique pattern: e.g. "RW1-01", "M1-04", "INTRO-02"
  section: SectionType;
  domain: RWDomain | MathDomain;
  difficulty: DifficultyLevel;
  type: QuestionType;
  prompt: string; // Supports $...$ and $$...$$ KaTeX tokens
  passage?: string; // Plain canonical text paragraphs separated by "\n\n" (required for R&W)
  assets?: QuestionAsset[];
  explanation: string; // Concise 2-4 sentences or worked Math steps
}

export interface McqQuestion extends BaseQuestion {
  type: "mcq";
  choices: [QuestionChoice, QuestionChoice, QuestionChoice, QuestionChoice];
  correctAnswer: "A" | "B" | "C" | "D";
}

export interface GridInQuestion extends BaseQuestion {
  section: "math";
  type: "grid-in";
  acceptedAnswers: GridInAnswerSpec;
}

export type Question = McqQuestion | GridInQuestion;

export interface QuestionBank {
  bankId: RunType;
  version: string;
  title: string;
  defaultDurationSeconds: number | null; // null for untimed intro; 1920 for R&W; 2100 for Math
  questions: Question[];
}
```

### Runtime & Pre-Release Validator (`src/data/schemas/validate-bank.ts`)
Export `validateQuestionBank(raw: unknown): ValidationResult` and run it both inside `tests/question-banks.test.ts` and as an npm check script (`npm run validate:banks`):
1. Rejects missing required fields, duplicate question `id` values, or non-matching `section` / `domain` pairs.
2. Enforces exact question counts for release builds: `mini-run.json` = 4 questions (`2 R&W MCQ`, `1 Math MCQ`, `1 Math grid-in`); `rw-module-1.json` = 27 R&W questions (during sample-engine phase, allow a `sampleMode` flag in tests, fail strict release validation until all 27 exist); `math-module-1.json` = 22 Math questions.
3. Confirms every `mcq` has exactly 4 distinct choices (`A`, `B`, `C`, `D`) and a valid `correctAnswer`.
4. Confirms every `grid-in` has a valid `exactRational` (parseable integer or fraction with non-zero denominator) or non-empty `acceptedDecimals`, and every listed `acceptedDecimals` entry passes character-length and format rules.
5. Confirms every `QuestionAsset` includes non-empty `altText`.

---

## 5. LocalStorage Persistence & Anti-Pause Timer Spec

### Storage Keys
* `repsat:v1:active-run` — Current in-progress run (JSON object or absent).
* `repsat:v1:history` — Array of up to 10 `CompletedRunRecord` entries, newest first.

### `src/storage/storage-schema.ts`

```ts
export type TimingMode = "timed" | "untimed";

export type HighlightColor = "yellow" | "blue" | "pink" | "underline";

export interface HighlightRecord {
  id: string;
  questionId: string;
  startOffset: number; // Character index in canonical passage text
  endOffset: number;   // Exclusive character index
  color: HighlightColor;
  note: string;        // Empty string if no note attached
}

export interface ToolUsageStats {
  usedNavigation: boolean;
  highlightsCreated: number;
  crossOutsUsed: number;
  questionsFlagged: number;
  calculatorOpened: boolean;
  referenceSheetOpened: boolean;
  gridInEntered: boolean;
}

export interface QuestionAttemptState {
  answer: string | null; // "A"-"D" for MCQ, raw grid-in string for SPR, null if unanswered
  flagged: boolean;
  crossedOutChoices: Array<"A" | "B" | "C" | "D">;
  crossOutUndoStack: Array<Array<"A" | "B" | "C" | "D">>;
}

export interface ActiveRunState {
  schemaVersion: 1;
  runId: string;
  runType: "intro" | "rw" | "math";
  timingMode: TimingMode;
  startedAtEpochMs: number;
  /** Absolute epoch ms deadline in timed mode; null in untimed mode */
  deadlineEpochMs: number | null;
  timerHidden: boolean;
  fiveMinAlertShown: boolean;
  currentIndex: number;
  view: "question" | "check-your-work";
  attempts: Record<string, QuestionAttemptState>;
  highlights: Record<string, HighlightRecord[]>; // Keyed by questionId
  dismissedHints: string[];
  tipsSkipped: boolean;
  toolUsage: ToolUsageStats;
  lastSavedAtEpochMs: number;
}

export interface CompletedRunRecord {
  schemaVersion: 1;
  runId: string;
  runType: "intro" | "rw" | "math";
  moduleTitle: string;
  timingMode: TimingMode;
  completedAtEpochMs: number;
  elapsedSeconds: number;
  expiredByTimer: boolean;
  totalQuestions: number;
  correctCount: number | null;     // null for unscored intro mini-run
  accuracyPercent: number | null;  // null for unscored intro mini-run
  toolUsage: ToolUsageStats;
  /** Frozen answers for full post-run review from Recent Runs */
  submittedAnswers: Record<string, string | null>;
}
```

### Anti-Pause Timer Engine (`src/engine/timer-engine.ts`)
* `computeRemainingSeconds(deadlineEpochMs: number, nowEpochMs: number): number` returns `Math.max(0, Math.ceil((deadlineEpochMs - nowEpochMs) / 1000))`.
* Never store or decrement a standalone "remaining seconds" counter as source of truth.
* Tick UI via a `250ms` interval comparing `Date.now()` against `deadlineEpochMs`, and also recalculate immediately on `window` `focus` and `document` `visibilitychange` events.
* **5-Minute Alert Rule:** When `timingMode === "timed"` and remaining seconds reach `300` or less (`05:00`):
  1. Force `timerHidden = false`.
  2. Disable the hide-timer button for the remainder of the module.
  3. Trigger a non-blocking alert banner/toast with `role="status"` and `aria-live="polite"`: `"5 minutes remaining."` (fires once per run via `fiveMinAlertShown`).
* **Expiration Rule:** When remaining seconds reach `0` (either live or detected upon reopening a closed tab):
  1. Immediately lock all inputs and close open tool popovers.
  2. Auto-submit current answers, compute summary, save to `repsat:v1:history` (except intro, which is untimed), clear `repsat:v1:active-run`, and render `ModuleSummaryScreen` with an explicit notice: `"Time expired — your module was submitted automatically."`

### Storage Safety (`src/storage/storage-service.ts`)
* Wrap all `localStorage.getItem` / `setItem` / `removeItem` calls in `try/catch` to handle Safari private browsing or quota errors gracefully without crashing the run.
* Validate parsed JSON against `schemaVersion === 1` and required shape fields. If corrupted, discard the broken key safely and show a subtle non-blocking recovery notice.
* Cap `repsat:v1:history` to the **10 most recent completed runs** (`slice(0, 10)`). Note: only scored full-module runs (`rw`, `math`) appear in Recent Runs history; Intro Mini-Run does not clutter scored history.

---

## 6. Core Engine Specifications

### 6.1 Grid-In Input Sanitizer & Exact Rational Validator (`src/engine/grid-in-validator.ts`)

#### Live Input Sanitization Rules
Enforce on every keystroke and paste event:
1. Allowed characters only: digits `0-9`, leading `-`, single `.`, single `/`.
2. Immediately block `%`, `$`, `,`, whitespace (no mixed numbers like `1 1/2`), letters, and any extra `-`, `.`, or `/`.
3. Disallow combining `.` and `/` in the same entry (e.g., `1.5/2` is blocked).
4. Character cap:
   * If value starts with `-`: maximum **6 characters** total.
   * Otherwise: maximum **5 characters** total.
5. Return structured validation feedback when a blocked character or rule violation is attempted (e.g., `"Mixed numbers aren't allowed — enter an improper fraction or decimal."`, `"Symbols like %, $, and commas aren't allowed."`, `"Maximum 5 characters for positive answers (6 including a minus sign)."`).

#### Live Answer Preview
Displays the exact parsed representation below the input box without hinting correctness:
* Empty input → `"No answer entered"`
* Incomplete syntax (e.g., `"-"`, `"3/"`, `"/4"`, `"."`) → `"Incomplete entry — finish typing your fraction or decimal"`
* Valid fraction `"3/4"` → rendered formatted fraction via KaTeX (`\frac{3}{4}`) plus plain text `"Entered: 3/4"`
* Valid decimal `".75"` or `"0.75"` → `"Entered: 0.75"`

#### Exact Rational Grading Logic
Never use JavaScript floating-point equality (`===` on `Number`) to grade fractions against decimals:
1. Parse student input into an exact reduced rational `{ num: bigint, den: bigint }` (always `den > 0n`, divided by `gcd(|num|, den)`):
   * Integer `"14"` → `{ num: 14n, den: 1n }`
   * Fraction `"-2/4"` → reject division by zero (`den === 0n`); reduce to `{ num: -1n, den: 2n }`
   * Decimal `".75"` or `"0.75"` → `75 / 100` → reduce to `{ num: 3n, den: 4n }`
2. Compare student rational against `acceptedAnswers.exactRational` (and each entry in `alternativeRationals` if present) using exact cross-equality: `student.num === target.num && student.den === target.den`.
3. If exact rational comparison does not match (for repeating decimals like `-1/3` entered as `-.3333` or `-0.333`), normalize leading-zero variants (`-.333` ≡ `-0.333`) and check exact membership against `acceptedAnswers.acceptedDecimals`.

### 6.2 Restricted Scientific Calculator Engine (`src/engine/calculator-engine.ts`)

Built on `mathjs@15.2.0` with strict safety and explicit angle handling:
* **No `eval` or `new Function`:** Use a restricted Math.js instance created via `create(all)` with dangerous functions disabled (`import`, `createUnit`, `evaluate` redefinition, `parse` override, `simplify`, `derivative`, `resolve`) and input pre-checked against an explicit character/token allowlist (digits, decimal point, operators `+ - * / ^`, parentheses `( )`, constants `pi`, `e`, and approved functions `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sqrt`, `abs`, `log`, `ln`, `exp`, `pow`).
* **Explicit `DEG` / `RAD` Mode:**
  * Store angle mode explicitly in calculator state (`"DEG" | "RAD"`, default `"DEG"`).
  * Always display a visible `DEG` / `RAD` badge and toggle button in the calculator header.
  * Do **not** rely on any global Math.js `angleUnit` config. Instead, inject custom wrapper functions into the evaluation scope when mode is `"DEG"`:
    * `sin(x)` → `math.sin(x * Math.PI / 180)` (and same for `cos`, `tan`).
    * `asin(x)` → `math.asin(x) * 180 / Math.PI` (and same for `acos`, `atan`).
  * When mode is `"RAD"`, pass standard radian trig functions directly.
* **Fraction / Decimal Handling:**
  * Support exact rational arithmetic for pure arithmetic expressions (`+`, `-`, `*`, `/`) using `math.fraction(...)` so students can toggle `Frac ↔ Dec` cleanly.
  * When an expression includes trigonometric, logarithmic, `pi`, `e`, or irrational `sqrt` operations that produce floating-point values, display clean rounded decimal output (up to 10 significant digits, stripping floating-point artifacts like `0.30000000000000004` via `math.format(val, { precision: 10 })`) and disable exact-fraction display for irrational outputs.
* **Error Handling:** Division by zero, unmatched parentheses, or domain errors (e.g., `sqrt(-1)`, `asin(2)`) return a clear inline `"Math error"` message without throwing unhandled exceptions.
* **State Persistence:** Calculator expression, result history (last 5 entries in-session), angle mode, and floating position persist across minimize/reopen and across question navigation during the active run.

### 6.3 Reading & Writing Highlight & Note Engine (`src/engine/highlight-engine.ts`)

* **Canonical Offset Anchoring:** Passages are stored as plain text paragraphs (`\n\n`-delimited). Highlights store `[startOffset, endOffset)` character offsets against that canonical string rather than brittle raw DOM mutations.
* **Rendering Segments:** A pure function `buildPassageSegments(text: string, highlights: HighlightRecord[])` splits each paragraph into non-overlapping styled spans. If a new highlight overlaps an existing highlight of the same question, trim or replace the overlapping segment cleanly so offsets never corrupt.
* **Interaction Flow:**
  1. Selecting text inside `PassagePane` opens `HighlightPopover` anchored near the selection (clamped inside the viewport).
  2. Popover controls: Yellow (`#FFF1A8`), Blue (`#D6E6FF`), Pink (`#FFD6E7`), Underline toggle, optional short note text input (max 240 chars), and `Save` / `Cancel`.
  3. Clicking an existing highlight opens the popover to edit the note, switch color, or `Delete highlight`.
  4. Clicking anywhere outside or pressing `Escape` dismisses the popover without affecting selected answers.
  5. Highlighting is mounted **only** inside R&W passages (`section === "rw"`).

---

## 7. Screen-by-Screen State Flows & Component Contracts

### 7.1 Homepage (`/`)
Top-to-bottom layout matching Project Bible Section 7:
1. `PublicHeader`: `repsat-mark.svg` + `RepSAT` wordmark (links to `/`), `How It Works` (`/about`), `Feedback` (external Google Form link opening in new tab with `rel="noopener noreferrer"`).
2. `ResumeRunBanner` *(only when `repsat:v1:active-run` exists)*: `"You have an unfinished practice run."` + module title + live remaining time (if timed) + `Resume` and `Discard` (opens `ConfirmDialog`).
3. **Hero:** Heading `"One More Run."`, subheading explaining digital SAT interface rehearsal, primary CTA `"Start Intro Run — 4 Questions"` (navigates to `/run/intro`), secondary anchor `"Explore Full Modules"`, subtle note recommending desktop or tablet for the most realistic rehearsal.
4. `ModulePicker`:
   * Shared **Timing Mode Selector** (`Timed Mode (Standard)` vs. `Untimed Mode`) applying to full modules.
   * Three cards:
     * **Intro Mini-Run** — `4 Questions · Untimed (~3–5 min)` — always untimed.
     * **Reading & Writing Module** — `27 Questions · 32:00` (or `Untimed`).
     * **Math Module** — `22 Questions · 35:00` (or `Untimed`).
5. `RehearseStrip`: Five compact cards (Lucide icons + concise copy) covering Timer, Highlights & Notes, Cross-Out Mode, Scientific Calculator & Reference Sheet, and Check Your Work.
6. `RecentRunsList` *(hidden when history array is empty)*: Displays up to 10 completed runs (Date, Module, Raw Score, Accuracy %, Time Spent, `"Review"` button → `/review/:runId`), `"Clear History"` button with `ConfirmDialog`, and explicit note: `"Saved only in this browser on this device."`
7. `PublicFooter`: Mandatory trademark disclaimer, Bluebook complement statement, `Report an issue / Give feedback`, `About`, `Privacy`, and `Terms`.

### 7.2 Active Exam Run (`/run/intro`, `/run/rw`, `/run/math`)

#### Top Bar (`ExamHeader`)
* **Left:** Module title + compact `Directions` toggle button (`aria-expanded`, collapsed by default). Clicking toggles `DirectionsPanel` directly below without shifting question state or scroll position.
* **Center:**
  * Intro Mini-Run: `"Question X of 4 · Untimed"`.
  * Full Module (Untimed): `"Untimed Practice"`.
  * Full Module (Timed): `TimerDisplay` in `Roboto 700` with `font-variant-numeric: tabular-nums` + `Hide` / `Show` toggle (locked visible with alert at `05:00`).
* **Right:** Grouped toolbar buttons:
  * Math questions: `Calculator` toggle, `Reference Sheet` toggle.
  * All runs: `Exit Run` button (opens `ConfirmDialog` noting that timed runs are marked incomplete rather than paused).

#### Main Workspace (`SplitPane`)
* **Desktop (`1024px+`) & Tablet (`768px–1023px`):**
  * R&W questions: 50/50 horizontal split (`PassagePane` left, `QuestionPane` right) with draggable center divider (`role="separator"`, `aria-orientation="vertical"`, `aria-valuemin="30"`, `aria-valuemax="70"`, `aria-valuenow`, mouse drag + `ArrowLeft`/`ArrowRight` 5% step keyboard adjustment, minimum width `320px` per pane).
  * Math questions with an asset (`assets.length > 0`): 50/50 split (`DiagramFrame` / table left, `QuestionPane` right).
  * Math questions without assets: centered single-column workspace (`max-width: 760px`).
* **Mobile (`375px–767px`):**
  * Single-column layout with zero horizontal overflow.
  * For R&W, provide a sticky compact segmented toggle (`Passage` / `Question`) or collapsible passage container so students switch smoothly without losing scroll position.

#### Question Toolbar (Inside `QuestionPane`)
* Question number badge (e.g., `1`), `Mark for Review` toggle button (`aria-pressed`), and — for MCQ questions only — `Cross-Out Mode` toggle button (`aria-pressed`) plus `Undo` button (enabled when `crossOutUndoStack.length > 0`).
* **Cross-Out Rules:**
  * When `Cross-Out Mode` is OFF: answer rows A–D stay visually clean (previously crossed-out choices remain dimmed with strikethrough and `aria-label` noting crossed-out status).
  * When `Cross-Out Mode` is ON: show compact strike/restore buttons beside choices A–D.
  * Crossing out the currently selected choice pushes prior state to `crossOutUndoStack`, marks the choice crossed out, and sets `answer = null`. Clicking a crossed-out choice to select it is disabled until restored.

#### Bottom Navigation Bar (`ExamFooter`)
* **Left:** Small `"Report an issue"` link (opens feedback form in a new tab without leaving the active run).
* **Center:** `Question X of N` popover trigger button opening `QuestionNavigator` (grid showing every question number with distinct icon + label/ARIA states for Current, Answered, Unanswered, Marked for Review, plus `"Go to Check Your Work"` button).
* **Right:** `Back` button (disabled on Q1) and `Next` button (on final question, transitions to `CheckYourWorkScreen`).

#### Intro Mini-Run Guided Hints (`MiniRunHint`)
Up to 4 contextual, non-blocking banners anchored inside the question header or tool strip (never covering passage or choices), each with an individual dismiss `×` button and a `"Skip tips"` link:
* Q1 (R&W MCQ): `"You can flag any question with Mark for Review and jump back to it from the bottom menu."`
* Q2 (R&W MCQ): `"Select text in the passage to highlight it, or turn on Cross-Out Mode to eliminate answer choices."`
* Q3 (Math MCQ): `"Try opening the Scientific Calculator or Reference Sheet from the top toolbar."`
* Q4 (Math Grid-In): `"Type fractions like 3/4 or decimals like .75 — check the live Answer Preview below."`

### 7.3 Check Your Work & Submission
* Displays module title, unanswered count, flagged count, and a responsive numbered grid (`1..N`).
* Each tile uses **both icon and accessible text** (never color alone) to indicate Answered, Unanswered, and Marked for Review.
* Clicking any tile returns directly to that question (`view = "question"`).
* Clicking `"Submit Module"` opens `ConfirmDialog` (explicitly warning if unanswered questions remain). Confirming locks the run, saves to `repsat:v1:history`, clears `repsat:v1:active-run`, and renders the completion screen.

### 7.4 Summary & Mini-Run Completion
* **Full Module (`ModuleSummaryScreen`):**
  * Raw score (`21 / 27`) and percentage (`77.8%`).
  * Mandatory notice directly beneath score: `"Raw practice accuracy · not an official SAT score"`.
  * Time spent and average time per question.
  * Secondary non-scored Tools Used recap (Highlights, Cross-outs, Flagged questions, Calculator opened).
  * Filterable question-by-question review list (`All`, `Incorrect`, `Unanswered`, `Flagged`). Clicking any row opens `QuestionReviewModal` displaying passage/diagram, student answer, correct answer, and full explanation.
  * Subtle Bluebook complement + trademark notice.
  * Buttons: `"One More Run →"` (starts a fresh run or switches module) and `"Back to Home"`.
* **Intro Mini-Run (`MiniRunCompleteScreen`):**
  * Unscored. Heading: `"You're ready for your next run."`
  * Checklist of the 6 tools showing a check icon **only** for tools actually used (`Navigation`, `Cross-out`, `Mark for Review`, `Highlights`, `Calculator`, `Grid-in input`).
  * Optional `"Review the 4 Answers"` expandable panel/modal.
  * Actions: `"Start Reading & Writing Module"`, `"Start Math Module"`, `"Back to Home"`.

### 7.5 Floating Tools & Diagram Zoom
* `FloatingPanel` wrapper used by `ScientificCalculator` and `ReferenceSheetModal`:
  * Desktop/tablet: draggable via header handle (pointer events, clamped to viewport bounds so it can never be dragged off-screen), collapsible/minimizable without resetting internal state, `Escape` closes/minimizes, visible `:focus-visible` outlines.
  * Mobile (`375px–767px`): docks cleanly as a responsive bottom sheet (`max-height: 75vh`, scrollable body) so it stays usable without awkward drag gestures.
* `DiagramZoomModal`: accessible dialog (`role="dialog"`, `aria-modal="true"`, focus trapped, `Escape` closes) showing the inline SVG scaled up cleanly with a `"Close"` button returning focus to the trigger.

---

## 8. Design Tokens CSS Contract (`src/styles/tokens.css`)

```css
:root {
  /* Brand */
  --color-brand-primary: #324DC7;
  --color-brand-primary-hover: #273FA8;
  --color-brand-navy: #1B2264;
  --color-brand-soft: #E6EDF8;
  --color-brand-accent: #FEDB00;

  /* Neutrals (Light Mode Only in V1) */
  --color-bg-page: #FAFAFA;
  --color-bg-surface: #FFFFFF;
  --color-text-primary: #202124;
  --color-text-secondary: #6F747C;
  --color-border-subtle: #C8CCD2;
  --color-border-control: #7C8794;

  /* Semantic States (All text >= 4.5:1 on white / surface) */
  --color-success-text: #176B3A;
  --color-success-bg: #EAF5EE;
  --color-error-text: #B42336;
  --color-error-bg: #FCECEE;
  --color-warning-text: #8A5A00;
  --color-warning-bg: #FFF4D6;

  /* R&W Passage Highlights */
  --color-hl-yellow: #FFF1A8;
  --color-hl-blue: #D6E6FF;
  --color-hl-pink: #FFD6E7;

  /* Typography */
  --font-ui: "Roboto", system-ui, -apple-system, sans-serif;
  --font-reading: "Noto Serif", Georgia, serif;
  --font-math-support: "STIX Two Text", "Noto Serif", Georgia, serif;

  /* Focus Ring */
  --focus-ring: 2px solid #324DC7;
  --focus-offset: 2px;
}
```

---

## 9. Verification & Three-Scenario QA Matrix

Every build stage must pass automated unit tests (Vitest) plus manual checks across all three scenarios before advancing:

| Module | Normal Use | Accidental Interruption | Unexpected / Adversarial Use |
|---|---|---|---|
| **Timer** | Counts down cleanly without digit jitter; hides/shows; forces visible + alert at `05:00` | Refresh tab mid-run or close for 2 minutes → deadline recalculated accurately | Close tab past deadline and reopen → auto-submits expired run, never restarts timer |
| **Grid-In** | Accepts `3/4`, `.75`, `0.75`, `-1/3`; matches equivalent rationals and 4-digit truncations | Refresh mid-entry → preserves saved answer | Paste `$1,250%`, `1 1/2`, `1234567`, `1/0`, `1.2/3` → blocked cleanly with inline guidance |
| **Calculator** | Computes arithmetic, fractions, `sin(30)` in `DEG` (`0.5`), `sin(pi/2)` in `RAD` (`1`) | Minimize, switch questions, reopen → state intact | Enter `sqrt(-1)`, `1/0`, `((2+3`, or JS injection strings → safe `"Math error"`, zero exceptions |
| **Highlights & Notes** | Apply yellow/blue/pink/underline + note; delete individual highlight | Switch questions and refresh → highlights/notes restored | Highlight overlapping range or rapid-select across paragraphs → no DOM crash or blocked clicks |
| **Cross-Out** | Toggle mode, cross out B, Undo restores B | Refresh → cross-outs persist | Cross out currently selected answer → automatically deselects so it cannot be submitted |
| **Storage & History** | Latest 10 runs saved; clicking opens full review; Clear History empties list | Quota error / private window → app continues smoothly | Manually corrupt `repsat:v1:active-run` in DevTools → safe fallback, zero white screen |