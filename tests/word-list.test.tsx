import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { createMemoryRouter, MemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import indexHtml from "../index.html?raw";
import App from "../src/App";
import { PAGES } from "../src/config/pages";
import { WORDS } from "../src/data/words";
import { drawPages, prerenderPages } from "../src/prerender";
import { answerWord } from "../src/progress/words";
import { routes } from "../src/routes";

const open = (path = "/words/list") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
const shown = () => [...document.querySelectorAll("dt")].map((dt) => dt.firstChild!.textContent);
const search = (text: string) => fireEvent.input(screen.getByRole("searchbox", { name: "Find a word" }), { target: { value: text } });

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("the word list page", () => {
  it("has every word in order, each with its meaning and sentence, under its letter", () => {
    open();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(`${WORDS.length} SAT words`);
    expect(PAGES["/words/list"][0]).toContain(`${WORDS.length} SAT words`);
    expect(shown()).toEqual(WORDS.map(([word]) => word).sort());
    const text = document.querySelector("main")!.textContent!;
    for (const [, meaning, sentence] of WORDS) {
      expect(text).toContain(meaning);
      expect(text).toContain(sentence.replaceAll("*", ""));
    }
    for (const heading of screen.getAllByRole("heading", { level: 2 })) {
      const words = [...heading.closest("section")!.querySelectorAll("dt")];
      expect(words.length).toBeGreaterThan(0);
      for (const word of words) expect(word.textContent![0].toUpperCase()).toBe(heading.textContent);
    }
  });

  it("has a link to each letter that has words, which goes there and leaves the address alone", () => {
    open();
    const letters = within(screen.getByRole("navigation", { name: "Letters" })).getAllByRole("link");
    expect(letters.map((link) => link.textContent)).toEqual([...new Set(WORDS.map(([word]) => word[0].toUpperCase()))].sort());
    const gone: Element[] = [];
    Element.prototype.scrollIntoView = function () {
      gone.push(this);
    };
    const link = letters.find((one) => one.textContent === "P")!;
    // Without the app's code the link itself goes there
    expect(document.querySelector(link.getAttribute("href")!)!.querySelector("h2")!.textContent).toBe("P");
    expect(fireEvent.click(link)).toBe(false);
    expect(gone).toEqual([document.querySelector(link.getAttribute("href")!)]);
    expect(document.activeElement!.textContent).toBe("P");
  });

  it("finds a word by its start, the form in its sentence, or its meaning", () => {
    open();
    search("  AMBI");
    expect(shown().slice(0, 2)).toEqual(["ambiguous", "ambivalent"]);
    expect(screen.queryByRole("navigation", { name: "Letters" })).toBeNull();
    search("undermined");
    expect(shown()).toEqual(["undermine"]);
    // Only a whole word, or the start of one, in a meaning
    search("hide");
    expect(shown()).toContain("conceal");
    // Words that start with it come before words whose meaning has it
    search("large");
    expect(shown()).toContain("substantial");
    search("");
    expect(shown()).toHaveLength(WORDS.length);
  });

  it("says how many it found, and when there are none", () => {
    open();
    expect(screen.getByRole("status").textContent).toBe("");
    search("ambi");
    expect(screen.getByRole("status").textContent).toBe(`${shown().length} words`);
    search("ubiquitous");
    expect(screen.getByRole("status").textContent).toBe("1 word");
    search("zzz");
    expect(shown()).toEqual([]);
    expect(screen.getByRole("status").textContent).toBe("No word matches \u201czzz\u201d.");
  });

  it("marks only the learned words", () => {
    answerWord("abundant", true, new Date());
    answerWord("adhere", false, new Date());
    open();
    expect(screen.getAllByText("Learned").map((mark) => mark.closest("dt")!.firstChild!.textContent)).toEqual(["abundant"]);
  });

  it("opens the day's cards, which come back here when closed", async () => {
    open();
    fireEvent.click(screen.getByRole("link", { name: "Learn 10 a day" }));
    fireEvent.click(await screen.findByRole("button", { name: /close|exit/i }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(`${WORDS.length} SAT words`);
  });

  it("can be reached from the cards, while they are done and after, and from every page's end", () => {
    open("/words");
    expect(screen.getByRole("link", { name: "All words" }).getAttribute("href")).toBe("/words/list");
    cleanup();
    for (const [word] of WORDS) answerWord(word, true, new Date());
    open("/words");
    expect(screen.getByRole("link", { name: "All words" }).getAttribute("href")).toBe("/words/list");
    cleanup();
    open("/about");
    expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "SAT words" }).getAttribute("href")).toBe("/words/list");
  });
});

describe("the word list's file", () => {
  let drawn: Record<string, string>;
  beforeAll(async () => {
    drawn = await drawPages();
  }, 60_000);

  it("has every word in it, to be read before the app loads or without it", () => {
    const file = prerenderPages(indexHtml, undefined, drawn)["words/list/index.html"];
    const root = new DOMParser().parseFromString(file, "text/html").getElementById("root")!;
    expect(root.querySelectorAll("dt")).toHaveLength(WORDS.length);
    expect(root.textContent).toContain(WORDS[0][1]);
    expect(file).not.toContain("<noscript><h1>");
  });

  it("is taken over in place, keeps what was typed early, and then marks the learned words", async () => {
    answerWord("abundant", true, new Date());
    const container = document.createElement("div");
    container.innerHTML = drawn["/words/list"];
    document.body.append(container);
    const input = container.querySelector("input")!;
    input.value = "abundant";
    const router = createMemoryRouter(routes, { initialEntries: ["/words/list"] });
    await vi.waitFor(() => expect(router.state.initialized).toBe(true), 10_000);
    const errors: unknown[] = [];
    let root: Root;
    await act(async () => {
      root = hydrateRoot(container, <RouterProvider router={router} />, { onRecoverableError: (error) => void errors.push(error) });
    });
    expect(errors).toEqual([]);
    expect(container.querySelector("input")).toBe(input);
    expect(input.value).toBe("abundant");
    expect(shown()).toEqual(["abundant"]);
    expect(screen.getByText("Learned")).toBeTruthy();
    act(() => root.unmount());
    container.remove();
  });
});
