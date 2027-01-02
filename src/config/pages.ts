import { CATALOG_TOPICS } from "../data/catalog";
import { COUNT_URL } from "./counts";
import { SITE_NAME } from "./site";
import { SYNC_CONFIGURED } from "../sync/config";

/** A page's title and its search-result description (the site's own when left out) */
type PageMeta = [title: string, description?: string];

/** About what a search result shows of a title and of a description. The rest is cut off mid-phrase. */
const TITLE_ROOM = 60 - ` · ${SITE_NAME}`.length;
const DESCRIPTION_ROOM = 160;
/** The first wording that fits */
const fit = (room: number, ...wordings: string[]) => wordings.find((one) => one.length <= room) ?? wordings[wordings.length - 1];

/** Privacy in a search result: what the site keeps, by what is switched on */
export const privacyDescription = (sync: boolean, counts: boolean) =>
  sync
    ? `No account needed: your progress stays in your browser, or follows you if you sign in. No ads. ${counts ? "Answers are counted without names, and you can turn that off." : "No tracking of your answers."}`
    : "RepSAT keeps your practice in your own browser. No account, no ads, no tracking of your answers.";

/**
 * Every address that is one page. The page itself uses these, and the build writes a file for each address
 * with them already in it (prerender.tsx): search engines and link previews may read no more than that.
 */
export const PAGES = {
  "/app": ["Today"],
  "/practice": [
    "Practice",
    "Take a full adaptive digital SAT practice test with a score estimate, a timed Reading and Writing or Math module, or drill one of 29 skills. Original questions.",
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
    "How RepSAT works: original digital SAT questions, the test-day tools, and a mistakes list that brings every miss back until you get it right.",
  ],
  "/privacy": [
    "Privacy",
    privacyDescription(SYNC_CONFIGURED, Boolean(COUNT_URL)),
  ],
  "/terms": ["Terms", "The terms of use for RepSAT: free for personal study, provided as it is, and independent of the College Board."],
  "/test": ["Practice test"],
  // The app names the exact set once it opens
  "/run/intro": ["Intro Tour"],
  "/run/rw": ["Reading & Writing module"],
  "/run/math": ["Math module"],
} satisfies Record<string, PageMeta>;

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

export const TOPIC_PAGES: Record<string, PageMeta> = Object.fromEntries(
  CATALOG_TOPICS.map((topic) => [
    topic.slug,
    [
      fit(TITLE_ROOM, `${topic.skill} SAT practice`, `${lessonName(topic)} SAT practice`),
      fit(
        DESCRIPTION_ROOM,
        `${topic.skill} practice for the digital SAT: ${topic.count} original questions, easy to hard, with an explanation for every answer.`,
        `${topic.skill}: ${topic.count} original digital SAT questions, easy to hard, each with an explanation.`,
      ),
    ],
  ]),
);

export const LESSON_PAGES: Record<string, PageMeta> = Object.fromEntries(
  CATALOG_TOPICS.map((topic) => {
    const name = lessonName(topic);
    const about = `${name} on the digital SAT in about a minute: three steps, an example to try, and the usual trap.`;
    return [
      topic.slug,
      [fit(TITLE_ROOM, `How to solve ${name} on the SAT`, `${name}: SAT lesson`), fit(DESCRIPTION_ROOM, `${about} Then practice with original questions.`, about)],
    ];
  }),
);

export const NOT_FOUND_TITLE = "Page not found";
