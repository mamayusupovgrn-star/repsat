import { all, create } from "mathjs";

export type AngleMode = "DEG" | "RAD";

export type CalcResult =
  | {
      ok: true;
      decimalText: string;
      fractionText: string | null;
    }
  | {
      ok: false;
      error: string;
    };

const MAX_EXPRESSION_LENGTH = 120;
const MAX_RATIONAL_DENOMINATOR = 10000n;
const TRIG_ZERO_EPSILON = 1e-14;
const TAN_ASYMPTOTE_COS_EPSILON = 1e-12;
const MATH_ERROR: CalcResult = { ok: false, error: "Math error" };

const ALLOWED_IDENTIFIERS = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sqrt",
  "abs",
  "log",
  "ln",
  "exp",
  "pow",
  "pi",
  "e",
]);

function disabledMathFunction(): never {
  throw new Error("Disabled calculator function");
}

function buildRestrictedMath(config?: { number?: "number" | "Fraction" }) {
  const instance = create(all, config);
  const boundEvaluate = instance.evaluate.bind(instance);
  const boundFormat = instance.format.bind(instance);

  instance.import(
    {
      import: disabledMathFunction,
      createUnit: disabledMathFunction,
      evaluate: disabledMathFunction,
      parse: disabledMathFunction,
      simplify: disabledMathFunction,
      derivative: disabledMathFunction,
      resolve: disabledMathFunction,
    },
    { override: true },
  );

  return { boundEvaluate, boundFormat };
}

const floatMath = buildRestrictedMath({ number: "number" });
const fractionMath = buildRestrictedMath({ number: "Fraction" });

type MathFractionLike = {
  s: bigint | number;
  n: bigint | number;
  d: bigint | number;
  valueOf: () => number;
};

function isFractionLike(value: unknown): value is MathFractionLike {
  return (
    typeof value === "object" &&
    value !== null &&
    "s" in value &&
    "n" in value &&
    "d" in value &&
    "valueOf" in value
  );
}

function toRealNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Expected finite real number");
  }
  return value;
}

function snapTrigZero(value: number): number {
  return Math.abs(value) < TRIG_ZERO_EPSILON ? 0 : value;
}

function createScope(angleMode: AngleMode): Record<string, unknown> {
  const degToRad = Math.PI / 180;
  const radToDeg = 180 / Math.PI;

  const sinFn = (x: unknown): number => {
    const val = toRealNumber(x);
    const radians = angleMode === "DEG" ? val * degToRad : val;
    return snapTrigZero(Math.sin(radians));
  };

  const cosFn = (x: unknown): number => {
    const val = toRealNumber(x);
    const radians = angleMode === "DEG" ? val * degToRad : val;
    return snapTrigZero(Math.cos(radians));
  };

  const tanFn = (x: unknown): number => {
    const val = toRealNumber(x);
    const radians = angleMode === "DEG" ? val * degToRad : val;
    const cosVal = Math.cos(radians);
    if (Math.abs(cosVal) < TAN_ASYMPTOTE_COS_EPSILON) {
      return Number.NaN;
    }
    return snapTrigZero(Math.tan(radians));
  };

  const asinFn = (x: unknown): number => {
    const val = toRealNumber(x);
    if (val < -1 || val > 1) {
      return Number.NaN;
    }
    const rad = Math.asin(val);
    const out = angleMode === "DEG" ? rad * radToDeg : rad;
    return snapTrigZero(out);
  };

  const acosFn = (x: unknown): number => {
    const val = toRealNumber(x);
    if (val < -1 || val > 1) {
      return Number.NaN;
    }
    const rad = Math.acos(val);
    const out = angleMode === "DEG" ? rad * radToDeg : rad;
    return snapTrigZero(out);
  };

  const atanFn = (x: unknown): number => {
    const val = toRealNumber(x);
    const rad = Math.atan(val);
    const out = angleMode === "DEG" ? rad * radToDeg : rad;
    return snapTrigZero(out);
  };

  return {
    sin: sinFn,
    cos: cosFn,
    tan: tanFn,
    asin: asinFn,
    acos: acosFn,
    atan: atanFn,
    sqrt: (x: unknown) => {
      const val = toRealNumber(x);
      return val < 0 ? Number.NaN : Math.sqrt(val);
    },
    abs: (x: unknown) => Math.abs(toRealNumber(x)),
    log: (x: unknown) => {
      const val = toRealNumber(x);
      return val <= 0 ? Number.NaN : Math.log10(val);
    },
    ln: (x: unknown) => {
      const val = toRealNumber(x);
      return val <= 0 ? Number.NaN : Math.log(val);
    },
    exp: (x: unknown) => Math.exp(toRealNumber(x)),
    pow: (base: unknown, exponent: unknown) =>
      Math.pow(toRealNumber(base), toRealNumber(exponent)),
    pi: Math.PI,
    e: Math.E,
  };
}

