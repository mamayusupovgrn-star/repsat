import { renderToString } from "react-dom/server";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { DEFAULT_DESCRIPTION, fullTitle } from "./components/app/usePageMeta";
import { INDEXED_PATHS } from "./config/indexed";
import { LESSON_PAGES, NOT_FOUND_TITLE, PAGES, TOPIC_PAGES, lessonName } from "./config/pages";
import { SITE_URL } from "./config/site";
import { CATALOG_TOPICS } from "./data/catalog";
import { LESSONS } from "./data/lessons";
import { routes } from "./routes";
import { THEME_STORAGE_KEY } from "./storage/storage-schema";

/** The homepage as HTML, drawn by the same routes the browser takes it over with */
export function renderHomePage(): string {
  return renderToString(<RouterProvider router={createMemoryRouter(routes)} />);
}

/** The pages with something to read (the lessons, the word list, About, Privacy, Terms and what a skill's page says of the skill) as HTML, by address, so they can be read before the app's code runs, or without it */
export const DRAWN_PATHS = [
  "/words/list",
  "/about",
  "/privacy",
  "/terms",
  ...Object.keys(LESSONS).map((slug) => `/lessons/${slug}`),
  // A skill's bar and its own lines. Its question waits for the browser, which knows where the student left off
  ...CATALOG_TOPICS.map(({ slug }) => `/practice/topic/${slug}`),
];

export async function drawPages(paths = DRAWN_PATHS): Promise<Record<string, string>> {
  const drawn: Record<string, string> = {};
  for (const path of paths) {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    // The app's code, and the code that draws math
    if (!router.state.initialized) await new Promise<void>((ready) => router.subscribe(({ initialized }) => initialized && ready()));
    if (router.state.errors) throw Object.values(router.state.errors)[0];
    drawn[path] = renderToString(<RouterProvider router={router} />);
    router.dispose();
  }
  return drawn;
}

// Both scripts below are allowed by their fingerprints in vercel.json: changing one means changing it there too (tests/hosting.test.ts)
// The saved theme before first paint, so a dark homepage doesn't flash light (theme.ts takes over after)
const THEME_SCRIPT = `<script>try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}document.documentElement.dataset.theme=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"</script>`;
// Saved tests (/review/…) are answered with this file, and so is every address when offline: the drawn homepage only belongs on "/"
const CLEAR_SCRIPT = `<script>if(location.pathname!=="/")document.getElementById("root").textContent=""</script>`;

const ROOT = '<div id="root"></div>';

/** Replaces one part of index.html, and stops the build if it isn't there */
function fill(html: string, part: string | RegExp, text: string): string {
  if (html.search(part) < 0) throw new Error(`Prerender: ${part} not found in index.html`);
  return html.replace(part, () => text);
}

const escapeHtml = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const metaTag = (key: string) => new RegExp(`<meta\\s+(?:name|property)="${key}"[^>]*>`);

/** The page's own address, so search engines count its variants (?view=…) as one page */
const addressTags = (path: string) =>
  SITE_URL ? `<link rel="canonical" href="${SITE_URL}${path}" /><meta property="og:url" content="${SITE_URL}${path}" />` : "";

const NO_INDEX = '<meta name="robots" content="noindex" />';
/** Asks search engines to leave out a page that isn't one of theirs (INDEXED_PATHS) */
const searchTags = (path: string) => (INDEXED_PATHS.includes(path) ? "" : NO_INDEX);

/**
 * What a lesson or a practice page is, and the pages above it, in the form search engines read (schema.org).
 * They can show the trail in a result in place of the bare address.
 */
function labelTags(path: string): string {
  const [, kind, slug] = /^\/(lessons|practice\/topic)\/(.+)$/.exec(path) ?? [];
  const topic = CATALOG_TOPICS.find((one) => one.slug === slug);
  if (!SITE_URL || !topic) return "";
  const name = lessonName(topic);
  const trail = [
    ["Repset", "/"],
    ["Practice", "/practice"],
    [name, `/practice/topic/${topic.slug}`],
    ...(kind === "lessons" ? [[`How to solve ${name}`, path]] : []),
  ];
  const labels: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([crumb, at], index) => ({ "@type": "ListItem", position: index + 1, name: crumb, item: `${SITE_URL}${at}` })),
    },
  ];
  if (kind === "lessons") {
    const [title, description] = LESSON_PAGES[topic.slug];
    labels.push({
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: title,
      description,
      url: `${SITE_URL}${path}`,
      learningResourceType: "Lesson",
      teaches: topic.skill,
      about: `Digital SAT ${topic.section === "math" ? "Math" : "Reading and Writing"}`,
      inLanguage: "en",
      isAccessibleForFree: true,
      provider: { "@type": "Organization", name: "Repset", url: `${SITE_URL}/` },
    });
  }
  // "<" written as its code, so no text can end the script early
  return labels.map((label) => `<script type="application/ld+json">${JSON.stringify(label).replaceAll("<", "\\u003c")}</script>`).join("");
}

