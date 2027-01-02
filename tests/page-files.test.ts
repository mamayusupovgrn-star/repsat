import { matchPath } from "react-router";
import { describe, expect, it } from "vitest";
import appSource from "../src/App.tsx?raw";
import indexHtml from "../index.html?raw";
import { CATALOG_TOPICS } from "../src/data/catalog";
import { LESSONS } from "../src/data/lessons";
import { INDEXED_PATHS } from "../src/config/indexed";
import { privacyDescription } from "../src/config/pages";
import { SITE_URL } from "../src/config/site";
import { prerenderPages } from "../src/prerender";
import config from "../vercel.json";

const files = prerenderPages(indexHtml);
const read = (file: string) => new DOMParser().parseFromString(files[file], "text/html");
const meta = (page: Document, key: string) => page.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute("content");
const topicFile = (slug: string) => `practice/topic/${slug}/index.html`;

describe("the file each address is answered with", () => {
  it("has the page's own title, description, link preview and address", () => {
    const page = read(topicFile("transitions"));
    expect(page.title).toBe("Transitions SAT practice · RepSAT");
    expect(meta(page, "og:title")).toBe(page.title);
    expect(meta(page, "description")).toMatch(/^Transitions practice for the digital SAT: \d+ original questions/);
    expect(meta(page, "og:description")).toBe(meta(page, "description"));
    expect(meta(page, "og:url")).toBe(`${SITE_URL}/practice/topic/transitions`);
    expect(page.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(`${SITE_URL}/practice/topic/transitions`);
    expect(meta(page, "robots")).toBeUndefined();
  });

  it("doesn't carry the homepage, and says what the page is to readers without scripts", () => {
    const page = read("about/index.html");
    expect(page.getElementById("root")?.innerHTML).toBe("");
    expect(files["about/index.html"]).toMatch(/<noscript><h1>How it works<\/h1><p>How RepSAT works: /);
    expect(files["about/index.html"]).not.toContain("Start practicing");
  });

  it("is a different title for every page", () => {
    const titles = Object.keys(files).map((file) => read(file).title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles.every((title) => title.endsWith(" · RepSAT"))).toBe(true);
  });

  it("fits a search result: a title of 60 characters and a description of 160 are about what it shows", () => {
    // Longer ones are cut off mid-phrase. Thirteen titles were, the longest at 99 characters
    const pages = [...Object.keys(files).map(read), new DOMParser().parseFromString(indexHtml, "text/html")];
    expect(pages.filter((page) => page.title.length > 60).map((page) => page.title)).toEqual([]);
    expect(pages.filter((page) => meta(page, "description")!.length > 160).map((page) => page.title)).toEqual([]);
    for (const text of [true, false].flatMap((sync) => [true, false].map((counts) => privacyDescription(sync, counts)))) expect(text.length).toBeLessThanOrEqual(160);
  });

  it("keeps the skill's full name in a practice page's description when its title has to use the short one", () => {
    const page = read(topicFile("nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables"));
    expect(page.title).toBe("Nonlinear equations SAT practice · RepSAT");
    expect(meta(page, "description")).toMatch(/^Nonlinear equations in one variable and systems of equations in two variables: \d+ original digital SAT questions/);
    expect(read("lessons/linear-equations-in-two-variables/index.html").title).toBe("Linear equations in two variables: SAT lesson · RepSAT");
    expect(read("lessons/circles/index.html").title).toBe("How to solve Circles on the SAT · RepSAT");
  });

  it("offers search engines the pages that are for reading or for starting, and no tool or personal page", () => {
    // The word cards are a tool whose heading is whichever word is up: the list of words is their page for search
    expect(INDEXED_PATHS).not.toContain("/words");
    for (const path of ["/", "/practice", "/daily", "/words/list", "/about", "/practice/topic/circles", "/lessons/circles"]) expect(INDEXED_PATHS).toContain(path);
    // Every other page says so itself: Today, Progress, Mistakes and the account are one student's, and nearly empty to anyone else
    for (const file of Object.keys(files).filter((name) => name !== "404.html")) {
      const path = `/${file.replace(/\/index\.html$/, "")}`;
      expect([path, meta(read(file), "robots")]).toEqual([path, INDEXED_PATHS.includes(path) ? undefined : "noindex"]);
    }
    for (const path of ["/app", "/progress", "/mistakes", "/account", "/words"]) expect(INDEXED_PATHS).not.toContain(path);
  });

  it("tells search engines what a lesson and a practice page are, and where they sit in the site", () => {
    const labels = (file: string) =>
      [...read(file).querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!) as Record<string, unknown>);
    const trail = (file: string) =>
      (labels(file).find((label) => label["@type"] === "BreadcrumbList")!.itemListElement as { position: number; name: string; item: string }[]).map(
        ({ position, name, item }) => `${position} ${name} ${item.replace(SITE_URL, "")}`,
      );
    expect(trail("lessons/circles/index.html")).toEqual(["1 RepSAT /", "2 Practice /practice", "3 Circles /practice/topic/circles", "4 How to solve Circles /lessons/circles"]);
    expect(trail(topicFile("circles"))).toEqual(["1 RepSAT /", "2 Practice /practice", "3 Circles /practice/topic/circles"]);
    const lesson = labels("lessons/circles/index.html").find((label) => label["@type"] === "LearningResource")!;
    expect(lesson).toMatchObject({ name: "How to solve Circles on the SAT", teaches: "Circles", url: `${SITE_URL}/lessons/circles`, isAccessibleForFree: true, inLanguage: "en" });
    // Every label on every page reads as what it is, and a page that is neither carries only the site's own
    for (const file of Object.keys(files)) expect(() => labels(file)).not.toThrow();
    expect(labels("about/index.html").map((label) => label["@type"])).toEqual(["WebApplication"]);
    expect(labels(topicFile("circles")).map((label) => label["@type"])).toEqual(["WebApplication", "BreadcrumbList"]);
  });

  it("asks for the app's code, and a skill's questions, right away instead of one after another", () => {
    const built = { app: ["/assets/App-1.js", "/assets/shared-1.js"], math: ["/assets/katex-1.js"], questions: { transitions: ["/assets/transitions_0-10.js"], circles: ["/assets/circles_0-10.js"] } };
    const page = prerenderPages(indexHtml, built);
    const early = (file: string) =>
      [...new DOMParser().parseFromString(page[file], "text/html").querySelectorAll('head link[rel="modulepreload"][crossorigin]')].map((link) => link.getAttribute("href"));
    expect(early("app/index.html")).toEqual(built.app);
    expect(early("404.html")).toEqual(built.app);
    expect(early(topicFile("transitions"))).toEqual([...built.app, "/assets/transitions_0-10.js"]);
    expect(early(topicFile("circles"))).toEqual([...built.app, "/assets/katex-1.js", "/assets/circles_0-10.js"]);
    expect(early("lessons/transitions/index.html")).toEqual(built.app);
    for (const file of ["lessons/circles", "run/math", "practice/random/math"]) expect(early(`${file}/index.html`)).toEqual([...built.app, "/assets/katex-1.js"]);
  });

  it("exists for every address in the app, or the host sends the address to the app", () => {
    const paths = [...appSource.matchAll(/path="([^"]+)"/g)].map(([, path]) => path).filter((path) => path !== "*" && path !== "/");
    expect(paths.length).toBeGreaterThan(14);
    for (const path of paths) {
      if (path === "/practice/topic/:slug") for (const { slug } of CATALOG_TOPICS) expect(files).toHaveProperty([topicFile(slug)]);
      else if (path === "/lessons/:slug") for (const slug of Object.keys(LESSONS)) expect(files).toHaveProperty([`lessons/${slug}/index.html`]);
      else if (path.includes(":")) expect(config.rewrites).toContainEqual({ source: path, destination: "/index.html" });
      else expect(files).toHaveProperty([`${path.slice(1)}/index.html`]);
    }
  });

  it("answers any other address with an error page that search engines leave out", () => {
    // The host sends 404.html, as an error, only when no file and no rewrite matches
    for (const { source } of config.rewrites) expect(matchPath(source, "/no-such-page")).toBeNull();
    expect(config.rewrites.every(({ source }) => !source.includes("("))).toBe(true);
    const page = read("404.html");
    expect(page.title).toBe("Page not found · RepSAT");
    expect(meta(page, "robots")).toBe("noindex");
    expect(page.querySelector('link[rel="canonical"]')).toBeNull();
    expect(meta(page, "og:url")).toBeUndefined();
  });

  it("stops the build when index.html loses a tag that pages fill in", () => {
    expect(() => prerenderPages(indexHtml.replace("og:title", "og:other"))).toThrow(/og:title/);
  });
});
