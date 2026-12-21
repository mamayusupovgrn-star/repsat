import type { AngleMode, CalcResult } from "../../engine/calculator-engine";

// Kept out of ScientificCalculator so the exam page can hold calculator state without loading the math library

export interface CalculatorHistoryEntry {
  expression: string;
  decimalText: string;
  fractionText: string | null;
}

export interface CalculatorState {
  expression: string;
  angleMode: AngleMode;
  displayFormat: "DEC" | "FRAC";
  lastResult: CalcResult | null;
  history: CalculatorHistoryEntry[];
}

export const INITIAL_CALCULATOR_STATE: CalculatorState = {
  expression: "",
  angleMode: "DEG",
  displayFormat: "DEC",
  lastResult: null,
  history: [],
};
