import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { FULL_TOPICS } from "./full-topics";
import type { Question } from "../src/data/schemas/question-schema";

const mathTopic = FULL_TOPICS.find((topic) => topic.section === "math")!;
const math = mathTopic.questions.filter((q) => q.type === "mcq" && !q.assets?.length).slice(0, 3);
const paired = FULL_TOPICS.find((topic) => topic.slug === "cross-text-connections")!.questions.slice(0, 3);

function practise(questions: Question[]) {
  render(
    <MemoryRouter>
      <PracticePlayer title="Skill" questions={questions} finishLabel="See results" onExit={() => {}} onResult={() => {}} />
    </MemoryRouter>,
  );
}

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const choose = (question: Question, right: boolean) => {
  const correct = "ABCD".indexOf((question as { correctAnswer: string }).correctAnswer);
  fireEvent.click(screen.getAllByRole("radio")[right ? correct : (correct + 1) % 4]);
};
const list = () => screen.getByRole("dialog", { name: "Questions" });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("practice in the real test's layout", () => {
  it("keeps the questions in a list that opens from the question number", () => {
    practise(math);
    expect(screen.queryByRole("button", { name: /^Question 2/ })).not.toBeInTheDocument();
    press("Question 1 of 3");
    expect(within(list()).getAllByRole("button", { name: /^Question \d/ })).toHaveLength(3);
    fireEvent.click(within(list()).getByRole("button", { name: "Question 3, Unanswered" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 3 of 3" })).toHaveFocus();
    expect(screen.getByRole("heading", { level: 1, name: "Question 3" })).toBeInTheDocument();
  });

  it("shows in the list what was right, wrong, answered and marked", () => {
    practise(math);
    choose(math[0], true);
    press("Check");
    press("Next");
    choose(math[1], false);
    press("Check");
    press("Mark for Review");
    expect(screen.getByRole("button", { name: "Mark for Review" })).toHaveAttribute("aria-pressed", "true");
    press("Next");
    choose(math[2], true);
    press("Question 3 of 3");
    expect(within(list()).getByRole("button", { name: "Question 1, Correct" })).toBeInTheDocument();
    expect(within(list()).getByRole("button", { name: "Question 2, Incorrect, Marked for review" })).toBeInTheDocument();
    expect(within(list()).getByRole("button", { name: "Question 3, Answered, Current" })).toBeInTheDocument();
  });

  it("can end the set early from the list", () => {
    practise(math);
    choose(math[0], true);
    press("Question 1 of 3");
    fireEvent.click(within(list()).getByRole("button", { name: "See results" }));
    expect(screen.getByRole("heading", { level: 1, name: "1 of 1 right so far, 2 questions left" })).toBeInTheDocument();
  });

  it("has no list for a single question", () => {
    practise(math.slice(0, 1));
    expect(screen.queryByRole("button", { name: /^Question \d/ })).not.toBeInTheDocument();
  });

  it("hides the clock and brings it back", () => {
    practise(math);
    expect(screen.getByLabelText("Time on this question")).toHaveTextContent("0:00");
    press("Hide clock");
    expect(screen.queryByLabelText("Time on this question")).not.toBeInTheDocument();
    press("Show clock");
    expect(screen.getByLabelText("Time on this question")).toBeInTheDocument();
  });

  it("opens the directions and closes them with Escape", () => {
    practise(paired);
    press("Directions");
    expect(screen.getByRole("region", { name: "Directions" })).toHaveTextContent("Select words in the passage to highlight them");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("region", { name: "Directions" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Directions" })).toHaveFocus();
  });

  it("offers the reference sheet in Math only", () => {
    practise([math[0], paired[0]]);
    press("Reference");
    expect(screen.getByText("Math Reference Sheet")).toBeInTheDocument();
    press("Next");
    expect(screen.queryByRole("button", { name: "Reference" })).not.toBeInTheDocument();
    expect(screen.queryByText("Math Reference Sheet")).not.toBeInTheDocument();
  });

  it("splits the screen for a passage, with a divider that moves", () => {
    practise([paired[0], math[0]]);
    const divider = screen.getByRole("separator");
    fireEvent.keyDown(divider, { key: "ArrowRight" });
    expect(divider).toHaveAttribute("aria-valuenow", "55");
    press("Next");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
  });

  it("highlights the passage and keeps it while moving between questions", () => {
    practise(paired);
    const passage = screen.getByRole("region", { name: "Passage" });
    const line = passage.querySelector<HTMLElement>("[data-para-start]")!;
    const text = line.querySelector("span")!.firstChild!;
    const range = document.createRange();
    range.setStart(text, 7);
    range.setEnd(text, 17);
    const picked = window.getSelection()!;
    picked.removeAllRanges();
    picked.addRange(range);
    const words = range.toString().trim();
    fireEvent.mouseUp(line.parentElement!);
    press("Save");
    expect(passage.querySelector("mark")).toHaveTextContent(words);
    press("Next");
    expect(screen.getByRole("region", { name: "Passage" }).querySelector("mark")).toBeNull();
    press("Back");
    expect(screen.getByRole("region", { name: "Passage" }).querySelector("mark")).not.toBeNull();
  });

  describe("selecting words", () => {
    const select = () => {
      const line = screen.getByRole("region", { name: "Passage" }).querySelector<HTMLElement>("[data-para-start]")!;
      const range = document.createRange();
      range.setStart(line.querySelector("span")!.firstChild!, 7);
      range.setEnd(line.querySelector("span")!.firstChild!, 17);
      window.getSelection()!.removeAllRanges();
      window.getSelection()!.addRange(range);
      return line;
    };
    const popover = () => screen.queryByRole("dialog", { name: "Highlight & Note" });

    it("works by touch, which has no mouse to let go of", async () => {
      practise(paired);
      fireEvent.touchStart(screen.getByRole("region", { name: "Passage" }).querySelector("[data-para-start]")!);
      select();
      fireEvent(document, new Event("selectionchange"));
      expect(await screen.findByRole("dialog", { name: "Highlight & Note" }, { timeout: 4000, interval: 300 })).toBeInTheDocument();
    });

    it("works when the mouse is let go beside the passage", () => {
      practise(paired);
      fireEvent.mouseDown(screen.getByRole("region", { name: "Passage" }).querySelector("[data-para-start]")!);
      select();
      fireEvent.mouseUp(screen.getByRole("separator"));
      expect(popover()).toBeInTheDocument();
    });

    it("stays closed when the press began somewhere else", () => {
      practise(paired);
      select();
      fireEvent.mouseUp(screen.getByRole("separator"));
      expect(popover()).not.toBeInTheDocument();
    });
  });

  it("turns highlighting off and on, on a passage only", () => {
    practise([paired[0], math[0]]);
    const tool = () => screen.queryByRole("button", { name: "Highlights" });
    const markable = () => screen.getByRole("region", { name: "Passage" }).querySelector("[data-para-start]");
    expect(tool()).toHaveAttribute("aria-pressed", "true");
    expect(markable()).not.toBeNull();
    press("Highlights");
    expect(tool()).toHaveAttribute("aria-pressed", "false");
    expect(markable()).toBeNull();
    press("Next");
    expect(tool()).not.toBeInTheDocument();
  });

  it("tells a checked answer from one that is only filled in", () => {
    practise(math);
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    press("Next");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Question 2 of 3");
    expect(within(list()).getByText(/^(Right|Wrong) 1$/)).toBeInTheDocument();
    expect(within(list()).getByText("Answered 1")).toBeInTheDocument();
    expect(within(list()).getByText("Not answered 1")).toBeInTheDocument();
  });

  it("sets the names of paired texts apart", () => {
    practise(paired);
    const lines = screen.getByRole("region", { name: "Passage" }).querySelectorAll("[data-titled]");
    expect([...lines].map((p) => p.textContent!.slice(0, 6))).toEqual(["Text 1", "Text 2"]);
  });
});
