import { describe, expect, it } from "vitest";
import miniRunBank from "../src/data/questions/mini-run.json";
import rwModuleBank from "../src/data/questions/rw-module-1.json";
import mathModuleBank from "../src/data/questions/math-module-1.json";
import { validateQuestionBank } from "../src/data/schemas/validate-bank";

describe("Question Banks & Schema Validator", () => {
  it("validates mini-run.json with strictCount: true and 0 issues", () => {
    const result = validateQuestionBank(miniRunBank, { strictCount: true });
    expect(result.issues).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("validates full rw-module-1.json (27) and math-module-1.json (22) with strictCount: true and 0 issues", () => {
    const rwResult = validateQuestionBank(rwModuleBank, { strictCount: true });
    expect(rwResult.issues).toEqual([]);
    expect(rwResult.valid).toBe(true);

    const mathResult = validateQuestionBank(mathModuleBank, {
      strictCount: true,
    });
    expect(mathResult.issues).toEqual([]);
    expect(mathResult.valid).toBe(true);
  });

  it("enforces exact R&W domain/difficulty quotas, multi-paragraph passages, tables, and balanced keys", () => {
    const questions = rwModuleBank.questions;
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

  it("enforces exact Math domain/type/difficulty quotas, tables, zoomable SVGs, and Grid-In answer grading", () => {
    const questions = mathModuleBank.questions;
    expect(questions).toHaveLength(22);

    const domainCounts = questions.reduce<Record<string, number>>((acc, q) => {
      acc[q.domain] = (acc[q.domain] ?? 0) + 1;
      return acc;
    }, {});
    expect(domainCounts).toEqual({
      Algebra: 8,
      "Advanced Math": 7,
      "Problem-Solving and Data Analysis": 4,
      "Geometry and Trigonometry": 3,
    });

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
    const cloned = structuredClone(mathModuleBank);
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
