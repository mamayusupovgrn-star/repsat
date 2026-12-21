import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ReportQuestion } from "../src/components/practice/ReportQuestion";
import { FEEDBACK_FORM_URL } from "../src/config/site";

describe("ReportQuestion", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("opens the feedback form and copies the question ID for pasting", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    render(<ReportQuestion questionId="math-circles-012" />);

    const link = screen.getByRole("link", { name: "Report a problem with this question" });
    expect(link).toHaveAttribute("href", FEEDBACK_FORM_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText("ID math-circles-012")).toBeInTheDocument();

    fireEvent.click(link);
    expect(writeText).toHaveBeenCalledWith("Question math-circles-012");
    expect(await screen.findByText("ID math-circles-012 copied. Paste it into the form.")).toBeInTheDocument();
  });
});
