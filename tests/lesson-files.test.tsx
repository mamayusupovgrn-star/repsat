import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import indexHtml from "../index.html?raw";
import { LESSONS } from "../src/data/lessons";
import { drawPages, prerenderPages } from "../src/prerender";
import { toIsoDay } from "../src/progress/dates";
import { addMistakes } from "../src/progress/mistakes";
import { routes } from "../src/routes";
import { FULL_TOPICS } from "./full-topics";

let drawn: Record<string, string>;
let files: Record<string, string>;
const read = (slug: string) => new DOMParser().parseFromString(files[`lessons/${slug}/index.html`], "text/html").getElementById("root")!;

beforeAll(async () => {
  drawn = await drawPages();
  files = prerenderPages(indexHtml, undefined, drawn);
}, 60_000);

describe("a lesson's file", () => {
  it.each(Object.entries(LESSONS))("%s has the whole lesson in it", (slug, lesson) => {
    const root = read(slug);
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")!.textContent).toMatch(/^How to solve /);
    expect(root.querySelectorAll(".a-lesson-steps > li")).toHaveLength(3);
    expect(root.querySelectorAll(".a-lesson dt")).toHaveLength(lesson.table.rows.length);
    // Text without math reads word for word
    for (const text of [lesson.ask, ...lesson.steps, lesson.example.text, lesson.example.why, lesson.trap].filter((one) => !one.includes("$"))) {
      expect(root.textContent).toContain(text);
    }
    expect(root.textContent).not.toMatch(/\$[^$\d][^$]*\$/);
    expect(root.querySelector(`a[href="/practice/topic/${slug}"]`)).not.toBeNull();
    expect(files[`lessons/${slug}/index.html`]).not.toContain("<noscript><h1>");
  });

  it("has its math drawn", () => {
    expect(read("circles").querySelector(".katex")).not.toBeNull();
    expect(files["lessons/circles/index.html"]).not.toContain("katex-error");
  });

  it("shows at once, without the fade that a page change has", () => {
    expect(read("transitions").querySelector(".ui-route-enter")).toBeNull();
  });

  it("is only for pages with something to read: the others stay empty until the app draws them", () => {
    expect(new DOMParser().parseFromString(files["practice/index.html"], "text/html").getElementById("root")!.innerHTML).toBe("");
  });
});

describe("the app taking over a drawn lesson", () => {
  let root: Root | undefined;
  let container: HTMLElement;
  const errors: unknown[] = [];

  async function takeOver(slug: string, first = () => {}) {
    container = document.createElement("div");
    container.innerHTML = drawn[`/lessons/${slug}`];
    document.body.append(container);
    first();
    const router = createMemoryRouter(routes, { initialEntries: [`/lessons/${slug}`] });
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
    vi.restoreAllMocks();
  });

  it.each(["transitions", "circles"])("%s fits, and keeps what the reader has opened", async (slug) => {
    await takeOver(slug, () => void (container.querySelector("details")!.open = true));
    expect(errors).toEqual([]);
    expect(container.querySelector("details")!.open).toBe(true);
  });

  it("fits for a student with mistakes waiting, whose number then comes into the bar", async () => {
    addMistakes(FULL_TOPICS[0].questions.slice(0, 3).map(({ id }) => id), toIsoDay(new Date()));
    await takeOver("transitions");
    expect(errors).toEqual([]);
    expect(container.querySelector(".a-badge")!.textContent).toBe("3");
  });

  it("fades in the next page as always, and not the drawn one", async () => {
    await takeOver("transitions");
    expect(container.querySelector(".ui-route-enter")).toBeNull();
    await act(async () => void (container.querySelector('a[href="/lessons/inferences"]') as HTMLElement).click());
    await vi.waitFor(() => expect(container.querySelector(".ui-route-enter h1")!.textContent).toMatch(/Inferences/));
  });

  it("leaves the reader at the place they scrolled to", async () => {
    let y = 640;
    vi.spyOn(window, "scrollY", "get").mockImplementation(() => y);
    window.scrollTo = vi.fn((_x: number, to: number) => void (y = to)) as never;
    // One no other test has left: the router remembers those
    await takeOver("boundaries");
    expect(y).toBe(640);
  });
});
