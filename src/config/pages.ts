import { CATALOG_TOPICS } from "../data/catalog";
import { COUNT_URL } from "./counts";
import { SYNC_CONFIGURED } from "../sync/config";

/** A page's title and its search-result description (the site's own when left out) */
type PageMeta = [title: string, description?: string];

/**
 * Every address that is one page. The page itself uses these, and the build writes a file for each address
 * with them already in it (prerender.tsx): search engines and link previews may read no more than that.
 */
export const PAGES = {
  "/app": ["Today"],
  "/practice": [
    "Practice",
    "Take a full adaptive digital SAT practice test with a score estimate, build a test at one difficulty, take a timed Reading and Writing or Math module, or drill one of 29 skills with original questions.",
  ],
  "/practice/random/rw": ["Random Reading and Writing questions"],
  "/practice/random/math": ["Random Math questions"],
  "/daily": ["Daily question", "One original digital SAT question a day, about two minutes, with the explanation right after you answer."],
  "/words": [
    "SAT words",
    "Learn 400 words of digital SAT vocabulary, ten a day. Each has a short meaning and an example, and the ones you don't know come back.",
  ],
  "/words/list": [
    "400 SAT words with meanings and sentences",
    "A list of 400 digital SAT vocabulary words, each with a short meaning and a sentence that uses it. Look one up, read through them all, or learn ten a day.",
  ],
  "/mistakes": ["Mistakes"],
  "/mistakes/review": ["Review mistakes"],
  "/progress": ["Progress"],
  "/account": ["Sign in"],
  "/feedback": ["Send feedback"],
  "/about": [
    "How it works",
    "How Repset works: original digital SAT questions, the test-day tools, and a mistakes list that brings every miss back until you get it right.",
  ],
  "/privacy": [
    "Privacy",
    SYNC_CONFIGURED
      ? `Repset works without an account and keeps your progress in your own browser. If you sign in, it is saved so it follows you. No ads. ${COUNT_URL ? "Right and wrong answers are counted without names, and you can turn that off." : "No tracking of your answers."}`
      : "Repset keeps your practice in your own browser. No account, no ads, no tracking of your answers.",
  ],
  "/terms": ["Terms"],
  "/test": ["Practice test"],
  // The app names the exact set once it opens
  "/run/intro": ["Intro Tour"],
  "/run/rw": ["Reading & Writing module"],
  "/run/math": ["Math module"],
} satisfies Record<string, PageMeta>;

export const TOPIC_PAGES: Record<string, PageMeta> = Object.fromEntries(
  CATALOG_TOPICS.map(({ slug, skill, count }) => [
    slug,
    [
      `${skill} SAT practice`,
      `${skill} practice for the digital SAT: ${count} original questions, easy to hard, with an explanation for every answer.`,
    ],
  ]),
);

/** For a heading, a button and a search result, where the skill's full name is too long */
const SHORT_NAMES: Record<string, string> = {
  "evaluating-statistical-claims-observational-studies-and-experiments": "Statistical claims",
  "inference-from-sample-statistics-and-margin-of-error": "Margin of error",
  "linear-inequalities-in-one-or-two-variables": "Linear inequalities",
  "nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables": "Nonlinear equations",
  "one-variable-data-distributions-and-measures-of-center-and-spread": "Mean, median, and spread",
  "probability-and-conditional-probability": "Probability",
  "ratios-rates-proportional-relationships-and-units": "Ratios, rates, and units",
  "systems-of-two-linear-equations-in-two-variables": "Systems of linear equations",
  "two-variable-data-models-and-scatterplots": "Scatterplots and models",
};

export const lessonName = ({ slug, skill }: { slug: string; skill: string }) => SHORT_NAMES[slug] ?? skill;

export const LESSON_PAGES: Record<string, PageMeta> = Object.fromEntries(
  CATALOG_TOPICS.map((topic) => [
    topic.slug,
    [
      `How to solve ${lessonName(topic)} on the SAT`,
      `${lessonName(topic)} on the digital SAT in about a minute: three steps, an example to try, and the usual trap. Then practice with original questions.`,
    ],
  ]),
);

export const NOT_FOUND_TITLE = "Page not found";
