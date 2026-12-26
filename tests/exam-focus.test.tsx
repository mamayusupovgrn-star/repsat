import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { pressStart } from "./press-start";

function renderRun(address: string) {
  const view = render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

/** Presses a button the way a keyboard does: it has the focus when it is pressed */
function press(button: HTMLElement) {
  act(() => button.focus());
  expect(button).toHaveFocus();
  fireEvent.click(button);
}
const pressNamed = (name: string | RegExp) => press(screen.getByRole("button", { name }));

const announced = () => {
  const announcement = screen.getByTestId("screen-announcement");
  expect(announcement).toHaveAttribute("role", "status"); // the role is what makes it spoken
  return announcement.textContent;
};

function openCheckYourWork() {
  pressNamed(/^Question \d+ of \d+$/);
  pressNamed("Go to Check Your Work");
}

function submit() {
  pressNamed("Submit Module");
  press(
    within(screen.getByRole("dialog", { name: "Submit this module?" })).getByRole("button", { name: "Submit Module" }),
  );
}

describe("keyboard focus and announcements when the test changes screen", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("goes to question 1 on Start, and takes no focus when a saved test is opened again", () => {
    renderRun("/run/rw?mode=untimed");
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toHaveFocus();
    expect(announced()).toBe("");
    cleanup();

    renderRun("/run/rw?mode=untimed");

    expect(document.body).toHaveFocus();
    expect(announced()).toBe("");
  });

  it("keeps focus on Next and Back, and announces the question", () => {
    renderRun("/run/rw?mode=untimed");

    pressNamed("Next");
    expect(screen.getByRole("button", { name: "Next" })).toHaveFocus();
    expect(announced()).toBe("Question 2 of 27");

    pressNamed("Next");
    expect(announced()).toBe("Question 3 of 27");

    pressNamed("Back");
    expect(screen.getByRole("button", { name: "Back" })).toHaveFocus();
    expect(announced()).toBe("Question 2 of 27");
  });

  it("moves focus to the question when Back switches itself off on question 1", () => {
    renderRun("/run/rw?mode=untimed");
    pressNamed("Next");

    pressNamed("Back");

    expect(screen.getByRole("button", { name: "Back" })).toBeDisabled();
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toHaveFocus();
  });

  it("moves focus to a question picked in the navigator, without saying it twice", () => {
    renderRun("/run/rw?mode=untimed");
    pressNamed("Next");

    pressNamed("Question 2 of 27");
    pressNamed("Question 5, Unanswered");

    expect(screen.getByRole("main", { name: "Question 5 of 27" })).toHaveFocus();
    expect(announced()).toBe("");
  });

  it("does the same on a Math question with no figure beside it", () => {
    renderRun("/run/math?mode=untimed");
    pressNamed("Next");
    expect(announced()).toBe("Question 2 of 22");

    pressNamed("Question 2 of 22");
    pressNamed("Question 1, Unanswered");

    expect(screen.getByRole("main", { name: "Question 1 of 22" })).toHaveFocus();
  });

  it("lets the screen take focus only when it is sent there, so a click on its text does not", () => {
    // A focusable <main> would take the focus on any click inside it, and Tab would restart from its top
    renderRun("/run/rw?mode=untimed");
    act(() => screen.getByRole("button", { name: "Next" }).focus());
    expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");

    pressNamed("Question 1 of 27");
    pressNamed("Question 5, Unanswered");
    expect(screen.getByRole("main")).toHaveFocus();

    // Another window coming to the front blurs the screen, but it is still where the keyboard is
    fireEvent.blur(screen.getByRole("main"));
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");

    act(() => screen.getByRole("button", { name: "Next" }).focus());
    expect(screen.getByRole("main")).not.toHaveAttribute("tabindex");
  });

  it("returns focus to the navigator's button when the question already shown is picked", () => {
    renderRun("/run/rw?mode=untimed");

    pressNamed("Question 1 of 27");
    pressNamed("Question 1, Unanswered, Current");

    expect(screen.getByRole("button", { name: "Question 1 of 27" })).toHaveFocus();
  });

  it("moves focus to Check Your Work, back to the question, and to the results", () => {
    renderRun("/run/rw?mode=untimed");

    openCheckYourWork();
    expect(screen.getByRole("main", { name: "Check Your Work" })).toHaveFocus();

    pressNamed("Back to Questions");
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toHaveFocus();

    openCheckYourWork();
    submit();
    expect(screen.getByRole("main", { name: "Results" })).toHaveFocus();

    pressNamed(/Take this set again/);
    expect(screen.getByRole("heading", { name: "Ready to start?" })).toHaveFocus();
    pressNamed("Start");
    expect(screen.getByRole("main", { name: "Question 1 of 27" })).toHaveFocus();
  });

  it("gives focus back to Submit when the dialog is cancelled", () => {
    renderRun("/run/rw?mode=untimed");
    openCheckYourWork();

    pressNamed("Submit Module");
    pressNamed("Keep Reviewing");

    expect(screen.getByRole("button", { name: "Submit Module" })).toHaveFocus();
  });

  it("moves focus to the results when time runs out on an answer, and leaves it alone while the clock runs", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));
    renderRun("/run/rw?mode=timed");
    const answer = screen.getAllByRole("radio")[1];
    act(() => answer.focus());

    act(() => {
      vi.advanceTimersByTime(10 * 60 * 1000);
    });
    expect(answer).toHaveFocus();

    act(() => {
      vi.advanceTimersByTime(22 * 60 * 1000 + 250);
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Time expired");
    expect(screen.getByRole("main", { name: "Results" })).toHaveFocus();
  });

  it("moves focus to the results, not to Exit Test, when time runs out with the exit dialog open", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));
    renderRun("/run/rw?mode=timed");
    pressNamed("Exit Test");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(32 * 60 * 1000 + 250);
    });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("main", { name: "Results" })).toHaveFocus();
  });

  it("names the end of the intro tour", () => {
    renderRun("/run/intro");
    openCheckYourWork();
    pressNamed("Finish Intro Tour");
    const dialog = screen.queryByRole("dialog");
    if (dialog) press(within(dialog).getAllByRole("button").at(-1)!);

    expect(screen.getByRole("main", { name: "Intro Tour complete" })).toHaveFocus();
  });
});
