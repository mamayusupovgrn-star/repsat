import type { GridInAnswerSpec } from "../data/schemas/question-schema";

export type RationalValue = {
  num: bigint;
  den: bigint;
};

export type GridInSanitizeResult = {
  value: string;
  rejectedReason: string | null;
};

export type GridInPreviewState = {
  status: "empty" | "incomplete" | "valid";
  displayLatex?: string;
  plainText: string;
};

export const MSG_MIXED_NUMBER =
  "Mixed numbers aren't allowed — enter an improper fraction or decimal.";
const MSG_FORBIDDEN_SYMBOL =
  "Symbols like %, $, and commas aren't allowed.";
const MSG_LETTER = "Letters aren't allowed. Enter numbers only.";
const MSG_MIXED_DOT_SLASH = "Use either a fraction or a decimal, not both.";
const MSG_MAX_LENGTH =
  "Maximum 5 characters for positive answers (6 including a minus sign).";
const MSG_MULTIPLE_MINUS = "A minus sign can only appear at the beginning.";
const MSG_MULTIPLE_DOT = "Only one decimal point is allowed.";
const MSG_MULTIPLE_SLASH = "Only one fraction slash is allowed.";

function absBigInt(value: bigint): bigint {
  return value < 0n ? -value : value;
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const temp = y;
    y = x % y;
    x = temp;
  }
  return x === 0n ? 1n : x;
}

function reduceRational(num: bigint, den: bigint): RationalValue | null {
  if (den === 0n) {
    return null;
  }
  if (num === 0n) {
    return { num: 0n, den: 1n };
  }
  const normalizedNum = den < 0n ? -num : num;
  const normalizedDen = den < 0n ? -den : den;
  const divisor = gcdBigInt(normalizedNum, normalizedDen);
  return {
    num: normalizedNum / divisor,
    den: normalizedDen / divisor,
  };
}

function normalizeDecimalDisplay(raw: string): string {
  if (raw === "-0" || raw === "-0.0") {
    return raw.startsWith("-") ? raw.slice(1) : raw;
  }
  if (raw.startsWith("-.")) {
    return `-0.${raw.slice(2)}`;
  }
  if (raw.startsWith(".")) {
    return `0${raw}`;
  }
  return raw;
}

function normalizeAcceptedDecimal(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed.includes("/") || /\s/.test(trimmed)) {
    return null;
  }
  const normalized = normalizeDecimalDisplay(trimmed);
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }
  if (normalized.startsWith("-0") && !normalized.startsWith("-0.")) {
    return normalized.slice(1);
  }
  return normalized;
}

/**
 * Sanitizes candidate Grid-In keystrokes or pastes against digital SAT formatting
 * rules and character limits, returning structured feedback when rejected.
 */
export function sanitizeGridInInput(
  typed: string,
  previousValidValue: string,
): GridInSanitizeResult {
  // Phone keyboards and copied text also have longer minus signs
  const rawCandidate = typed.replace(/[\u2212\u2013\u2014]/g, "-");
  if (rawCandidate === "") {
    return { value: "", rejectedReason: null };
  }

  if (/\s/.test(rawCandidate)) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MIXED_NUMBER,
    };
  }

  if (/\p{L}/u.test(rawCandidate)) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_LETTER,
    };
  }

  if (/[^0-9./-]/.test(rawCandidate)) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_FORBIDDEN_SYMBOL,
    };
  }

  const minusMatches = rawCandidate.match(/-/g);
  if (
    minusMatches &&
    (minusMatches.length > 1 || rawCandidate.indexOf("-") !== 0)
  ) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MULTIPLE_MINUS,
    };
  }

  const hasDot = rawCandidate.includes(".");
  const hasSlash = rawCandidate.includes("/");
  if (hasDot && hasSlash) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MIXED_DOT_SLASH,
    };
  }

  const dotCount = (rawCandidate.match(/\./g) ?? []).length;
  if (dotCount > 1) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MULTIPLE_DOT,
    };
  }

  const slashCount = (rawCandidate.match(/\//g) ?? []).length;
  if (slashCount > 1) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MULTIPLE_SLASH,
    };
  }

  const maxLength = rawCandidate.startsWith("-") ? 6 : 5;
  if (rawCandidate.length > maxLength) {
    return {
      value: previousValidValue,
      rejectedReason: MSG_MAX_LENGTH,
    };
  }

  return { value: rawCandidate, rejectedReason: null };
}

