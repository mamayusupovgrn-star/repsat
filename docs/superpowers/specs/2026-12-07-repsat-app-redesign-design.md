# RepSAT app redesign: sidebar app, progress analytics, mistakes and daily question

Date: 7 December 2026 · Status: draft for approval
Research behind it: `docs/research/2026-12-07-sat-competitor-research.md`

## Intent

RepSAT turns from a one-page module picker into a calm, bright **practice app**. It has the smoothness and soft, rounded feel students like in OnePrep, without copying it. It mixes the best ideas from the 14 sites studied.

Students come here to solve questions and see where they stand. Every screen is a tool; nothing is marketing.

## Goals (first build)

1. **App shell.** A left sidebar on desktop and a bottom tab bar on phones. Light theme by default, dark as an option, smooth motion everywhere.
2. **Today.** One screen that says what to do now: daily question, mistakes due, the next module, streak, days to the SAT.
3. **Progress.** Accuracy by topic (weakest first), a difficulty split, a stats row with pace, a 12-week activity calendar, score trends and the run history.
4. **Mistakes.** Every missed question goes into a review queue and comes back after 1, 3 and 7 days until it is mastered.
5. **Daily question.** One question a day. Answering it, right or wrong, keeps the streak alive.

## Non-goals (later rounds)

- Study planner page with milestones, "Add to calendar" and a test-day checklist. The test-date chip and panel stay as they are today.
- Practice mode inside full modules, and keyboard shortcuts in the test.
- Time per question.
- Redesigning the in-test screen. It stays Bluebook-like on purpose.
- New questions or explanations.

## Anti-goals

- A OnePrep clone: their layout, mascot, colours or copy.
- A predicted score. With 53 questions it would be a misleading number.
- Comparing students with each other, accounts, AI, emails, testimonials or guarantees.
- Anything that slows getting to a question.

## Constraints

- Runs only in the browser. All data lives in localStorage under `repsat:v1:*`, with the same try/catch and corruption recovery that `storage-service.ts` already uses.
- Keep the engine, the 53-question bank, scoring, grid-in validation, the exam page (`/run/*`) and saved run history, all untouched in behaviour. Old saved runs must keep working.
- Stack stays React 19, React Router 8, Tailwind 4 and Vite. Geist is the UI font, lucide icons. No new dependencies.
- The 85 existing tests stay green, updated only where the screens they check have moved.

## Approaches considered

1. **New app around the engine (chosen by the user).** Build a new shell and new pages, and reuse the engine, storage, exam page and question components. Nothing tested is lost, and every page gets the new look.
2. **Restyle in place.** Keep one long homepage and add sections. Cheaper, but the tools would crowd one page; the user turned this down in favour of a sidebar app.
3. **Brand-new codebase.** Loses the tested engine and the 85 tests, for no benefit.

For mistakes and the daily question:

- **Chosen: a small new practice player.** One question at a time, Check, then the explanation. It reuses `QuestionPane`, `PassagePane`, `MathText` and `gradeSingleQuestion` with local state.
- **Rejected: running a custom question list through the 1,100-line exam page.** That page is keyed by run type and owns the timer and resume logic, and review sessions want instant feedback, not test conditions.

## Information architecture

| Route | Page | Notes |
|---|---|---|
| `/` | **Today** | Replaces the current homepage |
| `/practice` | **Practice** | Module cards (R&W, Math, Intro), Timed/Untimed |
| `/mistakes` | **Mistakes** | Queue, due count, list by topic |
| `/mistakes/review` | Practice player | Due mistakes, one by one |
| `/daily` | Practice player | Today's question |
| `/progress` | **Progress** | Analytics + run history |
| `/review/:runId` | Saved run review | Existing page, moved into the shell |
| `/about`, `/privacy`, `/terms` | Text pages | Moved into the shell |
| `/run/intro`, `/run/rw`, `/run/math` | Exam | Unchanged, full screen with no shell |

**Sidebar** (240px):
- wordmark at the top
- nav: Today, Practice, Mistakes (with a due-count badge), Progress
- at the bottom: How it works, Feedback, and the theme switch

**Phones**: a slim top bar (wordmark, theme switch) and a bottom tab bar with the same four items.

**Active nav item**: a soft pill that slides between items.

## Visual system ("bright and soft")

- **Ground and cards:** ground `#f5f6f8`. Cards are white with a 20px radius, plus a hairline and a soft shadow. Controls use a 12px radius.
- **Type:** Geist, sentence case, tight tracking on headings, tabular numbers for stats.
- **Colour:** one blue accent for actions and focus. Accuracy colours mean one thing everywhere: red under 60%, amber 60–79%, green 80% and up. Subject dots are indigo for R&W and teal for Math.
- **Dark mode:** deep slate ground with the same structure. It is the current midnight palette without the aurora.
- **Motion and smoothness:**
  - page transitions (the existing `ViewTransition`)
  - the sliding nav pill
  - bars and rings that fill when they come into view
  - numbers that count up once
  - cards that lift on hover and press in on click
  - drawers that grow open
  - the correct/incorrect reveal in the player springs in
  - everything respects reduced motion
