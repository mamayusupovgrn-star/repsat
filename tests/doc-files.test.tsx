import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import indexHtml from "../index.html?raw";
import { PAGES } from "../src/config/pages";
import { drawPages, prerenderPages } from "../src/prerender";
import { routes } from "../src/routes";
import { COUNT_STORAGE_KEY } from "../src/storage/storage-schema";

// As on the live site, where right and wrong answers are counted and Privacy has the switch that stops it
vi.mock("../src/config/counts", () => ({ COUNT_URL: "https://counts.test", COUNT_KEY: "key" }));

let drawn: Record<string, string>;
let files: Record<string, string>;
const read = (path: string) => new DOMParser().parseFromString(files[`${path.slice(1)}/index.html`], "text/html").getElementById("root")!;

beforeAll(async () => {
  drawn = await drawPages();
  files = prerenderPages(indexHtml, undefined, drawn);
}, 60_000);

// A search engine's first read of these pages was their title and one sentence: the text came only once the app's code had run
describe.each([
  ["/about", "About Repset & How It Works", 500],
  ["/privacy", "Privacy Note", 300],
  ["/terms", "Terms of Use", 150],
])("the file of %s", (path, heading, words) => {
  it("has the whole page in it", () => {
    const root = read(path);
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")!.textContent).toBe(heading);
    expect(root.querySelectorAll("h2").length).toBeGreaterThanOrEqual(4);
    expect(root.textContent!.split(/\s+/).length).toBeGreaterThan(words);
    expect(files[`${path.slice(1)}/index.html`]).not.toContain("<noscript><h1>");
    // Shown at once, without the fade that a page change has
    expect(root.querySelector(".ui-route-enter")).toBeNull();
  });
});

describe("the app taking over a drawn text page", () => {
  let root: Root | undefined;
  let container: HTMLElement;
  const errors: unknown[] = [];

  async function takeOver(path: string) {
    container = document.createElement("div");
    container.innerHTML = drawn[path];
    document.body.append(container);
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    await vi.waitFor(() => expect(router.state.initialized).toBe(true), 10_000);
    await act(async () => {
      root = hydrateRoot(container, <RouterProvider router={router} />, { onRecoverableError: (error) => void errors.push(error) });
    });
  }

  beforeEach(() => {
    localStorage.clear();
    errors.length = 0;
  });
  afterEach(() => {
    act(() => root?.unmount());
    document.body.innerHTML = "";
  });

  it.each(["/about", "/privacy", "/terms"])("%s fits", async (path) => {
    await takeOver(path);
    expect(errors).toEqual([]);
  });

  it("keeps the switch on Privacy out of sight until it can say what this browser chose", async () => {
    // The build can't know the choice: a file showing the box ticked would be wrong for a student who turned counting off
    const inFile = read("/privacy").querySelector<HTMLElement>(".a-count-switch")!;
    expect(inFile.style.visibility).toBe("hidden");
    localStorage.setItem(COUNT_STORAGE_KEY, "off");
    await takeOver("/privacy");
    const now = container.querySelector<HTMLElement>(".a-count-switch")!;
    expect(now.style.visibility).toBe("");
    expect(now.querySelector<HTMLInputElement>("input")!.checked).toBe(false);
    expect(errors).toEqual([]);
  });
});

describe("the Terms page in a search result", () => {
  it("has a description of its own, not the homepage's", () => {
    const [, description] = PAGES["/terms"] as [string, string?];
    expect(description).toMatch(/terms/i);
    expect(description!.length).toBeLessThanOrEqual(160);
  });
});
