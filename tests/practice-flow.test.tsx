import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { getQuestionBank } from "../src/data/questions";
import { POOL_TOPICS } from "../src/data/pool";
import { computeStreak, loadActivity } from "../src/progress/activity";
import { loadDailyAttempts, pickDailyQuestion } from "../src/progress/daily";
import { addDays, toIsoDay } from "../src/progress/dates";
import { addMistakes, answerMistake, loadMistakes } from "../src/progress/mistakes";
import type { QuestionInfo } from "../src/data/schemas/question-schema";

afterEach(cleanup);

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

/** Answers a question the way a student would, correctly or with a wrong choice */
function answer(question: QuestionInfo, correct: boolean) {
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

    expect(screen.getByText("Incorrect.")).toBeInTheDocument();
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
    expect(screen.getByText("Correct.", { selector: "strong" })).toBeInTheDocument();
    cleanup();

    renderAt("/daily");
    expect(screen.getByText("Come back tomorrow for a new question")).toBeInTheDocument();
  });
});

describe("Practice by topic", () => {
  it("has each skill's lesson beside it: no page but another lesson led to one", () => {
    renderAt("/practice");
    for (const topic of POOL_TOPICS) {
      const lesson = screen.getByRole("link", { name: `Lesson: ${topic.skill}` });
      expect(lesson).toHaveAttribute("href", `/lessons/${topic.slug}`);
      expect(lesson).toHaveTextContent(/^Lesson$/);
      // A link of its own, beside the row: a link can't hold another
      expect(lesson.closest("li")).toBe(screen.getByRole("link", { name: new RegExp(`^Practice ${topic.skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(,|$)`) }).closest("li"));
    }
  });

  it("lists every pool topic on the Practice page", () => {
    renderAt("/practice");
    for (const topic of POOL_TOPICS) {
      expect(screen.getByRole("link", { name: `Practice ${topic.skill}` })).toHaveAttribute("href", `/practice/topic/${topic.slug}`);
    }
  });

  it("checks each answer, keeps misses for review and counts toward the streak", () => {
    const today = toIsoDay(new Date());
    const topic = POOL_TOPICS[0];
    const [first] = topic.questions;
    renderAt(`/practice/topic/${topic.slug}`);

    expect(screen.getByRole("button", { name: `Question 1 of ${topic.questions.length}` })).toBeInTheDocument();
    answer(first, false);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Incorrect.")).toBeInTheDocument();
    expect(screen.getByText("Added to your mistakes. It comes back in a day or two.")).toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1 });
    expect(computeStreak(loadActivity(), today).current).toBe(1);
  });

  it("sends an unknown topic back to Practice", () => {
    renderAt("/practice/topic/not-a-topic");
    expect(screen.getByRole("heading", { level: 1, name: "Practice" })).toBeInTheDocument();
  });
});

