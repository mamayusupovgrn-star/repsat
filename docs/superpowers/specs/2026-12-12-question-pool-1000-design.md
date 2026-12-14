# RepSAT question pool to 1,000: short design

Date: 2026-12-12 · Status: approved by the user ("Yes, start batch 1")

## Intent

Grow RepSAT from 295 questions to about 1,000 so students have far more to practise, covering every skill on the SAT.

## What was decided

- **Total, not new.** 1,000 is the total. Every one of the 29 official skills ends with 30 topic-practice questions, 10 easy, 10 medium and 10 hard: 870 in topic practice plus the 151 in the practice tests, 1,021 in all, 726 of them new.
- **Topic practice is where they go.** New topic files in `src/data/pool/<section>/` show up on the Practice page without code changes. New full tests (Set 4 and up) are left for later and can be built from this pool.
- **The Practice page groups topics by area** (domain), because 29 topics in two flat lists are hard to scan.
- **Original questions only.** Nothing is copied or paraphrased from official, leaked or Telegram material.
- **Every question is checked** before it goes live:
  - a separate agent solves it without the key and must reach the key, with no second defensible answer;
  - Math answers are recomputed in code;
  - the bank checker's per-question rules pass, and R&W passages are 25–150 standardized words (characters / 6);
  - an overlap check against the user's local PDF folder finds no shared wording beyond standard SAT stems.
- **Seven batches, one area at a time.** After each, the user gets a review file and reads about 5 questions per skill before the batch goes live.

| Batch | Area | Skills | New |
|---|---|---|---|
| 1 | Standard English Conventions | Boundaries; Form, Structure, and Sense | 60 |
| 2 | Information and Ideas | Central Ideas and Details; Command of Evidence; Inferences | 90 |
| 3 | Expression of Ideas | Rhetorical Synthesis; Transitions | 60 |
| 4 | Advanced Math | 3 skills | 90 |
| 5 | Problem-Solving and Data Analysis | 7 skills | 210 |
| 6 | Geometry and Trigonometry | 4 skills | 120 |
| 7 | Top-up | the 8 pilot skills, 18 → 30 each | 96 |

## Approaches considered

- **Even 30 per skill (chosen).** Simple to explain and to check; every skill is equally drillable. Rare test skills get more practice than their share of the test.
- **Weighted by how often a skill appears on the test.** Closer to the test mix, but some skills would get too few questions to drill by level.
- **All 1,000 new.** Rejected as the reading of the request: the user's earlier plan counted existing questions toward the pool.

## Calls I made

- Batch order puts Standard English Conventions first: the most-tested R&W area and the simplest to write and verify, so it proves the pipeline.
- Ids continue the pool sequence (`RW-0055…`, `M-0091…`), assigned in ranges per skill.
- Questions still load with the app. At 1,000 the compressed download grows from about 460 KB to about 700 KB; splitting it is left for later.
