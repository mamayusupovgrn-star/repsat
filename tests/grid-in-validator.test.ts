import { describe, expect, it } from "vitest";
import {
  getGridInPreview,
  gradeGridInAnswer,
  parseGridInRational,
  sanitizeGridInInput,
} from "../src/engine/grid-in-validator";

describe("grid-in-validator", () => {
  describe("parseGridInRational & gradeGridInAnswer exact BigInt logic", () => {
    it("grades equivalent positive fractions and decimals against exactRational 1/2", () => {
      const spec = {
        exactRational: "1/2",
        acceptedDecimals: ["0.5", ".5"],
        displayAnswer: "1/2 (or 0.5)",
      };

      expect(parseGridInRational("1/2")).toEqual({ num: 1n, den: 2n });
      expect(parseGridInRational("2/4")).toEqual({ num: 1n, den: 2n });
      expect(parseGridInRational("0.5")).toEqual({ num: 1n, den: 2n });
      expect(parseGridInRational(".5")).toEqual({ num: 1n, den: 2n });

      expect(gradeGridInAnswer("1/2", spec)).toBe(true);
      expect(gradeGridInAnswer("0.5", spec)).toBe(true);
      expect(gradeGridInAnswer(".5", spec)).toBe(true);
      expect(gradeGridInAnswer("2/4", spec)).toBe(true);
      expect(gradeGridInAnswer("1/3", spec)).toBe(false);
    });

    it("grades equivalent values for 3/4 and 7/2 across fractions and decimals", () => {
      const threeQuartersSpec = {
        exactRational: "3/4",
        acceptedDecimals: ["0.75", ".75"],
        displayAnswer: "3/4 (or 0.75)",
      };
      expect(gradeGridInAnswer("3/4", threeQuartersSpec)).toBe(true);
      expect(gradeGridInAnswer(".75", threeQuartersSpec)).toBe(true);
      expect(gradeGridInAnswer("0.75", threeQuartersSpec)).toBe(true);

      const sevenHalvesSpec = {
        exactRational: "7/2",
        acceptedDecimals: ["3.5"],
        displayAnswer: "7/2 (or 3.5)",
      };
      expect(gradeGridInAnswer("7/2", sevenHalvesSpec)).toBe(true);
      expect(gradeGridInAnswer("3.5", sevenHalvesSpec)).toBe(true);
      expect(gradeGridInAnswer("3.50", sevenHalvesSpec)).toBe(true);
    });

    it("grades negative exact rationals and repeating decimal truncations", () => {
      const negThirdSpec = {
        exactRational: "-1/3",
        acceptedDecimals: ["-0.333", "-.3333"],
        displayAnswer: "-1/3 (or -0.333)",
      };

      expect(parseGridInRational("-1/3")).toEqual({ num: -1n, den: 3n });
      expect(parseGridInRational("-2/6")).toEqual({ num: -1n, den: 3n });
      expect(gradeGridInAnswer("-1/3", negThirdSpec)).toBe(true);
      expect(gradeGridInAnswer("-.3333", negThirdSpec)).toBe(true);
      expect(gradeGridInAnswer("-0.333", negThirdSpec)).toBe(true);
      expect(gradeGridInAnswer("-.333", negThirdSpec)).toBe(true);
      expect(gradeGridInAnswer("0.333", negThirdSpec)).toBe(false);
    });

    it("returns null for division by zero and incomplete syntax", () => {
      expect(parseGridInRational("1/0")).toBeNull();
      expect(parseGridInRational("3/")).toBeNull();
      expect(parseGridInRational("/4")).toBeNull();
      expect(parseGridInRational("-")).toBeNull();
      expect(parseGridInRational(".")).toBeNull();
      expect(parseGridInRational("-.")).toBeNull();
      expect(parseGridInRational("3.")).toBeNull();

      expect(
        gradeGridInAnswer("1/0", {
          exactRational: "1/2",
          acceptedDecimals: ["0.5"],
          displayAnswer: "1/2",
        }),
      ).toBe(false);
    });
  });

  describe("sanitizeGridInInput", () => {
    it("blocks forbidden symbols, mixed numbers, mixed dot+slash, and exceeding character caps", () => {
      expect(sanitizeGridInInput("$1,250%", "12")).toEqual({
        value: "12",
        rejectedReason: "Symbols like %, $, and commas aren't allowed.",
      });

      expect(sanitizeGridInInput("1 1/2", "1")).toEqual({
        value: "1",
        rejectedReason:
          "Mixed numbers aren't allowed — enter an improper fraction or decimal.",
      });

      expect(sanitizeGridInInput("123456", "12345")).toEqual({
        value: "12345",
        rejectedReason:
          "Maximum 5 characters for positive answers (6 including a minus sign).",
      });

      expect(sanitizeGridInInput("-1234567", "-12345")).toEqual({
        value: "-12345",
        rejectedReason:
          "Maximum 5 characters for positive answers (6 including a minus sign).",
      });

      expect(sanitizeGridInInput("-12345", "-1234")).toEqual({
        value: "-12345",
        rejectedReason: null,
      });

      expect(sanitizeGridInInput("1.5/2", "1.5")).toEqual({
        value: "1.5",
        rejectedReason: "Use either a fraction or a decimal, not both.",
      });
    });

    it("allows valid fractions, negative decimals, and empty clearing", () => {
      expect(sanitizeGridInInput("3/4", "3/")).toEqual({
        value: "3/4",
        rejectedReason: null,
      });
      expect(sanitizeGridInInput("-.3333", "-.333")).toEqual({
        value: "-.3333",
        rejectedReason: null,
      });
      expect(sanitizeGridInInput("", "3/4")).toEqual({
        value: "",
        rejectedReason: null,
      });
    });
  });

  describe("getGridInPreview", () => {
    it("formats empty, incomplete, decimal, and fraction previews without judging correctness", () => {
      expect(getGridInPreview("")).toEqual({
        status: "empty",
        plainText: "No answer entered",
      });

      expect(getGridInPreview("3/")).toEqual({
        status: "incomplete",
        plainText: "Incomplete entry — finish typing your fraction or decimal",
      });

      expect(getGridInPreview("3/4")).toEqual({
        status: "valid",
        displayLatex: "\\frac{3}{4}",
        plainText: "Entered: 3/4",
      });

      expect(getGridInPreview(".75")).toEqual({
        status: "valid",
        plainText: "Entered: 0.75",
      });
    });
  });
});
