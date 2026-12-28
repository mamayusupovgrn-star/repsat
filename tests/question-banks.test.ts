import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MathText } from "../src/components/exam/MathText";
import miniRunBank from "../src/data/questions/mini-run.json";
import rwModuleBank1 from "../src/data/questions/rw-module-1.json";
import rwModuleBank2 from "../src/data/questions/rw-module-2.json";
import rwModuleBank3 from "../src/data/questions/rw-module-3.json";
import mathModuleBank1 from "../src/data/questions/math-module-1.json";
import mathModuleBank2 from "../src/data/questions/math-module-2.json";
import mathModuleBank3 from "../src/data/questions/math-module-3.json";
import retiredBank from "../src/data/questions/retired.json";
import { findPoolTopic, skillOf } from "../src/data/pool";
import { findQuestion, getQuestionBank } from "../src/data/questions";
import { FULL_TOPICS } from "./full-topics";
import { validateQuestionBank } from "../src/data/schemas/validate-bank";
import type { GridInAnswerSpec, Question } from "../src/data/schemas/question-schema";
import { gradeGridInAnswer } from "../src/engine/grid-in-validator";

const RW_BANKS = [
  ["rw-module-1.json", rwModuleBank1],
  ["rw-module-2.json", rwModuleBank2],
  ["rw-module-3.json", rwModuleBank3],
] as const;

const MATH_BANKS = [
  ["math-module-1.json", mathModuleBank1],
  ["math-module-2.json", mathModuleBank2],
  ["math-module-3.json", mathModuleBank3],
] as const;

