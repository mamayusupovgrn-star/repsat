import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { PracticePage } from "../src/pages/PracticePage";
import { WordListPage } from "../src/pages/WordListPage";

const css = readFileSync("src/styles/app.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, list, body]) => ({ list: list.trim(), body }));
/** What every rule written for exactly this selector says, one after the other */
const says = (selector: string) => rules.filter(({ list }) => list.split(",").some((one) => one.trim() === selector)).map(({ body }) => body).join("\n");
const show = (element: React.ReactNode, at: string) =>
  render(<RouterProvider router={createMemoryRouter([{ path: "*", element }], { initialEntries: [at] })} />).container;

beforeEach(() => localStorage.clear());

describe("the bar that floats", () => {
  it("never holds the phone's fixed menu inside itself", () => {
    expect(says(".a-top")).toMatch(/position:\s*sticky/);
    expect(says(".a-top")).not.toMatch(/(^|[\s;])(-webkit-)?(filter|backdrop-filter|transform|translate|scale|will-change|contain|perspective)\s*:/);
  });

  it("has the green of the page behind it, wherever a page has the bar", () => {
    const behind = rules.find(({ list }) => list === ".app:has(> .a-top)");
    expect(behind?.body).toMatch(/var\(--scene\)/);
    expect(behind?.body).toMatch(/var\(--under\)/);
  });

  it.each([
    ["the ways to practice", <PracticePage key="p" />, "/practice", ".pr-tabs"],
    ["the search of the word list", <WordListPage key="w" />, "/words/list", ".wl-bar"],
  ])("keeps %s right under it while the page scrolls", (_, page, at, selector) => {
    expect(show(page, at).querySelector(selector)).not.toBeNull();
    expect(says(selector)).toMatch(/position:\s*sticky/);
    expect(says(selector)).toMatch(/[\s;]top:[^;]*var\(--under\)/);
  });

  it("keeps the page clear behind the two islands of Practice, and the green over that", () => {
    const layer = (list: string) => Number(rules.filter((rule) => rule.list.split(",").some((one) => one.trim() === list)).map(({ body }) => /z-index:\s*(\d+)/.exec(body)?.[1]).filter(Boolean).at(-1));
    const clear = layer(".a-page:has(> .pr-tabs)::before");
    expect(clear).toBeGreaterThan(0);
    for (const green of [".a-page > .a-scene:has(+ .pr-tabs)", ".pr-ways"]) expect(layer(green)).toBeGreaterThan(clear);
    expect(layer(".pr-tabs")).toBeGreaterThan(layer(".pr-ways"));
  });

  it.each([".a-doc [id]", ".pr-tab", ".pr-tab :is(a, button, input, select)", ".pr-group", ".wl :is(section, .wl-status)"])("leaves room for itself above %s", (selector) => {
    const body = rules.filter(({ list }) => list === selector).map((rule) => rule.body).join("\n");
    expect(body).toMatch(/scroll-margin-top:[^;]*var\(--under\)/);
  });
});
