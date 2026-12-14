# RepSAT Question Pool — Design

Date: 2026-12-09 · Status: draft for approval · Builds on: `2026-12-07-repsat-app-redesign-design.md`

## Intent

Questions are what sets RepSAT apart. Today it has 53 questions: one R&W module (27), one Math module (22) and a 4-question intro. This project grows that to a pool of about 600 **original** questions, written to College Board's published blueprint and tagged by skill. One pool feeds:

- numbered practice modules (10 per section),
- skill drills (new),
- the Mistakes queue, the daily question and "Focus next".

Weak topics also get links out to official free practice.

Official College Board questions are never copied, paraphrased or imported. College Board says SAT materials are not licensed commercially and may not be reproduced in test prep. RepSAT's Terms page already promises users that its questions are original.

## Decisions the user made

1. **One pool, three ways in.** Modules, drills and Mistakes/daily all draw from the same tagged pool.
2. **Size: "Solid", about 600 questions.** 10 modules per section, and at least 6 questions per skill at each difficulty.
3. **Approach A: questions live in the app as JSON.** One file per skill. Each module is a fixed list of question ids. No server, no CMS, still fully offline.
4. **Approach 1: questions are written one by one and checked independently.**
   - Writer agents draft them.
   - A blind solver must reproduce each key.
   - Math answers are recomputed in code.
   - The bank checker enforces the format.
   - The user reviews a sample from every skill before anything ships.
   - Code templates are not a source of questions.
5. **Official practice links.** Each domain links to Khan Academy's official unit page for that domain and level, and to College Board's Student Question Bank with the filters spelled out. Neither College Board bank supports deep links.

## Goals

- **Coverage.** Every one of the 29 official skills has at least 6 questions each at easy, medium and hard.
- **Modules.** 10 R&W modules (27 questions, 32 min) and 10 Math modules (22 questions, 35 min). Each matches the blueprint's domain mix, question order and difficulty spread.
- **Drills.** A student picks a skill and a difficulty and practises 10 questions in the existing practice player. Misses go to Mistakes.
- **Skill-level progress.** "Focus next" and Progress can name a skill ("Linear inequalities · 40%"), not just a domain.
- **Nothing existing breaks.** Saved runs, Mistakes entries and daily attempts all keep working and keep showing the same questions they showed before.

## Non-goals

- Adaptive Module 2 and score prediction on the 400–1600 scale.
- Accounts, sync, or a content server/CMS.
- Generating questions at runtime, or AI inside the app.
- PSAT-specific content.
- Drills feeding topic accuracy (see "Calls I made").

## Anti-goals (a failure even if it technically works)

- Any question copied or closely paraphrased from an official College Board item.
- A wrong answer key, or two defensible answers, reaching a student.
- A samey pool: the same question with new numbers.
- Old saved runs re-scoring differently, or Mistakes pointing at questions that vanished.

## The official blueprint (what questions must follow)

The source is College Board's *Assessment Framework for the Digital SAT Suite*, v4, September 2026, plus the Student Question Bank help pages. The builder should keep the framework PDF open while writing the checker and the writer prompts.

### Reading and Writing

- Four-option multiple choice, one best answer.
- Each question is discrete: one passage, or one passage pair, per question.
- Passages are 25–150 **standardized words**: the character count including spaces and punctuation, divided by 6. For a pair, the combined length must fall in that range.
- Graphics are tables, bar graphs or line graphs only, and need no calculation.
- Subject areas are literature, history/social studies, humanities and science. No outside knowledge is needed.
- Domains and skills (10 skills):

| Domain | Skills |
|---|---|
| Craft and Structure | Words in Context; Text Structure and Purpose; Cross-Text Connections |
| Information and Ideas | Central Ideas and Details; Command of Evidence; Inferences |
| Standard English Conventions | Boundaries; Form, Structure, and Sense |
| Expression of Ideas | Rhetorical Synthesis; Transitions |

- Command of Evidence covers both textual and quantitative questions. That is one skill, as in the Question Bank. A `variant` note in the question data says which kind it is.

### Math