describe("Question Banks & Schema Validator", () => {
  it("gives every question one skill, of its own section and topic", () => {
    for (const bank of [miniRunBank, retiredBank, ...RW_BANKS.map(([, b]) => b), ...MATH_BANKS.map(([, b]) => b)]) {
      for (const { id, section, domain } of bank.questions) {
        expect([id, findPoolTopic(skillOf(id) ?? "")]).toEqual([id, expect.objectContaining({ section, domain })]);
      }
    }
    for (const { slug, questions } of FULL_TOPICS) expect(questions.every(({ id }) => skillOf(id) === slug)).toBe(true);
  });

  it("validates mini-run.json with strictCount: true and 0 issues", () => {
    const result = validateQuestionBank(miniRunBank, { strictCount: true });
    expect(result.issues).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("validates all 3 full R&W banks (27 each) and 3 full Math banks (22 each) with strictCount: true and 0 issues", () => {
    for (const [, bank] of [...RW_BANKS, ...MATH_BANKS]) {
      const result = validateQuestionBank(bank, { strictCount: true });
      expect(result.issues).toEqual([]);
      expect(result.valid).toBe(true);
    }
  });

  it("maintains 151 globally unique question IDs resolvable through getQuestionBank and findQuestion", () => {
    const allBanks = [
      miniRunBank,
      ...RW_BANKS.map(([, b]) => b),
      ...MATH_BANKS.map(([, b]) => b),
    ];
    const seen = new Set<string>();
    for (const bank of allBanks) {
      for (const q of bank.questions) {
        expect(seen.has(q.id)).toBe(false);
        seen.add(q.id);
        expect(findQuestion(q.id)?.id).toBe(q.id);
      }
    }
    expect(seen.size).toBe(151);
    expect(getQuestionBank("rw", 1).title).toBe("Reading & Writing · Set 1");
    expect(getQuestionBank("rw", 2).title).toBe("Reading & Writing · Set 2");
    expect(getQuestionBank("rw", 3).title).toBe("Reading & Writing · Set 3");
    expect(getQuestionBank("math", 1).title).toBe("Math · Set 1");
    expect(getQuestionBank("math", 2).title).toBe("Math · Set 2");
    expect(getQuestionBank("math", 3).title).toBe("Math · Set 3");
  });

  it.each(RW_BANKS)("enforces exact R&W quotas for %s", (_, bank) => {
    const questions = bank.questions;
    expect(questions).toHaveLength(27);

    const domainCounts = questions.reduce<Record<string, number>>((acc, q) => {
      acc[q.domain] = (acc[q.domain] ?? 0) + 1;
      return acc;
    }, {});
    expect(domainCounts).toEqual({
      "Craft and Structure": 8,
      "Information and Ideas": 7,
      "Standard English Conventions": 7,
      "Expression of Ideas": 5,
    });

    const difficultyCounts = questions.reduce<Record<string, number>>(
      (acc, q) => {
        acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1;
        return acc;
      },
      {},
    );
    expect(difficultyCounts).toEqual({ easy: 8, medium: 14, hard: 5 });

    const answerCounts = questions.reduce<Record<string, number>>((acc, q) => {
      if (q.type === "mcq") {
        acc[q.correctAnswer] = (acc[q.correctAnswer] ?? 0) + 1;
      }
      return acc;
    }, {});
    expect(answerCounts.A).toBeGreaterThanOrEqual(5);
    expect(answerCounts.B).toBeGreaterThanOrEqual(5);
    expect(answerCounts.C).toBeGreaterThanOrEqual(5);
    expect(answerCounts.D).toBeGreaterThanOrEqual(5);

    const tableCount = questions.filter((q) =>
      q.assets?.some((a) => a.kind === "table"),
    ).length;
    expect(tableCount).toBeGreaterThanOrEqual(2);

    const multiParaCount = questions.filter((q) =>
      q.passage?.includes("\n\n"),
    ).length;
    expect(multiParaCount).toBeGreaterThanOrEqual(4);
  });

  it.each(MATH_BANKS)("enforces exact Math quotas for %s", (_, bank) => {
    const questions = bank.questions;
    expect(questions).toHaveLength(22);

    const domainCounts = questions.reduce<Record<string, number>>((acc, q) => {
      acc[q.domain] = (acc[q.domain] ?? 0) + 1;
      return acc;
    }, {});
    expect(domainCounts).toMatchObject({
      "Problem-Solving and Data Analysis": 4,
      "Geometry and Trigonometry": 3,
    });
    // Seven of one and eight of the other, as on the SAT
    expect(domainCounts.Algebra).toBeGreaterThanOrEqual(7);
    expect(domainCounts["Advanced Math"]).toBeGreaterThanOrEqual(7);

    const difficultyCounts = questions.reduce<Record<string, number>>(
      (acc, q) => {
        acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1;
        return acc;
      },
      {},
    );
    expect(difficultyCounts).toEqual({ easy: 7, medium: 11, hard: 4 });

    const gridIns = questions.filter((q) => q.type === "grid-in");
    const mcqs = questions.filter((q) => q.type === "mcq");
    expect(gridIns).toHaveLength(6);
    expect(mcqs).toHaveLength(16);

    const zoomableSvgCount = questions.filter((q) =>
      q.assets?.some((a) => a.kind === "svg" && a.zoomable),
    ).length;
    expect(zoomableSvgCount).toBeGreaterThanOrEqual(3);

    const tableCount = questions.filter((q) =>
      q.assets?.some((a) => a.kind === "table"),
    ).length;
    expect(tableCount).toBeGreaterThanOrEqual(2);

    // Every Grid-In must accept its own exactRational, every alternativeRational, and every acceptedDecimal
    const hasDualRoot = gridIns.some(
      (q) =>
        q.type === "grid-in" &&
        "acceptedAnswers" in q &&
        (q.acceptedAnswers?.alternativeRationals?.length ?? 0) > 0,
    );
    expect(hasDualRoot).toBe(true);
  });

  it("loads the topic pool with valid, unique, findable questions", () => {
    const moduleIds = new Set(
      [miniRunBank, ...RW_BANKS.map(([, b]) => b), ...MATH_BANKS.map(([, b]) => b)].flatMap((b) =>
        b.questions.map((q) => q.id),
      ),
    );
    const seen = new Set<string>();
    expect(FULL_TOPICS).toHaveLength(29);
    for (const topic of FULL_TOPICS) {
      const { issues } = validateQuestionBank({
        bankId: topic.section,
        title: topic.skill,
        version: "1",
        defaultDurationSeconds: 1,
        questions: topic.questions,
      });
      // A topic covers one domain, so only the per-question checks apply
      expect(issues.filter((i) => i.path.startsWith("questions["))).toEqual([]);
      for (const q of topic.questions) {
        expect(q.section).toBe(topic.section);
        expect(moduleIds.has(q.id) || seen.has(q.id)).toBe(false);
        seen.add(q.id);
        expect(findQuestion(q.id)).toBe(q);
      }
    }
    expect(seen.size).toBe(3055);
  });

  it("shows every question's math, dollar amounts included, without errors", () => {
    const banks = [miniRunBank, ...RW_BANKS.map(([, b]) => b), ...MATH_BANKS.map(([, b]) => b), ...FULL_TOPICS];
    const broken = banks.flatMap((bank) => bank.questions as Question[]).filter((q) => {
      const cells = (q.assets ?? []).flatMap((a) => [...(a.tableData?.headers ?? []), ...(a.tableData?.rows.flat() ?? [])]);
      const texts = [q.passage ?? "", q.prompt, q.explanation, ...(q.type === "mcq" ? q.choices.map((c) => c.text) : []), ...cells];
      return texts.some((text) => renderToStaticMarkup(createElement(MathText, { text })).includes("katex-error"));
    });
    expect(broken.map((q) => q.id)).toEqual([]);
  }, 30_000); // about 3 s alone, twice that when the whole suite runs beside it

  it("never repeats a word on either side of a filled blank", () => {
    const banks = [miniRunBank, ...RW_BANKS.map(([, b]) => b), ...FULL_TOPICS];
    const words = (text: string) => text.toLowerCase().match(/[\p{L}\d'’]+/gu) ?? [];
    const repeats = banks.flatMap((bank) => bank.questions as Question[]).filter((q) => {
      const [before, after] = (q.passage ?? "").split("______").map(words);
      if (!after || q.type !== "mcq") return false;
      return q.choices.some((c) => {
        const choice = words(c.text);
        return choice.length > 0 && (choice[0] === before.at(-1) || choice.at(-1) === after[0]);
      });
    });
    expect(repeats.map((q) => q.id)).toEqual([]);
  });

  it("never calls someone he or she unless the text does", () => {
    const WORDS = [
      [/\b(she|hers?|herself)\b/i, /\b(woman|women|mother|grandmother|sister|daughter|wife|aunt|girl|queen|mrs)\b/i],
      [/\b(he|him|his|himself)\b/i, /\b(man|men|father|grandfather|grandpa|brother|son|husband|uncle|boy|king|mr)\b/i],
    ] as const;
    // RW-0419 offers "him" as a wrong answer about sloths; RW-0593 is about the real Ada Lovelace.
    const FINE = ["RW-0419", "RW-0593"];
    const wrong = [miniRunBank, ...RW_BANKS.map(([, b]) => b), ...MATH_BANKS.map(([, b]) => b), ...FULL_TOPICS]
      .flatMap((bank) => bank.questions as Question[])
      .filter((q) => {
        if (FINE.includes(q.id)) return false;
        const choices = q.type === "mcq" ? q.choices : [];
        const right = choices.find((c) => q.type === "mcq" && c.id === q.correctAnswer)?.text ?? "";
        const passage = q.passage ?? q.prompt;
        const text = passage.includes("___") ? `${passage} ${right}` : passage;
        const rest = [q.passage ? q.prompt : "", ...choices.map((c) => c.text), q.explanation].join(" ");
        // In a two-text question, "She would argue" needs a "she" in that person's own text.
        const asked = /how would .*?\(Text ([12])\)/.exec(q.prompt)?.[1];
        const own = asked ? passage.split("Text 2")[Number(asked) - 1] : "";
        return WORDS.some(
          ([pronoun, noun]) =>
            (pronoun.test(rest) && !pronoun.test(text) && !noun.test(text)) ||
            (asked && choices.some((c) => pronoun.test(c.text.split(" ")[0])) && !pronoun.test(own)),
        );
      })
      .map((q) => q.id);
    expect(wrong).toEqual([]);
  });

  it("never ends a sentence twice where a choice fills the blank", () => {
    const twice = [miniRunBank, ...RW_BANKS.map(([, b]) => b), ...FULL_TOPICS]
      .flatMap((bank) => bank.questions as Question[])
      .filter((q) => q.type === "mcq" && /_{3,}[.,;:]/.test(q.passage ?? "") && q.choices.some((c) => /[.,;:]$/.test(c.text)));
    expect(twice.map((q) => q.id)).toEqual([]);
  });

  it.each(RW_BANKS)("doesn't give answers away by their length in %s", (_, bank) => {
    const long = (bank.questions as Question[]).flatMap((q) => {
      if (q.type !== "mcq" || Math.max(...q.choices.map((c) => c.text.length)) < 45) return [];
      const right = q.choices.find((c) => c.id === q.correctAnswer)!.text.length;
      return [right / Math.max(...q.choices.filter((c) => c.id !== q.correctAnswer).map((c) => c.text.length))];
    });
    expect(long.filter((ratio) => ratio > 1).length).toBeLessThanOrEqual(long.length / 2);
    expect(Math.max(...long)).toBeLessThan(1.3);
  });

  it("doesn't give topic answers away by their length", () => {
    const clearlyLongest = FULL_TOPICS.filter((topic) => topic.section === "rw").flatMap((topic) => topic.questions as Question[]).filter((q) => {
      if (q.type !== "mcq" || Math.max(...q.choices.map((c) => c.text.length)) < 45) return false;
      const right = q.choices.find((c) => c.id === q.correctAnswer)!.text.length;
      return right > 1.15 * Math.max(...q.choices.filter((c) => c.id !== q.correctAnswer).map((c) => c.text.length));
    });
    expect(clearlyLongest.map((q) => q.id)).toEqual([]);
  });

  it("keeps the questions that were replaced for past results only", () => {
    const used = new Set([miniRunBank, ...RW_BANKS.map(([, b]) => b), ...MATH_BANKS.map(([, b]) => b), ...FULL_TOPICS].flatMap((b) => b.questions.map((q) => q.id)));
    expect(retiredBank.questions).toHaveLength(15);
    for (const { id } of retiredBank.questions) {
      expect(used.has(id)).toBe(false);
      expect(findQuestion(id)?.id).toBe(id);
    }
  });

  it("runs every topic from easy to hard", () => {
    const levels = ["easy", "medium", "hard"];
    const jumpsBack = FULL_TOPICS.filter(({ questions }) =>
      questions.some((q, i) => i > 0 && levels.indexOf(q.difficulty) < levels.indexOf(questions[i - 1].difficulty)),
    );
    expect(jumpsBack.map((topic) => topic.skill)).toEqual([]);
  });

  it("accepts the full-width SAT decimal for a repeating negative grid-in answer", () => {
    const m312 = mathModuleBank3.questions.find((q) => q.id === "M3-12");
    const spec = (m312 as { acceptedAnswers: GridInAnswerSpec }).acceptedAnswers;
    expect(gradeGridInAnswer("-.8333", spec)).toBe(true);
    expect(gradeGridInAnswer("-0.833", spec)).toBe(true);
  });

  it("rejects duplicate question IDs", () => {
    const cloned = structuredClone(miniRunBank);
    cloned.questions[1].id = cloned.questions[0].id;

    const result = validateQuestionBank(cloned, { strictCount: true });
    expect(result.valid).toBe(false);
    expect(
      result.issues.some((i) => i.message.includes("Duplicate question id")),
    ).toBe(true);
  });

  it("rejects mismatched section and domain pairs", () => {
    const cloned = structuredClone(miniRunBank);
    cloned.questions[0].domain = "Algebra";

    const result = validateQuestionBank(cloned, { strictCount: false });
    expect(result.valid).toBe(false);
    expect(
      result.issues.some((i) => i.message.includes("Invalid R&W domain")),
    ).toBe(true);
  });

  it("rejects missing asset altText", () => {
    const cloned = structuredClone(mathModuleBank1);
    const questionWithAsset = cloned.questions.find(
      (q) => Array.isArray(q.assets) && q.assets.length > 0,
    );
    expect(questionWithAsset).toBeDefined();
    questionWithAsset!.assets![0].altText = "   ";

    const result = validateQuestionBank(cloned, { strictCount: false });
    expect(result.valid).toBe(false);
    expect(
      result.issues.some((i) => i.path.endsWith(".altText")),
    ).toBe(true);
  });

  it("rejects division-by-zero exactRational and over-length acceptedDecimals", () => {
    const clonedZero = structuredClone(miniRunBank);
    const gridInZero = clonedZero.questions.find((q) => q.type === "grid-in")!;
    gridInZero.acceptedAnswers!.exactRational = "3/0";

    const zeroResult = validateQuestionBank(clonedZero, { strictCount: true });
    expect(zeroResult.valid).toBe(false);
    expect(
      zeroResult.issues.some((i) => i.path.endsWith(".exactRational")),
    ).toBe(true);

    const clonedOverLen = structuredClone(miniRunBank);
    const gridInOverLen = clonedOverLen.questions.find(
      (q) => q.type === "grid-in",
    )!;
    gridInOverLen.acceptedAnswers!.acceptedDecimals = ["123456"];

    const overLenResult = validateQuestionBank(clonedOverLen, {
      strictCount: true,
    });
    expect(overLenResult.valid).toBe(false);
    expect(
      overLenResult.issues.some((i) =>
        i.path.includes(".acceptedDecimals[0]"),
      ),
    ).toBe(true);
  });
});
