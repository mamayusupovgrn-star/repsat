import type { CSSProperties } from "react";

/** How a skill is going: a thin bar with its number beside it */
export function SkillBar({ pct }: { pct: number }) {
  return (
    <span className="a-skill-bar">
      <span className="a-bar" aria-hidden="true">
        <span style={{ "--pct": `${pct}%` } as CSSProperties} />
      </span>
      <b>{pct}%</b>
    </span>
  );
}
