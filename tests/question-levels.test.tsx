import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic } from "../src/data/pool";
import { startedTopics } from "../src/progress/started-topics";
import { loadTopicAnswers, saveTopicAnswers } from "../src/progress/topic-answers";

const { questions } = findPoolTopic("boundaries")!;
const of = (level: string) => questions.flatMap((q, i) => (q.difficulty === level ? [i + 1] : []));
const EASY = of("easy");
const MEDIUM = of("medium");
const HARD = of("hard");

function visit(path = "/practice/topic/boundaries") {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}
const click = (element: HTMLElement) => fireEvent.click(element);
const pill = () => screen.getByRole("button", { name: /^Question \d+ of \d+$/ });
const at = () => Number(/\d+/.exec(pill().getAttribute("aria-label")!)![0]);
const list = () => screen.getByRole("dialog", { name: "Questions" });
const open = () => (click(pill()), list());
const tab = (name: RegExp) => within(list()).getByRole("button", { name });
const numbers = () => within(list()).getAllByRole("button", { name: /^Question \d+,/ }).map((b) => Number(/\d+/.exec(b.getAttribute("aria-label")!)![0]));
const random = (level: string) => within(list()).getByRole("button", { name: `Random ${level} question` });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const give = (...given: number[]) =>
  saveTopicAnswers(Object.fromEntries(given.map((n) => [questions[n - 1].id, { answer: "A", checked: true, seconds: 5 }])));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("the list of a skill's questions, by difficulty", () => {
  it("opens on the level of the question the student is at, with the numbers they know", () => {
    visit();
    open();
    expect(tab(/^Easy/)).toHaveAttribute("aria-pressed", "true");
    expect(tab(/^Hard/)).toHaveTextContent(`Hard ${HARD.length}`);
    expect(numbers()).toEqual(EASY);
    click(tab(/^Hard/));
    expect(numbers()).toEqual(HARD);
    click(within(list()).getByRole("button", { name: new RegExp(`^Question ${HARD[2]},`) }));
    expect(at()).toBe(HARD[2]);
    open();
    expect(tab(/^Hard/)).toHaveAttribute("aria-pressed", "true");
  });

  it("starts from the student's own level each time it opens", () => {
    visit();
    open();
    click(tab(/^Hard/));
    click(within(list()).getByRole("button", { name: "Close question list" }));
    open();
    expect(numbers()).toEqual(EASY);
  });

  it("counts what is right, left and marked in that level", () => {
    give(1, 2, MEDIUM[0]);
    visit();
    open();
    click(tab(/^Easy/));
    expect(list()).toHaveTextContent(`Not answered ${EASY.length - 2}`);
    click(tab(/^Hard/));
    expect(list()).toHaveTextContent(`Not answered ${HARD.length}`);
  });

  it("shows on its tab that a level has a marked question", () => {
    visit();
    click(button(/Mark for Review/));
    open();
    click(tab(/^Hard/));
    expect(tab(/^Easy/)).toHaveAccessibleName(/marked for review/);
    expect(tab(/^Medium/)).not.toHaveAccessibleName(/marked/);
  });

  it("is one plain list where the test shows no difficulty", () => {
    visit("/run/rw?mode=practice");
    const start = screen.queryByRole("button", { name: /Start|Begin/ });
    if (start) click(start);
    const opener = screen.queryByRole("button", { name: /^Question \d+ of/ });
    if (opener) click(opener);
    expect(screen.queryByRole("button", { name: /^Random/ })).toBeNull();
    expect(screen.queryByRole("group", { name: "Difficulty" })).toBeNull();
  });
});

describe("a random question", () => {
  it("comes from the level that is shown and is one not answered yet", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(1000);
    give(...HARD.slice(0, -1));
    vi.setSystemTime(2000);
    give(1);
    visit();
    expect(at()).toBe(2);
    open();
    click(tab(/^Hard/));
    click(random("hard"));
    expect(at()).toBe(HARD.at(-1));
    expect(screen.queryByRole("dialog", { name: "Questions" })).toBeNull();
    expect(pill()).toHaveFocus();
  });

  it("is followed by more of the same level, none of them twice, and Back goes back through them", () => {
    visit();
    open();
    click(tab(/^Medium/));
    click(random("medium"));
    const seen = [at()];
    for (let i = 0; i < 8; i++) {
      click(button("Next random question"));
      seen.push(at());
    }
    expect(new Set(seen).size).toBe(9);
    for (const n of seen) expect(MEDIUM).toContain(n);
    for (const n of seen.slice(0, -1).reverse()) {
      click(button("Back"));
      expect(at()).toBe(n);
    }
    click(button("Back"));
    expect(at()).toBe(1);
    expect(button("Next")).toBeInTheDocument();
  });

  it("is really random", () => {
    const first = [0, 0.5, 0.999].map((value) => {
      vi.spyOn(Math, "random").mockReturnValue(value);
      localStorage.clear();
      visit();
      open();
      click(tab(/^Hard/));
      click(random("hard"));
      return at();
    });
    expect(first).toEqual([HARD[0], HARD[HARD.length / 2], HARD.at(-1)]);
  });

  it("stops when a number is chosen: Next is the next number again", () => {
    visit();
    open();
    click(random("easy"));
    open();
    click(within(list()).getByRole("button", { name: /^Question 5,/ }));
    click(button("Next"));
    expect(at()).toBe(6);
  });

  it("leads to the results when the level has no more", () => {
    give(...EASY.slice(0, -2));
    visit();
    expect(at()).toBe(EASY.at(-2));
    open();
    click(random("easy"));
    expect(at()).toBe(EASY.at(-1));
    click(screen.getAllByRole("radio")[0]);
    click(button("Next random question"));
    expect(at()).toBe(EASY.at(-2));
    click(screen.getAllByRole("radio")[0]);
    click(within(screen.getByRole("contentinfo")).getByRole("button", { name: "See results" }));
    expect(screen.getByRole("heading", { level: 1, name: new RegExp(`of ${EASY.length} `) })).toBeInTheDocument();
  });

  it("can't be asked for when every question of the level is answered", () => {
    give(...EASY);
    visit();
    open();
    click(tab(/^Easy/));
    expect(random("easy")).toBeDisabled();
    click(tab(/^Hard/));
    expect(random("hard")).toBeEnabled();
  });
});

describe("where a skill goes on", () => {
  it("is after the latest answer, not after the highest number", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(1000);
    give(HARD[4]);
    vi.setSystemTime(2000);
    give(1, 2, 3);
    expect(startedTopics(loadTopicAnswers())[0].next).toBe(3);
    visit();
    expect(at()).toBe(4);
    visit("/practice/topic/boundaries?view=results");
    const go = await screen.findByRole("button", { name: "Keep going from 4" });
    await act(async () => click(go));
    await waitFor(() => expect(at()).toBe(4));
  });

  it("is the first one left out when nothing is left after it", () => {
    give(1, HARD.at(-1)!);
    visit();
    expect(at()).toBe(2);
  });
});
