import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { findPoolTopic } from "../src/data/pool";

const TOTAL = findPoolTopic("transitions")!.questions.length;

/** Presses a button the way a keyboard does: it has the focus when it is pressed */
function press(name: string | RegExp) {
  const button = screen.getByRole("button", { name });
  act(() => button.focus());
  expect(button).toHaveFocus();
  fireEvent.click(button);
}
const announced = () => screen.getByTestId("question-announcement").textContent;

function open(path = "/practice/topic/transitions") {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("keyboard focus and announcements in skill practice", () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it("takes no focus and says nothing when the page opens", () => {
    open();

    expect(document.body).toHaveFocus();
    expect(announced()).toBe("");
  });

  it("says which question it is after Next, and leaves the focus on Next", () => {
    open();

    press("Next");

    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
    expect(announced()).toBe(`Question 2 of ${TOTAL}`);
  });

  it("goes to the question when Back disappears with question 2", () => {
    open();
    press("Next");

    press("Back");

    expect(screen.getByRole("main", { name: `Question 1 of ${TOTAL}` })).toHaveFocus();
    // The focus reads the name already
    expect(announced()).toBe("");
  });

  it("goes to the explanation when Check disappears", () => {
    open();
    fireEvent.click(screen.getAllByRole("radio")[0]);

    press("Check");

    expect(screen.getByRole("group", { name: "Explanation" })).toHaveFocus();
  });

  it("goes to the explanation from a typed answer checked with Enter", () => {
    open("/practice/topic/circles");
    const questions = findPoolTopic("circles")!.questions;
    const typed = questions.findIndex((question) => question.type === "grid-in");
    for (let i = 0; i < typed; i++) press("Next");
    const box = screen.getByLabelText("Your Answer");
    act(() => box.focus());
    fireEvent.change(box, { target: { value: "7" } });

    fireEvent.keyDown(box, { key: "Enter" });

    expect(screen.getByRole("group", { name: "Explanation" })).toHaveFocus();
  });

  it("goes to the results when they open", async () => {
    open();
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press("Check");
    press(/^Question 1 of/);

    press("See results");

    await waitFor(() => expect(screen.getByRole("main", { name: "Results" })).toHaveFocus());
  });

  it("goes to the results from an answer that was not checked", async () => {
    open();
    fireEvent.click(screen.getAllByRole("radio")[0]);
    press(/^Question 1 of/);

    press("See results");

    await waitFor(() => expect(screen.getByRole("main", { name: "Results" })).toHaveFocus());
  });
});
