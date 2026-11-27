import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, BookOpen, Calculator, Compass } from "lucide-react";

type TimingMode = "timed" | "untimed";

export interface ModulePickerProps {
  onStartModule?: (targetUrl: string) => void;
}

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
    <section id="modules" aria-labelledby="modules-heading" className="scroll-mt-6">
      <h2
        id="modules-heading"
        className="text-[1.5rem] font-bold leading-[1.25] text-[var(--color-brand-navy)]"
      >
        Choose a Practice Run
      </h2>

      {/* Shared Timing Mode Selector */}
      <div className="mt-4">
        <p
          id="timing-mode-label"
          className="text-[0.875rem] font-medium leading-[1.5] text-[var(--color-brand-navy)]"
        >
          Full-Module Timing Mode
        </p>

        <div
          role="radiogroup"
          aria-labelledby="timing-mode-label"
          className="mt-2 inline-flex max-w-full flex-wrap gap-2"
        >
          <button
            ref={timedButtonRef}
            type="button"
            role="radio"
            aria-checked={timingMode === "timed"}
            onClick={() => setTimingMode("timed")}
            onKeyDown={(e) => handleRadioKeyDown(e, "timed")}
            className={
              timingMode === "timed"
                ? "min-h-[44px] cursor-pointer rounded-[6px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-[15px] py-[9px] text-[15px] font-bold text-[var(--color-brand-navy)] transition-colors"
                : "min-h-[44px] cursor-pointer rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
            }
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
            className={
              timingMode === "untimed"
                ? "min-h-[44px] cursor-pointer rounded-[6px] border-2 border-[var(--color-brand-primary)] bg-[var(--color-brand-soft)] px-[15px] py-[9px] text-[15px] font-bold text-[var(--color-brand-navy)] transition-colors"
                : "min-h-[44px] cursor-pointer rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
            }
          >
            Untimed Mode
          </button>
        </div>

        <p className="mt-2 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
          Applies to Reading &amp; Writing and Math modules. The Intro Mini-Run
          is always untimed.
        </p>
      </div>

      {/* Module Cards */}
      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {/* Card 1 — Intro Mini-Run */}
        <article className="flex flex-col justify-between rounded-[8px] border border-[var(--color-border-subtle)] border-t-4 border-t-[var(--color-brand-accent)] bg-[var(--color-bg-surface)] p-5 md:col-span-2 md:p-6 lg:col-span-1">
          <div>
            <div className="flex items-center gap-2.5">
              <Compass
                size={22}
                strokeWidth={2}
                className="shrink-0 text-[var(--color-brand-primary)]"
                aria-hidden="true"
              />
              <h3 className="text-[1.125rem] font-bold leading-[1.3] text-[var(--color-brand-navy)]">
                Intro Mini-Run
              </h3>
            </div>

            <p className="mt-2 text-[0.875rem] font-medium leading-[1.5] text-[var(--color-text-secondary)]">
              4 Questions · Untimed (~3–5 min)
            </p>

            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Quick orientation across 2 Reading &amp; Writing and 2 Math items
              with gentle, dismissible tool hints. Unscored.
            </p>
          </div>

          <div className="mt-6">
            <Link
              to="/run/intro"
              onClick={(e) => handleLinkClick(e, "/run/intro")}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-primary)] px-5 py-3 text-[16px] font-medium text-white no-underline transition-colors hover:bg-[var(--color-brand-primary-hover)]"
            >
              <span>Start Intro Run</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Card 2 — Reading & Writing Module */}
        <article className="flex flex-col justify-between rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <BookOpen
                size={22}
                strokeWidth={2}
                className="shrink-0 text-[var(--color-brand-primary)]"
                aria-hidden="true"
              />
              <h3 className="text-[1.125rem] font-bold leading-[1.3] text-[var(--color-brand-navy)]">
                Reading &amp; Writing Module
              </h3>
            </div>

            <p className="mt-2 text-[0.875rem] font-medium leading-[1.5] text-[var(--color-text-secondary)]">
              {timingMode === "timed"
                ? "27 Questions · 32:00"
                : "27 Questions · Untimed"}
            </p>

            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Practice split-screen passages, highlights and notes, Cross-Out
              Mode, Mark for Review, and end-of-module review.
            </p>

            <p className="mt-3 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
              Single module-length practice run (not a full-length adaptive
              test).
            </p>
          </div>

          <div className="mt-6">
            <Link
              to={`/run/rw?mode=${timingMode}`}
              onClick={(e) => handleLinkClick(e, `/run/rw?mode=${timingMode}`)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              <span>Start R&amp;W Module</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Card 3 — Math Module */}
        <article className="flex flex-col justify-between rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 md:p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <Calculator
                size={22}
                strokeWidth={2}
                className="shrink-0 text-[var(--color-brand-primary)]"
                aria-hidden="true"
              />
              <h3 className="text-[1.125rem] font-bold leading-[1.3] text-[var(--color-brand-navy)]">
                Math Module
              </h3>
            </div>

            <p className="mt-2 text-[0.875rem] font-medium leading-[1.5] text-[var(--color-text-secondary)]">
              {timingMode === "timed"
                ? "22 Questions · 35:00"
                : "22 Questions · Untimed"}
            </p>

            <p className="mt-3 text-[1rem] font-normal leading-[1.6] text-[var(--color-text-primary)]">
              Rehearse multiple-choice and Student-Produced Response grid-ins
              with the floating scientific calculator and reference sheet.
            </p>

            <p className="mt-3 text-[0.875rem] font-normal leading-[1.5] text-[var(--color-text-secondary)]">
              Single module-length practice run (not a full-length adaptive
              test).
            </p>
          </div>

          <div className="mt-6">
            <Link
              to={`/run/math?mode=${timingMode}`}
              onClick={(e) => handleLinkClick(e, `/run/math?mode=${timingMode}`)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-4 py-[10px] text-[15px] font-medium text-[var(--color-brand-navy)] no-underline transition-colors hover:bg-[var(--color-brand-soft)]"
            >
              <span>Start Math Module</span>
              <ArrowRight size={20} strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
