# RepSAT App Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn RepSAT into a bright sidebar app (Today, Practice, Mistakes, Progress) with topic analytics, a spaced-repetition mistakes queue and a daily question, built around the existing exam engine.

**Architecture:**
- Pure progress functions in `src/progress/*` read saved run history and three new localStorage records: activity, mistakes, daily.
- A layout route renders `AppShell`: sidebar, phone tab bar and footer. Pages render inside it.
- The exam (`/run/*`) and a new full-screen practice player stay outside the shell.
- Existing components (ModulePicker, TestDateCard, RecentRunsList, QuestionPane, PassagePane, ConfirmDialog, ResumeRunBanner) are reused and restyled through tokens.

**Tech Stack:** React 19.3, React Router 8.5 (`createBrowserRouter`, layout routes, `NavLink`), TypeScript, Tailwind 4, Vitest 5 + Testing Library, lucide-react, Geist font.

**Spec:** `docs/superpowers/specs/2026-12-07-repsat-app-redesign-design.md`

## Global Constraints

- **Storage:**
  - Browser only, all keys `repsat:v1:*`.
  - Every read is wrapped in try/catch and treats bad JSON as empty.
  - Every write is wrapped in try/catch and never throws.
- **No new dependencies.** Charts are hand-drawn SVG/CSS.
- **Unchanged:**
  - engine (`src/engine/*`), question banks, grading
  - exam page behaviour; its only change is one call after a run is saved
  - saved run format (`schemaVersion: 1`)
- **Accuracy colour thresholds:**
  - `< 60` = low (red)
  - `60–79` = mid (amber)
  - `>= 80` = high (green)
  - Labels are "Needs work", "On track" and "Strong".
- **Test-day pace:** R&W 71 s per question (1920/27), Math 95 s per question (2100/22).
- **Mistake boxes:**
  - A new mistake is box 1, due today.
  - A correct answer in box 1 moves it to box 2, due in 3 days.
  - A correct answer in box 2 moves it to box 3, due in 7 days.
  - A correct answer in box 3 means mastered; it is removed.
  - A wrong answer in any box puts it back in box 1, due tomorrow.
- **Streak:** consecutive local days with activity. Today without activity yet does not break it.
- **Daily question:**
  - Comes from the R&W and Math banks, never the intro, and alternates sections.
  - It is the same for a given date.
  - Any attempt counts.
- **Look and motion:**
  - Light theme by default; dark via the existing switch.
  - Respect `prefers-reduced-motion`.
- **Commits:** none unless the user asks. They said commit only on request.

## Review Focus

1. **Saved runs whose question ids no longer exist in the bank.** Stats must skip them, not crash. Test in Task 1.
2. **Local dates across month ends and DST.** Due dates and streaks use local calendar days, not 24-hour steps. Tests in Tasks 2 and 3.
3. **Corrupted or hand-edited localStorage** for mistakes, daily or activity. Loads return empty and the page still renders. Tests in Tasks 2, 3 and 4.
4. **A student with zero history.** Today, Progress and Mistakes show empty states with no NaN or division by zero. Test in Task 7.
5. **The same question missed in two runs, or missed again after it was mastered.** There is one queue entry, reset to box 1. Test in Task 3.

---

### Task 1: Progress stats from saved runs

**Files:**
- Modify: `src/storage/storage-schema.ts` (`MAX_SAVED_RUNS` 10 → 50, so stats cover more history)
- Modify: `src/data/questions/index.ts` (add `findQuestion`)
- Create: `src/progress/stats.ts`
- Test: `tests/progress-stats.test.ts`