/**
 * Parses an integer, decimal, or fraction string into an exact reduced BigInt
 * rational { num, den } with den > 0n, or null when incomplete or division by 0.
 */
export function parseGridInRational(input: string): RationalValue | null {
  if (input === "" || /\s/.test(input) || /[^0-9./-]/.test(input)) {
    return null;
  }

  const isNegative = input.startsWith("-");
  if (input.indexOf("-", 1) !== -1) {
    return null;
  }

  const hasDot = input.includes(".");
  const hasSlash = input.includes("/");
  if (hasDot && hasSlash) {
    return null;
  }

  if (hasSlash) {
    const parts = input.split("/");
    if (parts.length !== 2) {
      return null;
    }
    const [leftRaw, rightRaw] = parts;
    const leftDigits = isNegative ? leftRaw.slice(1) : leftRaw;
    if (!/^\d+$/.test(leftDigits) || !/^\d+$/.test(rightRaw)) {
      return null;
    }
    const numAbs = BigInt(leftDigits);
    const num = isNegative ? -numAbs : numAbs;
    const den = BigInt(rightRaw);
    return reduceRational(num, den);
  }

  const unsigned = isNegative ? input.slice(1) : input;
  if (unsigned === "") {
    return null;
  }

  if (hasDot) {
    const dotParts = unsigned.split(".");
    if (dotParts.length !== 2) {
      return null;
    }
    const [intPart, fracPart] = dotParts;
    if (fracPart === "" || !/^\d*$/.test(intPart) || !/^\d+$/.test(fracPart)) {
      return null;
    }
    const intDigits = intPart === "" ? "0" : intPart;
    const scale = 10n ** BigInt(fracPart.length);
    const numAbs = BigInt(intDigits) * scale + BigInt(fracPart);
    const num = isNegative ? -numAbs : numAbs;
    return reduceRational(num, scale);
  }

  if (!/^\d+$/.test(unsigned)) {
    return null;
  }

  const numAbs = BigInt(unsigned);
  const num = isNegative ? -numAbs : numAbs;
  return reduceRational(num, 1n);
}

/**
 * Computes the non-judgmental live Answer Preview state for a grid-in entry.
 */
export function getGridInPreview(input: string): GridInPreviewState {
  if (input === "") {
    return {
      status: "empty",
      plainText: "No answer entered",
    };
  }

  const parsed = parseGridInRational(input);
  if (!parsed) {
    return {
      status: "incomplete",
      plainText: "Incomplete entry — finish typing your fraction or decimal",
    };
  }

  if (input.includes("/")) {
    const isNegative = input.startsWith("-");
    const [rawLeft, rawRight] = input.split("/");
    const unsignedLeft = isNegative ? rawLeft.slice(1) : rawLeft;
    const prefix = isNegative ? "-" : "";
    return {
      status: "valid",
      displayLatex: `${prefix}\\frac{${unsignedLeft}}{${rawRight}}`,
      plainText: `Entered: ${input}`,
    };
  }

  const normalizedDisplay = normalizeDecimalDisplay(input);
  return {
    status: "valid",
    plainText: `Entered: ${normalizedDisplay}`,
  };
}

/**
 * Grades a student's grid-in answer against exact reduced BigInt rational targets
 * first, falling back to normalized accepted rounded/truncated decimal strings.
 */
export function gradeGridInAnswer(
  studentInput: string,
  spec: GridInAnswerSpec,
): boolean {
  const studentRational = parseGridInRational(studentInput);
  if (!studentRational) {
    return false;
  }

  const rationalTargets: string[] = [];
  if (spec.exactRational) {
    rationalTargets.push(spec.exactRational);
  }
  if (spec.alternativeRationals) {
    rationalTargets.push(...spec.alternativeRationals);
  }

  for (const targetRaw of rationalTargets) {
    const targetRational = parseGridInRational(targetRaw);
    if (
      targetRational &&
      studentRational.num === targetRational.num &&
      studentRational.den === targetRational.den
    ) {
      return true;
    }
  }

  const normalizedStudentDecimal = normalizeAcceptedDecimal(studentInput);
  if (normalizedStudentDecimal !== null) {
    for (const accepted of spec.acceptedDecimals) {
      const normalizedAccepted = normalizeAcceptedDecimal(accepted);
      if (
        normalizedAccepted !== null &&
        normalizedStudentDecimal === normalizedAccepted
      ) {
        return true;
      }
    }
  }

  return false;
}
