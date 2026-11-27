import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <App />
    </MemoryRouter>,
  );
}

describe("Stage 5 Exam Tools (Highlights, Cross-Out, Flag, Navigator, Intro Hints)", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.getSelection()?.removeAllRanges();
  });

  it("auto-deselects a crossed-out MCQ choice, restores via Undo, and persists across navigation", () => {
    renderRoute("/run/rw?mode=untimed");

    // Select Choice B
    const radios = screen.getAllByRole("radio");
    fireEvent.click(radios[1]);
    expect(radios[1]).toHaveAttribute("aria-checked", "true");

    // Enable Cross-Out Mode and cross out Choice B
    const crossOutToggle = screen.getByRole("button", { name: "Cross-Out Mode" });
    fireEvent.click(crossOutToggle);
    expect(crossOutToggle).toHaveAttribute("aria-pressed", "true");

    const crossOutB = screen.getByRole("button", { name: "Cross out choice B" });
    fireEvent.click(crossOutB);

    // Choice B is now crossed out AND deselected, and cannot be clicked to select
    const updatedRadios = screen.getAllByRole("radio");
    expect(updatedRadios[1]).toHaveAttribute("aria-checked", "false");
    expect(updatedRadios[1]).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(updatedRadios[1]);
    expect(updatedRadios[1]).toHaveAttribute("aria-checked", "false");

    // Undo restores Choice B
    const undoBtn = screen.getByRole("button", { name: "Undo" });
    expect(undoBtn).not.toBeDisabled();
    fireEvent.click(undoBtn);
    expect(screen.getAllByRole("radio")[1]).not.toHaveAttribute("aria-disabled");

    // Cross out B again, navigate to Q2 and back to Q1 -> cross-out state persists
    fireEvent.click(screen.getByRole("button", { name: "Cross out choice B" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getAllByRole("radio")[1]).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("hides Cross-Out Mode and Undo completely on grid-in questions", () => {
    renderRoute("/run/intro");

    // Q1..Q3 are MCQ -> Cross-Out Mode visible
    expect(
      screen.getByRole("button", { name: "Cross-Out Mode" }),
    ).toBeInTheDocument();

    // Advance to Q4 (Math Grid-In)
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    expect(
      screen.getByLabelText("Student-Produced Response"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cross-Out Mode" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
  });

  it("reflects Mark for Review in QuestionNavigator, jumps to any question, and closes on Escape", () => {
    renderRoute("/run/rw?mode=untimed");

    // Flag Question 1
    const flagBtn = screen.getByRole("button", { name: "Mark for Review" });
    fireEvent.click(flagBtn);
    expect(
      screen.getByRole("button", { name: "Marked for Review" }),
    ).toHaveAttribute("aria-pressed", "true");

    // Open QuestionNavigator
    const navTrigger = screen.getByRole("button", { name: "Question 1 of 6" });
    fireEvent.click(navTrigger);

    const navigatorDialog = screen.getByRole("dialog", {
      name: "Question Navigator",
    });
    expect(navigatorDialog).toBeInTheDocument();
    expect(within(navigatorDialog).getByText("Current")).toBeInTheDocument();
    expect(within(navigatorDialog).getByText("Answered")).toBeInTheDocument();
    expect(within(navigatorDialog).getByText("Unanswered")).toBeInTheDocument();
    expect(
      within(navigatorDialog).getByText("Marked for Review"),
    ).toBeInTheDocument();

    const tile1 = within(navigatorDialog).getByRole("button", {
      name: /Question 1, Unanswered, Current, Marked for review/i,
    });
    expect(tile1).toBeInTheDocument();

    // Press Escape -> closes navigator and returns focus to trigger
    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("dialog", { name: "Question Navigator" }),
    ).toBeNull();
    expect(document.activeElement).toBe(navTrigger);

    // Reopen and jump directly to Question 3
    fireEvent.click(navTrigger);
    const reopenedDialog = screen.getByRole("dialog", {
      name: "Question Navigator",
    });
    const tile3 = within(reopenedDialog).getByRole("button", {
      name: /Question 3,/i,
    });
    fireEvent.click(tile3);

    expect(
      screen.queryByRole("dialog", { name: "Question Navigator" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Question 3 of 6" }),
    ).toBeInTheDocument();
  });

  it("displays Intro Mini-Run contextual hints only on /run/intro and supports Dismiss tip and Skip tips", () => {
    // Full module must show zero onboarding hints
    renderRoute("/run/rw?mode=untimed");
    expect(screen.queryByRole("complementary", { name: "Guided tip" })).toBeNull();
    cleanup();

    renderRoute("/run/intro");
    expect(
      screen.getByText(
        "You can flag any question with Mark for Review and jump back to it from the bottom menu.",
      ),
    ).toBeInTheDocument();

    // Dismiss Q1 tip -> Q1 tip hidden, Q2 tip still displays
    fireEvent.click(screen.getByRole("button", { name: "Dismiss tip" }));
    expect(screen.queryByRole("complementary", { name: "Guided tip" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByText(
        "Select text in the passage to highlight it, or turn on Cross-Out Mode to eliminate answer choices.",
      ),
    ).toBeInTheDocument();

    // Click Skip tips -> hides hints across all remaining questions
    fireEvent.click(screen.getByRole("button", { name: "Skip tips" }));
    expect(screen.queryByRole("complementary", { name: "Guided tip" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.queryByRole("complementary", { name: "Guided tip" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.queryByRole("complementary", { name: "Guided tip" })).toBeNull();
  });

  it("mounts R&W Highlights & Notes with persistence, editing, deletion, and omits them on Math", () => {
    const { container } = renderRoute("/run/rw?mode=untimed");

    // Select text inside paragraph 1 of Q1
    const para = container.querySelector("p[data-para-start]");
    expect(para).not.toBeNull();
    const textNode = para!.querySelector("span")?.firstChild;
    expect(textNode).not.toBeNull();

    const range = document.createRange();
    range.setStart(textNode!, 0);
    range.setEnd(textNode!, 17);
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);

    fireEvent.mouseUp(para!.parentElement!);

    // HighlightPopover opens in create mode
    const popover = screen.getByRole("dialog", { name: "Highlight & Note" });
    fireEvent.click(within(popover).getByRole("button", { name: "Blue highlight" }));
    fireEvent.change(
      within(popover).getByPlaceholderText("Add a short note (optional)"),
      { target: { value: "Key habitat clue" } },
    );
    fireEvent.click(within(popover).getByRole("button", { name: "Save" }));

    // Highlight persists across navigation
    const markBtn = screen.getByRole("button", {
      name: /Blue highlight with note: Key habitat clue/i,
    });
    expect(markBtn).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.queryByRole("button", {
        name: /Blue highlight with note: Key habitat clue/i,
      }),
    ).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    const restoredMark = screen.getByRole("button", {
      name: /Blue highlight with note: Key habitat clue/i,
    });
    expect(restoredMark).toBeInTheDocument();

    // Edit and delete highlight
    fireEvent.click(restoredMark);
    const editPopover = screen.getByRole("dialog", { name: "Edit Highlight" });
    fireEvent.click(
      within(editPopover).getByRole("button", { name: "Delete highlight" }),
    );
    expect(
      screen.queryByRole("button", {
        name: /Blue highlight with note: Key habitat clue/i,
      }),
    ).toBeNull();

    // Math questions do not mount highlight controls
    cleanup();
    const mathRun = renderRoute("/run/math?mode=untimed");
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(mathRun.container.querySelector("p[data-para-start]")).toBeNull();
  });
});