**Interfaces (produces):**
- `findQuestion(id: string): Question | undefined` searches rw, math, then intro.
- `type AccuracyTone = "low" | "mid" | "high"`, and `accuracyTone(pct: number): AccuracyTone`.
- `accuracyLabel(pct: number): "Needs work" | "On track" | "Strong"`.
- `TEST_DAY_PACE: { rw: 71; math: 95 }`.
- `interface GradedAnswer { questionId: string; section: SectionType; domain: string; difficulty: DifficultyLevel; correct: boolean }`. Unanswered counts as not correct.
- `gradeRun(run: CompletedRunRecord): GradedAnswer[]` grades `run.submittedAnswers` with `gradeSingleQuestion` and skips ids `findQuestion` can't resolve.
- `interface DomainStat { section: SectionType; domain: string; attempted: number; correct: number; accuracy: number }`. `accuracy` is a whole percent.
- `buildDomainStats(runs: CompletedRunRecord[]): DomainStat[]` sorts by accuracy ascending, then attempted descending, and excludes domains with 0 attempts.
- `buildDifficultyStats(runs): Record<DifficultyLevel, { attempted: number; correct: number; accuracy: number | null }>`.
- `interface PracticeStats { runs: number; seconds: number; accuracy: number | null; pace: { rw: number | null; math: number | null } }`.
  - `buildPracticeStats(runs): PracticeStats`.
  - `pace` is the summed `elapsedSeconds` divided by summed `totalQuestions` per section, rounded.

- [ ] **Step 1: Write the failing tests** in `tests/progress-stats.test.ts`, with records built from real bank ids (`getQuestionBank("math").questions[0].id`):
  - `buildDomainStats` on one Math run where only q0 is correct. Expect q0's domain to have `correct: 1`, every other domain to have `correct: 0`, and the result sorted ascending.
  - An unknown id `"ZZ-99"` in `submittedAnswers` is ignored; total attempted equals 22.
  - `accuracyTone(59) === "low"`, `accuracyTone(60) === "mid"`, `accuracyTone(80) === "high"`. `accuracyLabel(80) === "Strong"`.
  - `buildPracticeStats([])` equals `{ runs: 0, seconds: 0, accuracy: null, pace: { rw: null, math: null } }`.
  - A Math run with `elapsedSeconds: 2200` and 22 questions gives `pace.math === 100`.
  - `buildDifficultyStats([])` gives `accuracy: null` for every level.
- [ ] **Step 2:** Run `npx vitest run tests/progress-stats.test.ts`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement the interfaces above.
- [ ] **Step 4:** Run the same command. Expected: PASS. Then run `npx vitest run tests/storage-service.test.ts`. Expected: PASS; it uses the constant.

### Task 2: Local dates, activity log and streak

**Files:**
- Create: `src/progress/dates.ts`, `src/progress/activity.ts`
- Modify: `src/storage/storage-schema.ts` (add `ACTIVITY_STORAGE_KEY = "repsat:v1:activity"`)
- Test: `tests/progress-activity.test.ts`

**Interfaces (produces):**
- `toIsoDay(date: Date): string` returns the local `YYYY-MM-DD`.
- `addDays(isoDay: string, days: number): string` does local calendar arithmetic through `new Date(y, m-1, d+days)`.
- `type ActivityLog = Record<string, number>`: questions answered per local day.
- `loadActivity(): ActivityLog`. Invalid data returns `{}`.
- `recordActivity(day: string, count: number): void` adds `count` to the day.
- `backfillActivity(runs: CompletedRunRecord[]): void` runs only when the key is absent. It writes each run's `totalQuestions` on `toIsoDay(new Date(run.completedAtEpochMs))`.
- `computeStreak(log: ActivityLog, today: string): { current: number; longest: number }`.
- `buildActivityWeeks(log: ActivityLog, today: string, weeks: number): Array<Array<{ day: string; count: number; future: boolean }>>` returns columns of 7 days, Monday first, with the last column holding today.

- [ ] **Step 1: Write the failing tests:**
  - `addDays("2027-01-31", 1) === "2027-02-01"` and `addDays("2027-03-01", -1) === "2027-02-28"`.
  - A streak of 3 when the log has today and the 2 days before.
  - A streak of 2 when today is empty but yesterday and the day before have activity.
  - A streak of 0 when only 2 days ago has activity.
  - `longest` counts the longest run anywhere in the log.
  - `buildActivityWeeks(log, "2027-01-13", 12)` has 12 columns of 7. The last column contains `"2027-01-13"`, and the days after it are `future: true`. 2027-01-13 is a Wednesday, so its column starts on 2027-01-11.
  - `localStorage.setItem("repsat:v1:activity", "{bad")` makes `loadActivity()` return `{}`.
  - Calling `recordActivity` twice on the same day adds the counts.
