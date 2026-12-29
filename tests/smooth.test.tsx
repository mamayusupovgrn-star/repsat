import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Liquid } from "../src/components/app/Liquid";

// Without its comments, so a rule is found by its selector alone
const css = readFileSync("src/styles/app.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
/** The declarations of every rule whose selector list has this selector */
const rules = (selector: string) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors.split(",").some((one: string) => one.trim() === selector))
    .map(([, , body]) => body)
    .join("\n");
const keyframes = (name: string) => css.match(new RegExp(`@keyframes ${name}\\s*\\{((?:[^{}]*\\{[^{}]*\\})*)`))?.[1] ?? "";

describe("the drifting wave", () => {
  it("is carried by a plain box, with the drawing standing still inside it", () => {
    // A browser moves a plain box without drawing it again. A drawing that drifts itself is drawn again on every
    // frame, which kept a slow phone busy the whole time a page with a wave was open.
    const { container } = render(<Liquid level={0.5} />);
    const waves = container.querySelectorAll(".a-liquid > span > .a-wave");
    expect(waves).toHaveLength(2);
    for (const wave of waves) expect(wave.querySelector(":scope > svg")).not.toBeNull();
    expect(container.querySelector(".a-liquid > span > svg")).toBeNull();
  });

  it("drifts the box and never the drawing", () => {
    expect(rules(".a-liquid .a-wave")).toMatch(/animation:\s*liquidDrift/);
    expect(css).not.toMatch(/\.a-liquid[^{}]*svg[^{}]*\{[^{}]*(animation|transform)\s*:/);
  });

  it("stands still for people who asked for less motion", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.a-liquid span\s*\{\s*animation: none/);
  });
});

describe("the explanation after Check", () => {
  it("is placed once and fades in, so the page is not laid out again on every frame", () => {
    expect(rules(".a-open")).toMatch(/animation:\s*slideOpen/);
    const moves = keyframes("slideOpen");
    expect(moves).toMatch(/opacity/);
    expect(moves).not.toMatch(/grid-template|height|margin|padding/);
  });
});
