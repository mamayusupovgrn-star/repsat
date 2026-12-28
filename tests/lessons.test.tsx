import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import indexHtml from "../index.html?raw";
import App from "../src/App";
import { LESSON_PAGES } from "../src/config/pages";
import { LESSONS } from "../src/data/lessons";
import { findPoolTopic, POOL_TOPICS } from "../src/data/pool";
import { prerenderPages } from "../src/prerender";
import { loadTopicAnswers } from "../src/progress/topic-answers";

function visit(path: string) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
function resizeTo(width: number) {
  window.innerWidth = width;
  act(() => void window.dispatchEvent(new Event("resize")));
}
const opener = () => screen.queryByRole("button", { name: /How to solve/ });
const panel = () => screen.queryByRole("dialog", { name: "How to solve these" });

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.innerWidth = 1024;
});

describe("what a lesson says", () => {
  it("is written for every skill", () => {
    expect(Object.keys(LESSONS).sort()).toEqual(POOL_TOPICS.map(({ slug }) => slug).sort());
  });

  it("never uses the same example twice", () => {
    expect(new Set(Object.values(LESSONS).map(({ example }) => example.text)).size).toBe(Object.keys(LESSONS).length);
  });

  it.each(Object.entries(LESSONS))("%s is short, complete and of a skill in the bank", (slug, lesson) => {
    expect(findPoolTopic(slug)).toBeDefined();
    expect(lesson.steps).toHaveLength(3);
    expect(lesson.table.rows.length).toBeGreaterThanOrEqual(3);
    const { choices, answer } = lesson.example;
    if (choices) expect(choices.filter((choice) => choice === answer)).toHaveLength(1);
    // About a minute to read
    expect(JSON.stringify(lesson).split(/\s+/).length).toBeLessThan(220);
  });

  it("uses an example that is not one of the questions", () => {
    const passages = POOL_TOPICS.filter(({ slug }) => slug in LESSONS).flatMap(({ questions }) => questions.map((q) => JSON.stringify(q)));
    for (const { example } of Object.values(LESSONS)) expect(passages.some((text) => text.includes(example.text.slice(0, 40)))).toBe(false);
  });
});

