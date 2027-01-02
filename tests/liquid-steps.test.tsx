import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { RandomPiles } from "../src/components/home/RandomPiles";
import { LessonPage } from "../src/pages/LessonPage";
import { MistakesPage } from "../src/pages/MistakesPage";
import { PracticePage } from "../src/pages/PracticePage";
import { ProgressPage } from "../src/pages/ProgressPage";
import { TodayPage } from "../src/pages/TodayPage";
import { findPoolTopic } from "../src/data/pool";
import { recordActivity } from "../src/progress/activity";
import { addDays } from "../src/progress/dates";
import { addMistakes } from "../src/progress/mistakes";
import { poolOf } from "../src/progress/random-practice";
import { tomorrowText } from "../src/progress/tomorrow";
import { MISTAKES_STORAGE_KEY, TOPIC_ANSWERS_STORAGE_KEY } from "../src/storage/storage-schema";
import { saveCompletedRun, saveTestDate } from "../src/storage/storage-service";
import { knowEveryWord } from "./know-every-word";
import { FULL_TOPICS } from "./full-topics";
import { validRun } from "./sync-helpers";

const TODAY = "2027-01-14";
const NOW = new Date(2027, 0, 14, 12);
const css = readFileSync("src/styles/app.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const show = (element: React.ReactNode, at = "/", path = "*") =>
  render(<RouterProvider router={createMemoryRouter([{ path, element }], { initialEntries: [at] })} />);
/** Answers to these questions, given on earlier days */
const answered = (ids: string[], answer = "A") =>
  localStorage.setItem(
    TOPIC_ANSWERS_STORAGE_KEY,
    JSON.stringify(Object.fromEntries(ids.map((id, i) => [id, { answer, checked: true, seconds: 20, at: NOW.getTime() - 5 * 86_400_000 + i }]))),
  );
const fill = (box: Element) => Number(box.querySelector<HTMLElement>(".a-liquid")!.style.getPropertyValue("--fill"));
const ids = (slug: string, count: number) => findPoolTopic(slug)!.questions.slice(0, count).map(({ id }) => id);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("the random piles", () => {
  it("fill as the questions of their section are done", () => {
    show(<RandomPiles />);
    const [rw, math] = screen.getAllByRole("link");
    expect(fill(rw)).toBeCloseTo(0.1);
    cleanup();
    const all = poolOf("rw").map(({ id }) => id);
    answered(all.slice(0, Math.round(all.length / 2)));
    show(<RandomPiles />);
    expect(fill(screen.getAllByRole("link")[0])).toBeCloseTo(0.1 + 0.98 / 2, 2);
    expect(fill(screen.getAllByRole("link")[1])).toBe(fill(math));
  });
});

describe("a lesson", () => {
  const lesson = () => show(<LessonPage />, "/lessons/circles", "/lessons/:slug");

  it("says how many of its questions you get right", () => {
    const questions = FULL_TOPICS.find(({ slug }) => slug === "circles")!.questions.slice(0, 4);
    const right = (q: (typeof questions)[number]) =>
      q.type === "mcq" ? q.correctAnswer : String(q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);
    localStorage.setItem(
      TOPIC_ANSWERS_STORAGE_KEY,
      JSON.stringify(Object.fromEntries(questions.map((q, i) => [q.id, { answer: i < 3 ? right(q) : q.type === "mcq" ? "ABCD".replace(q.correctAnswer, "")[0] : "98761", checked: true, seconds: 20, at: NOW.getTime() - 1000 + i }]))),
    );
    const { container } = lesson();
    expect(screen.getByText("You get 75% of these right (3 of 4)")).toBeInTheDocument();
    expect(container.querySelector(".a-foot .a-liquid")).not.toBeNull();
  });

  it("says nothing while there are too few answers to tell", () => {
    answered(ids("circles", 2));
    const { container } = lesson();
    expect(screen.queryByText(/You get/)).toBeNull();
    expect(container.querySelector(".a-liquid")).toBeNull();
  });
});

describe("the day after", () => {
  it("is told by what comes back", () => {
    knowEveryWord();
    expect(tomorrowText(NOW)).toBe("A new question is waiting.");
    addMistakes(ids("circles", 1), TODAY, addDays(TODAY, 1));
    expect(tomorrowText(NOW)).toBe("1 mistake comes back.");
    addMistakes(ids("circles", 4), TODAY, addDays(TODAY, 1));
    expect(tomorrowText(NOW)).toBe("4 mistakes come back.");
  });

  it("counts the words too, but not on the day before the SAT, when nothing new is asked", () => {
    expect(tomorrowText(NOW)).toMatch(/^\d+ words are waiting\.$/);
    addMistakes(ids("circles", 4), TODAY, addDays(TODAY, 1));
    expect(tomorrowText(NOW)).toMatch(/^4 mistakes come back, and \d+ words are waiting\.$/);
    saveTestDate(addDays(TODAY, 2));
    expect(tomorrowText(NOW)).toBe("4 mistakes come back.");
  });
});

describe("Today", () => {
  const foot = (container: HTMLElement) => container.querySelector(".a-today > .a-foot")!;
  const start = () => {
    recordActivity(addDays(TODAY, -1), 12);
    recordActivity(addDays(TODAY, -2), 12);
    knowEveryWord();
  };

  it("has the water low, and nothing about tomorrow, while the day isn't done", () => {
    start();
    const { container } = show(<TodayPage />, "/app");
    expect(screen.queryByRole("region", { name: "Tomorrow" })).toBeNull();
    expect(fill(foot(container))).toBeLessThan(0.6);
    expect(screen.getByRole("region", { name: "Last test" })).toBeInTheDocument();
  });
});

describe("two lists side by side", () => {
  const twoWide = () =>
    [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, list, body]) => list.includes(".m-list") && body.includes("repeat(2")).map(([, list]) => list.trim());

  it("are for the mistakes, which have the whole page, and not for the tests beside the calendar", () => {
    addMistakes(ids("circles", 3), TODAY);
    const mistakes = show(<MistakesPage />, "/mistakes").container.querySelector(".m-list")!;
    expect(twoWide().some((selector) => mistakes.matches(selector))).toBe(true);
    cleanup();
    saveCompletedRun(validRun("one", NOW.getTime() - 86_400_000));
    const tests = show(<ProgressPage />, "/progress").container.querySelector(".m-list")!;
    expect(twoWide().some((selector) => tests.matches(selector))).toBe(false);
  });
});

describe("the swell under the green", () => {
  it("leaves the tabs of Practice alone, or they would no longer stay on screen", () => {
    const tabs = show(<PracticePage />, "/practice").container.querySelector(".pr-tabs")!;
    const placed = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, list, body]) => /position:\s*relative/.test(body) && !list.includes("::") && !list.includes("@") && tabs.matches(list.trim()));
    expect(placed.map(([, list]) => list.trim())).toEqual([]);
  });
});

describe("a button that fills", () => {
  it("is the main one only, and never one that can't be pressed", () => {
    const rising = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, list, body]) => /a-btn.*::before/.test(list) && /translateY\(0\)/.test(body)).map(([, list]) => list.trim());
    expect(rising).toHaveLength(2);
    for (const one of rising) expect(one).toMatch(/^\.a-btn-primary:not\(:disabled, \[aria-disabled="true"\]\):(hover|active)::before$/);
  });
});
