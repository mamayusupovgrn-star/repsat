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

beforeEach(() => {
  localStorage.clear();
  // Ten circles questions: four right, six wrong
  saveTopicAnswers(
    Object.fromEntries(questions.slice(0, 10).map((q, i) => [q.id, { answer: i < 4 ? right(q) : "987", checked: true, seconds: 5 }])),
  );
  addMistakes(questions.slice(4, 10).map(({ id }) => id), "2026-12-01");
});
afterEach(cleanup);

describe("a topic's percentage", () => {
  it("stays what it was on the first tries when mistakes are reviewed, right or wrong", () => {
    const [a, b, c] = questions.slice(4, 7).map(({ id }) => id);
    for (const day of ["2026-12-02", "2026-12-05", "2026-12-12"]) answerMistake(a, true, day); // learned
    answerMistake(b, true, "2026-12-02");
    answerMistake(c, false, "2026-12-02");

    visit("/progress");
    expect(screen.getByRole("link", { name: "Geometry and Trigonometry 40% 4 of 10 right" })).toBeInTheDocument();
    visit("/practice");
    expect(screen.getByText("40% right")).toBeInTheDocument();
    visit("/app");
    expect(screen.getByText("Needs work · 4 of 10 right")).toBeInTheDocument();
  });

  it("counts the daily questions, which are new ones", () => {
    const q = questions[20];
    saveDailyAttempt("2026-12-03", { questionId: q.id, answer: right(q), correct: true });
    visit("/progress");
    expect(screen.getByRole("link", { name: "Geometry and Trigonometry 45% 5 of 11 right" })).toBeInTheDocument();
  });
});