- About 75% four-option multiple choice and 25% student-produced response (grid-in).
- About 30% of questions are set in context. Most in-context questions are 50 standardized words or fewer.
- A calculator is allowed throughout, and the reference sheet is available.
- Grid-in answers are at most 5 characters, or 6 if negative. That rule is already enforced.
- Domains and skills (19 skills):

| Domain | Skills |
|---|---|
| Algebra | Linear equations in one variable; Linear functions; Linear equations in two variables; Systems of two linear equations in two variables; Linear inequalities in one or two variables |
| Advanced Math | Equivalent expressions; Nonlinear equations in one variable and systems of equations in two variables; Nonlinear functions |
| Problem-Solving and Data Analysis | Ratios, rates, proportional relationships, and units; Percentages; One-variable data: distributions and measures of center and spread; Two-variable data: models and scatterplots; Probability and conditional probability; Inference from sample statistics and margin of error; Evaluating statistical claims: observational studies and experiments |
| Geometry and Trigonometry | Area and volume; Lines, angles, and triangles; Right triangles and trigonometry; Circles |

### What makes a question valid (framework §3.4, §4.4, Appendix C)

- The three wrong options each reflect a believable student error. None competes with the key as the best answer.
- The question can be answered affirmatively, not only by eliminating options.
- No fairness or sensitivity problems.
- Passages written for the test are factually accurate. Literature passages are excerpts from published works. RepSAT uses **public-domain** works only (published before 1930), credited by author and title.

## Pool size and shape

**Floor.** 29 skills × 3 difficulties × 6 = 522 questions. What the modules need pushes it higher: about **660 in total**, still the "Solid" tier.

**R&W: about 290 questions.**
- 10 modules × 27 = 270 module slots. No question repeats across R&W modules.
- The pool is sized by the modules. Skills that appear more often get more questions, in proportion to the blueprint.
- Rare skills such as Cross-Text Connections need drill-only extras to reach 6 per difficulty: about 20 in total.

**Math: about 375 questions.**
- 19 × 18 = 342 is the floor, but the modules need more in places.
  - 10 modules with 7–9 Advanced Math questions each need 70–90, and 3 skills × 18 is only 54.
  - The modules' ~50% medium mix needs extra medium Algebra.
- So each skill's target is the larger of the floor and what the modules need.
- The 10 modules use 220, with no repeats across Math modules. The rest, mostly the less common Problem-Solving and Data Analysis and Geometry skills, are drill-only.

**Existing questions count toward the pool.**
- The 27 R&W and 22 Math questions keep their ids (`RW1-xx`, `M1-xx`) and get skill tags.
- They become **R&W Module 1** and **Math Module 1** unchanged, in their current order.

**The intro mini-run (4 questions) stays as it is,** outside the pool.

**Module composition.** These ranges are the blueprint scaled to one module of 27 or 22 questions.

| | Per module |
|---|---|
| R&W | Craft and Structure 7–8 · Information and Ideas 6–8 · Standard English Conventions 6–8 · Expression of Ideas 4–6 |
| R&W order | Domains in the order above. Within Craft and Structure, Information and Ideas and Expression of Ideas, questions are grouped by skill, then easiest to hardest. Standard English Conventions is easiest to hardest regardless of skill. |
| Math | Algebra 7–9 · Advanced Math 7–9 · Problem-Solving and Data Analysis 3–4 · Geometry and Trigonometry 3–4 · grid-in 5–7 |
| Math order | Easiest to hardest across the whole module |
| Difficulty | A broad mix in every module, roughly 30% easy, 50% medium, 20% hard. Our modules are standalone, not adaptive. |
| Answer letters | In each R&W module and among the Math MCQs, each letter is the key at least 4 times (R&W) or 3 times (Math MCQ) |

## Data model

**Question.**
- Gains a required `skill` field. Its value is the official skill name, exactly as in the tables above.
- Gains an optional `variant`, used for Command of Evidence: `"textual" | "quantitative"`.
- Everything else stays as it is today: id, section, domain, difficulty, type, prompt, passage, assets, choices/correctAnswer or acceptedAnswers, explanation.
- The validator checks that each skill belongs to its question's domain.

