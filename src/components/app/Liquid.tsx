import type { AnimationEvent, CSSProperties } from "react";

/** A little wider than its picture, so the light on the surface has no line down the sides */
const WAVE = "M-9 14H0C100 0 200 0 300 14S500 28 600 14S800 0 900 14S1100 28 1200 14H1209V180H-9Z";

/**
 * Once the level has risen, its rise is let go. A finished entrance left on an element makes the browser run every
 * later move of it with the page, restyling on each frame: the level changing after a word card did.
 */
const risen = (event: AnimationEvent<HTMLElement>) => {
  if (event.target === event.currentTarget && event.animationName === "liquidIn") event.currentTarget.style.animation = "none";
};

/** Liquid that fills its box up to a level from 0 to 1. Empty still shows a little, so there is something to fill. */
export function Liquid({ level }: { level: number }) {
  return (
    <span className="a-liquid" style={{ "--fill": 0.1 + level * 0.98 } as CSSProperties} aria-hidden="true">
      <span onAnimationEnd={risen}>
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
