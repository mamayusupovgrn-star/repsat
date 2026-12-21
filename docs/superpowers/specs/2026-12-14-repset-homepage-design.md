# Repset public homepage

## Why
The user wants visitors to land on a marketing homepage before the practice app, the way Aniko and OnePrep do it. The app (Today, Practice, Mistakes, Progress) comes after.

## Decisions (user-approved)
- `/` becomes the homepage. Today moves from `/` to `/app`. Every other app route stays where it is.
- No accounts. The "Start practising" buttons open `/app`, and progress stays in the browser. Real sign-up is a separate project.
- The layout follows the approved preview (`public/preview-home.html`, v2):
  - From Aniko: a centred hero with marker highlights and handwritten notes, the planner, one big statement, the workout cards, the FREE-stamped list, and a footer of topic links.
  - From OnePrep: the three step cards with app screens on top, the feature sections (label, headline, text, button, app screen), the countdown, and the FAQ.
- No invented proof: no testimonials, user counts, ratings, school logos or score guarantees.

## Approaches considered
1. **Separate static HTML page.** Two builds to maintain, and it can't share data. Rejected.
2. **React page in the SPA at `/`, outside the app shell (picked).** It reads the real numbers (question count, skills, SAT dates) from the data the app already uses.
3. **Move the whole app under `/app/*`.** That changes every route and link for no gain. Rejected.

## Details
- "Back to Home" inside the app (run summaries, daily question, saved-run review, exam exit) goes to `/app`. The 404 page's "Return to Home" stays `/`.
- The sidebar's Today item and the wordmark go to `/app`.
- Numbers come from data: questions across the pool, modules and intro; the skill count from `POOL_TOPICS`; dates from `SAT_TEST_DATES`.
- The planner math (days left, questions by test day, sets of 10, finish date) is a pure function with a unit test.
- Marker highlights use CSS scroll-driven animation, with no JS. Where that isn't supported, or under reduced motion, they show filled.
- The handwritten notes use Caveat (Fontsource, OFL).
- Mistake copy matches the real schedule: due the same day, then 3 and 7 days later, and mastered after the third correct answer.
- The homepage is light-only. Its styles live in `landing.css`, every class prefixed `l-`.

## Not in scope
- Sending returning visitors from `/` to `/app` automatically.
- Accounts.
- Public SEO topic pages: the footer links go to the existing topic practice routes.
