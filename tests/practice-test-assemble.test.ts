import { describe, expect, it } from "vitest";
import { POOL_TOPICS } from "../src/data/pool";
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

  /** Both modules of a section, the second on the given route */
  const sectionOf = (section: "rw" | "math", route: "harder" | "easier", seed: number) => {
    const random = seeded(seed);
    const first = pickModule(section, "first", new Set(), new Set(), random);
    return [first, pickModule(section, route, new Set(), new Set(first), random)];
  };
  const routes = ["harder", "easier"] as const;
  const count = (ids: string[], test: (q: QuestionInfo) => boolean) => ids.filter((id) => test(poolQuestion(id)!)).length;

  it("keeps questions of one skill together, easy to hard, as on the SAT", () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const ids of routes.flatMap((route) => sectionOf("rw", route, seed))) {
        const questions = ids.map((id) => poolQuestion(id)!);
        const grammar = "Standard English Conventions";
        // Grammar questions go by difficulty alone, whatever the skill
        const groups = questions.map((q) => (q.domain === grammar ? grammar : q.skill)).filter((group, i, all) => group !== all[i - 1]);
        expect(groups).toEqual([
          "Words in Context",
          "Text Structure and Purpose",
          "Cross-Text Connections",
          "Central Ideas and Details",
          "Command of Evidence",
          "Inferences",
          grammar,
          "Transitions",
          "Rhetorical Synthesis",
        ]);
        for (const group of groups) {
          const levels = questions.filter((q) => q.skill === group || q.domain === group).map((q) => ["easy", "medium", "hard"].indexOf(q.difficulty));
          expect(levels).toEqual([...levels].sort());
        }
      }
    }
  });

  it("gives every skill its share of a section", () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const route of routes) {
        const rw = sectionOf("rw", route, seed).flat();
        expect(count(rw, (q) => q.skill === "Words in Context")).toBe(10);
        expect(count(rw, (q) => q.skill === "Cross-Text Connections")).toBe(2);
        const math = sectionOf("math", route, seed).flat();
        for (const { skill, domain } of math.map((id) => poolQuestion(id)!)) {
          const most = domain === "Advanced Math" ? 6 : domain === "Algebra" ? 4 : 2;
          expect(count(math, (q) => q.skill === skill)).toBeLessThanOrEqual(most);
        }
      }
    }
  });

  it("has a typed answer in a quarter of the Math questions", () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const route of routes) {
        expect(sectionOf("math", route, seed).map((ids) => count(ids, (q) => q.type === "grid-in"))).toEqual([6, 5]);
      }
    }
  });

  it("never has two lookalikes in one section", () => {
    for (let seed = 1; seed <= 60; seed++) {
      for (const section of ["rw", "math"] as const) {
        const ids = sectionOf(section, routes[seed % 2], seed).flat();
        for (const id of ids) expect(poolQuestion(id)!.like?.filter((other) => ids.includes(other)) ?? []).toEqual([]);
      }
    }
  });

  it("brings back the questions met longest ago first", () => {
    const all = POOL_TOPICS.filter((topic) => topic.section === "math").flatMap((topic) => topic.questions.map((q) => q.id));
    const recent = all.filter((_, i) => i % 2 === 0);
    const ids = pickModule("math", "first", new Set([...all.filter((_, i) => i % 2 === 1), ...recent]), new Set(), seeded(9));
    expect(ids).toHaveLength(22);
    expect(ids.filter((id) => recent.includes(id))).toEqual([]);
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