- **Empty states:** every card has one, e.g. "Finish a module to see your weak spots".

## Screens, and which sites each idea comes from

### Today
- **Greeting** with the days-to-SAT chip (existing).
- **Today checklist**:
  - Daily question
  - "Review N mistakes"
  - a suggested module: the section practised least this week
  
  Ticks fill as each is done. Sources: Acely daily tasks, SAT Question Bank "0/10 today".
- **Streak card:** current and longest streak plus a 7-day strip (College Board QOTD, SAT Sphere).
- **Weakest topics:** the 3 lowest-accuracy domains with bars and a "Review mistakes" link (Acely "biggest opportunities", OnePrep "Focus next").
- **Resume banner** for an unfinished run (existing), and the last run with its score.

### Practice
The current module cards, restyled to the new system:
- Timed/Untimed switch
- last and best score per card
- Intro Mini-Run row

### Mistakes
- **Header:** "N due today", a **Start review** button, and the total in the queue.
- **List grouped by topic:** question snippet, difficulty, the box it's in (1d / 3d / 7d), next due date.
- **Rules:**
  - Added: every incorrect or unanswered question from a completed R&W or Math run, and every missed daily question.
  - A correct answer in review moves the question up a box (1 → 3 → 7 days). Correct at the 7-day box means mastered and it leaves the queue.
  - A wrong answer sends it back to box 1, due tomorrow.
  - Answering the same question correctly in a later full run does not touch the queue. Only review decides.
- **First load:** backfill the queue from existing run history, using each question's most recent result.

Sources: Achievable spaced repetition, Acely Review Mistakes, PrepScholar mistake loop.

### Daily question
- One question per calendar day, picked deterministically from the R&W and Math banks by date. Sections alternate; intro questions are skipped.
- It plays in the practice player.
- An attempt is stored by date. A miss is added to the mistakes queue.
- **Streak:** consecutive days with any practice (a daily attempt, a review answer, or a completed run). A gap of a day resets it. The current day doesn't break the streak until it ends.

Sources: College Board QOTD's forgiving streak, SAT Question Bank daily set.

### Practice player (shared by Daily and Mistakes)
- Header: progress "3 of 6" and a close button.
- Body: the question (`QuestionPane`, with `PassagePane` for R&W).
- **Check** reveals correct or incorrect, highlights the right answer and shows the explanation. Then **Next**.
- Ends with a small summary: "4 of 6 right, 2 moved up, 1 mastered".
- No timer.

Source: Magoosh practice mode.

### Progress
- **Stats row** (Magoosh, SAT Sphere):
  - runs completed
  - hours practised
  - average accuracy
  - pace: seconds per question against test-day pace (71s R&W, 95s Math), computed as total time ÷ questions
- **Topic accuracy:**
  - per section, with each domain's accuracy, number attempted and a label: Needs work / On track / Strong
  - sorted weakest first
  
  Sources: OnePrep, Khan mastery labels, College Board strength / area to grow.
- **Difficulty split:** easy / medium / hard accuracy as a ring or three bars (OnePrep).
- **Activity calendar:** 12 weeks of squares, darker on more practice (OnePrep, College Board).
- **Score trends** (existing) with a "where you lost the most points" line per module (Princeton Review).
- **Run history:** the existing list.

## Data

All new data is derived or stored in the browser:

- `buildDomainStats(runs)`: grades each saved run's `submittedAnswers` against the current bank with `gradeSingleQuestion`.
  - Unknown question ids are skipped.
  - Repeat runs count again, so the attempt count is honest.
- Pure functions, each tested:
  - `buildDifficultyStats`
  - `buildPracticeStats` (runs, hours, accuracy, pace)
  - `buildActivityDays` (runs + daily attempts + review answers, keyed by local date)
  - `computeStreak`
- `repsat:v1:mistakes`: `{ [questionId]: { box: 1 | 2 | 3, dueOn: "YYYY-MM-DD", addedOn, lastResult } }`, with a scheduler module: add, answer and due list.
- `repsat:v1:daily`: `{ [YYYY-MM-DD]: { questionId, answer, correct } }`, plus `pickDailyQuestion(date)`.
- `repsat:v1:activity` (optional): review answers per day, if they cannot be derived from the mistakes record.

## Testing

- Unit tests for every pure function above:
  - grading from saved answers
  - box transitions
  - due dates across month ends
  - streak edges (today not yet practised, gaps)
  - the daily pick is stable for a given date
- Route tests: each sidebar page renders; the Daily → Check → explanation flow; Mistakes review moves a question up a box.
- Existing tests are updated where homepage strings moved to `/practice`. Exam, scoring and persistence tests stay as they are.

## Left to the builder

- Exact components, file layout and CSS organisation.
- Whether the theme switch lives in the sidebar or the top bar on desktop.
- Card order on Today.
- Exact chart drawing (SVG by hand, no chart library).
- How the How it works page is trimmed to fit the shell.
- The labels for mistake boxes.
