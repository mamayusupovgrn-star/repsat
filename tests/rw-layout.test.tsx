import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { MathText } from "../src/components/exam/MathText";
import { SplitPane } from "../src/components/exam/SplitPane";
import { pressStart } from "./press-start";

function renderRoute(initialEntry: string) {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

describe("Stage 4 Question Rendering & SplitPane Layout", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders inline and display KaTeX markup via MathText while keeping plain text intact", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { container } = render(
      <p>
        <MathText text="Plain lead $x^2 + 1$ middle $$\frac{3}{4}$$ plain tail" />
      </p>,
    );

    const katexNodes = container.querySelectorAll(".katex");
    expect(katexNodes.length).toBe(2);
    expect(container.textContent).toContain("Plain lead");
    expect(container.textContent).toContain("middle");
    expect(container.textContent).toContain("plain tail");
    expect(errorSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("resizes SplitPane via keyboard ArrowRight/ArrowLeft/Home/End and clamps between 30 and 70", () => {
    render(
      <SplitPane
        id="q1"
        left={<div>Left Content</div>}
        right={<div>Right Content</div>}
        leftLabel="Passage"
      />,
    );

    const separator = screen.getByRole("separator", {
      name: "Resize passage and question panes",
    });
    expect(separator).toHaveAttribute("aria-valuenow", "50");
    expect(separator).toHaveAttribute("aria-valuemin", "30");
    expect(separator).toHaveAttribute("aria-valuemax", "70");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator).toHaveAttribute("aria-valuenow", "55");

    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(separator).toHaveAttribute("aria-valuenow", "50");

    fireEvent.keyDown(separator, { key: "Home" });
    expect(separator).toHaveAttribute("aria-valuenow", "30");

    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(separator).toHaveAttribute("aria-valuenow", "30");

    fireEvent.keyDown(separator, { key: "End" });
    expect(separator).toHaveAttribute("aria-valuenow", "70");

    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(separator).toHaveAttribute("aria-valuenow", "70");
  });

  it("preserves selected MCQ choice across Back / Next navigation on /run/rw?mode=untimed", () => {
    renderRoute("/run/rw?mode=untimed");

    const radiosQ1 = screen.getAllByRole("radio");
    expect(radiosQ1).toHaveLength(4);
    expect(radiosQ1[1]).toHaveAttribute("aria-checked", "false");

    // Select Choice B on Question 1
    fireEvent.click(radiosQ1[1]);
    expect(radiosQ1[1]).toHaveAttribute("aria-checked", "true");

    // Navigate to Question 2 and verify choice B is unselected on Question 2
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();
    const radiosQ2 = screen.getAllByRole("radio");
    expect(radiosQ2[1]).toHaveAttribute("aria-checked", "false");

    // Navigate Back to Question 1 and verify Choice B remains selected
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(
      screen.getByRole("button", { name: "Question 1 of 27" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")[1]).toHaveAttribute(
      "aria-checked",
      "true",
    );
  });

  it("renders mixed R&W split-pane and Math MCQ / Grid-In questions cleanly across Intro Mini-Run", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/run/intro");

    // Q1: R&W split-pane without Math toolbar buttons
    expect(
      screen.getByRole("separator", {
        name: "Resize passage and question panes",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Passage" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Calculator" })).toBeNull();

    // Q2: R&W split-pane without Math toolbar buttons
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("separator", {
        name: "Resize passage and question panes",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Calculator" })).toBeNull();

    // Q3: Math MCQ single-column with Math toolbar buttons
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.queryByRole("separator")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Calculator" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reference Sheet" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);

    // Q4: Math Grid-In live input & Answer Preview
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    const gridInInput = screen.getByLabelText("Your Answer");
    fireEvent.change(gridInInput, { target: { value: "3/4" } });
    expect(gridInInput).toHaveValue("3/4");
    expect(screen.getByText("Entered: 3/4")).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("renders table and SVG assets in SplitPane and disables answer selection on timer expiration", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-27T09:00:00.000Z"));

    renderRoute("/run/math?mode=timed");

    // Navigate to Q4 (Problem-Solving table asset)
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("region", { name: "Figure" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();

    // Navigate to Q5 (Geometry SVG asset)
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("img", { name: /Right triangle ABC/i }),
    ).toBeInTheDocument();

    // Expire the 35-minute timer -> module locks and submits automatically
    act(() => {
      vi.advanceTimersByTime(35 * 60 * 1000 + 250);
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("radio")).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Calculator" })).toBeNull();
  });
});
