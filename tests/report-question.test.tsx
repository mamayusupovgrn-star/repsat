import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ReportQuestion } from "../src/components/practice/ReportQuestion";

describe("ReportQuestion", () => {
  afterEach(cleanup);

  it("opens the feedback form in a new tab with the question's ID already in it", () => {
    render(<ReportQuestion questionId="math-circles-012" />);

    const link = screen.getByRole("link", { name: "Report a problem with this question" });
    expect(link).toHaveAttribute("href", "/feedback?question=math-circles-012");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText("ID math-circles-012")).toBeInTheDocument();
  });
});