- [ ] **Step 2:** Run `npx vitest run tests/progress-activity.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.

### Task 3: Mistakes queue and recording a finished run

**Files:**
- Create: `src/progress/mistakes.ts`, `src/progress/record.ts`
- Modify: `src/storage/storage-schema.ts` (add `MISTAKES_STORAGE_KEY = "repsat:v1:mistakes"`)
- Modify: `src/pages/ExamRunPage.tsx` (one call after `saveCompletedRun`)
- Test: `tests/progress-mistakes.test.ts`

**Interfaces:**
- **Consumes:** `toIsoDay` and `addDays` (Task 2), `recordActivity` (Task 2), `RunSubmissionResult` (engine).
- **Produces:**
  - `interface MistakeEntry { box: 1 | 2 | 3; dueOn: string; addedOn: string }` and `type MistakeQueue = Record<string, MistakeEntry>`.
  - `loadMistakes(): MistakeQueue`. Invalid entries are dropped.
  - `addMistakes(ids: string[], today: string): void`. A new or existing id becomes `{ box: 1, dueOn: today, addedOn: <existing addedOn or today> }`.
  - `answerMistake(id: string, correct: boolean, today: string): "promoted" | "mastered" | "reset"`, following the boxes in Global Constraints.
  - `dueMistakeIds(queue: MistakeQueue, today: string): string[]` returns entries with `dueOn <= today`, ordered by `dueOn`, then `addedOn`.
  - `backfillMistakes(runs: CompletedRunRecord[], today: string): void` runs only when the key is absent. It takes each id's newest result (runs are newest first) and adds it if that result is not correct.
  - `recordRunPractice(result: RunSubmissionResult, now: Date): void` adds the ids whose outcome is not `"correct"`, then calls `recordActivity(today, result.totalQuestions)`.

- [ ] **Step 1: Write the failing tests:**
  - `addMistakes(["A"], "2027-01-10")` makes `dueMistakeIds(load, "2027-01-10")` equal `["A"]`.
  - `answerMistake("A", true, "2027-01-10")` returns `"promoted"` and leaves `{ box: 2, dueOn: "2027-01-13" }`.
  - Correct again on 01-13 gives box 3, due `"2027-01-20"`. Correct on 01-20 returns `"mastered"` and the id is gone.
  - Wrong in box 3 returns `"reset"` with `{ box: 1, dueOn: <today+1> }`.
  - Calling `addMistakes(["A"])` while A sits in box 3 resets it to box 1, due today, and keeps `addedOn`.
  - `backfillMistakes`: an id missed in an older run but correct in the newest run is not added; an id missed in the newest run is added.
  - Invalid JSON gives `loadMistakes()` equal to `{}`, and `answerMistake` on an unknown id returns `"reset"` without throwing.
  - `recordRunPractice` on a result with 2 incorrect and 1 unanswered adds 3 ids and records `totalQuestions` activity for today.
- [ ] **Step 2:** Run `npx vitest run tests/progress-mistakes.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement. In `ExamRunPage.finalizeRun`, inside the `rw | math` branch right after `saveCompletedRun(...)`, add `recordRunPractice(result, new Date(submittedAtEpochMs));`.
- [ ] **Step 4:** Run it, then `npx vitest run tests/persistence-flow.test.tsx`. Expected: PASS.

### Task 4: Daily question

**Files:**
- Create: `src/progress/daily.ts`
- Modify: `src/storage/storage-schema.ts` (add `DAILY_STORAGE_KEY = "repsat:v1:daily"`)
- Test: `tests/progress-daily.test.ts`

**Interfaces (produces):**
- `pickDailyQuestion(day: string): Question`. The pool interleaves the rw and math banks (rw0, m0, rw1, m1, …, then the remainder). The index is `daysSinceEpoch(day) % pool.length`, using UTC midnight of the date so it doesn't depend on time zone.
- `interface DailyAttempt { questionId: string; answer: string | null; correct: boolean }`.
- `loadDailyAttempts(): Record<string, DailyAttempt>`.
- `saveDailyAttempt(day: string, attempt: DailyAttempt): void`.

- [ ] **Step 1: Write the failing tests:**
  - The same day gives the same id twice.
  - Consecutive days give different sections, for the first 40 days from `"2027-01-01"`.
  - The pick is never an intro bank id.
  - A saved attempt loads back.
  - Invalid JSON gives `{}`.
