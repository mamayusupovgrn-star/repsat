import { useNavigation } from "react-router";

const LINES = [
  "M14 100V9.5H56a26.5 26.5 0 0 1 9.5 51.2L88.2 100",
  "M35 100V30.5H56a5.5 5.5 0 0 1 0 11H35",
  "M35 50.9L63.4 100",
];

/** The Repset mark while something loads: a green line runs along the pale mark and leaves the solid one behind it */
export function LoadingMark({ size }: { size: number }) {
  return (
    <svg className="w-mark" height={size} width={(size * 84) / 89} viewBox="7.5 3 84 89" fill="none" stroke="currentColor" strokeWidth="13" aria-hidden="true">
      {["w-pale", "w-solid", "w-run"].map((layer) => (
        <g key={layer} className={layer}>
          {LINES.map((d) => (
            <path key={d} d={d} pathLength={1} />
          ))}
        </g>
      ))}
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
