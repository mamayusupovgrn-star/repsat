import { describe, expect, it } from "vitest";
import { poolQuestion } from "../src/practice-test/assemble";
import { lookalikes } from "../vite-lookalikes";

const math = (id: string, prompt: string) => ({ id, section: "math", skill: "s", prompt });
const reading = (id: string, passage: unknown) => ({ id, section: "rw", skill: id, prompt: "What is the main idea of the text?", passage });

describe("lookalike questions", () => {
  it("finds the same Math question with other numbers and letters", () => {
    const like = lookalikes([
      math("a", "What are all the solutions to the equation $x^2 - 7x = 0$?"),
      math("b", "What are all the solutions to the equation $y^2 - 12y = 0$?"),
      math("c", "A circle has a radius of $5$. What is the area of the circle, in square units?"),
    ]);
    expect(Object.fromEntries(like)).toEqual({ a: ["b"], b: ["a"] });
  });

  it("finds two texts on the same subject, whatever their skill", () => {
    const like = lookalikes([
      reading("a", "A honeybee that finds nectar performs a waggle dance inside the hive for the others."),
      reading("b", { text: "Inside the hive, a honeybee tells the others about nectar with a waggle dance." }),
      reading("c", "The painter mixed crushed minerals into oil to make pigments that never faded."),
      reading("d", "A violin maker lets the maple boards dry for years before carving them."),
    ]);
    expect(Object.fromEntries(like)).toEqual({ a: ["b"], b: ["a"] });
  });

  it("marks them in the real questions", () => {
    expect(poolQuestion("RW-0328")!.like).toContain("RW-0490");
    expect(poolQuestion("M-0470")!.like).toContain("M-1642");
  });
});
