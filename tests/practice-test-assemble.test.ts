import { describe, expect, it } from "vitest";
import {
  MODULE_SPEC,
  countCorrect,
  estimateSection,
  pickModule,
  poolQuestion,
  routeFor,
} from "../src/practice-test/assemble";
import type { QuestionInfo } from "../src/data/schemas/question-schema";

/** Deterministic random numbers, so a failure can be replayed */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

const levelsOf = (ids: string[]) =>
  ids.reduce<Record<string, number>>((acc, id) => {
    const d = poolQuestion(id)!.difficulty;
    acc[d] = (acc[d] ?? 0) + 1;
    return acc;
  }, {});

function rightAnswer(q: QuestionInfo): string {
  return q.type === "mcq" ? q.correctAnswer : (q.acceptedAnswers.exactRational ?? q.acceptedAnswers.acceptedDecimals[0]);
}

describe("practice test modules", () => {
  it.each(["rw", "math"] as const)("builds %s modules of the SAT's size with the right difficulty mix", (section) => {
    const random = seeded(7);
    const first = pickModule(section, "first", new Set(), new Set(), random);
    expect(first).toHaveLength(MODULE_SPEC[section].questions);
    expect(new Set(first).size).toBe(first.length);
    const mix = levelsOf(first);
    expect(Math.max(...Object.values(mix)) - Math.min(...Object.values(mix))).toBeLessThanOrEqual(1);

    const harder = pickModule(section, "harder", new Set(), new Set(first), random);
    expect(levelsOf(harder).easy ?? 0).toBe(0);
    expect(levelsOf(harder).hard).toBeGreaterThan(levelsOf(harder).medium);
    expect(harder.some((id) => first.includes(id))).toBe(false);

    const easier = pickModule(section, "easier", new Set(), new Set(first), random);
    expect(levelsOf(easier).hard ?? 0).toBe(0);
  });

  it("prefers questions the student hasn't seen, then reuses seen ones when they run out", () => {
    const seenOnce = new Set(pickModule("rw", "first", new Set(), new Set(), seeded(1)));
    const next = pickModule("rw", "first", seenOnce, new Set(), seeded(2));
    expect(next.filter((id) => seenOnce.has(id))).toEqual([]);

    // Twenty earlier tests cover most of the RW pool; a new one still fills every slot
    const everything = new Set(
      Array.from({ length: 20 }, (_, i) => pickModule("rw", "first", new Set(), new Set(), seeded(i + 10))).flat(),
    );
    expect(pickModule("rw", "first", everything, new Set(), seeded(3))).toHaveLength(27);
  });

  it("routes to the harder Module 2 at 60% right", () => {
    const ids = pickModule("math", "first", new Set(), new Set(), seeded(4));
    const answers = (n: number) => Object.fromEntries(ids.slice(0, n).map((id) => [id, rightAnswer(poolQuestion(id)!)]));
    expect(countCorrect(ids, answers(14))).toBe(14);
    expect(routeFor(ids, answers(14))).toBe("harder"); // 14 of 22 = 64%
    expect(routeFor(ids, answers(13))).toBe("easier"); // 13 of 22 = 59%
  });

  it("estimates a range that rises with right answers and is lower on the easier route", () => {
    const ids = pickModule("rw", "first", new Set(), new Set(), seeded(5));
    const all = Object.fromEntries(ids.map((id) => [id, rightAnswer(poolQuestion(id)!)]));
    expect(estimateSection("rw", ids, all, "harder")).toMatchObject({ low: 770, high: 800, correct: 27 });
    expect(estimateSection("rw", ids, {}, "easier")).toMatchObject({ low: 200, high: 230, correct: 0 });
    const half = Object.fromEntries(ids.slice(0, 14).map((id) => [id, all[id]]));
    expect(estimateSection("rw", ids, half, "harder").low).toBeGreaterThan(estimateSection("rw", ids, half, "easier").high);
  });
});
