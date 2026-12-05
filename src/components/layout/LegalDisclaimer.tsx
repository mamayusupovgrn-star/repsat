import { COMPLEMENT_STATEMENT, TRADEMARK_DISCLAIMER } from "../../config/site";

export interface LegalDisclaimerProps {
  variant?: "footer" | "inline";
}

export function LegalDisclaimer({ variant = "footer" }: LegalDisclaimerProps) {
  if (variant === "inline") {
    return (
      <aside aria-label="Trademark and companion notice" className="d-notice">
        <p>{TRADEMARK_DISCLAIMER}</p>
        <p>{COMPLEMENT_STATEMENT}</p>
      </aside>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="text-[0.8125rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
        {TRADEMARK_DISCLAIMER}
      </p>
      <p className="text-[0.8125rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
        {COMPLEMENT_STATEMENT}
      </p>
    </div>
  );
}
