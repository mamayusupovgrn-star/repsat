import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Explanation, explanationParts } from "../src/components/exam/Explanation";
import { FULL_TOPICS } from "./full-topics";

const lines = (text: string) => {
  const { container, unmount } = render(<Explanation text={text} />);
  const out = [...container.querySelectorAll("p")].map((p) => p.textContent);
  unmount();
  return out;
};

describe("the explanation of an answer", () => {
  it("gives each wrong choice its own paragraph, whether or not the text has a break there", () => {
    const why = ["Choice B is the best answer. It fits.", `Choice A is incorrect because it says "'no.'"`, "Choice C is incorrect because it is late."];
    expect(lines(why.join(" "))).toEqual(why);
    expect(lines(why.join("\n\n"))).toEqual(why);
  });

  it("does the same when two wrong choices are explained together", () => {
    expect(lines("Choice D is correct. Choices A and B are incorrect; they are too small. Choice C is incorrect; it is too big.")).toHaveLength(3);
    expect(lines("Choice B means the opposite, and Choices C and D are off topic.")).toHaveLength(1);
  });

  it("keeps a typed answer's explanation whole and still draws its math", () => {
    render(<Explanation text="Dividing by $2$ gives $x = 5$." />);
    expect(screen.getByText(/Dividing by/).closest("p")!.querySelectorAll(".katex")).toHaveLength(2);
  });

  it("starts a paragraph for every wrong choice in the topic questions", () => {
    const missed = FULL_TOPICS.flatMap((topic) => topic.questions).filter((q) => explanationParts(q.explanation).some((part) => /.Choice [A-D] is incorrect/.test(part)));
    expect(missed.map((q) => q.id)).toEqual([]);
  });
});
