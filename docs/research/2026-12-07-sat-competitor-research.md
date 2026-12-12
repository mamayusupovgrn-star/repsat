# SAT practice sites: what others do, and what RepSAT should take

Research date: 7 December 2026. 14 sites checked: pages fetched, homepages viewed in a browser.
Features come from each site's own pages and marketing, so treat their claims as unverified.
Logged-in dashboards were not seen (they need accounts).

## RepSAT reality check (read first)

- **Question bank: 53 questions.** One Reading & Writing module (27), one Math module (22), Intro (4).
  Per domain and difficulty that is 1–7 questions. Any "build your own quiz by topic" feature will feel thin until there is more content.
- **What a saved run keeps:** every submitted answer, flagged questions, total time, tools used.
  Each question has a domain and a difficulty. So accuracy by topic, mistakes, streaks and activity can all be computed from what is already saved.
- **What it does not keep:** time per question. Pacing per question needs a small change to what an active run saves.
- **No server, no accounts.** Anything comparing a student with other students, AI tutors, emails and parent reports are out.

## The 14 sites in one line each

| Site | Type | What stands out | Best idea for RepSAT |
|---|---|---|---|
| [OnePrep](https://www.oneprep.com) | Free + paid | Accuracy per domain with attempt counts, difficulty ring, weekly right/wrong bars, daily activity calendar, countdown in days/hours/minutes | Topic accuracy bars + activity calendar |
| [College Board](https://satsuite.collegeboard.org/practice) (Bluebook, My Practice, Question Bank, Question of the Day) | Official, free | Domains labelled "strength / area to grow"; difficulty advice tied to your band; Question of the Day where *attempting* keeps the streak; test-date cards with "Add to Calendar" | Daily question with a forgiving streak; .ics for test day |
| [Khan Academy](https://www.khanacademy.org/test-prep/digital-sat) | Official partner, free | Mastery levels per skill (Familiar → Proficient → Mastered), course mastery %; test cadence: baseline, check-in, dress rehearsal 2–3 weeks out | Mastery level per domain; plan milestones |
| [Achievable](https://achievable.me/exams/sat/) | Paid | Spaced repetition brings topics back "just before you forget"; backward day-by-day plan; error log after each test | Mistakes queue on 1 / 3 / 7-day intervals |
| [UWorld](https://collegeprep.uworld.com/sat/) | Paid | Explanations for every wrong choice + "Things to remember"; hint before submit; planner that reschedules missed days | Plan that rolls missed days forward |
| [PrepScholar](https://www.prepscholar.com/sat-test-prep/) | Paid | Weekly plan shifts to weak skills and retires mastered ones; quiz generator by skill; import Bluebook results | Plan weighted to weakest domains |
| [Magoosh](https://sat.magoosh.com/plans) | Paid | Dashboard with streak, "on track / needs work" per subject, hours vs a 30-hour benchmark; practice mode (answer after each question) vs quiz mode | Practice mode toggle; hours-studied goal |
| [Princeton Review](https://www.princetonreview.com/college/sat-selfguided-course) | Paid | Score report ranks "where you lost the most points"; keyboard shortcuts in the exam | "Lost the most points here" on the summary; shortcuts |
| [Kaplan](https://www.kaptest.com/sat) (site blocked fetching) | Paid | Baseline test first, weak-area chart after quizzes, "learn it, drill it, prove it" | Suggest a baseline run that seeds the plan |
| [Acely](https://acely.com) | Paid, AI | "Your biggest opportunities" (weakest skills first), 7/30/90-day trend toggle, Review Mistakes → retry, "20 minutes a day" daily tasks | Weakest-first bars; trend period toggle |
| [1600.io](https://1600.io) | Paid, video | 6,000+ video explanations; topic-frequency charts of the real test; reading mistake analysis; "100% AI-free" | Mistake reason tags; "how often this appears on the SAT" |
| [SAT Sphere](https://www.satsphere.com) | Free tier + paid | Estimated score gauge toward a target, "12-day study streak", "5 sessions planned", flashcards, SAT Wordle | Streak + sessions planned; test-day checklist |
| [Testive](https://testive.com) | Coaching | Free diagnostic + review session with a coach; drops question types once mastered | "Mastered" state per domain; shareable weekly summary |
| [SAT Question Bank](https://satquestionbank.dev) | Free, no account | Closest to RepSAT: browser-only progress, daily "10 unseen" set with a today counter, filters for missed / saved, light/dark/system themes | Daily set; missed and saved filters |

## What nearly everyone has

1. **Accuracy by topic, weakest first.** OnePrep, College Board, Acely, Magoosh, PrepScholar, SAT Sphere, Kaplan, Princeton Review.
2. **A mistakes loop.** Retry what you got wrong, until you get it right. Acely, Achievable, PrepScholar, UWorld, SAT Question Bank.
3. **A daily habit hook.** A streak, a daily question or set, an activity calendar. College Board, OnePrep, SAT Sphere, Magoosh, SAT Question Bank.
4. **A plan built from the test date.** It adapts to weak spots and to missed days. Everyone with a planner.
5. **A score estimate.** Most paid sites. RepSAT should **not** copy this yet: 53 questions with no calibration would produce a misleading number.

## Recommended plan for RepSAT

Everything in phases 1 and 2 works with data RepSAT already saves.

### Phase 1: "Your progress" on the homepage (no exam changes)
- **Topic bars:** accuracy for each domain, weakest first, with questions attempted and a label (Needs work / On track / Strong).
  - A new pure function, `buildDomainStats(runs)`, grades saved answers against the question bank.
  - Shown between the module cards and Recent Runs, in the current glass-card style.
- **Stats row:** runs, hours practised, average accuracy, and pace in seconds per question against test-day pace (71 s Reading & Writing, 95 s Math). Pace is total time ÷ questions, so it is honest without per-question timing.
- **Activity calendar and streak:** the last 12 weeks, from run dates. The streak sits in the date chip next to this week's dots.
- **Smarter countdown panel:**
  - Plan milestones: baseline now, check-in at the midpoint, dress rehearsal 2 weeks out, rest the last 1–2 days.
  - An "Add to calendar" button that builds the .ics file in the browser.
  - A test-day checklist that appears in the last 7 days.
- **Empty states** for new students ("Finish a module to see your weak spots").

### Phase 2: the practice loop (touches the exam flow)
- **Mistakes queue:**
  - Every missed question goes into a review list stored in the browser, and comes back after 1, 3, then 7 days.
  - A "Review 6 due today" card on the homepage starts a short run with just those questions.
  - Needs the exam shell to accept any list of questions. Not checked yet.
- **Daily question:** one question per day, picked from the bank by date. Attempting it keeps the streak (College Board's forgiving rule).
- **Practice mode vs test mode:** practice mode shows the answer and explanation after each question; test mode keeps them for the end.
- **Keyboard shortcuts** in the exam: next, back, flag, eliminate.
- **"Where you lost the most points"** on the end-of-run summary.

### Phase 3: better data
- **Time per question:** save the time spent on each question during a run. This unlocks per-question pacing, slow-question flags in review and a pacing chart. Needs a version bump in the saved-run format, so old runs still load.
- **Mistake reason tags in review:** "misread", "didn't know", "careless", "ran out of time". This makes the mistakes queue smarter.

### Phase 4: content (the biggest lever)
- More Reading & Writing and Math modules. Every idea above gets better with more questions: topic bars, mistakes queue, daily question, drill builder.
- Explanations for every wrong choice (UWorld and SAT Question Bank do this).
- A full-length test: two modules per section.
- Only after there is enough content: a drill builder by topic and difficulty, and a clearly labelled score-trend estimate.

## Deliberately not copying

These are out because there is no server, or because they would mislead:
- predicted scores
- comparing a student with other students
- AI tutors
- accounts, emails and parent reports
- marketing sections (testimonials, guarantees, university logos)

RepSAT's edge is that it is free, opens instantly, needs no account and keeps everything in the browser. That is the same pitch as the closest competitor, SAT Question Bank.
