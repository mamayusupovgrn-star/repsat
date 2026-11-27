import { useState } from "react";
import { Delete, RotateCcw } from "lucide-react";
import {
  evaluateCalculatorExpression,
  type AngleMode,
  type CalcResult,
} from "../../engine/calculator-engine";
import { FloatingPanel } from "./FloatingPanel";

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

export interface ScientificCalculatorProps {
  isOpen: boolean;
  state: CalculatorState;
  onStateChange: React.Dispatch<React.SetStateAction<CalculatorState>>;
  onClose: () => void;
  zIndex?: number;
  onBringToFront?: () => void;
}

interface KeypadButtonSpec {
  label: string;
  insert?: string;
  action?: "clear" | "backspace" | "equals";
  kind: "digit" | "fn" | "equals";
  ariaLabel?: string;
  colSpan2?: boolean;
}

const KEYPAD_BUTTONS: readonly KeypadButtonSpec[] = [
  { label: "sin", insert: "sin(", kind: "fn" },
  { label: "cos", insert: "cos(", kind: "fn" },
  { label: "tan", insert: "tan(", kind: "fn" },
  { label: "sqrt", insert: "sqrt(", kind: "fn" },
  { label: "(", insert: "(", kind: "fn" },
  { label: "log", insert: "log(", kind: "fn" },
  { label: "ln", insert: "ln(", kind: "fn" },
  { label: "pi", insert: "pi", kind: "fn" },
  { label: "^", insert: "^", kind: "fn" },
  { label: ")", insert: ")", kind: "fn" },
  { label: "7", insert: "7", kind: "digit" },
  { label: "8", insert: "8", kind: "digit" },
  { label: "9", insert: "9", kind: "digit" },
  { label: "/", insert: "/", kind: "fn" },
  { label: "Backspace", action: "backspace", kind: "fn", ariaLabel: "Backspace" },
  { label: "4", insert: "4", kind: "digit" },
  { label: "5", insert: "5", kind: "digit" },
  { label: "6", insert: "6", kind: "digit" },
  { label: "*", insert: "*", kind: "fn" },
  { label: "C", action: "clear", kind: "fn", ariaLabel: "Clear" },
  { label: "1", insert: "1", kind: "digit" },
  { label: "2", insert: "2", kind: "digit" },
  { label: "3", insert: "3", kind: "digit" },
  { label: "-", insert: "-", kind: "fn" },
  { label: "+", insert: "+", kind: "fn" },
  { label: "0", insert: "0", kind: "digit", colSpan2: true },
  { label: ".", insert: ".", kind: "digit" },
  { label: "e", insert: "e", kind: "fn" },
  { label: "=", action: "equals", kind: "equals", ariaLabel: "Equals" },
];

