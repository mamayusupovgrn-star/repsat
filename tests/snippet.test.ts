import { describe, expect, it } from "vitest";
import { snippet } from "../src/components/practice/snippet";
import { textOf } from "../src/data/question-store";
import { getAllSectionQuestions } from "../src/data/questions";
import { FULL_TOPICS } from "./full-topics";
import type { Question } from "../src/data/schemas/question-schema";

const ALL = [...textOf(getAllSectionQuestions("rw")), ...textOf(getAllSectionQuestions("math")), ...FULL_TOPICS.flatMap((topic) => topic.questions)];
const short = (prompt: string) => snippet({ prompt } as Question);

describe("the one-line preview of a question", () => {
  it("turns math code into signs a person can read", () => {
    expect(short("Side $\\overline{BC}$ of triangle ABC")).toBe("Side BC of triangle ABC");
    expect(short("angles of $x^\\circ$ and $(2x)^{\\circ}$")).toBe("angles of x° and (2x)°");
    expect(short("If $\\frac{x+1}{2} \\le 3$")).toBe("If (x+1)/2 ≤ 3");
    expect(short("What is $\\sqrt{\\frac{1}{4}}$?")).toBe("What is √(1/4)?");
    expect(short("$\\sqrt[3]{x^2} \\cdot x$")).toBe("³√(x²) · x");
    expect(short("the graph of $y = x^2 - 3x^{10}$")).toBe("the graph of y = x² - 3x¹⁰");
    expect(short("a total of $\\$45$ for $x$ tickets")).toBe("a total of $45 for x tickets");
  });

  it("keeps the dollar sign of a price", () => {
    expect(short("The agency introduced flat $2 passes, down from $3.20")).toBe("The agency introduced flat $2 passes, down from $3.20");
    expect(short("A ticket costs $5 for $x$ riders and $\\$2$ more later")).toBe("A ticket costs $5 for x riders and $2 more later");
  });

  it("keeps the blank of a question, but no marks around words", () => {
    expect(short("began in the early ______ across the *United* States")).toBe("began in the early ____ across the United States");
  });

  it("starts a pair of texts with the first sentence, not with its label", () => {
    expect(short("Text 1\nMany city planners like trees.\n\nText 2\nOthers do not.")).toBe("Many city planners like trees. Text 2 Others do not.");
  });

  it("ends a long one after a whole word", () => {
    const text = short(`${"seven77 ".repeat(20)}end`);
    expect(text).toMatch(/seven77…$/);
    expect(text.length).toBeLessThanOrEqual(91);
    expect(snippet({ prompt: "seven77 ".repeat(20) } as Question, 130).length).toBeGreaterThan(120);
  });

  it("does not put the dots after a full stop or a comma", () => {
    expect(snippet({ prompt: "Trees cool streets. Others disagree." } as Question, 22)).toBe("Trees cool streets…");
    expect(snippet({ prompt: "Trees, streets, and other things" } as Question, 17)).toBe("Trees, streets…");
  });

  it("leaves no code in any question's preview", () => {
    const withCode = ALL.map(snippet).filter((text) => /[\\{}]|sqrt|overline/.test(text));
    expect(withCode).toEqual([]);
  });
});