**Pool files.**
- Path: `src/data/pool/<section>/<skill-slug>.json`. Each file holds that skill's questions.
- The existing questions move out of `rw-module-1.json` and `math-module-1.json` into their skill files.
- Ids are unique across the whole pool, and the checker enforces that.

**New ids.**
- Format: `RW-0001` and `M-0001`, sequential per section.
- The existing ids `RW1-01`, `M1-01` and so on stay forever.
- An id never changes once shipped.

**Module files.**
- Path: `src/data/modules/<section>-<n>.json`.
- Contents: `{ moduleId, section, number, title, durationSeconds, questionIds[] }`.
- Each module is a fixed, ordered list of ids.

**Lookup.**
- `findQuestion(id)` searches the pool and the intro.
- `getModule(section, n)` returns the module's metadata plus its resolved questions.
- `getSkillQuestions(skill, difficulty)` returns the matching questions.

**Saved runs and active runs.**
- Both gain `moduleNumber`.
- A record without it means Module 1, which is every run saved before this change.
- A saved run's review resolves its questions from its own module's id list. It is never re-scored against a different set.
- A shipped module's id list is frozen. Swapping a question out of a shipped module is not allowed; replace it in a new module instead.
- A shipped question may be fixed in place. That covers typos, and also a wrong key or a second defensible answer.
  - Old reviews and stats re-grade from the live question, so a student who answered correctly gets the credit.
  - A wrong key reaching students is the worse failure.
  - Each such fix gets a line in `src/data/pool/CHANGELOG.md`.
- The existing 49 Module 1 questions have never been through the blind-solve check. They go through it during the pilot and are fixed in place if needed.

**Daily question.**
- Picks from the whole pool, sorted by id, keeping today's even/odd section rule.
- Adding questions only changes which question future days pick. Past attempts store their `questionId` already, so they stay correct.

**Mistakes.** No change. The queue is keyed by id and resolved with `findQuestion`.

## User-facing changes

### Practice page

```
Practice tests
  Reading & Writing   [1 ✓ 81%] [2 ✓ 70%] [3] [4] … [10]     27 questions · 32 min
  Math                [1 ✓ 64%] [2] [3] … [10]                22 questions · 35 min

Drill a skill
  Reading & Writing ▸  Words in Context            72%   [Easy] [Medium] [Hard]
                       Transitions                 40%   [Easy] [Medium] [Hard]  …
  Math ▸               Linear inequalities…        38%   [Easy] [Medium] [Hard]  …
```

- Each module shows whether it is done and its best accuracy.
- Starting a module keeps today's timed/untimed choice and the unfinished-run safeguards in `useRunStarter`.
- The drill list shows every skill in its section with the student's accuracy, or "—" if none.

### Runs

- The route becomes `/run/rw?module=3&mode=timed`. Without `module`, it means Module 1, so old links still work.
- The exam engine runs the module's id list, not a whole bank file.

### Drills

- The route is `/drill?skill=<slug>&level=easy|medium|hard`.
- A drill is up to 10 questions from that skill and level, in the existing practice player.
- **Selection protects untaken tests** (user decision). Sources, in order:
  1. Drill-only questions and questions from modules the student has finished. Never-attempted ones come first, then the ones attempted longest ago, shuffled within each group.
  2. Only when those run out, questions from modules the student hasn't taken yet, **highest-numbered module first** (Test 10 before Test 2). Students who drill a lot may see some of the later tests early; the lower-numbered ones stay fresh.
- The daily question follows the same rule.
- Misses are added to Mistakes. The drill counts toward the activity log and the streak.

### Skill-level progress

- Stats gain a skill level next to the domain level. A skill needs at least 3 graded attempts before it is ranked, so one miss isn't labelled a weakness.
- **"Focus next" on Today** lists the 3 weakest ranked skills. Each has:
  - **Drill it**: the student's weakest level of that skill, or Medium if unknown.
  - **Official practice ↗**
- **Progress topics** lists each domain with its skills beneath it.
- **Mistakes groups** stay grouped by domain, and each group gets an Official practice link.

### Official practice links

