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

describe("Stage 3 Exam Shell", () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders Intro Mini-Run as untimed and ignores ?mode=timed", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/run/intro?mode=timed");

    expect(
      screen.getByRole("heading", { level: 1, name: "Intro Tour" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Untimed")).toBeInTheDocument();
    expect(screen.getByText("Information and Ideas")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hide timer" })).toBeNull();

    // Q1 & Q2 are R&W (no Math toolbar buttons), Q3 & Q4 are Math
    expect(screen.queryByRole("button", { name: "Calculator" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Untimed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Calculator" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Untimed")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Calculator" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reference Sheet" }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("button", { name: "Check Your Work" }),
    ).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("starts R&W timed at 32:00, supports hiding above 05:00, forces visible + alert at 05:00, and locks on expiry", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-26T12:00:00.000Z"));
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    renderRoute("/run/rw?mode=timed");

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Reading & Writing · Set 1",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("32:00")).toBeInTheDocument();
    expect(screen.queryByText(/pause/i)).toBeNull();

    // Hide & Show timer above 05:00
    fireEvent.click(screen.getByRole("button", { name: "Hide timer" }));
    expect(screen.getByText("Timer hidden")).toBeInTheDocument();
    expect(screen.queryByText("32:00")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Show timer" }));
    expect(screen.getByText("32:00")).toBeInTheDocument();

    // Hide again before 05:00 to confirm forced reappearance at 05:00
    fireEvent.click(screen.getByRole("button", { name: "Hide timer" }));
    expect(screen.getByText("Timer hidden")).toBeInTheDocument();

    // Advance 27 minutes -> 05:00 remaining
    act(() => {
      vi.advanceTimersByTime(27 * 60 * 1000);
    });

    expect(screen.getByText("05:00")).toBeInTheDocument();
    expect(screen.queryByText("Timer hidden")).toBeNull();
    expect(screen.queryByRole("button", { name: "Hide timer" })).toBeNull();
    expect(
      screen.getAllByRole("status").map((status) => status.textContent),
    ).toContain("5 minutes remaining.");

    // Advance past remaining 5 minutes -> expired, locked & auto-submitted
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000 + 250);
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time expired — your module was submitted automatically.",
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Practice test complete" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Directions" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("recalculates remaining time and triggers expiration immediately on window focus / visibilitychange", () => {
    vi.useFakeTimers();
    const start = new Date("2026-11-26T12:00:00.000Z");
    vi.setSystemTime(start);

    renderRoute("/run/rw?mode=timed");
    expect(screen.getByText("32:00")).toBeInTheDocument();

    // Jump system clock forward by 33 minutes without advancing interval ticks, then fire focus
    act(() => {
      vi.setSystemTime(new Date(start.getTime() + 33 * 60 * 1000));
      window.dispatchEvent(new Event("focus"));
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Time ran out while you were away, so this test has no score.",
    );
  });

  it("renders Math untimed mode with an Untimed label and Math toolbar buttons", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRoute("/run/math?mode=untimed");

    expect(
      screen.getByRole("heading", { level: 1, name: "Math · Set 1" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Untimed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Question 1 of 22" })).toBeInTheDocument();

    const calcButton = screen.getByRole("button", { name: "Calculator" });
    const refButton = screen.getByRole("button", { name: "Reference Sheet" });
    expect(calcButton).toBeEnabled();
    expect(refButton).toBeEnabled();
    expect(calcButton).toHaveAttribute("aria-pressed", "false");
    expect(refButton).toHaveAttribute("aria-pressed", "false");

    // Clicking active Stage 6 Math toolbar buttons opens panels cleanly without error
    fireEvent.click(calcButton);
    expect(calcButton).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(refButton);
    expect(refButton).toHaveAttribute("aria-pressed", "true");
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("toggles DirectionsPanel and closes it on Escape without changing question index", () => {
    renderRoute("/run/rw?mode=timed");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();

    const directionsBtn = screen.getByRole("button", { name: "Directions" });
    expect(directionsBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(directionsBtn);
    expect(directionsBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("region", { name: "Module directions" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(directionsBtn).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("region", { name: "Module directions" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Question 2 of 27" }),
    ).toBeInTheDocument();
  });

  it("handles Exit Run ConfirmDialog with Stay in Run, Escape focus restoration, and Exit to Today", () => {
    renderRoute("/run/rw?mode=timed");

    const exitBtn = screen.getByRole("button", { name: "Exit Test" });
    exitBtn.focus();
    fireEvent.click(exitBtn);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      screen.getByRole("heading", { level: 2, name: "Exit this practice test?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The clock keeps running while you're away. If it runs out before you come back, this test won't get a score.",
      ),
    ).toBeInTheDocument();

    // Initial focus moves to Cancel button ("Stay in Run")
    const stayBtn = screen.getByRole("button", { name: "Stay in Test" });
    expect(document.activeElement).toBe(stayBtn);

    // Stay in Run closes dialog, keeps run active, and restores focus to trigger
    fireEvent.click(stayBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(exitBtn);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Reading & Writing · Set 1",
      }),
    ).toBeInTheDocument();

    // Re-open, close via Escape, and verify focus restores
    fireEvent.click(exitBtn);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(exitBtn);

    // Re-open and confirm Exit to Today
    fireEvent.click(exitBtn);
    fireEvent.click(screen.getByRole("button", { name: "Exit to Today" }));
    expect(
      screen.getByRole("heading", { level: 1, name: /Good (morning|afternoon|evening)/ }),
    ).toBeInTheDocument();
  });
});
