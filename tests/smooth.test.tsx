import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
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

  it("lets go of its rise once it has risen, so a later change of level runs without the page", () => {
    // A finished entrance left on an element makes the browser run every later move of it the slow way:
    // after each word card the level took 230 restyles to rise, against 46 with the entrance gone
    const { container } = render(<Liquid level={0.5} />);
    const level = container.querySelector<HTMLElement>(".a-liquid > span")!;
    // The test browser has no animation events of its own, so React listens for the old prefixed name there
    const ends = (on: Element, animationName: string) =>
      fireEvent(on, Object.assign(new Event("AnimationEvent" in window ? "animationend" : "webkitAnimationEnd", { bubbles: true }), { animationName }));
    ends(container.querySelector(".a-wave")!, "liquidDrift");
    expect(level.style.animation).toBe("");
    ends(level, "liquidIn");
    expect(level.style.animation).toBe("none");
  });

  it("drifts the box and never the drawing", () => {
    expect(rules(".a-liquid .a-wave")).toMatch(/animation:\s*liquidDrift/);
    expect(css).not.toMatch(/\.a-liquid[^{}]*svg[^{}]*\{[^{}]*(animation|transform)\s*:/);
  });

  it("stands still for people who asked for less motion", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.a-liquid span\s*\{\s*animation: none/);
  });
});

describe("every animation that only fades, moves or scales", () => {
  // A browser runs such an animation without the page, but only when it is told both ends. With an end left
  // for it to work out, it restyles the page on every frame: 290 times in 1.2 s against 13, measured.
  const CHEAP = ["opacity", "transform", "translate", "scale", "rotate"];
  const all = ["tokens", "global", "system", "app"]
    .map((name) => readFileSync(`src/styles/${name}.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, ""))
    .join("\n");
  const animations = [...all.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map(([, name, body]) => ({
    name,
    frames: [...body.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, at, lines]) => ({
      at: at.split(",").map((one: string) => one.trim()),
      sets: lines.split(";").map((line: string) => line.split(":")[0].trim()).filter(Boolean),
    })),
  }));

  it("finds the site's animations", () => {
    expect(animations.length).toBeGreaterThan(20);
  });

  it.each(animations.filter(({ frames }) => frames.every(({ sets }) => sets.every((one: string) => CHEAP.includes(one)))))(
    "$name says where it starts and where it ends",
    ({ frames }) => {
      const first = frames.filter(({ at }) => at.includes("from") || at.includes("0%")).flatMap(({ sets }) => sets);
      const last = frames.filter(({ at }) => at.includes("to") || at.includes("100%")).flatMap(({ sets }) => sets);
      for (const moved of new Set(frames.flatMap(({ sets }) => sets))) {
        expect(first, `the start of ${moved}`).toContain(moved);
        expect(last, `the end of ${moved}`).toContain(moved);
      }
    },
  );
});

describe("the score graph on Progress", () => {
  it("swells and rises as plain boxes, never as drawings", () => {
    expect(rules(".a-tide-swell")).toMatch(/animation:\s*tideSwell/);
    expect(rules(".a-tide-water")).toMatch(/animation:\s*liquidIn/);
    expect(css).not.toMatch(/\.a-tide[^{}]*\b(svg|path)[^{}]*\{[^{}]*animation\s*:(?!\s*none)/);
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
