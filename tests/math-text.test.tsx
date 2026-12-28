import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MathText } from "../src/components/exam/MathText";

const POOL = import.meta.glob<{ questions: { id: string; prompt: string; explanation: string }[] }>("../src/data/pool/math/*.json", { eager: true, import: "default" });

afterEach(cleanup);

/** What each no-break group shows, with the hidden MathML copy of the math left out */
function groups(text: string) {
  const { container } = render(<MathText text={text} />);
  container.querySelectorAll(".katex-mathml").forEach((el) => el.remove());
  return {
    all: container.textContent,
    kept: [...container.querySelectorAll<HTMLElement>("span")].filter((s) => s.style.whiteSpace === "nowrap").map((s) => s.textContent),
  };
}

describe("MathText line breaks", () => {
  it("keeps math on the same line as the text that touches it", () => {
    const { all, kept } = groups("What is the $x$-coordinate of the point ($a$, $b$)?");
    expect(kept).toEqual(["x-coordinate", "(a,", "b)?"]);
    expect(all).toBe("What is the x-coordinate of the point (a, b)?");
  });

  it("keeps two pieces of math joined by text without spaces on one line", () => {
    expect(groups("Pages $3$–$7$, then stop").kept).toEqual(["3–7,"]);
  });

  it("lets long math flow over lines like text, and keeps short math whole", () => {
    const { container } = render(<MathText text="If $x = 2$, then $(3x - k)^2 = (3x)^2 - 2(3x)(k) + k^2$." />);
    const math = [...container.querySelectorAll(".katex")].map((el) => el.parentElement!.style);
    expect(math.map((s) => s.display)).toEqual(["inline-block", "inline"]);
    // Breaks are allowed only between the parts of the long one, so its full stop never starts a line alone
    expect(math.map((s) => s.whiteSpace)).toEqual(["normal", "nowrap"]);
    const [short, long] = [...container.querySelectorAll(".katex-html")];
    expect(short.querySelectorAll("wbr")).toHaveLength(0);
    expect(long.querySelectorAll("wbr")).toHaveLength(long.children.length - 1 - long.querySelectorAll("wbr").length);
    expect(long.querySelectorAll("wbr").length).toBeGreaterThan(2);
    expect(long.firstElementChild?.tagName).toBe("SPAN");
    expect(long.lastElementChild?.tagName).toBe("SPAN");
  });

  it("shows two prices in one text as prices, not as math", () => {
    const text = "A pass costs $14 per week and $45 per month, a rise of $2-$3.";
    const { container } = render(<MathText text={text} />);
    expect(container.querySelectorAll(".katex")).toHaveLength(0);
    expect(container.textContent).toBe(text);
  });

  it("still finds math that comes after a price", () => {
    const { container } = render(<MathText text="It costs $5 to rent $x$ boats." />);
    expect(container.querySelectorAll(".katex")).toHaveLength(1);
    expect(container.textContent).toContain("It costs $5 to rent ");
  });

  it("has no long list of numbers inside one piece of math, which phones would cut off", () => {
    const questions = Object.values(POOL).flatMap((topic) => topic.questions);
    expect(questions.length).toBeGreaterThan(900);
    const tooLong = questions.filter((q) =>
      [...`${q.prompt}\n${q.explanation}`.matchAll(/(?<!\\)\$([^$\n]+)\$/g)].some((m) => m[1].split(", ").length > 6),
    );
    expect(tooLong.map((q) => q.id)).toEqual([]);
  });
});

describe("before the code that draws math is here", () => {
  it("shows the math as plain text, then draws it", async () => {
    vi.resetModules();
    const { MathText: Early } = await import("../src/components/exam/MathText");
    const { container } = render(<Early text="The slope is $\frac{x+1}{2}$ here." />);
    expect(container).toHaveTextContent("The slope is (x+1)/2 here.");
    await waitFor(() => expect(container.querySelector(".katex")).not.toBeNull());
  });
});
