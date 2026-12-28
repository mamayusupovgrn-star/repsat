import { matchPath } from "react-router";
import { describe, expect, it } from "vitest";
import appSource from "../src/App.tsx?raw";
import indexHtml from "../index.html?raw";
import { CATALOG_TOPICS } from "../src/data/catalog";
import { LESSONS } from "../src/data/lessons";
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
    expect(page.title).toBe("Transitions SAT practice · Repset");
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
    expect(files["about/index.html"]).toMatch(/<noscript><h1>How it works<\/h1><p>How Repset works: /);
    expect(files["about/index.html"]).not.toContain("Start practicing");
  });

  it("is a different title for every page", () => {
    const titles = Object.keys(files).map((file) => read(file).title);
    expect(new Set(titles).size).toBe(titles.length);
    expect(titles.every((title) => title.endsWith(" · Repset"))).toBe(true);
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
    expect(page.title).toBe("Page not found · Repset");
    expect(meta(page, "robots")).toBe("noindex");
    expect(page.querySelector('link[rel="canonical"]')).toBeNull();
    expect(meta(page, "og:url")).toBeUndefined();
  });

  it("stops the build when index.html loses a tag that pages fill in", () => {
    expect(() => prerenderPages(indexHtml.replace("og:title", "og:other"))).toThrow(/og:title/);
  });
});
