import { useEffect, useId, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  getGridInPreview,
  sanitizeGridInInput,
} from "../../engine/grid-in-validator";
import { MathText } from "./MathText";

export interface GridInInputProps {
  questionId: string;
  value: string | null;
  disabled?: boolean;
  onChange: (value: string | null) => void;
}

export function GridInInput({
  questionId,
  value,
  disabled = false,
  onChange,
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
    setRejectedReason(result.rejectedReason);
    if (result.rejectedReason === null && result.value !== currentString) {
      onChange(result.value === "" ? null : result.value);
    }
  }

  return (
    <div className="mt-5 space-y-4">
      {/* Directions Box */}
      <section
        aria-label="Student-Produced Response Directions"
        className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] px-4 py-3.5"
      >
        <h3 className="text-[15px] font-bold text-[var(--color-brand-navy)]">
          Student-Produced Response
        </h3>
        <p className="mt-1 text-[14px] font-bold text-[var(--color-brand-navy)]">
          Directions
        </p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[14px] leading-[1.5] text-[var(--color-text-primary)]">
          <li>
            Enter up to <strong>5 characters</strong> for positive answers, or{" "}
            <strong>6 characters</strong> for negative answers (including the
            minus sign).
          </li>
          <li>
            Enter whole numbers, improper fractions (such as{" "}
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
      </section>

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
          inputMode="decimal"
          autoComplete="off"
          value={currentString}
          disabled={disabled}
          aria-invalid={rejectedReason !== null}
          onChange={handleInputChange}
          className={`mt-2 h-[48px] w-full max-w-[220px] rounded-[6px] border-2 bg-[var(--color-bg-surface)] px-3 text-[20px] font-bold text-[var(--color-text-primary)] [font-variant-numeric:tabular-nums] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            rejectedReason !== null
              ? "border-[var(--color-error-text)] focus:border-[var(--color-error-text)]"
              : "border-[var(--color-border-control)] focus:border-[var(--color-brand-primary)]"
          }`}
        />

        {rejectedReason !== null && (
          <div
            role="alert"
            className="mt-2.5 flex items-start gap-2 rounded-[6px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-3 py-2 text-[13px] font-medium text-[var(--color-error-text)]"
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
      <div className="rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-brand-soft)] px-4 py-3">
        <p className="text-[13px] font-bold text-[var(--color-brand-navy)]">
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
    </div>
  );
}
