import { afterEach, beforeEach, describe, expect, it } from "vitest";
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
afterEach(cleanup);

// A skill's page showed one question and no other word about the skill: nothing to tell a visitor, or a search engine, what the page is
describe("the skill's own lines under its question", () => {
  it("say how many questions there are at each level, and what they ask", () => {
    visit();
    const count = (level: string) => topic.questions.filter((q) => q.difficulty === level).length;
    expect(about()).toHaveTextContent(
      `${topic.questions.length} original questions: ${count("easy")} easy, ${count("medium")} medium, ${count("hard")} hard.`,
    );
    expect(about()).toHaveTextContent(LESSONS.circles.ask);
    expect(within(about()).getByRole("heading", { level: 2, name: "About Circles on the SAT" })).toBeInTheDocument();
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

  it("stay under every question of the skill, after the explanation", () => {
    visit();
    fireEvent.click(screen.getAllByRole("radio")[0]);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    const explanation = screen.getByRole("group", { name: "Explanation" });
    expect(explanation.compareDocumentPosition(about()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("heading", { level: 2, name: "Question 2" })).toBeInTheDocument();
    expect(about()).toBeInTheDocument();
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
