import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

type TimingMode = "timed" | "untimed";

export interface ModulePickerProps {
  onStartModule?: (targetUrl: string) => void;
}

interface ModuleRow {
  title: string;
  meta: (mode: TimingMode) => string;
  description: string;
  actionLabel: string;
  href: (mode: TimingMode) => string;
}

const MODULE_ROWS: ModuleRow[] = [
  {
    title: "Intro Mini-Run",
    meta: () => "4 Questions · Untimed (~3–5 min)",
    description: "Two reading, two math, with tips. Unscored.",
    actionLabel: "Start Intro Run",
    href: () => "/run/intro",
  },
  {
    title: "Reading & Writing Module",
    meta: (mode) =>
      mode === "timed" ? "27 Questions · 32:00" : "27 Questions · Untimed",
    description: "Passages, highlights, cross-out, review.",
    actionLabel: "Start R&W Module",
    href: (mode) => `/run/rw?mode=${mode}`,
  },
  {
    title: "Math Module",
    meta: (mode) =>
      mode === "timed" ? "22 Questions · 35:00" : "22 Questions · Untimed",
    description: "Calculator, reference sheet, grid-ins.",
    actionLabel: "Start Math Module",
    href: (mode) => `/run/math?mode=${mode}`,
  },
];

export function ModulePicker({ onStartModule }: ModulePickerProps = {}) {
  const [timingMode, setTimingMode] = useState<TimingMode>("timed");
  const timedButtonRef = useRef<HTMLButtonElement>(null);
  const untimedButtonRef = useRef<HTMLButtonElement>(null);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetUrl: string,
  ) => {
    if (!onStartModule) return;
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    onStartModule(targetUrl);
  };

  const handleRadioKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    current: TimingMode,
  ) => {
    if (
      e.key === "ArrowRight" ||
      e.key === "ArrowDown" ||
      e.key === "ArrowLeft" ||
      e.key === "ArrowUp"
    ) {
      e.preventDefault();
      const next: TimingMode = current === "timed" ? "untimed" : "timed";
      setTimingMode(next);
      if (next === "timed") {
        timedButtonRef.current?.focus();
      } else {
        untimedButtonRef.current?.focus();
      }
    }
  };

  return (
    <section id="modules" aria-labelledby="modules-heading">
      <div className="h-modules-top">
        <h2 id="modules-heading" className="h-head m-0" data-reveal>
          Choose a Practice Run
        </h2>

        <div className="h-timing-control" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <p id="timing-mode-label" className="h-small m-0 font-semibold">
            Timing for full modules
          </p>

          <div
            role="radiogroup"
            aria-labelledby="timing-mode-label"
            className="ui-segmented-track"
          >
            <span
              aria-hidden="true"
              className={
                timingMode === "untimed"
                  ? "ui-segmented-thumb ui-segmented-thumb-right"
                  : "ui-segmented-thumb"
              }
            />
            <button
              ref={timedButtonRef}
              type="button"
              role="radio"
              aria-checked={timingMode === "timed"}
              onClick={() => setTimingMode("timed")}
              onKeyDown={(e) => handleRadioKeyDown(e, "timed")}
              className={`ui-segmented-btn ${
                timingMode === "timed" ? "ui-segmented-btn-active" : ""
              }`}
            >
              Timed Mode (Standard)
            </button>
            <button
              ref={untimedButtonRef}
              type="button"
              role="radio"
              aria-checked={timingMode === "untimed"}
              onClick={() => setTimingMode("untimed")}
              onKeyDown={(e) => handleRadioKeyDown(e, "untimed")}
              className={`ui-segmented-btn ${
                timingMode === "untimed" ? "ui-segmented-btn-active" : ""
              }`}
            >
              Untimed Mode
            </button>
          </div>

          <p className="h-small m-0 text-[var(--ink-soft)]">
            The Intro Mini-Run is always untimed.
          </p>
        </div>
      </div>

      <ol className="h-rows">
        {MODULE_ROWS.map((row, index) => {
          const href = row.href(timingMode);
          return (
            <li
              key={row.title}
              className="h-row"
              data-reveal
              style={{ "--i": index } as React.CSSProperties}
            >
              <h3>{row.title}</h3>
              <p className="h-row-meta">{row.meta(timingMode)}</p>
              <p className="h-row-desc">{row.description}</p>
              <div className="h-row-action">
                <Link
                  to={href}
                  onClick={(e) => handleLinkClick(e, href)}
                  className="h-btn ui-btn-primary"
                >
                  <span>{row.actionLabel}</span>
                  <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="h-small m-0 mt-6 text-[var(--ink-soft)]">
        Each module is one module-length practice run, not a full-length
        adaptive test.
      </p>
    </section>
  );
}
