import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { LESSONS } from "../src/data/lessons";
import { saveTopicAnswers } from "../src/progress/topic-answers";
import { FULL_TOPICS } from "./full-topics";

const topic = FULL_TOPICS.find((t) => t.slug === "circles")!;
const visit = (path = "/practice/topic/circles") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const about = () => screen.getByRole("region", { name: "About Circles on the SAT" });

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// A skill's page showed one question and no other word about the skill: nothing to tell a visitor, or a search engine, what the page is
describe("the skill's own lines on its practice page", () => {
  it("say how many questions there are at each level, and what they ask", () => {
    visit();
    const count = (level: string) => topic.questions.filter((q) => q.difficulty === level).length;
    expect(about()).toHaveTextContent(
      `${topic.questions.length} original questions: ${count("easy")} easy, ${count("medium")} medium, ${count("hard")} hard.`,
    );
    expect(about()).toHaveTextContent(LESSONS.circles.ask);
    expect(within(about()).getByRole("heading", { level: 2, name: "About Circles on the SAT" })).toBeInTheDocument();
  });

  it("are behind one button in the top bar, so the question's own space is as it was", () => {
    // Under the answers, even folded to one line, they made some questions scroll that used to fit a laptop
    visit();
    const bar = screen.getByRole("banner");
    expect(bar).toContainElement(about());
    expect(screen.getByRole("main").querySelector(".a-about, details")).toBeNull();
    const fold = about().querySelector("details")!;
    expect(fold.open).toBe(false);
    expect([...about().children]).toEqual([fold]);
    expect([...fold.children].map((child) => child.tagName)).toEqual(["SUMMARY", "DIV"]);
    // Beside the bar's other two, and short enough for the bar: the skill's name is for screen readers
    const help = within(bar).getByRole("button", { name: "How to solve" }).parentElement!;
    expect(help).toContainElement(about());
    expect(fold.querySelector("summary")!.textContent).toBe("About Circles on the SAT");
    expect(fold.querySelector("summary .sr-only")!.textContent).toBe("Circles on the SAT");
  });

  it("stay closed from one question to the next, and close when the student goes back to the question", () => {
    visit();
    const fold = about().querySelector("details")!;
    fold.open = true;
    fireEvent.pointerDown(screen.getAllByRole("radio")[0]);
    expect(fold.open).toBe(false);
    fold.open = true;
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(fold.open).toBe(false);
    // A press inside it is not a press on the question
    fold.open = true;
    fireEvent.pointerDown(within(about()).getByRole("link", { name: "Read the 1-minute lesson" }));
    expect(fold.open).toBe(true);
    fold.open = false;
    fireEvent.click(screen.getAllByRole("radio")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(about().querySelector("details")!.open).toBe(false);
  });

  it("are one line after the answers on a phone, whose top bar has no room for a third button", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(max-width: 760px)" }));
    visit();
    expect(screen.getByRole("banner")).not.toContainElement(about());
    expect(screen.getByRole("main")).toContainElement(about());
    const fold = about().querySelector("details")!;
    expect(fold.open).toBe(false);
    // The whole name here: there is room, and "About" alone under a question says little
    expect(fold.querySelector("summary .sr-only")).toBeNull();
    expect(fold.querySelector("summary")!.textContent).toBe("About Circles on the SAT");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    const explanation = screen.getByRole("group", { name: "Explanation" });
    expect(explanation.compareDocumentPosition(about()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // On a phone it is part of the page, and a press elsewhere leaves it as the student set it
    fold.open = true;
    fireEvent.pointerDown(explanation);
    expect(fold.open).toBe(true);
  });

  it("lead to the skill's lesson, to the skills beside it and to all of them", () => {
    visit();
    const link = (name: string | RegExp) => within(about()).getByRole("link", { name });
    expect(link("Read the 1-minute lesson")).toHaveAttribute("href", "/lessons/circles");
    const beside = FULL_TOPICS.filter((t) => t.domain === topic.domain && t !== topic);
    expect(beside.length).toBeGreaterThan(0);
    for (const one of beside) expect(within(about()).getByRole("link", { name: new RegExp(`^${one.skill.slice(0, 12)}`) })).toHaveAttribute("href", `/practice/topic/${one.slug}`);
    expect(link("All 29 skills")).toHaveAttribute("href", "/practice");
    // Never the page's own skill
    expect(within(about()).queryByRole("link", { name: "Circles" })).toBeNull();
  });

  it("belong to practice, not to the results or to going over misses", () => {
    const [first] = topic.questions;
    const wrong = "ABCD"[("ABCD".indexOf((first as { correctAnswer: string }).correctAnswer) + 1) % 4];
    saveTopicAnswers({ [first.id]: { answer: wrong, checked: true, seconds: 20 } });
    visit("/practice/topic/circles?view=results");
    expect(screen.queryByRole("region", { name: "About Circles on the SAT" })).toBeNull();
    cleanup();
    visit("/practice/topic/circles?view=fix");
    expect(screen.getAllByRole("radio").length).toBeGreaterThan(0);
    expect(screen.queryByRole("region", { name: "About Circles on the SAT" })).toBeNull();
  });
});
