import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { RunPage } from "../src/pages/RunPage";
import { pressStart } from "./press-start";

function renderRun(initialEntry: string, runType: "intro" | "rw" | "math") {
  const view = render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path={`/run/${runType}`}
          element={<RunPage runType={runType} />}
        />
        <Route path="/app" element={<div>Home</div>} />
      </Routes>
    </MemoryRouter>,
  );
  pressStart();
  return view;
}

describe("Stage 6 Math Testing Suite Integration", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("sanitizes Grid-In input live and updates Answer Preview on Intro Q4", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRun("/run/intro", "intro");

    // Advance to Q4 (INTRO-04: Grid-In)
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    const input = screen.getByLabelText("Your Answer");
    expect(screen.getByText("No answer entered")).toBeInTheDocument();

    fireEvent.change(input, { target: { value: "3/4" } });
    expect(input).toHaveValue("3/4");
    expect(screen.getByText("Entered: 3/4")).toBeInTheDocument();
    expect(document.querySelector(".katex")).not.toBeNull();

    // Forbidden character blocked cleanly with inline alert
    fireEvent.change(input, { target: { value: "3/4%" } });
    expect(input).toHaveValue("3/4");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Symbols like %, $, and commas aren't allowed.",
    );

    // Mixed number blocked cleanly
    fireEvent.change(input, { target: { value: "1 1/2" } });
    expect(input).toHaveValue("3/4");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Mixed numbers aren't allowed — enter an improper fraction or decimal.",
    );

    expect(errorSpy).not.toHaveBeenCalled();
  });

  it("preserves ScientificCalculator state across question navigation, close, and reopen", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    renderRun("/run/math?mode=untimed", "math");

    const calcButton = screen.getByRole("button", { name: "Calculator" });
    fireEvent.click(calcButton);

    // The calculator loads on demand, so its panel appears a moment after the run opens
    const exprInput = await screen.findByLabelText("Calculator expression", {}, { timeout: 10000 });
    fireEvent.change(exprInput, { target: { value: "2+3" } });
    fireEvent.click(screen.getByRole("button", { name: "Equals" }));

    expect(screen.getByTestId("calculator-result")).toHaveTextContent("5");

    // Toggle DEG -> RAD and confirm preserved too
    fireEvent.click(
      screen.getByRole("button", { name: /Angle mode DEG\. Toggle DEG or RAD/i }),
    );
    expect(
      screen.getByRole("button", { name: /Angle mode RAD\. Toggle DEG or RAD/i }),
    ).toBeInTheDocument();

    // Close panel, navigate to Question 2, reopen Calculator
    fireEvent.click(
      screen.getByRole("button", { name: "Close Scientific Calculator" }),
    );
    expect(screen.queryByLabelText("Calculator expression")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("button", { name: "Question 2 of 22" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    expect(screen.getByLabelText("Calculator expression")).toHaveValue("2+3");
    expect(screen.getByTestId("calculator-result")).toHaveTextContent("5");
    expect(
      screen.getByRole("button", { name: /Angle mode RAD\. Toggle DEG or RAD/i }),
    ).toBeInTheDocument();

    expect(errorSpy).not.toHaveBeenCalled();
  }, 15_000); // about 3 s alone, twice that when the whole suite runs beside it

  it("opens ReferenceSheetModal with geometry SVGs and closes on Escape", () => {
    renderRun("/run/math?mode=untimed", "math");

    fireEvent.click(screen.getByRole("button", { name: "Reference Sheet" }));
    expect(
      screen.getByRole("region", { name: "Math Reference Sheet" }),
    ).toBeInTheDocument();
    // jsdom's window is 1024 wide: the sheet takes the right, the question the left
    expect(document.querySelector<HTMLElement>(".a-test-body")!.style.marginRight).toBe("584px");
    expect(screen.getByText("2D Area & Circumference")).toBeInTheDocument();
    expect(screen.getByText("3D Volume")).toBeInTheDocument();
    expect(screen.getByText("Angle & Circle Facts")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: /Diagram of a right circular cylinder/i,
      }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(
      screen.queryByRole("region", { name: "Math Reference Sheet" }),
    ).toBeNull();
  });

  it("opens DiagramZoomModal on M1-05, traps modal priority, and returns focus to Zoom diagram on Escape", () => {
    renderRun("/run/math?mode=untimed", "math");

    // Navigate to M1-05 (Question 5: Geometry SVG diagram)
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    const zoomTrigger = screen.getByRole("button", { name: "Zoom diagram" });
    fireEvent.click(zoomTrigger);

    const dialog = screen.getByRole("dialog", { name: "Right Triangle ABC" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();

    // Pressing Escape closes modal and restores focus to Zoom diagram button
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Right Triangle ABC" })).toBeNull();
    expect(zoomTrigger).toHaveFocus();
  });
});
