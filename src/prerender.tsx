import { renderToString } from "react-dom/server";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { DEFAULT_DESCRIPTION, fullTitle } from "./components/app/usePageMeta";
import { LESSON_PAGES, NOT_FOUND_TITLE, PAGES, TOPIC_PAGES } from "./config/pages";
import { SITE_URL } from "./config/site";
import { routes } from "./routes";
import { THEME_STORAGE_KEY } from "./storage/storage-schema";

/** The homepage as HTML, drawn by the same routes the browser takes it over with */
export function renderHomePage(): string {
  return renderToString(<RouterProvider router={createMemoryRouter(routes)} />);
}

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

/** The built index.html with the homepage already in it, so it shows before the app's code loads */
export function prerenderIndexHtml(html: string): string {
  const page = fill(html, ROOT, `<div id="root">${renderHomePage()}</div>${CLEAR_SCRIPT}`);
  return fill(page, "</head>", `${addressTags("/")}${THEME_SCRIPT}</head>`);
}

/** The built index.html made into another page's file: its own title, description and link preview, and the app draws the rest */
function pageFile(html: string, title: string, description: string, headTags: string): string {
  const [name, about] = [fullTitle(title), description].map(escapeHtml);
  let page = fill(html, /<title>[^<]*<\/title>/, `<title>${name}</title>`);
  page = fill(page, metaTag("description"), `<meta name="description" content="${about}" />`);
  page = fill(page, metaTag("og:title"), `<meta property="og:title" content="${name}" />`);
  page = fill(page, metaTag("og:description"), `<meta property="og:description" content="${about}" />`);
  page = fill(page, "</head>", `${headTags}${THEME_SCRIPT}</head>`);
  return fill(page, ROOT, `${ROOT}<noscript><h1>${escapeHtml(title)}</h1><p>${about}</p><p><a href="/">Repset</a></p></noscript>`);
}

/** The files the host answers every address but the homepage's with, by file name */
export function prerenderPages(html: string): Record<string, string> {
  const topics = Object.entries(TOPIC_PAGES).map(([slug, meta]) => [`/practice/topic/${slug}`, meta] as const);
  const lessons = Object.entries(LESSON_PAGES).map(([slug, meta]) => [`/lessons/${slug}`, meta] as const);
  const files = [...Object.entries(PAGES), ...topics, ...lessons].map(([path, [title, description = DEFAULT_DESCRIPTION]]) => [
    `${path.slice(1)}/index.html`,
    pageFile(html, title, description, addressTags(path)),
  ]);
  return {
    ...Object.fromEntries(files),
    // The host sends this one, with an error status, for any address that has no file
    "404.html": pageFile(html, NOT_FOUND_TITLE, DEFAULT_DESCRIPTION, '<meta name="robots" content="noindex" />'),
  };
}
