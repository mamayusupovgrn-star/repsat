import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { pressStart } from "./press-start";

afterEach(cleanup);

const show = (path: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
  );
  pressStart();
};
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));

describe("the timed test in the real test's layout", () => {
  it("puts the passage on the left and the question on the right, both named", () => {
    show("/run/rw?mode=timed");
    expect(screen.getByRole("region", { name: "Passage" })).toBeInTheDocument();
    const question = screen.getByRole("region", { name: "Question 1" });
    expect(within(question).getAllByRole("radio")).toHaveLength(4);
    expect(within(question).getByRole("heading", { level: 2, name: "Question 1" })).toBeInTheDocument();
  });

  it("has one column, and no divider, for Math without a figure", () => {
    show("/run/math?mode=untimed");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Question 1" })).toBeInTheDocument();
  });

  it("keeps the divider where it was put when the question changes", () => {
    show("/run/rw?mode=untimed");
    fireEvent.keyDown(screen.getByRole("separator"), { key: "ArrowRight" });
    press("Next");
    expect(screen.getByRole("separator")).toHaveAttribute("aria-valuenow", "55");
  });

  it("keeps the name of the bookmark and says when it is on", () => {
    show("/run/rw?mode=untimed");
    expect(button("Mark for Review")).toHaveAttribute("aria-pressed", "false");
    press("Mark for Review");
    expect(button("Mark for Review")).toHaveAttribute("aria-pressed", "true");
  });

  it("offers Undo only when there is a cross-out to undo", () => {
    show("/run/rw?mode=untimed");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
    press("Cross-Out Mode");
    press("Cross out choice B");
    press("Undo");
    expect(screen.queryByRole("button", { name: "Undo" })).not.toBeInTheDocument();
  });

  it("turns highlighting off and on, on a passage only", () => {
    show("/run/intro");
    const markable = () => screen.getByRole("region", { name: "Passage" }).querySelector("[data-para-start]");
    expect(button("Highlights")).toHaveAttribute("aria-pressed", "true");
    press("Highlights");
    expect(button("Highlights")).toHaveAttribute("aria-pressed", "false");
    expect(markable()).toBeNull();
    press("Next");
    press("Next");
    expect(screen.queryByRole("button", { name: "Highlights" })).not.toBeInTheDocument();
  });

  it("shows the topic in the bottom bar", () => {
    show("/run/rw?mode=untimed");
    expect(within(screen.getByRole("contentinfo")).getByText("Craft and Structure")).toBeInTheDocument();
  });

  it("gives the focus back to Directions when it closes", () => {
    show("/run/rw?mode=untimed");
    press("Directions");
    press("Close directions");
    expect(button("Directions")).toHaveFocus();
    press("Directions");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(button("Directions")).toHaveFocus();
  });

  it("names the clock's button on hover", () => {
    show("/run/rw?mode=timed");
    expect(button("Hide timer")).toHaveAttribute("title", "Hide timer");
    press("Hide timer");
    expect(button("Show timer")).toHaveAttribute("title", "Show timer");
  });

  it("lets a problem be reported from the question, in a new tab so the test stays open", () => {
    show("/run/rw?mode=untimed");
    const link = within(screen.getByRole("region", { name: "Question 1" })).getByRole("link", { name: "Report a problem with this question" });
    expect(link.getAttribute("href")).toMatch(/^\/feedback\?question=\S+/);
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("keeps the report in the question's own strip, so nothing stands under the answers", () => {
    // As a line under the answers it made 20 of a test's 49 questions scroll on a small laptop
    show("/run/rw?mode=untimed");
    const pane = screen.getByRole("region", { name: "Question 1" });
    const link = within(pane).getByRole("link", { name: "Report a problem with this question" });
    expect(link.closest(".a-test-strip")).not.toBeNull();
    expect(link).toHaveAttribute("title", "Report a problem with this question");
    expect(pane.querySelector(".a-report")).toBeNull();
    const choices = within(pane).getAllByRole("radio");
    const last = choices[choices.length - 1];
    expect(pane.lastElementChild!.contains(last)).toBe(true);
    // A typed answer has no cross-out beside it, and the flag is still there
    cleanup();
    localStorage.clear();
    show("/run/math?mode=untimed");
    for (let i = 0; i < 22 && !screen.queryByLabelText("Your Answer"); i++) press("Next");
    expect(screen.getByLabelText("Your Answer")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Report a problem with this question" }).closest(".a-test-strip")).not.toBeNull();
    expect(document.querySelector(".a-report")).toBeNull();
  });
});
