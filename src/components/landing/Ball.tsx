/** A question on its way: missed (✕), got it (✓), or yours for good (✓ in the brand colors). Decoration only. */
export function Ball({ is, className = "" }: { is: "miss" | "hit" | "done"; className?: string }) {
  return (
    <span className={`l-ball l-ball-${is} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d={is === "miss" ? "M7 7l10 10M17 7L7 17" : "M5.5 12.5l4.5 4.5 8.5-9.5"} />
      </svg>
    </span>
  );
}
