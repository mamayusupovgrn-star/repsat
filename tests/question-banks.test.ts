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

  it("validates sample rw-module-1.json and math-module-1.json with strictCount: false and rejects strictCount: true", () => {
    const rwSample = validateQuestionBank(rwModuleBank, { strictCount: false });
    expect(rwSample.issues).toEqual([]);
    expect(rwSample.valid).toBe(true);

    const rwStrict = validateQuestionBank(rwModuleBank, { strictCount: true });
    expect(rwStrict.valid).toBe(false);
    expect(rwStrict.issues.some((i) => i.message.includes("27"))).toBe(true);

    const mathSample = validateQuestionBank(mathModuleBank, {
      strictCount: false,
    });
    expect(mathSample.issues).toEqual([]);
    expect(mathSample.valid).toBe(true);

    const mathStrict = validateQuestionBank(mathModuleBank, {
      strictCount: true,
    });
    expect(mathStrict.valid).toBe(false);
    expect(mathStrict.issues.some((i) => i.message.includes("22"))).toBe(true);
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
