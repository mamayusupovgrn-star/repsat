import { CATALOG_TOPICS } from "../data/catalog";
import { LESSONS } from "../data/lessons";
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
  "/daily": ["Daily question", "One original digital SAT question a day, about two minutes, with the explanation right after you answer."],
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
      ? "Repset works without an account and keeps your practice in your own browser. If you sign in, your progress is saved so it follows you. No ads, no tracking of your answers."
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

export const LESSON_PAGES: Record<string, PageMeta> = Object.fromEntries(
  CATALOG_TOPICS.filter(({ slug }) => slug in LESSONS).map(({ slug, skill }) => [
    slug,
    [
      `How to solve ${skill} on the SAT`,
      `${skill} on the digital SAT in about a minute: three steps, an example to try, and the usual trap. Then practice with original questions.`,
    ],
  ]),
);

export const NOT_FOUND_TITLE = "Page not found";
