import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic } from "../src/data/pool";
import { saveDailyAttempt } from "../src/progress/daily";
import { addMistakes, answerMistake } from "../src/progress/mistakes";
import { saveTopicAnswers } from "../src/progress/topic-answers";

const questions = findPoolTopic("circles")!.questions;
const right = (q: (typeof questions)[number]) =>
  "correctAnswer" in q ? q.correctAnswer : (q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);

function visit(path: string) {
  cleanup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

const geometry = () => screen.getByRole("link", { name: "Geometry and Trigonometry" }).closest("tr");

beforeEach(() => {
  localStorage.clear();
  // Ten circles questions: four right, six wrong
  saveTopicAnswers(
    Object.fromEntries(questions.slice(0, 10).map((q, i) => [q.id, { answer: i < 4 ? right(q) : "987", checked: true, seconds: 5 }])),
  );
  addMistakes(questions.slice(4, 10).map(({ id }) => id), "2026-12-01");
});
afterEach(cleanup);

describe("a skill's percentage in Practice", () => {
  const skill = (name: RegExp) => screen.getByRole("link", { name });
  const wrong = (slug: string, of: number) =>
    saveTopicAnswers(Object.fromEntries(findPoolTopic(slug)!.questions.slice(0, of).map((q) => [q.id, { answer: "987", checked: true, seconds: 5 }])));

  it("stands beside its name as a bar, from three answers on, with the tests and daily questions counted", () => {
    wrong("area-and-volume", 2);
    const q = questions[20];
    saveDailyAttempt("2026-12-03", { questionId: q.id, answer: right(q), correct: true });
    visit("/practice");
    const circles = skill(/^Practice Circles/);
    expect(circles).toHaveTextContent(`10 of ${questions.length} done`);
    expect(circles).toHaveTextContent(/45%$/); // 5 of 11
    expect(circles.querySelector(".a-bar > span")).toHaveStyle({ "--pct": "45%" });
    expect(circles).toHaveAccessibleName(`Practice Circles, 10 of ${questions.length} done, 45% right`);
    // Two answers say little: no bar yet
    expect(skill(/^Practice Area and volume/)).toHaveTextContent("0 of 2 right");
    expect(skill(/^Practice Area and volume/).querySelector(".a-bar")).toBeNull();
    // Never tried: nothing to say
    expect(skill(/^Practice Percentages$/)).not.toHaveTextContent("right");
  });

  it("waits until an answer is checked, and leaves mistake reviews out", () => {
    const [q] = findPoolTopic("percentages")!.questions;
    saveTopicAnswers({ [q.id]: { answer: right(q), checked: false, seconds: 5 } });
    answerMistake(questions[4].id, true, "2026-12-02");
    visit("/practice");
    expect(skill(/^Practice Percentages/)).not.toHaveTextContent("right");
    expect(skill(/^Practice Circles/)).toHaveAccessibleName(/, 40% right$/);
  });
});

describe("a topic's percentage", () => {
  it("stays what it was on the first tries when mistakes are reviewed, right or wrong", () => {
    const [a, b, c] = questions.slice(4, 7).map(({ id }) => id);
    for (const day of ["2026-12-02", "2026-12-05", "2026-12-12"]) answerMistake(a, true, day); // learned
    answerMistake(b, true, "2026-12-02");
    answerMistake(c, false, "2026-12-02");

    visit("/progress");
    expect(geometry()).toHaveTextContent("4 of 10 right");
    visit("/practice");
    expect(screen.getByRole("heading", { level: 3, name: "Geometry and Trigonometry" }).parentElement).toHaveTextContent("40% right");
    visit("/app");
    expect(screen.getByRole("link", { name: /, 40%, 4 of 10 right$/ })).toBeInTheDocument();
  });

  it("counts the daily questions, which are new ones", () => {
    const q = questions[20];
    saveDailyAttempt("2026-12-03", { questionId: q.id, answer: right(q), correct: true });
    visit("/progress");
    expect(geometry()).toHaveTextContent("5 of 11 right");
  });
});
