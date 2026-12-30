import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { GridInInput } from "../src/components/exam/GridInInput";

afterEach(cleanup);

describe("how to type an answer", () => {
  it("is folded under the answer's box, so the box comes straight after the question", () => {
    // Open over the box, the directions took up to 259px on a phone, on each of some 650 questions
    const { container } = render(<GridInInput questionId="M-1" value={null} onChange={() => {}} />);
    const fold = container.querySelector("details")!;
    expect(fold.open).toBe(false);
    expect(fold.querySelector("summary")).toHaveTextContent(/^How to type your answer$/);
    const box = screen.getByLabelText("Your Answer");
    expect(box.compareDocumentPosition(fold) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // Nothing of them before the box
    expect(container.firstElementChild!.firstElementChild!.contains(box)).toBe(true);
  });

  it("still holds the test's own directions, word for word", () => {
    const { container } = render(<GridInInput questionId="M-1" value={null} onChange={() => {}} />);
    const fold = within(container.querySelector("details")!);
    expect(fold.getByRole("heading", { name: "Student-Produced Response Directions" })).toBeInTheDocument();
    const rules = fold.getAllByRole("listitem").map((rule) => rule.textContent!.replace(/\s+/g, " ").trim());
    expect(rules).toEqual([
      "Enter up to 5 characters for positive answers, or 6 characters for negative answers (including the minus sign).",
      "Enter whole numbers, fractions (such as 3/4 or -1/3), or decimals (such as .75 or 0.75).",
      "Do not enter mixed numbers, spaces, %, $, commas, or letters.",
    ]);
  });

  it("says what is wrong with a typed answer without being opened", () => {
    const { container } = render(<GridInInput questionId="M-1" value="1" onChange={() => {}} />);
    fireEvent.change(screen.getByLabelText("Your Answer"), { target: { value: "1 " } });
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(container.querySelector("details")!.open).toBe(false);
  });
});
