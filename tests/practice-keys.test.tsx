import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { RunPage } from "../src/pages/RunPage";
import { FULL_TOPICS } from "./full-topics";
import { pressStart } from "./press-start";

const typed = FULL_TOPICS.filter((topic) => topic.section === "math").flatMap((topic) => topic.questions).filter((q) => q.type === "grid-in").slice(0, 2);
const onResult = vi.fn();
const practise = () =>
  render(<PracticePlayer title="Practice" questions={typed} finishLabel="Finish" onExit={() => {}} onResult={onResult} />, { wrapper: MemoryRouter });
const box = () => screen.getByLabelText<HTMLInputElement>("Your Answer");
/** One key at a time, as a student types: a refused key leaves the box as it was */
const type = (text: string) => [...text].forEach((key) => fireEvent.change(box(), { target: { value: box().value + key } }));

beforeEach(() => {
  localStorage.clear();
  onResult.mockClear();
});
afterEach(cleanup);

describe("Enter in the answer box", () => {
  it("checks the answer, once", () => {
    practise();
    type("12");
    fireEvent.keyDown(box(), { key: "Enter" });
    fireEvent.keyDown(box(), { key: "Enter" });

    expect(onResult).toHaveBeenCalledOnce();
    expect(screen.getByText("Explanation")).toBeInTheDocument();
  });

  it("does nothing while the box is empty", () => {
    practise();
    fireEvent.keyDown(box(), { key: "Enter" });

    expect(onResult).not.toHaveBeenCalled();
    expect(screen.queryByText("Explanation")).not.toBeInTheDocument();
  });
});

describe("the warning under the answer box", () => {
  it("stays while a mixed number is typed on, and goes when it is corrected", () => {
    practise();
    type("1 1/2");
    expect(box()).toHaveValue("11/2");
    expect(screen.getByRole("alert")).toHaveTextContent("Mixed numbers aren't allowed");

    fireEvent.change(box(), { target: { value: "11/" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("goes with the next key after any other refused one", () => {
    practise();
    type("1$");
    expect(screen.getByRole("alert")).toHaveTextContent("Symbols like %, $, and commas aren't allowed.");
    type("2");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("speaks of letters when a letter was typed", () => {
    practise();
    type("x");
    expect(screen.getByRole("alert")).toHaveTextContent("Letters aren't allowed. Enter numbers only.");
  });
});

describe("Escape with the calculator and the reference sheet open", () => {
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);
  const CALCULATOR = "Scientific Calculator";
  const SHEET = "Math Reference Sheet";
  const open = () => [CALCULATOR, SHEET].filter((name) => screen.queryByRole("region", { name }));
  const escape = () => fireEvent.keyDown(document.activeElement ?? document, { key: "Escape" });

  const screens = {
    "in practice": () => void practise(),
    "in a test": () => {
      render(
        <MemoryRouter initialEntries={["/run/math?mode=untimed"]}>
          <Routes>
            <Route path="/run/math" element={<RunPage runType="math" />} />
          </Routes>
        </MemoryRouter>,
      );
      pressStart();
    },
  };

  for (const [where, show] of Object.entries(screens)) {
    it(`closes the one on top, then the other, ${where}`, async () => {
      show();
      const calculator = screen.getByRole("button", { name: "Calculator" });
      const sheet = screen.getByRole("button", { name: /^Reference/ });

      fireEvent.click(calculator);
      await screen.findByRole("region", { name: CALCULATOR });
      fireEvent.click(sheet);
      escape();
      expect(open()).toEqual([CALCULATOR]);
      escape();
      expect(open()).toEqual([]);

      fireEvent.click(sheet);
      fireEvent.click(calculator);
      await screen.findByRole("region", { name: CALCULATOR });
      escape();
      expect(open()).toEqual([SHEET]);
      escape();
      expect(open()).toEqual([]);
    }, 15_000);
  }
});
