import { readFileSync } from "node:fs";
import { useRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TestDateCard } from "../src/components/home/TestDateCard";

const css = readFileSync("src/styles/app.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(",").some((one: string) => one.trim() === selector))
    .map(([, , body]) => body)
    .join("\n");

/** The SAT date as Today has it: in the page's heading, with the day's parts after it */
function Page() {
  const [open, setOpen] = useState(false);
  const chip = useRef<HTMLButtonElement>(null);
  return (
    <main>
      <div className="a-page">
        <header>
          <h1>Good morning</h1>
          <TestDateCard runs={[]} testDate={null} onTestDate={() => {}} open={open} onOpen={setOpen} chipRef={chip} />
        </header>
        <section data-testid="plan">Today's practice</section>
        <section data-testid="skills">Your weakest skills</section>
      </div>
      <footer data-testid="outside">Outside the page</footer>
    </main>
  );
}

describe("the SAT date on Today", () => {
  const slid = vi.fn();
  const show = (moves: boolean) => {
    vi.stubGlobal("matchMedia", () => ({ matches: moves }));
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(240);
    Element.prototype.animate = function (this: Element, frames: Keyframe[]) {
      slid(this.getAttribute("data-testid"), frames.map((frame) => frame.transform).join(" -> "));
      return {} as Animation;
    } as unknown as Element["animate"];
    render(<Page />);
  };

  afterEach(() => {
    slid.mockClear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete (Element.prototype as { animate?: unknown }).animate;
  });

  it("never grows or shrinks: a height that changes lays the whole page out on every frame", () => {
    // Opening it took 132 layouts of the page. Out of the page's flow while closed, it only has to fade
    const drawer = rules(".rs-drawer") + rules('.rs-drawer[data-open="true"]');
    expect(drawer).not.toMatch(/grid-template|height|margin|padding/);
    expect([...drawer.matchAll(/transition:([^;]+);/g)].flatMap(([, list]) => list.split(",").map((one) => one.trim().split(" ")[0]))).toEqual(
      expect.arrayContaining(["opacity"]),
    );
    expect(drawer.replace(/transition:[^;]+;/g, "")).toMatch(/position:\s*absolute/);
  });

  it("slides the rest of the page down to make room, and back up when it closes", () => {
    show(true);
    fireEvent.click(screen.getByRole("button", { name: "Set your SAT date" }));
    expect(slid.mock.calls).toEqual([
      ["plan", "translateY(-240px) -> translateY(0)"],
      ["skills", "translateY(-240px) -> translateY(0)"],
    ]);
    slid.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Set your SAT date" }));
    expect(slid.mock.calls).toEqual([
      ["plan", "translateY(240px) -> translateY(0)"],
      ["skills", "translateY(240px) -> translateY(0)"],
    ]);
  });

  it("moves nothing for someone who asked their device for less motion", () => {
    show(false);
    fireEvent.click(screen.getByRole("button", { name: "Set your SAT date" }));
    expect(screen.getByRole("button", { name: "Set your SAT date" })).toHaveAttribute("aria-expanded", "true");
    expect(slid).not.toHaveBeenCalled();
  });
});
