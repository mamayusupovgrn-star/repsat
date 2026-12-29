import { describe, expect, it } from "vitest";
import { buildTestCount, getBankInfo, getQuestionBank, moduleRunUrl } from "../src/data/questions";
import { POOL_TOPICS } from "../src/data/pool";

const topicOf = (id: string) => POOL_TOPICS.find((t) => t.questions.some((q) => q.id === id))?.slug;

describe("tests built from the topic pool", () => {
  it("builds a hard R&W short test: 10 hard R&W questions from 10 different skills, 12 minutes", () => {
    const bank = getQuestionBank("rw", 1, "hard-short-1");
    expect(bank.questions).toHaveLength(10);
    expect(bank.questions.every((q) => q.difficulty === "hard" && q.section === "rw")).toBe(true);
    expect(new Set(bank.questions.map((q) => topicOf(q.id))).size).toBe(10);
    expect(bank.defaultDurationSeconds).toBe(720);
    expect(bank.title).toBe("Reading & Writing · Hard · Short 1");
  });

  it("builds an easy Math module: 22 easy Math questions, 35 minutes", () => {
    const bank = getQuestionBank("math", 1, "easy-module-2");
    expect(bank.questions).toHaveLength(22);
    expect(bank.questions.every((q) => q.difficulty === "easy" && q.section === "math")).toBe(true);
    expect(bank.defaultDurationSeconds).toBe(2100);
    expect(bank.title).toBe("Math · Easy · Module 2");
  });

  it("gives the same questions for the same id, and different ones for the next test", () => {
    const ids = (build: string) => getQuestionBank("rw", 1, build).questions.map((q) => q.id);
    expect(ids("medium-module-1")).toEqual(ids("medium-module-1"));
    const second = new Set(ids("medium-module-2"));
    expect(ids("medium-module-1").some((id) => second.has(id))).toBe(false);
  });

  it("counts how many tests each level and length can fill", () => {
    expect(buildTestCount("rw", "module")).toBe(17);
    expect(buildTestCount("rw", "short")).toBe(46);
    expect(buildTestCount("math", "module")).toBe(27);
    expect(buildTestCount("math", "short")).toBe(60);
  });

  it("spreads every test across all skills, even when some skills have more questions than others", () => {
    for (const [level, tests] of [["easy", 60], ["medium", 60], ["hard", 60]] as const) {
      expect(buildTestCount("math", "short", level)).toBe(tests);
      for (let n = 1; n <= tests; n++) {
        const { questions } = getQuestionBank("math", 1, `${level}-short-${n}`);
        expect(new Set(questions.map((q) => topicOf(q.id))).size).toBe(10);
      }
    }
  });

  it("never puts two questions that look alike in one test", () => {
    const twins = (["rw", "math"] as const).flatMap((section) =>
      (["easy", "medium", "hard"] as const).flatMap((level) =>
        (["short", "module"] as const).flatMap((length) =>
          Array.from({ length: buildTestCount(section, length, level) }, (_, i) => `${level}-${length}-${i + 1}`).flatMap((build) => {
            const { questions } = getBankInfo(section, 1, build);
            return questions.filter((q) => questions.some(({ id }) => q.like?.includes(id))).map(({ id }) => `${section} ${build}: ${id}`);
          }),
        ),
      ),
    );
    expect(twins).toEqual([]);
  });

  it("falls back to the numbered set for an unknown or out-of-range id", () => {
    expect(getQuestionBank("rw", 2, "hard-module-99")).toBe(getQuestionBank("rw", 2));
    expect(getQuestionBank("rw", 1, "nonsense")).toBe(getQuestionBank("rw", 1));
  });

  it("puts the build id in the run URL", () => {
    expect(moduleRunUrl("rw", "timed", 1, "hard-short-1")).toBe("/run/rw?mode=timed&build=hard-short-1");
    expect(moduleRunUrl("math", "untimed", 2)).toBe("/run/math?mode=untimed&module=2");
  });
});