- [ ] **Step 2:** Run `npx vitest run tests/progress-daily.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.

### Task 5: Design tokens and the app shell

**Files:**
- Create: `src/styles/app.css`. It replaces `src/styles/dash.css`; delete dash.css and update its `@import` in `global.css`.
- Create: `src/components/app/AppShell.tsx`, `src/components/app/useRunStarter.tsx`
- Modify: `src/main.tsx` and `src/App.tsx` (layout route)
- Modify: `src/components/layout/PublicFooter.tsx` (compact footer used inside the shell)
- Delete: `src/components/layout/PublicHeader.tsx` once no page imports it (Tasks 6–9 remove the imports), and `src/pages/HomePage.tsx` (Task 6)

**Interfaces (produces):**
- `AppShell` renders:
  - a skip link
  - an `<aside>` sidebar with nav: Today `/`, Practice `/practice`, Mistakes `/mistakes` (badge with the due count when > 0), Progress `/progress`, then How it works `/about`, Feedback (external) and `ThemeSwitch` at the bottom
  - a phone top bar and a bottom `<nav aria-label="Primary">` with the same four items
  - `<main id="main">` holding `<Outlet />`, wrapped in the existing route `ViewTransition` keyed by pathname
  - `<PublicFooter />` as a sibling of main, so it stays the `contentinfo` landmark
- **Active link:** `NavLink` sets `aria-current="page"`. The active pill is wrapped in `<ViewTransition name="nav-pill">`, so it slides between items on navigation.
- **Shell root class:** `app theme-auto`. `app.css` defines the bright tokens on `.theme-auto.app` and the dark ones on `[data-theme="dark"] .theme-auto.app`, and re-maps the legacy tokens (`--ground`, `--surface`, `--surface-2`, `--ink`, `--ink-soft`, `--ink-faint`, `--line`, `--accent`, `--accent-soft`, `--on-ink`) so reused components fit.
  - **Light values:** ground `#f5f6f8`, card `#ffffff`, ink `#0f1222`, ink-soft `#5b6070`, line `rgba(15,18,34,0.08)`, accent `#2563eb`, low `#e5484d`, mid `#f5a524`, high `#22a06b`, rw `#5b5bd6`, math `#0e9384`.
  - **Dark values:** ground `#0b0d14`, card `#141722`, ink `#eef0f6`, line `rgba(255,255,255,0.08)`, accent `#6b9bff`.
- **Primitives in app.css:** `.a-card` (20px radius, hairline + soft shadow), `.a-btn`, `.a-btn-primary`, `.a-btn-ghost`, `.a-chip`, `.a-bar` (track + fill, fill colour from `data-tone="low|mid|high"`, width from `--pct`, animated in on reveal), `.a-page` (max-width 1120, padding), `.a-h1`, `.a-h2`. The existing `rs-*` component rules carry over with their tokens re-pointed, and the aurora, header and footer overrides are removed.
- `useRunStarter(): { activeRun: ActiveRunState | null; start(url: string): void; resumeBanner: ReactNode; dialogs: ReactNode }` moves the active-run, discard and replace-dialog logic out of the old HomePage, unchanged.

- [ ] **Step 1:** Update `tests/smoke.test.tsx` to render `/` and expect `screen.getByRole("navigation", { name: "Primary" })` with links Today, Practice, Mistakes and Progress, plus the disclaimers, with no console errors. Then run `npx vitest run tests/smoke.test.tsx`. Expected: FAIL.
- [ ] **Step 2:** Implement the shell, the routes and app.css. The router stays `createBrowserRouter([{ path: "*", element: … }])` with nested `<Routes>`:
  - layout route `<Route element={<AppShell />}>` holding `/`, `/practice`, `/mistakes`, `/progress`, `/review/:runId`, `/about`, `/privacy`, `/terms` and `*`
  - outside the shell: `/run/*`, `/daily` and `/mistakes/review`
- [ ] **Step 3:** Run `npx vitest run tests/smoke.test.tsx`. Expected: PASS.

### Task 6: Today and Practice pages

