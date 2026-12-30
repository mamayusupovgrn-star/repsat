import { useEffect, useId, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  MSG_MIXED_NUMBER,
  getGridInPreview,
  sanitizeGridInInput,
} from "../../engine/grid-in-validator";
import { MathText } from "./MathText";

export interface GridInInputProps {
  questionId: string;
  value: string | null;
  disabled?: boolean;
  onChange: (value: string | null) => void;
  /** Enter in the box */
  onEnter?: () => void;
}

export function GridInInput({
  questionId,
  value,
  disabled = false,
  onChange,
  onEnter,
}: GridInInputProps) {
  const inputId = useId();
  const [rejectedReason, setRejectedReason] = useState<string | null>(null);

  // Clear stale validation alerts when navigating between questions
  useEffect(() => {
    setRejectedReason(null);
  }, [questionId]);

  const currentString = value ?? "";
  const preview = getGridInPreview(currentString);

  function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    if (disabled) return;
    const rawCandidate = event.target.value;
    const result = sanitizeGridInInput(rawCandidate, currentString);
    // The space of "1 1/2" is refused, and what follows would quietly make it 11/2: the warning stays until it is corrected
    const typesOn = rejectedReason === MSG_MIXED_NUMBER && result.value.length > currentString.length;
    setRejectedReason(result.rejectedReason ?? (typesOn ? rejectedReason : null));
    if (result.rejectedReason === null && result.value !== currentString) {
      onChange(result.value === "" ? null : result.value);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Answer Entry Field */}
      <div>
        <label
          htmlFor={inputId}
          className="block text-[14px] font-bold text-[var(--color-brand-navy)]"
        >
          Your Answer
        </label>

        <input
          id={inputId}
          type="text"
          // Not "decimal": the number keypads of phones have no minus, and no slash for a fraction
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={currentString}
          disabled={disabled}
          aria-invalid={rejectedReason !== null}
          onChange={handleInputChange}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.repeat) onEnter?.();
          }}
          className={`mt-2 h-[48px] w-full max-w-[220px] ui-input-well px-3.5 text-[20px] font-bold text-[var(--ink)] [font-variant-numeric:tabular-nums] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            rejectedReason !== null ? "ui-input-well-error" : ""
          }`}
        />

        {rejectedReason !== null && (
          <div
            role="alert"
            className="mt-2.5 flex items-start gap-2 rounded-2xl border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-3 py-2 text-[13px] font-medium text-[var(--color-error-text)]"
          >
            <AlertCircle
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
            <span>{rejectedReason}</span>
          </div>
        )}
      </div>

      {/* Non-Judgmental Answer Preview Box */}
      <div className="rounded-2xl border border-[var(--accent-line)] bg-[var(--accent-soft)] px-4 py-3">
        <p className="text-[13px] font-bold text-[var(--ink)]">
          Answer Preview
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[16px] text-[var(--color-text-primary)]">
          {preview.status === "valid" && preview.displayLatex ? (
            <>
              <span className="font-semibold">
                <MathText text={`$${preview.displayLatex}$`} />
              </span>
              <span className="text-[14px] text-[var(--color-text-secondary)]">
                {preview.plainText}
              </span>
            </>
          ) : (
            <span
              className={
                preview.status === "valid"
                  ? "font-semibold text-[var(--color-text-primary)]"
                  : "text-[14px] text-[var(--color-text-secondary)]"
              }
            >
              {preview.plainText}
            </span>
          )}
        </div>
      </div>

      {/* The test's directions for a typed answer. Folded, and under the box: open over it they pushed the box off a
          phone's first screen. What is typed wrongly is said by the alert above, without opening them. */}
      <details className="a-fold">
        <summary>How to type your answer</summary>
        <div>
          <h3 className="text-[14px] font-bold text-[var(--ink)]">Student-Produced Response Directions</h3>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] leading-[1.5] text-[var(--ink)]">
            <li>
              Enter up to <strong>5 characters</strong> for positive answers, or{" "}
              <strong>6 characters</strong> for negative answers (including the
              minus sign).
            </li>
            <li>
              Enter whole numbers, fractions (such as{" "}
              <code className="font-mono">3/4</code> or{" "}
              <code className="font-mono">-1/3</code>), or decimals (such as{" "}
              <code className="font-mono">.75</code> or{" "}
              <code className="font-mono">0.75</code>).
            </li>
            <li>
              Do not enter mixed numbers, spaces, <code className="font-mono">%</code>,{" "}
              <code className="font-mono">$</code>, commas, or letters.
            </li>
          </ul>
        </div>
      </details>
    </div>
  );
}
