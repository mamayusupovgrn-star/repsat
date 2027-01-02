import { useId } from "react";
import { useNavigation } from "react-router";
import { ARROW, LETTER, MARK_BOX, WAVE } from "./mark";

/** The RepSAT mark while something loads: the arrow slides into the pale R, liquid fills the letter, and it turns solid */
export function LoadingMark({ size }: { size: number }) {
  const letter = useId();
  return (
    <svg className="w-mark" height={size} width={(size * 659) / 546} viewBox={MARK_BOX} fill="currentColor" aria-hidden="true">
      <clipPath id={letter}>
        <path d={LETTER} />
      </clipPath>
      <path className="w-pale" d={LETTER} />
      <g clipPath={`url(#${letter})`}>
        <g className="w-rise">
          <path className="w-wave w-wave-back" d={WAVE} />
          <path className="w-wave" d={WAVE} />
        </g>
      </g>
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