**Files:**
- Create: `src/pages/TodayPage.tsx`, `src/pages/PracticePage.tsx`, `src/components/today/TodayChecklist.tsx`, `src/components/today/StreakCard.tsx`, `src/components/today/WeakTopicsCard.tsx`
- Modify: `src/components/home/ModulePicker.tsx` (the h1 "Choose a Practice Run" moves inside it again, since it heads the Practice page)
- Modify tests: `tests/public-pages.test.tsx`, `tests/persistence-flow.test.tsx`, `tests/exam-shell.test.tsx`, `tests/progress.test.tsx` (module picker routes become `/practice`; the Today heading is `/Good (morning|afternoon|evening)/`)

**Interfaces:**
- **Consumes:** Tasks 1–5 and `TestDateCard({ runs })`.
- **Produces:**
  - `greetingFor(date: Date): "Good morning" | "Good afternoon" | "Good evening"` (hours < 12, < 18, else).
  - `suggestSection(runs: CompletedRunRecord[], now: Date): "rw" | "math"` picks the section with fewer runs in the last 7 days; a tie goes to rw.
  - **TodayPage:**
    - h1 greeting with the `TestDateCard` chip
    - `TodayChecklist`, with links `/daily` ("Daily question"), `/mistakes/review` ("Review N mistakes"; "No mistakes due" when 0) and "Start <module>" through `useRunStarter().start`
    - `StreakCard` (current, longest, a Monday–Sunday strip of this week)
    - `WeakTopicsCard` (3 weakest `DomainStat`s with `.a-bar`, a link to `/progress`, an empty state "Finish a module to see your weak spots")
    - the resume banner and dialogs
  - **PracticePage:** `ModulePicker` with the runs, the resume banner and dialogs.

- [ ] **Step 1: Write and update tests:**
  - `/` shows the greeting heading and a "Daily question" link to `/daily`.
  - With no history, "Finish a module to see your weak spots" is shown.
  - `/practice` holds the old module-picker assertions: h1, 3 cards, timing switch, links.
  - The persistence test renders `/practice` for the replace-dialog flow.
  - The exam-shell "Exit to Home" assertion expects the greeting.
  - `suggestSection([], now) === "rw"`, and with one rw run this week it is `"math"`.
  - `greetingFor(new Date(2027,0,1,9))` is `"Good morning"`.
- [ ] **Step 2:** Run `npx vitest run`. Expected: FAIL on these.
- [ ] **Step 3:** Implement and delete `HomePage.tsx`.
- [ ] **Step 4:** Run `npx vitest run`. Expected: PASS.

### Task 7: Progress page

**Files:**
- Create: `src/pages/ProgressPage.tsx`, `src/components/progress/StatsRow.tsx`, `TopicAccuracy.tsx`, `DifficultySplit.tsx`, `ActivityCalendar.tsx`
- Modify: `src/components/home/RecentRunsList.tsx` (add a "Lost the most points: <domain>" line per trend card, using the lowest-accuracy domain for that section)
- Test: `tests/progress-page.test.tsx`

**Interfaces:**
- **Consumes:** `buildPracticeStats`, `buildDomainStats`, `buildDifficultyStats`, `TEST_DAY_PACE`, `accuracyTone`, `accuracyLabel`, `loadActivity`, `buildActivityWeeks`, `computeStreak`.
- **Produces:**
  - `ProgressPage`: h1 "Progress", then `StatsRow` (Runs, Hours practised as one decimal, Accuracy, "Pace R&W 64 s / 71 s"), `TopicAccuracy` (one card per section, each domain row: name, `attempted` questions, a bar with the tone, the label, the percent), `DifficultySplit` (3 bars), `ActivityCalendar` (12 weeks, cells `data-level="0..4"` with thresholds 0, 1–9, 10–24, 25–49, 50+; each cell titled "<date>: N questions"), and `RecentRunsList` with its clear dialog.
  - Every card has an empty state, and no `NaN` appears in the DOM.

- [ ] **Step 1: Write the failing tests:**
  - With an empty history, `/progress` shows "Progress", "No runs yet" in the stats row and the topic empty state, and the text content contains no "NaN".
  - With one Math run saved through `saveCompletedRun`, the Math topic card lists Algebra with a percent, and the activity calendar has a cell titled with today's date.