/** The built index.html with the homepage already in it, so it shows before the app's code loads */
export function prerenderIndexHtml(html: string): string {
  const page = fill(html, ROOT, `<div id="root">${renderHomePage()}</div>${CLEAR_SCRIPT}`);
  return fill(page, "</head>", `${addressTags("/")}${THEME_SCRIPT}</head>`);
}

/** The built index.html made into another page's file: its own title, description and link preview. The app draws the rest, unless the page is drawn already */
function pageFile(html: string, title: string, description: string, headTags: string, drawn?: string): string {
  const [name, about] = [fullTitle(title), description].map(escapeHtml);
  let page = fill(html, /<title>[^<]*<\/title>/, `<title>${name}</title>`);
  page = fill(page, metaTag("description"), `<meta name="description" content="${about}" />`);
  page = fill(page, metaTag("og:title"), `<meta property="og:title" content="${name}" />`);
  page = fill(page, metaTag("og:description"), `<meta property="og:description" content="${about}" />`);
  page = fill(page, "</head>", `${headTags}${THEME_SCRIPT}</head>`);
  if (drawn) return fill(page, ROOT, `<div id="root">${drawn}</div>`);
  return fill(page, ROOT, `${ROOT}<noscript><h1>${escapeHtml(title)}</h1><p>${about}</p><p><a href="/">Repset</a></p></noscript>`);
}

/** The built files that pages open with (vite.config.ts) */
export interface BuiltFiles {
  /** The app's code: every page but the homepage */
  app: string[];
  /** The code that draws math */
  math: string[];
  /** Each skill's questions, by its slug */
  questions: Record<string, string[]>;
}

const MATH_PAGES = new Set([
  "/run/math",
  "/practice/random/math",
  ...CATALOG_TOPICS.filter(({ section }) => section === "math").flatMap(({ slug }) => [`/practice/topic/${slug}`, `/lessons/${slug}`]),
]);

/**
 * Asks for a page's files together. Without these the browser finds out about each only once the one before it
 * is here and has run: first the app, then the questions. Not the fonts: they would slow the app down.
 */
function earlyTags(path: string, { app, math, questions }: BuiltFiles): string {
  const slug = /^\/practice\/topic\/(.+)$/.exec(path)?.[1];
  const files = [...app, ...(MATH_PAGES.has(path) ? math : []), ...((slug && questions[slug]) || [])];
  return files.map((file) => `<link rel="modulepreload" crossorigin href="${file}" />`).join("");
}

/** The files the host answers every address but the homepage's with, by file name. `drawn` is from drawPages. */
export function prerenderPages(html: string, built: BuiltFiles = { app: [], math: [], questions: {} }, drawn: Record<string, string> = {}): Record<string, string> {
  const topics = Object.entries(TOPIC_PAGES).map(([slug, meta]) => [`/practice/topic/${slug}`, meta] as const);
  const lessonPages = Object.entries(LESSON_PAGES).map(([slug, meta]) => [`/lessons/${slug}`, meta] as const);
  const files = [...Object.entries(PAGES), ...topics, ...lessonPages].map(([path, [title, description = DEFAULT_DESCRIPTION]]) => [
    `${path.slice(1)}/index.html`,
    pageFile(html, title, description, addressTags(path) + searchTags(path) + labelTags(path) + earlyTags(path, built), drawn[path]),
  ]);
  return {
    ...Object.fromEntries(files),
    // The host sends this one, with an error status, for any address that has no file
    "404.html": pageFile(html, NOT_FOUND_TITLE, DEFAULT_DESCRIPTION, NO_INDEX + earlyTags("", built)),
  };
}
