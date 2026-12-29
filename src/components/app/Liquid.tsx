import type { CSSProperties } from "react";

const WAVE = "M0 14C100 0 200 0 300 14S500 28 600 14S800 0 900 14S1100 28 1200 14V180H0Z";

/** Liquid that fills its box up to a level from 0 to 1. Empty still shows a little, so there is something to fill. */
export function Liquid({ level }: { level: number }) {
  return (
    <span className="a-liquid" style={{ "--fill": 0.1 + level * 0.98 } as CSSProperties} aria-hidden="true">
      <span>
        {/* The box drifts and the drawing stands still in it: a browser slides a plain box without drawing it again */}
        {[0, 1].map((wave) => (
          <span key={wave} className="a-wave">
            <svg viewBox="0 0 1200 180" preserveAspectRatio="none">
              <path d={WAVE} />
            </svg>
          </span>
        ))}
      </span>
    </span>
  );
}
