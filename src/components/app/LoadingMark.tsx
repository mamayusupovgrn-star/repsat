import { useNavigation } from "react-router";
import { ARROW, LETTER, MARK_BOX } from "./mark";

/** The RepSAT mark while something loads: the arrow slides into the pale R, and the R fills behind it */
export function LoadingMark({ size }: { size: number }) {
  return (
    <svg className="w-mark" height={size} width={(size * 659) / 546} viewBox={MARK_BOX} fill="currentColor" aria-hidden="true">
      <path className="w-pale" d={LETTER} />
      <path className="w-solid" d={LETTER} />
      <path className="w-arrow a-arrow" d={ARROW} />
    </svg>
  );
}

/** Covers the page while the next one downloads. The stylesheet holds it back for the first 0.3 s, so a quick change never shows it. */
export function PageWait() {
  if (useNavigation().state === "idle") return null;
  return (
    <div className="w-wait theme-auto" role="status">
      <LoadingMark size={64} />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