describe("Mistakes", () => {
  it("lists what is due and links to the review", () => {
    const today = toIsoDay(new Date());
    addMistakes([getQuestionBank("math").questions[0].id], today);
    renderAt("/mistakes");
    expect(screen.getByRole("heading", { level: 1, name: "Mistakes" })).toBeInTheDocument();
    expect(screen.getByText("1 due today")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review Math (1)" })).toHaveAttribute("href", "/mistakes/review?section=math");
  });

  it("offers a review for each section that has questions due", () => {
    const today = toIsoDay(new Date());
    addMistakes([getQuestionBank("math").questions[0].id, getQuestionBank("rw").questions[0].id, getQuestionBank("rw").questions[1].id], today);
    renderAt("/mistakes");
    expect(screen.getByRole("link", { name: "Review R&W (2)" })).toHaveAttribute("href", "/mistakes/review?section=rw");
    expect(screen.getByRole("link", { name: "Review Math (1)" })).toHaveAttribute("href", "/mistakes/review?section=math");
  });

  it("reviews only the chosen section", () => {
    const today = toIsoDay(new Date());
    const math = getQuestionBank("math").questions[0];
    const [rw, rw2] = getQuestionBank("rw").questions;
    addMistakes([math.id, rw.id, rw2.id], today);
    renderAt("/mistakes/review?section=rw");
    expect(screen.getByRole("button", { name: "Question 1 of 2" })).toBeInTheDocument();
    answer(rw, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(loadMistakes()[rw.id]).toMatchObject({ box: 2 });
    expect(loadMistakes()[math.id]).toMatchObject({ box: 1, dueOn: today });
  });

  it("lets you practice early without moving the step", () => {
    const today = toIsoDay(new Date());
    const question = getQuestionBank("math").questions[0];
    addMistakes([question.id], today);
    answerMistake(question.id, true, today);
    const before = loadMistakes()[question.id];

    renderAt("/mistakes");
    expect(screen.getByRole("link", { name: "Practice early" })).toHaveAttribute("href", "/mistakes/review?early=1");
    cleanup();

    renderAt("/mistakes/review?early=1");
    answer(question, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByText("Practice only. Its review schedule stays the same.")).toBeInTheDocument();
    expect(loadMistakes()[question.id]).toEqual(before);
  });

  it("opens a single mistake that is due for its review", () => {
    const today = toIsoDay(new Date());
    const [first, second] = getQuestionBank("math").questions;
    addMistakes([first.id, second.id], today);
    renderAt(`/mistakes/review?id=${second.id}`);
    expect(screen.queryByRole("button", { name: /^Question \d/ })).not.toBeInTheDocument();
    answer(second, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1, dueOn: today });
    expect(loadMistakes()[second.id]).toMatchObject({ box: 2 });
  });

  it("removes a mistake and puts it back with Undo", () => {
    const today = toIsoDay(new Date());
    const question = getQuestionBank("math").questions[0];
    addMistakes([question.id], today);
    renderAt("/mistakes");
    expect(screen.getByRole("link", { name: /Review this question/ })).toHaveAttribute("href", `/mistakes/review?id=${question.id}`);

    fireEvent.click(screen.getByRole("button", { name: /^Remove/ }));
    expect(loadMistakes()[question.id]).toBeUndefined();
    expect(screen.getByText("Removed")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Undo/ }));
    expect(loadMistakes()[question.id]).toMatchObject({ box: 1, dueOn: today });
  });

  it("moves a question up a step after a correct review", () => {
    const today = toIsoDay(new Date());
    const question = getQuestionBank("math").questions[0];
    addMistakes([question.id], today);
    renderAt("/mistakes/review");

    answer(question, true);
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(screen.getByText("Correct.", { selector: "strong" })).toBeInTheDocument();
    expect(loadMistakes()[question.id]).toMatchObject({ box: 2, dueOn: addDays(today, 3) });
  });

  it("marks the right choice and the wrong pick once checked", () => {
    const today = toIsoDay(new Date());
    const question = getQuestionBank("rw").questions[0];
    if (question.type !== "mcq") throw new Error("expected a multiple-choice question");
    addMistakes([question.id], today);
    renderAt("/mistakes/review");

    answer(question, false);
    expect(screen.queryByText("Correct answer")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    const radios = screen.getAllByRole("radio");
    const picked = question.correctAnswer === "A" ? "B" : "A";
    expect(radios["ABCD".indexOf(question.correctAnswer)]).toHaveTextContent("Correct answer");
    expect(radios["ABCD".indexOf(picked)]).toHaveTextContent("Your answer");
    expect(screen.getByText(`You chose ${picked}. The correct answer is ${question.correctAnswer}.`)).toBeInTheDocument();
  });

  it("moves on without checking and grades the rest when the set ends", () => {
    const today = toIsoDay(new Date());
    const [first, second] = getQuestionBank("math").questions;
    addMistakes([first.id, second.id], today);
    renderAt("/mistakes/review");

    expect(screen.getByRole("button", { name: "Question 1 of 2" })).toBeInTheDocument();
    answer(first, false);
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));

    // Not checked: no verdict, and the queue waits for the end of the set
    expect(screen.getByRole("button", { name: "Question 2 of 2" })).toBeInTheDocument();
    expect(screen.queryByText("Incorrect.")).not.toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1, dueOn: today });

    answer(second, true);
    fireEvent.click(screen.getByRole("button", { name: /Finish review/ }));

    expect(screen.getByRole("heading", { level: 1, name: "1 of 2 right" })).toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1, dueOn: addDays(today, 1) });
    expect(loadMistakes()[second.id]).toMatchObject({ box: 2 });
  });

  it("goes back to an earlier question with its answer kept", () => {
    const today = toIsoDay(new Date());
    const [first, second] = getQuestionBank("rw").questions;
    addMistakes([first.id, second.id], today);
    renderAt("/mistakes/review");

    answer(first, true);
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    fireEvent.click(screen.getByRole("button", { name: /Back/ }));
    if (first.type !== "mcq") throw new Error("expected a multiple-choice question");
    expect(screen.getAllByRole("radio")["ABCD".indexOf(first.correctAnswer)]).toHaveAttribute("aria-checked", "true");
  });

  it("leaves a skipped question in the queue as it was", () => {
    const today = toIsoDay(new Date());
    const [first, second] = getQuestionBank("math").questions;
    addMistakes([first.id, second.id], today);
    renderAt("/mistakes/review");

    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    answer(second, true);
    fireEvent.click(screen.getByRole("button", { name: /Finish review/ }));

    expect(screen.getByRole("button", { name: "Question 1, Not done" })).toBeInTheDocument();
    expect(loadMistakes()[first.id]).toMatchObject({ box: 1, dueOn: today });
  });

  it("says so when nothing is due", () => {
    renderAt("/mistakes/review");
    expect(screen.getByText("Nothing due. Nice work.")).toBeInTheDocument();
  });
});
