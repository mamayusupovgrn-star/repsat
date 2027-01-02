import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { TopBar } from "../src/components/app/TopBar";
import { AboutPage } from "../src/pages/AboutPage";
import { FeedbackPage } from "../src/pages/FeedbackPage";
import { HomePage } from "../src/pages/HomePage";
import { LessonPage } from "../src/pages/LessonPage";
import { MistakesPage } from "../src/pages/MistakesPage";
import { NotFoundPage } from "../src/pages/NotFoundPage";
import { PracticePage } from "../src/pages/PracticePage";
import { SavedRunReviewPage } from "../src/pages/SavedRunReviewPage";
import { ProgressPage } from "../src/pages/ProgressPage";
import { TodayPage } from "../src/pages/TodayPage";
import { WordListPage } from "../src/pages/WordListPage";

const bare = (name: string) => readFileSync(`src/styles/${name}.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const show = (element: React.ReactNode, at = "/", path = "*") =>
  render(<RouterProvider router={createMemoryRouter([{ path, element }], { initialEntries: [at] })} />);

beforeEach(() => localStorage.clear());

/** The values a name ends up with, later rules over earlier ones, for the selectors given in order */
function tokens(...selectors: string[]): Record<string, string> {
  const values: Record<string, string> = {};
  for (const wanted of selectors) {
    for (const [, list, body] of bare("tokens").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!list.split(",").some((one) => one.trim() === wanted)) continue;
      for (const [, name, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) values[name] = value.trim();
    }
  }
  return values;
}
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each([
  ["by day", tokens(".a-scene")],
  ["at night", tokens(".a-scene", '[data-theme="dark"] .a-scene')],
])("the green scene %s", (_, green) => {
  it.each(["--ink", "--ink-soft", "--brand", "--color-error-text"])("%s can be read on it and on its boxes", (name) => {
    for (const ground of ["--ground", "--surface-2", "--tint"]) expect(contrast(green[name], green[ground]), `${name} on ${ground}`).toBeGreaterThanOrEqual(4.5);
  });

  it("its button, its liquid and the edges of what you type into can be read too", () => {
    expect(contrast(green["--on-brand"], green["--brand"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(green["--on-wave"], green["--wave"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(green["--on-wave-soft"], green["--wave"])).toBeGreaterThanOrEqual(4.5);
    expect(contrast(green["--line-strong"], green["--ground"])).toBeGreaterThanOrEqual(3);
  });

  it("its words can be read where the light falls, where the liquid is deepest, on a pale pile and on a filled button", () => {
    const [r, g, b, a] = green["--glow"].match(/[\d.]+/g)!.map(Number);
    const ground = [1, 3, 5].map((i) => parseInt(green["--ground"].slice(i, i + 2), 16));
    const lit = `#${[r, g, b].map((c, i) => Math.round(c * a + ground[i] * (1 - a)).toString(16).padStart(2, "0")).join("")}`;
    for (const name of ["--ink", "--ink-soft"]) expect(contrast(green[name], lit), `${name} in the light`).toBeGreaterThanOrEqual(4.5);
    for (const water of ["--wave-deep", "--wave-pale"]) {
      for (const name of ["--on-wave", "--on-wave-soft"]) expect(contrast(green[name], green[water]), `${name} on ${water}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(green["--on-brand"], green["--brand-fill"])).toBeGreaterThanOrEqual(4.5);
  });
});

it.each([
  ["by day", tokens(":root")],
  ["at night", tokens(":root", '[data-theme="dark"] .theme-auto')],
])("a filled button on a plain page can be read %s", (_, page) => {
  expect(contrast(page["--on-brand"], page["--brand-fill"])).toBeGreaterThanOrEqual(4.5);
});

it("what hangs under a scene from outside it has its green, by day and at night", () => {
  expect(tokens(":root")["--scene"]).toBe(tokens(".a-scene")["--ground"]);
  // A scene declares every name again, so it needs its own night value for the edge that hangs from it
  expect(tokens(".a-scene", '[data-theme="dark"] .a-scene')["--scene"]).toBe(tokens('[data-theme="dark"] .a-scene')["--ground"]);
  expect(tokens('[data-theme="dark"] .theme-auto')["--scene"]).toBe(tokens('[data-theme="dark"] .a-scene')["--ground"]);
});

describe("every page opens in the green scene", () => {
  it.each([
    ["Home", <HomePage />, "/", "*"],
    ["Today", <TodayPage />, "/app", "*"],
    ["Practice", <PracticePage />, "/practice", "*"],
    ["Mistakes", <MistakesPage />, "/mistakes", "*"],
    ["Progress", <ProgressPage />, "/progress", "*"],
    ["the word list", <WordListPage />, "/words/list", "*"],
    ["a lesson", <LessonPage />, "/lessons/circles", "/lessons/:slug"],
    ["How it works", <AboutPage />, "/about", "*"],
    ["Feedback", <FeedbackPage />, "/feedback", "*"],
    ["a saved test that is gone", <SavedRunReviewPage />, "/review/gone", "/review/:runId"],
    ["a wrong address", <NotFoundPage />, "/nowhere", "*"],
  ])("%s", (_, page, at, path) => {
    show(page, at, path);
    expect(screen.getByRole("heading", { level: 1 }).closest(".a-scene")).not.toBeNull();
  });

  it("the bar is part of it", () => {
    show(<TopBar home="/app" />, "/app");
    expect(screen.getByRole("banner")).toHaveClass("a-scene");
  });

  it("is there at once when a page changes, and only what it holds comes in: it would flash white in between", () => {
    expect(bare("system")).toMatch(/\.ui-route-enter:has\(\.a-page > \.a-scene\)\s*\{\s*animation:\s*none/);
    expect(bare("app")).toMatch(/\.a-page > \.a-scene\s*\{[^}]*animation:\s*none/);
  });
});

describe("the phone's own bar above the page", () => {
  it("is green with the site's bar, and goes back when the bar leaves", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#ffffff"><meta name="theme-color" content="#0c0e11">';
    const colors = () => [...document.querySelectorAll('meta[name="theme-color"]')].map((one) => one.getAttribute("content"));
    const view = show(<TopBar home="/app" />, "/app");
    expect(new Set(colors()).size).toBe(1);
    expect(colors()[0]).not.toBe("#ffffff");
    view.unmount();
    expect(colors()).toEqual(["#ffffff", "#0c0e11"]);
  });
});

describe("Practice", () => {
  it("keeps the ways to practice on screen: their row is not inside a green part that ends", () => {
    const { container } = show(<PracticePage />, "/practice");
    expect(container.querySelector(".a-page > .pr-tabs")).not.toBeNull();
  });

  it("shows how a skill is going as a bar with its number, and a skill never tried by its questions", () => {
    show(<PracticePage />, "/practice");
    const row = screen.getByRole("link", { name: /^Practice Circles/ });
    expect(row.querySelector(".a-bar")).toBeNull();
    expect(within(row).getByText(/\d+ questions/)).toBeInTheDocument();
  });
});