- **Configuration.** The links live in config, keyed by domain and level: `src/config/official-practice.ts`.
- **Khan Academy.** The URL of the unit for that domain at Foundations, Medium or Advanced. Each URL is checked by hand at build time; the research confirmed the URL pattern but not every slug.
- **College Board Student Question Bank.** The link goes to `https://mypractice.collegeboard.org/questionbank/search`, with a line telling the student what to pick, for example "SAT › Math › Algebra › Linear functions". The text notes that it needs a free College Board account.
- **Presentation.** Links use plain text and open in a new tab. They never show the College Board logo or imply endorsement, per College Board's linking guidance.

## Imported questions (tutor material)

> **Survey result, 2026-12-09:** the user's folder `1_SAT_Testing/` (156 files, now git-ignored) is mostly material from other channels: leaked or "predicted" live-exam forms, College Board question-bank exports, commercial prep books, and other students' practice files. The `@satashkent` question books (Mathbook 3.0, Math Hardbook 2.0, SAT Mathbook 2.0) state in their introductions that their questions are real College Board exam questions. Under the rule below, they are set aside. **No questions are imported for now**; the pool is written in full (~660). The rest of this section applies if the tutor later supplies questions they wrote themselves.

The tutor behind `@satashkent` has given the user written permission to use their questions in RepSAT. The user keeps that message as proof, outside the public repo.

