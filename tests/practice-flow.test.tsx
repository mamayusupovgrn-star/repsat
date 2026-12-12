import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { POOL_TOPICS } from "../src/data/pool";
import { computeStreak, loadActivity } from "../src/progress/activity";
import { loadDailyAttempts, pickDailyQuestion } from "../src/progress/daily";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, loadMistakes } from "../src/progress/mistakes";
import type { Question } from "../src/data/schemas/question-schema";

afterEach(cleanup);

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

/** Answers a question the way a student would, correctly or with a wrong choice */
function answer(question: Question, correct: boolean) {
  if (question.type === "mcq") {
    const choice = correct ? question.correctAnswer : question.correctAnswer === "A" ? "B" : "A";
    fireEvent.click(screen.getAllByRole("radio")["ABCD".indexOf(choice)]);
  } else {
    const value = correct ? question.acceptedAnswers.displayAnswer.split(" ")[0] : "999";
    fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  }
}

describe("Daily question", () => {
  it("checks the answer, shows the explanation and counts toward the streak", () => {
    const today = toIsoDay(new Date());
    const question = pickDailyQuestion(today);
    renderAt("/daily");

    expect(screen.getByRole("button", { name: "Check" })).toBeDisabled();
    answer(question, false);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Not quite")).toBeInTheDocument();
    expect(screen.getByText("Explanation")).toBeInTheDocument();
    expect(loadDailyAttempts()[today]).toMatchObject({ questionId: question.id, correct: false });
    expect(computeStreak(loadActivity(), today).current).toBe(1);
    expect(loadMistakes()[question.id]).toMatchObject({ box: 1 });
  });

  it("shows the saved result once today's question is answered", () => {
    const today = toIsoDay(new Date());
    renderAt("/daily");
    answer(pickDailyQuestion(today), true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByText("Correct")).toBeInTheDocument();
    cleanup();

    renderAt("/daily");
    expect(screen.getByText("Come back tomorrow for a new question")).toBeInTheDocument();
  });
});

describe("Practice by topic", () => {
  it("lists every pool topic on the Practice page", () => {
    renderAt("/practice");
    for (const topic of POOL_TOPICS) {
      expect(screen.getByRole("link", { name: `Practice ${topic.skill}` })).toHaveAttribute(
        "href",
        `/practice/topic/${topic.slug}`,
      );
    }
  });

  it("checks each answer, keeps misses for review and counts toward the streak", () => {
    const today = toIsoDay(new Date());
    const topic = POOL_TOPICS[0];
    const [first] = topic.questions;
    renderAt(`/practice/topic/${topic.slug}`);

    expect(screen.getByText(`1 of ${topic.questions.length}`)).toBeInTheDocument();
    answer(first, false);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Not quite")).toBeInTheDocument();
    expect(screen.getByText("Added to your mistakes for another try.")).toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1 });
    expect(computeStreak(loadActivity(), today).current).toBe(1);
  });

  it("sends an unknown topic back to Practice", () => {
    renderAt("/practice/topic/not-a-topic");
    expect(screen.getByRole("heading", { level: 1, name: "Choose a Practice Run" })).toBeInTheDocument();
  });
});

describe("Mistakes", () => {
  it("lists what is due and links to the review", () => {
    const today = toIsoDay(new Date());
    addMistakes([getQuestionBank("math").questions[0].id], today);
    renderAt("/mistakes");
    expect(screen.getByRole("heading", { level: 1, name: "Mistakes" })).toBeInTheDocument();
    expect(screen.getByText("1 due today")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start review" })).toHaveAttribute("href", "/mistakes/review");
  });

  it("moves a question up a step after a correct review", () => {
    const today = toIsoDay(new Date());
    const question = getQuestionBank("math").questions[0];
    addMistakes([question.id], today);
    renderAt("/mistakes/review");

    answer(question, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Correct")).toBeInTheDocument();
    expect(loadMistakes()[question.id]).toMatchObject({ box: 2, dueOn: addDays(today, 3) });
  });

  it("counts the question on screen, not the answers checked", () => {
    const today = toIsoDay(new Date());
    const [first, second] = getQuestionBank("math").questions;
    addMistakes([first.id, second.id], today);
    renderAt("/mistakes/review");

    answer(first, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByText("1 of 2")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByText("2 of 2")).toBeInTheDocument();
  });

  it("says so when nothing is due", () => {
    renderAt("/mistakes/review");
    expect(screen.getByText("Nothing due. Nice work.")).toBeInTheDocument();
  });
});
