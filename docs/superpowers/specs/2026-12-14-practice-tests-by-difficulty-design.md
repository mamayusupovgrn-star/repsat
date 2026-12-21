# Practice tests by difficulty (Aniko-style picker, Bluebook-style start)

**Why:** students want to choose how hard a timed test is and see what they're getting (questions, time, difficulty) before the clock starts, the way Aniko's picker and Bluebook's start screen do.

**Picked approach (A):** build Easy / Medium / Hard tests from the topic pool. Rejected: B, relabel the six fixed sets (no real difficulty choice).

## What the student sees on Practice
1. Section: Reading and Writing, or Math.
2. Length: Short (10 questions; R&W 12 min, Math 16 min, same pace per question as a module) or Module (27 / 22 questions, 32 / 35 min).
3. Difficulty: Easy, Medium or Hard. Mixed stays as the existing Sets 1–3, under "Mixed sets" below the picker, each card showing its easy / medium / hard split.
4. A "Before you begin" panel: test name, test n of N, questions, time, difficulty and domains covered, tools, Timed/Untimed, Start.
   The in-test directions use the real question count and time limit.
5. A small table comparing Short and Module (questions, time, difficulty).
6. Topic rows show each skill's easy / medium / hard counts.

## Rules
- A built test is fixed by `section + level + length + number`, written as the build id `<level>-<length>-<n>` (e.g. `hard-short-3`). Same id, same questions, in the same order, so resume and review work.
- Questions of one difficulty are taken round-robin across that section's topics, so every test spreads across skills. Test n is the nth slice; no question repeats inside a level and length.
- Number of tests per level = floor(questions of that level / test size). R&W: 3 modules or 10 shorts per level. Math: 8 modules or 19 shorts per level.
- The picker offers the lowest-numbered test not finished yet, wrapping to 1.
- The build id travels like the set number: URL `&build=`, the saved run and the history record. Older saves have none and behave as before.
- Set scores on the Mixed sets ignore built tests.

## Not now
Both sections with a break; a full adaptive test; avoiding questions already seen in topic practice.