export function ScientificCalculator({
  isOpen,
  state,
  onStateChange,
  onClose,
  zIndex,
  onBringToFront,
}: ScientificCalculatorProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  function handleEvaluate() {
    onStateChange((prev) => {
      const result = evaluateCalculatorExpression(prev.expression, prev.angleMode);
      if (!result.ok) {
        return {
          ...prev,
          lastResult: result,
        };
      }
      const nextHistory: CalculatorHistoryEntry[] = [
        {
          expression: prev.expression.trim(),
          decimalText: result.decimalText,
          fractionText: result.fractionText,
        },
        ...prev.history,
      ].slice(0, 5);

      return {
        ...prev,
        lastResult: result,
        displayFormat: result.fractionText === null ? "DEC" : prev.displayFormat,
        history: nextHistory,
      };
    });
  }

  function handleToggleAngleMode() {
    onStateChange((prev) => {
      const nextMode: AngleMode = prev.angleMode === "DEG" ? "RAD" : "DEG";
      if (prev.expression.trim() && prev.lastResult) {
        const refreshed = evaluateCalculatorExpression(prev.expression, nextMode);
        return {
          ...prev,
          angleMode: nextMode,
          lastResult: refreshed,
        };
      }
      return {
        ...prev,
        angleMode: nextMode,
      };
    });
  }

  function handleButtonPress(btn: KeypadButtonSpec) {
    if (btn.action === "equals") {
      handleEvaluate();
      return;
    }
    if (btn.action === "clear") {
      onStateChange((prev) => ({
        ...prev,
        expression: "",
        lastResult: null,
      }));
      return;
    }
    if (btn.action === "backspace") {
      onStateChange((prev) => ({
        ...prev,
        expression: prev.expression.slice(0, -1),
      }));
      return;
    }
    if (btn.insert) {
      const token = btn.insert;
      onStateChange((prev) => ({
        ...prev,
        expression: prev.expression + token,
      }));
    }
  }

  const activeFractionText =
    state.lastResult?.ok && state.lastResult.fractionText
      ? state.lastResult.fractionText
      : null;

  const formattedResult = state.lastResult?.ok
    ? state.displayFormat === "FRAC" && state.lastResult.fractionText
      ? state.lastResult.fractionText
      : state.lastResult.decimalText
    : null;

  return (
    <FloatingPanel
      title="Scientific Calculator"
      isOpen={isOpen}
      defaultWidth={340}
      zIndex={zIndex}
      onBringToFront={onBringToFront}
      onClose={onClose}
    >
      <div className="space-y-3 p-3.5">
        {/* Sub-header: Angle Mode & Frac/Dec Toggle */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleToggleAngleMode}
            aria-label={`Angle mode ${state.angleMode}. Toggle DEG or RAD`}
            className="inline-flex min-h-[28px] cursor-pointer items-center rounded-[4px] border border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-2.5 py-1 text-[12px] font-bold text-[var(--color-brand-navy)] transition-colors hover:bg-[#D8E4F6]"
          >
            {state.angleMode}
          </button>

          {activeFractionText !== null && (
            <div
              role="group"
              aria-label="Result format"
              className="inline-flex overflow-hidden rounded-[4px] border border-[var(--color-brand-primary)]"
            >
              <button
                type="button"
                aria-pressed={state.displayFormat === "DEC"}
                onClick={() =>
                  onStateChange((prev) => ({ ...prev, displayFormat: "DEC" }))
                }
                className={`cursor-pointer px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  state.displayFormat === "DEC"
                    ? "bg-[var(--color-brand-primary)] text-white"
                    : "bg-[var(--color-brand-soft)] text-[var(--color-brand-navy)] hover:bg-[#D8E4F6]"
                }`}
              >
                Dec
              </button>
              <button
                type="button"
                aria-pressed={state.displayFormat === "FRAC"}
                onClick={() =>
                  onStateChange((prev) => ({ ...prev, displayFormat: "FRAC" }))
                }
                className={`cursor-pointer px-2.5 py-1 text-[12px] font-bold transition-colors ${
                  state.displayFormat === "FRAC"
                    ? "bg-[var(--color-brand-primary)] text-white"
                    : "bg-[var(--color-brand-soft)] text-[var(--color-brand-navy)] hover:bg-[#D8E4F6]"
                }`}
              >
                Frac
              </button>
            </div>
          )}
        </div>

        {/* Expression Input + Result Display */}
        <div className="rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-page)] px-3 py-2.5">
          <input
            type="text"
            aria-label="Calculator expression"
            value={state.expression}
            placeholder="0"
            onChange={(e) => {
              const nextVal = e.target.value;
              onStateChange((prev) => ({ ...prev, expression: nextVal }));
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleEvaluate();
              }
            }}
            className="w-full bg-transparent text-[15px] font-normal text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none"
          />

          <div className="mt-1.5 min-h-[28px] text-right">
            {state.lastResult && !state.lastResult.ok ? (
              <p
                role="status"
                className="inline-block rounded-[4px] bg-[var(--color-error-bg)] px-2 py-0.5 text-[14px] font-bold text-[var(--color-error-text)]"
              >
                {state.lastResult.error}
              </p>
            ) : formattedResult !== null ? (
              <p
                data-testid="calculator-result"
                className="text-[20px] font-bold text-[var(--color-brand-navy)] [font-variant-numeric:tabular-nums]"
              >
                {formattedResult}
              </p>
            ) : (
              <span className="text-[20px] font-bold text-transparent select-none">
                0
              </span>
            )}
          </div>
        </div>

        {/* Scientific Keypad */}
        <div className="grid grid-cols-5 gap-1.5">
          {KEYPAD_BUTTONS.map((btn) => {
            const colorClasses =
              btn.kind === "equals"
                ? "border border-[var(--color-brand-primary)] bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary-hover)]"
                : btn.kind === "fn"
                  ? "border border-[var(--color-border-subtle)] bg-[var(--color-brand-soft)] text-[var(--color-brand-navy)] hover:bg-[#D8E4F6]"
                  : "border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-bg-page)]";

            return (
              <button
                key={btn.label}
                type="button"
                aria-label={btn.ariaLabel ?? btn.label}
                onClick={() => handleButtonPress(btn)}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] px-1.5 text-[14px] font-medium transition-colors md:min-h-[40px] ${
                  btn.colSpan2 ? "col-span-2" : ""
                } ${colorClasses}`}
              >
                {btn.action === "backspace" ? (
                  <Delete size={16} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <span>{btn.label}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Collapsible Last-5 History */}
        <div className="border-t border-[var(--color-border-subtle)] pt-2">
          <button
            type="button"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen((prev) => !prev)}
            className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] hover:underline"
          >
            <RotateCcw size={14} strokeWidth={2} aria-hidden="true" />
            <span>History ({state.history.length})</span>
          </button>

          {historyOpen && (
            <div className="mt-2 space-y-1.5">
              {state.history.length === 0 ? (
                <p className="text-[12px] text-[var(--color-text-secondary)]">
                  No recent calculations yet.
                </p>
              ) : (
                state.history.map((item, idx) => (
                  <button
                    key={`${item.expression}-${idx}`}
                    type="button"
                    onClick={() =>
                      onStateChange((prev) => ({
                        ...prev,
                        expression: item.expression,
                        lastResult: {
                          ok: true,
                          decimalText: item.decimalText,
                          fractionText: item.fractionText,
                        },
                      }))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-2.5 py-1.5 text-left text-[13px] transition-colors hover:bg-[var(--color-brand-soft)]"
                  >
                    <span className="truncate text-[var(--color-text-primary)]">
                      {item.expression}
                    </span>
                    <span className="shrink-0 font-bold text-[var(--color-brand-navy)] [font-variant-numeric:tabular-nums]">
                      ={" "}
                      {item.fractionText && state.displayFormat === "FRAC"
                        ? item.fractionText
                        : item.decimalText}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </FloatingPanel>
  );
}
