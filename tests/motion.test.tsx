import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountUp } from "../src/components/app/CountUp";
import { McqOptions } from "../src/components/exam/McqOptions";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("numbers that count up", () => {
  const motion = (allowed: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: allowed }));

  it("start low and end on exactly the real value", () => {
    vi.useFakeTimers();
    motion(true);
    render(<CountUp value={82} suffix="%" />);
    expect(screen.getByText("0%")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(3000));
    expect(screen.getByText("82%")).toBeInTheDocument();
  });

  it("are simply there for someone who asks for less motion", () => {
    motion(false);
    render(<CountUp value={2.5} decimals={1} />);
    expect(screen.getByText("2.5")).toBeInTheDocument();
  });
});

describe("an answer choice", () => {
  const choices = (["A", "B", "C", "D"] as const).map((id) => ({ id, text: `Choice ${id}` }));
  const setup = () => {
    const onSelect = vi.fn();
    render(
      <McqOptions questionId="q" choices={choices as never} selectedChoiceId={null} disabled={false} crossOutMode={false} crossedOutChoices={[]} onSelect={onSelect} onToggleCrossOut={() => {}} />,
    );
    const choice = screen.getByRole("radio", { name: /Choice B/ });
    vi.spyOn(choice, "getBoundingClientRect").mockReturnValue({ left: 100, top: 50 } as DOMRect);
    return { onSelect, choice };
  };

  it("fills from the point that was pressed", () => {
    const { onSelect, choice } = setup();
    fireEvent.click(choice, { detail: 1, clientX: 130, clientY: 62 });
    expect(onSelect).toHaveBeenCalledWith("B");
    expect([choice.style.getPropertyValue("--x"), choice.style.getPropertyValue("--y")]).toEqual(["30px", "12px"]);
  });

  it("fills from the middle when chosen with the keyboard", () => {
    const { choice } = setup();
    fireEvent.click(choice, { detail: 0, clientX: 0, clientY: 0 });
    expect([choice.style.getPropertyValue("--x"), choice.style.getPropertyValue("--y")]).toEqual(["50%", "50%"]);
  });
});