describe("the lesson over a question", () => {
  it("opens from the top bar and closes back to the same question", () => {
    visit("/practice/topic/transitions");
    expect(panel()).toBeNull();
    fireEvent.click(opener()!);
    expect(opener()).toHaveAttribute("aria-expanded", "true");
    expect(panel()).toHaveTextContent(LESSONS.transitions.steps[1]);
    expect(within(panel()!).getByRole("link", { name: /own page/ })).toHaveAttribute("href", "/lessons/transitions");
    fireEvent.click(within(panel()!).getByRole("button", { name: "Close" }));
    expect(panel()).toBeNull();
    expect(screen.getByRole("heading", { name: /Question 1/ })).toBeInTheDocument();
  });

  it("lies beside the question on a computer, so nothing is covered, and Escape closes it", () => {
    visit("/practice/topic/percentages");
    const body = () => document.querySelector<HTMLElement>(".a-test-body")!;
    fireEvent.click(opener()!);
    expect(panel()).not.toHaveAttribute("aria-modal");
    expect(body().style.marginRight).toBe("512px");
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(panel()).toBeNull();
    expect(body().style.marginRight).toBe("");
  });

  it("covers the question on a phone, whose clock waits meanwhile", () => {
    vi.useFakeTimers();
    window.innerWidth = 390;
    visit("/practice/topic/transitions");
    const clock = () => screen.getByRole("timer", { hidden: true }).textContent;
    act(() => void vi.advanceTimersByTime(2000));
    expect(clock()).toBe("0:02");
    fireEvent.click(opener()!);
    expect(panel()).toHaveAttribute("aria-modal", "true");
    act(() => void vi.advanceTimersByTime(60000));
    expect(clock()).toBe("0:02");
    // The phone's own way to close it, such as Back on Android
    const dialog = panel() as HTMLDialogElement;
    dialog.close();
    fireEvent(dialog, new Event("close"));
    expect(panel()).toBeNull();
    act(() => void vi.advanceTimersByTime(1000));
    expect(clock()).toBe("0:03");
  });

  it("draws the math in its first line", () => {
    visit("/practice/topic/systems-of-two-linear-equations-in-two-variables");
    fireEvent.click(opener()!);
    expect(panel()!.querySelector(".a-lesson-ask .katex")).not.toBeNull();
  });

  it("stays open when a tablet is turned", () => {
    visit("/practice/topic/transitions");
    fireEvent.click(opener()!);
    resizeTo(800);
    expect(panel()).toHaveAttribute("aria-modal", "true");
    // The first dialog's own close event arrives late
    fireEvent(panel()!, new Event("close"));
    expect(panel()).toBeInTheDocument();
  });

  it("is not offered where questions of many skills meet", () => {
    visit("/daily");
    expect(screen.getByRole("button", { name: "Directions" })).toBeInTheDocument();
    expect(opener()).toBeNull();
  });

  it("makes room for itself: the directions close", () => {
    visit("/practice/topic/transitions");
    fireEvent.click(screen.getByRole("button", { name: "Directions" }));
    fireEvent.click(opener()!);
    expect(screen.queryByRole("region", { name: "Directions" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Directions" }));
    expect(panel()).toBeNull();
  });
});

describe("the lesson's own page", () => {
  it("has the lesson, the way to its practice and the other lessons", () => {
    visit("/lessons/transitions");
    expect(screen.getByRole("heading", { level: 1, name: "How to solve Transitions" })).toBeInTheDocument();
    const main = screen.getByRole("main");
    expect(main).toHaveTextContent(LESSONS.transitions.trap);
    expect(within(main).getByRole("link", { name: "Practice Transitions" })).toHaveAttribute("href", "/practice/topic/transitions");
    const others = within(main).getByRole("region", { name: "More Reading and Writing lessons" });
    const links = within(others).getAllByRole("link").map((link) => link.getAttribute("href"));
    const rw = POOL_TOPICS.filter(({ section, slug }) => section === "rw" && slug !== "transitions");
    expect([...links].sort()).toEqual(rw.map(({ slug }) => `/lessons/${slug}`).sort());
    expect(loadTopicAnswers()).toEqual({});
  });

  it("keeps the answer to the example back until it is asked for", () => {
    visit("/lessons/percentages");
    const answer = screen.getByText("Show the answer").closest("details")!;
    expect(answer).not.toHaveAttribute("open");
    expect(answer).toHaveTextContent("$80");
  });

  it.each(Object.keys(LESSONS))("%s has no broken math and no stray dollar or TeX", (slug) => {
    visit(`/lessons/${slug}`);
    const main = screen.getByRole("main");
    expect(main.querySelector(".katex-error")).toBeNull();
    const plain = main.cloneNode(true) as HTMLElement;
    plain.querySelectorAll(".katex").forEach((math) => math.remove());
    expect(plain.textContent).not.toMatch(/\\|\$(?!\d)|[\^{}]/);
  });

  it("has a short name where the skill's own is very long", () => {
    visit("/lessons/inference-from-sample-statistics-and-margin-of-error");
    expect(screen.getByRole("heading", { level: 1, name: "How to solve Margin of error" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Practice Margin of error" })).toBeInTheDocument();
    for (const [title] of Object.values(LESSON_PAGES)) expect(title.length).toBeLessThanOrEqual(60);
  });

  it("draws prices as text and math as math", () => {
    visit("/lessons/percentages");
    expect(screen.getByRole("main").querySelector(".katex-error")).toBeNull();
    expect(screen.getByRole("main")).toHaveTextContent("Adding 25% back to $60 gives $75");
  });

  it("goes to Practice when there is no such lesson", () => {
    visit("/lessons/no-such-skill");
    expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument();
  });

  it("arrives with its own title and description", () => {
    const page = new DOMParser().parseFromString(prerenderPages(indexHtml)["lessons/words-in-context/index.html"], "text/html");
    expect(page.title).toBe("How to solve Words in Context on the SAT · Repset");
    expect(page.querySelector('meta[name="description"]')?.getAttribute("content")).toMatch(/^Words in Context on the digital SAT in about a minute/);
  });
});
