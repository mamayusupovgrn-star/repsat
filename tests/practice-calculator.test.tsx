import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { PracticePlayer } from "../src/components/practice/PracticePlayer";
import { FULL_TOPICS } from "./full-topics";

// Tests run as a build with no Desmos key (vite.config.ts), so the calculator that opens is the built-in one
const math = FULL_TOPICS.find((topic) => topic.section === "math")!.questions[0];
const reading = FULL_TOPICS.find((topic) => topic.section === "rw")!.questions[0];

function practise(questions: (typeof math)[]) {
  return render(
    <PracticePlayer title="Practice" questions={questions} finishLabel="Finish" onExit={() => {}} onResult={() => {}} />,
    { wrapper: MemoryRouter },
  );
}

const calculatorButton = () => screen.queryByRole("button", { name: "Calculator" });
const calculatorPanel = () => screen.queryByRole("region", { name: "Scientific Calculator" });

describe("the calculator in practice", () => {
  // The built-in calculator brings a large math library; loaded once here so a busy machine can't time a test out
  beforeAll(async () => {
    await import("../src/components/tools/ScientificCalculator");
  }, 30000);

  afterEach(cleanup);

  it("opens and closes from a Math question", async () => {
    practise([math]);
    expect(calculatorPanel()).toBeNull();

    fireEvent.click(calculatorButton()!);
    expect(await screen.findByRole("region", { name: "Scientific Calculator" })).toBeInTheDocument();
    expect(calculatorButton()).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(calculatorButton()!);
    expect(calculatorPanel()).toBeNull();
    expect(calculatorButton()).toHaveAttribute("aria-pressed", "false");
  });

  it("is not offered on a Reading and Writing question", () => {
    practise([reading]);

    expect(calculatorButton()).toBeNull();
  });

  it("steps aside on a Reading and Writing question and returns with what was typed", async () => {
    practise([math, reading]);
    fireEvent.click(calculatorButton()!);
    fireEvent.change(await screen.findByLabelText("Calculator expression"), { target: { value: "2+3" } });

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(calculatorButton()).toBeNull();
    expect(calculatorPanel()).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByLabelText("Calculator expression")).toHaveValue("2+3");
  });

  it("is still there after the answer is checked", async () => {
    practise([math]);
    fireEvent.click(calculatorButton()!);
    await screen.findByRole("region", { name: "Scientific Calculator" });

    if (math.type === "mcq") fireEvent.click(screen.getAllByRole("radio")[0]);
    else fireEvent.change(screen.getByLabelText("Your Answer"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));

    expect(calculatorButton()).not.toBeNull();
    expect(calculatorPanel()).not.toBeNull();
  });
});
