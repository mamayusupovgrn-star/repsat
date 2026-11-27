import { describe, expect, it } from "vitest";
import { evaluateCalculatorExpression } from "../src/engine/calculator-engine";

describe("calculator-engine", () => {
  it("computes exact rational fractions and clean 10-sig-fig decimals without float noise", () => {
    expect(evaluateCalculatorExpression("3/4 + 1/2", "DEG")).toEqual({
      ok: true,
      decimalText: "1.25",
      fractionText: "5/4",
    });

    expect(evaluateCalculatorExpression("0.1 + 0.2", "DEG")).toEqual({
      ok: true,
      decimalText: "0.3",
      fractionText: "3/10",
    });

    expect(evaluateCalculatorExpression("(2 + 3) * 4", "RAD")).toEqual({
      ok: true,
      decimalText: "20",
      fractionText: null,
    });
  });

  it("handles explicit DEG and RAD trigonometric wrappers accurately", () => {
    expect(evaluateCalculatorExpression("sin(30)", "DEG")).toEqual({
      ok: true,
      decimalText: "0.5",
      fractionText: null,
    });

    expect(evaluateCalculatorExpression("sin(pi / 2)", "RAD")).toEqual({
      ok: true,
      decimalText: "1",
      fractionText: null,
    });

    expect(evaluateCalculatorExpression("asin(0.5)", "DEG")).toEqual({
      ok: true,
      decimalText: "30",
      fractionText: null,
    });

    expect(evaluateCalculatorExpression("cos(0)", "RAD")).toEqual({
      ok: true,
      decimalText: "1",
      fractionText: null,
    });

    expect(evaluateCalculatorExpression("log(100) + ln(e)", "DEG")).toEqual({
      ok: true,
      decimalText: "3",
      fractionText: null,
    });
  });

  it("returns safe 'Math error' for division by zero, domain errors, syntax errors, and injection strings", () => {
    expect(evaluateCalculatorExpression("1/0", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("sqrt(-1)", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("asin(2)", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("tan(90)", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("((2+3", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("import('fs')", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("a=5;a", "DEG")).toEqual({
      ok: false,
      error: "Math error",
    });

    expect(evaluateCalculatorExpression("log(-5)", "RAD")).toEqual({
      ok: false,
      error: "Math error",
    });
  });
});