- **No credit line in the app** (user decision).
- **Hidden provenance.** Each imported question still gets a `source: "tutor"` field that the app never shows. It exists so all tutor questions can be found and removed at once, for example if permission is withdrawn or one turns out to be an official copy.
- **Raw files stay private.** The tutor's original files live in a `tutor questions/` folder at the repo root. That folder is git-ignored, so the full course is never published; only the accepted, converted questions enter `src/data/pool/`.
- **No separate screen against official questions** (user decision; the user relies on the tutor's permission). The one exception: a question the files themselves label as official (a Bluebook test name, a College Board question-bank id, "released SAT") is set aside and listed for the user rather than imported.
- **Same gate as our own.** Imported questions are tagged with skill and difficulty, then go through the blind solve, the Math recomputation, the bank checker and the variety pass. Questions that don't fit the SAT format are adjusted (with the change noted) or left out.
- **They count toward the ~660.** Every accepted import is one fewer question to write. Writer briefs list the topics the imports already cover.
- **Ids** follow the same `RW-####` / `M-####` sequence.

## How questions get written

The work runs one domain per batch, in this order:
1. **Pilot:** one R&W domain (Craft and Structure) and one Math domain (Algebra). Stop for the user's review.
2. The remaining six domains, one batch each.

Each batch runs as a multi-agent workflow:

1. **Brief per skill.** The brief holds:
   - the skill's blueprint rules,
   - the official student-facing question stem (from the Student Question Bank pages),
   - the target counts per difficulty,
   - the distractor rules,
   - a list of topics already used, to keep variety.

   Writers never see official items.
2. **Write.** One writer agent per skill drafts questions in the pool's JSON shape. Each draft adds a reviewer-only rationale per wrong option, which is stripped before shipping.
3. **Blind solve.**
   - A separate agent answers each question without the key and must reach the key with a stated reason.
   - For Math it also computes the answer in code (exact arithmetic or a CAS-style check). For grid-ins it confirms that every accepted form is equal.
   - A question is rejected if the solver disagrees, or if the solver finds a second defensible answer.
4. **Check.** The bank checker runs, with these new rules:
   - skill belongs to its domain;
   - passage length is 25–150 standardized words;
   - no duplicate or near-duplicate passages in the pool;
   - each module meets its composition, order and letter-balance ranges;
   - every id is unique.
5. **Variety pass.** One agent per skill reads all of that skill's questions together. It flags pairs that are the same question with different numbers or names, and the writers replace them.
6. **User review.**
   - The builder produces a readable review file per batch: question, choices, key, explanation.
   - The user reads at least 5 questions per skill.
   - Anything the user rejects is fixed and the batch is re-checked before it lands.

**Originality guard.**
- Writer prompts forbid reproducing or imitating specific official items.
- R&W passages are invented, or public-domain literature with credit. Research names and studies are fictional but plausible; no false claims about real people.
- A final check compares every passage against the others in the pool. It does not compare against external text, because none is available offline. The guard therefore rests on the writing process and the user's review.

**Modules are assembled after the pool for that section exists.**
- An assembly script proposes 10 lists that meet the composition rules with no repeats.
- A person or agent reviews the proposal for variety of topics.
- The lists are then frozen into the module files.

## What this touches in the code (from the repo survey)

- **Schema and checker.**
  - `src/data/schemas/question-schema.ts`, `validate-bank.ts`: add skill sets, the new rules, and module validation.
  - Replace the per-bank 27/22 count rules with per-module rules.
- **Registry.** `src/data/questions/index.ts` → a pool and module registry.
- **Exam.**
  - `src/pages/ExamRunPage.tsx`: run a module's list; `moduleNumber` in active and saved runs.
  - `src/storage/storage-schema.ts` and `storage-service.ts` validation.
- **Review.** `src/pages/SavedRunReviewPage.tsx`: resolve from the run's own module.
- **Progress.** `src/progress/stats.ts`: skill stats. `daily.ts`: pick from the pool.
- **UI.**
  - `src/components/home/ModulePicker.tsx` → module grid plus drill list.
  - `WeakTopicsCard`, `TopicAccuracy`, `MistakesPage`: skill rows and links.
  - `RecentRunsList`: the trend groups by section; every module in a section has the same length.
- **Copy stays true** (still 27/32 and 22/35 per module), so the hard-coded copy in `DirectionsPanel`, `AboutPage` and `TimingShowcase` needs no change.
- **Tests.**
  - `tests/question-banks.test.ts` becomes pool and module tests.
  - The many "Question N of 27/22" tests keep passing, because Module 1 is unchanged.
- **Bundle size.** In v1 the pool loads with the app, because `findQuestion` is synchronous and used everywhere. Measure the gzipped size after the pilot. If the pool is over 300 KB gzipped, split it by section with a loading state on the run, drill and mistakes pages.

## Legal basis (confirmed 2026-12-09)

- College Board's guidance, as the user relayed it: a site may mention the SAT with the trademark disclaimer, without special permission, **as long as the questions are original** and "SAT" is not used in the domain name or logo.
- RepSAT already shows the disclaimer (`src/config/site.ts:11`).
- **Open risk, outside this project:** the product name and wordmark "RepSAT" contain "SAT". Whether to rename is the user's decision, to be taken separately.

## Calls I made (the user may override)

- **Drills don't change topic accuracy.** Accuracy stays a measure of test-condition work in timed or untimed modules. Drills do feed Mistakes, the streak and the "never attempted" ordering. Cost if wrong: one more source for the stats builder.
- **No question repeats across modules in a section.** Ten genuinely different tests. Cost: a bigger pool, already budgeted.
- **Module 1 stays exactly as it is,** rather than being rebuilt to the new order rules, so old runs and tests stay valid. It is close to the rules already.
- **New ids are sequential, not named after the skill,** so re-tagging a question never makes its id misleading.
- **Bundle loading stays synchronous in v1,** measured after the pilot, split only if needed. This walks back the earlier "each section loads when opened": it is not needed yet.
- **Literature comes from public-domain works only.** Other passages are invented, with fictional researchers.

- **The pool grows to about 660** (from "about 600"), because the modules' domain and difficulty mix needs it. Cost: about 10% more writing and review.
- **Wrong keys are fixed in place**, with a changelog line, even though old reviews then re-grade. Cost: a past score can change, upward for the student who was right.

## Left to the builder

- Skill slugs, file layout details, component structure and the exact drill picker UI, within the sketch above.
- The assembly script's method (greedy or search), as long as its output meets the composition rules and gets a variety review.
- The workflow scripts' exact prompts, within the pipeline above.
- How the reviewer-only rationales are stored and stripped.
- Whether Math drills get the exam's calculator and reference sheet. The blueprint allows both across the whole Math section, so the default is yes.
- The plan starts from the redesign (Today, Practice, progress pages, `useRunStarter`). That work is still uncommitted on `feat/v2-redesign`, so commit it first.
