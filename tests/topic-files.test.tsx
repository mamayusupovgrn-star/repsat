import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import indexHtml from "../index.html?raw";
import { drawPages, prerenderPages } from "../src/prerender";
import { saveTopicAnswers } from "../src/progress/topic-answers";
import { routes } from "../src/routes";
import { FULL_TOPICS } from "./full-topics";

const PATHS = ["/practice/topic/circles", "/practice/topic/boundaries"];
let drawn: Record<string, string>;
let files: Record<string, string>;
const read = (slug: string) => new DOMParser().parseFromString(files[`practice/topic/${slug}/index.html`], "text/html").getElementById("root")!;

beforeAll(async () => {
  drawn = await drawPages(PATHS);
  files = prerenderPages(indexHtml, undefined, drawn);
}, 60_000);

// A search engine's first read of a skill's page was its title and one sentence, with no link to anywhere
describe("the file of a skill's practice page", () => {
  it("is drawn for every skill", async () => {
    const { DRAWN_PATHS } = await import("../src/prerender");
    for (const { slug } of FULL_TOPICS) expect(DRAWN_PATHS).toContain(`/practice/topic/${slug}`);
  });

  it("names the skill, says what its questions ask and leads on to its lesson", () => {
    const root = read("circles");
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    expect(root.querySelector("h1")!.textContent).toBe("Circles");
    expect(root.querySelector("section h2")!.textContent).toBe("About Circles on the SAT");
    expect(root.querySelector('a[href="/lessons/circles"]')).not.toBeNull();
    expect(root.querySelector('a[href="/practice"]')).not.toBeNull();
    expect(root.querySelectorAll('a[href^="/practice/topic/"]').length).toBeGreaterThan(0);
    expect(files["practice/topic/circles/index.html"]).not.toContain("<noscript><h1>");
    // Folded here too, as in the app: a fold that a reader can open is still read by a search engine
    expect(root.querySelector("section details")!.hasAttribute("open")).toBe(false);
    expect(root.querySelector("section details summary h2")).not.toBeNull();
  });

  it("holds no question: which one comes next is known only in the student's browser", () => {
    const root = read("circles");
    expect(root.querySelector('[role="radio"], input')).toBeNull();
    expect(root.querySelector('[role="status"]')!.textContent).toBe("Loading the question…");
    // Shown at once, without the fade that a page change has
    expect(root.querySelector(".ui-route-enter")).toBeNull();
  });
});

describe("the app taking over a drawn practice page", () => {
  let root: Root | undefined;
  let container: HTMLElement;
  const errors: unknown[] = [];

  async function takeOver(path: string) {
    container = document.createElement("div");
    container.innerHTML = drawn[path.split("?")[0]];
    document.body.append(container);
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    await vi.waitFor(() => expect(router.state.initialized).toBe(true), 10_000);
    await act(async () => {
      root = hydrateRoot(container, <RouterProvider router={router} />, { onRecoverableError: (error) => void errors.push(error) });
    });
  }
  const heading = (level: number) => [...container.querySelectorAll(`h${level}`)].map((h) => h.getAttribute("aria-label") ?? h.textContent);

  beforeEach(() => {
    localStorage.clear();
    errors.length = 0;
  });
  afterEach(() => {
    act(() => root?.unmount());
    document.body.innerHTML = "";
  });

  it("fits, and puts the first question over the skill's lines", async () => {
    await takeOver("/practice/topic/circles");
    expect(errors).toEqual([]);
    expect(container.querySelectorAll('[role="radio"], input[type="radio"]').length).toBeGreaterThan(0);
    expect(heading(2)).toEqual(expect.arrayContaining(["Question 1", "About Circles on the SAT"]));
    expect(heading(1)).toEqual(["Circles"]);
  });

  it("fits for a student who comes back, at their next question", async () => {
    const [first, second] = FULL_TOPICS.find((t) => t.slug === "boundaries")!.questions;
    saveTopicAnswers(Object.fromEntries([first, second].map((q) => [q.id, { answer: "A", checked: true, seconds: 20 }])));
    await takeOver("/practice/topic/boundaries");
    expect(errors).toEqual([]);
    expect(heading(2)).toContain("Question 3");
  });

  it("fits when the address asks for the results", async () => {
    const [first] = FULL_TOPICS.find((t) => t.slug === "boundaries")!.questions;
    saveTopicAnswers({ [first.id]: { answer: "A", checked: true, seconds: 20 } });
    await takeOver("/practice/topic/boundaries?view=results");
    expect(errors).toEqual([]);
    expect(heading(1)[0]).toMatch(/of 1 right so far/);
  });
});