function validateAllowlist(rawExpression: string): boolean {
  const trimmed = rawExpression.trim();
  if (trimmed.length === 0 || rawExpression.length > MAX_EXPRESSION_LENGTH) {
    return false;
  }

  // Only allow digits, decimal points, basic arithmetic/exponent operators, parens, comma (for pow), spaces, and letters
  if (/[^0-9A-Za-z+\-*/^().,\s]/.test(trimmed)) {
    return false;
  }

  const identifiers = trimmed.match(/[A-Za-z]+/g) ?? [];
  for (const ident of identifiers) {
    if (!ALLOWED_IDENTIFIERS.has(ident)) {
      return false;
    }
  }

  return true;
}

function isPureArithmeticExpression(trimmed: string): boolean {
  return /^[0-9+\-*/^().\s]+$/.test(trimmed);
}

function formatCleanDecimal(value: number): string | null {
  if (!Number.isFinite(value)) {
    return null;
  }
  const normalizedZero = Math.abs(value) === 0 ? 0 : value;
  const formatted = floatMath.boundFormat(normalizedZero, { precision: 10 });
  return formatted === "-0" ? "0" : formatted;
}

/**
 * Evaluates a math expression safely using a restricted Math.js instance,
 * explicit DEG/RAD trig wrappers, and exact rational fraction formatting for
 * pure arithmetic expressions. Never throws or executes arbitrary JS.
 */
export function evaluateCalculatorExpression(
  rawExpression: string,
  angleMode: AngleMode,
): CalcResult {
  if (!validateAllowlist(rawExpression)) {
    return MATH_ERROR;
  }

  const trimmed = rawExpression.trim();

  if (isPureArithmeticExpression(trimmed)) {
    try {
      const fracResult: unknown = fractionMath.boundEvaluate(trimmed, {});
      if (isFractionLike(fracResult)) {
        const sign = BigInt(fracResult.s) < 0n ? -1n : 1n;
        const numAbs = BigInt(fracResult.n);
        const den = BigInt(fracResult.d);
        if (den === 0n) {
          return MATH_ERROR;
        }
        const signedNum = numAbs === 0n ? 0n : sign * numAbs;
        const numericValue = fracResult.valueOf();
        const decimalText = formatCleanDecimal(numericValue);
        if (decimalText === null) {
          return MATH_ERROR;
        }
        const fractionText =
          den !== 1n && den <= MAX_RATIONAL_DENOMINATOR
            ? `${signedNum.toString()}/${den.toString()}`
            : null;
        return {
          ok: true,
          decimalText,
          fractionText,
        };
      }
    } catch {
      // Fall through or report math error via float check
    }
  }

  try {
    const scope = createScope(angleMode);
    const result: unknown = floatMath.boundEvaluate(trimmed, scope);
    if (typeof result !== "number" || !Number.isFinite(result)) {
      return MATH_ERROR;
    }
    const decimalText = formatCleanDecimal(result);
    if (decimalText === null) {
      return MATH_ERROR;
    }
    return {
      ok: true,
      decimalText,
      fractionText: null,
    };
  } catch {
    return MATH_ERROR;
  }
}