- [ ] **Step 2:** Run `npx vitest run tests/progress-page.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run it. Expected: PASS.

### Task 8: Practice player, Daily and Mistakes

**Files:**
- Create: `src/components/practice/PracticePlayer.tsx`, `src/pages/DailyPage.tsx`, `src/pages/MistakeReviewPage.tsx`, `src/pages/MistakesPage.tsx`
- Test: `tests/practice-flow.test.tsx`

**Interfaces:**
- **Consumes:** `QuestionPane`, `PassagePane`, `MathText`, `gradeSingleQuestion`, Tasks 2–4.
- **Produces:**
  - `PracticePlayer({ title, questions, onResult, onExit, finishLabel })`, where `onResult(question, answer, correct) => string | void` returns an optional note such as "Moved to step 2". It renders:
    - a top bar with the title, "N of M" and a Close button labelled "Close practice"
    - R&W: a passage beside the question on wide screens
    - **Check**: disabled until there's an answer. It locks the answer, shows "Correct" or "Not quite", the right answer (`correctAnswerDisplay`) and the explanation through `MathText`
    - **Next**: on the last question it becomes `finishLabel`
    - a summary screen at the end ("4 of 6 right")
  - **DailyPage:**
    - `pickDailyQuestion(today)` in the player
    - on a result it calls `saveDailyAttempt`, `recordActivity(today, 1)`, and `addMistakes([id])` when wrong
    - if today is already attempted it shows the saved result and "Come back tomorrow for a new question"
  - **MistakeReviewPage:**
    - snapshots `dueMistakeIds` on mount and resolves them with `findQuestion`, skipping unknown ids
    - on a result it calls `answerMistake` and `recordActivity(today, 1)`, and the note says "Mastered", "Next review in 3 days" and so on
    - empty state: "Nothing due. Nice work."
  - **MistakesPage:**
    - h1 "Mistakes", "N due today", and a primary "Start review" link to `/mistakes/review`, disabled-looking with an explanation when 0 are due
    - the queue grouped by domain, each row showing a prompt snippet (first 90 characters, with `$`, `*` and `_` stripped), difficulty, "Step N of 3" and "Due today" or "Due Mon, Jan 13"
    - empty state when the queue is empty

- [ ] **Step 1: Write the failing tests:**
  - **Daily:** `/daily`, choose answer A, click Check. "Correct" or "Not quite" appears along with the explanation text. `loadDailyAttempts()[today]` exists, and the streak in `computeStreak(loadActivity(), today)` is 1.
  - **Review:** seed `addMistakes([firstMathId], today)`, open `/mistakes/review`, answer correctly with the bank's `correctAnswer`, then click Check. The entry is box 2, due today + 3.
  - **Mistakes page:** with the same seed, "1 due today" shows and "Start review" links to `/mistakes/review`.
- [ ] **Step 2:** Run `npx vitest run tests/practice-flow.test.tsx`. Expected: FAIL.
- [ ] **Step 3:** Implement. Backfill runs once at app start in `AppShell`: `backfillActivity(runs)` and `backfillMistakes(runs, today)`.
- [ ] **Step 4:** Run it. Expected: PASS.

### Task 9: Review and text pages inside the shell, cleanup, check

**Files:**
- Modify: `src/pages/SavedRunReviewPage.tsx`, `src/components/layout/DocLayout.tsx`, `src/pages/NotFoundPage.tsx` (drop their own header and footer, since the shell provides them)
- Delete: `src/components/layout/PublicHeader.tsx` and `src/components/home/useScrollReveal.ts` if unused. Delete rules in `home.css` that are left without users (header, footer invite).
- Modify: `tests/public-pages.test.tsx` (footer checks still pass through the shell footer)

- [ ] **Step 1:** Make the edits. Then run `npx tsc --noEmit -p .` and `npx vitest run`. Expected: 0 errors, all tests pass.
- [ ] **Step 2:** In the browser at 1440 and 390, in light and dark, walk through: Today, then Daily (answer), Today (checklist ticked, streak 1), Practice, a Math run (submit), Mistakes (queue filled), Review (one promoted), Progress (bars, calendar). No horizontal overflow, no console errors.
- [ ] **Step 3:** Run the design lint and inspector on `/`, and fix any real failures.
