import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";
import App from "../src/App";
import { loadActiveRun } from "../src/storage/storage-service";
import { pressStart } from "./press-start";

// Jumping several pages back can swap a long set for a short one under the same path
const LONG = "/run/math?mode=untimed";
const SHORT = "/run/math?mode=untimed&build=easy-short-1";

function JumpToShortSet() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(SHORT)}>
      Jump to the short set
    </button>
  );
}

function openLongSetOnQuestion15() {
  render(
    <MemoryRouter initialEntries={[LONG]}>
      <JumpToShortSet />
      <App />
    </MemoryRouter>,
  );
  pressStart();
  fireEvent.click(screen.getByRole("button", { name: "Question 1 of 22" }));
  fireEvent.click(screen.getByRole("button", { name: "Question 15, Unanswered" }));
  expect(screen.getByRole("button", { name: "Question 15 of 22" })).toBeInTheDocument();
}

function expectShortSetFromTheStart() {
  expect(screen.getByRole("button", { name: "Question 1 of 10" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Practice test complete" })).toBeNull();
  // A run of its own, saved under the short set, that can be answered and moved through
  expect(loadActiveRun().run).toMatchObject({ build: "easy-short-1", currentIndex: 0, view: "question", attempts: {} });
  fireEvent.change(screen.getByLabelText("Your Answer"), { target: { value: "7" } });
  expect(screen.getByLabelText("Your Answer")).toHaveValue("7");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("button", { name: "Question 2 of 10" })).toBeInTheDocument();
}

describe("the address changing to a shorter set under the test page", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("opens the short set at question 1 from a question the short set does not have", () => {
    openLongSetOnQuestion15();

    fireEvent.click(screen.getByRole("button", { name: "Jump to the short set" }));
    pressStart();
    fireEvent.click(screen.getByRole("button", { name: "Discard and start new" }));

    expectShortSetFromTheStart();
  });

  it("opens the short set at question 1 from the long set's results", () => {
    openLongSetOnQuestion15();
    fireEvent.click(screen.getByRole("button", { name: "Question 15 of 22" }));
    fireEvent.click(screen.getByRole("button", { name: "Go to Check Your Work" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Module" }));
    fireEvent.click(
      within(screen.getByRole("dialog", { name: "Submit this module?" })).getByRole("button", { name: "Submit Module" }),
    );
    expect(screen.getByRole("heading", { name: "Practice test complete" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Jump to the short set" }));
    pressStart();

    expectShortSetFromTheStart();
  });
});
