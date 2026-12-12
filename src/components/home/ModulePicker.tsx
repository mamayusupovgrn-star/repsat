import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import {
  MODULE_NUMBERS,
  moduleRunUrl,
  type ModuleNumber,
} from "../../data/questions";
import type { CompletedRunRecord } from "../../storage/storage-schema";

type TimingMode = "timed" | "untimed";

export interface ModulePickerProps {
  onStartModule?: (targetUrl: string) => void;
  /** Completed runs, newest first, for each module's last and best score */
  runs?: CompletedRunRecord[];
}

interface ModuleCard {
  runType: "rw" | "math";
  title: string;
  glyph: string;
  questions: number;
  minutes: number;
  actionLabel: string;
}

const MODULE_CARDS: ModuleCard[] = [
  { runType: "rw", title: "Reading & Writing Module", glyph: "Aa", questions: 27, minutes: 32, actionLabel: "Start R&W Module" },
  { runType: "math", title: "Math Module", glyph: "π", questions: 22, minutes: 35, actionLabel: "Start Math Module" },
];

/** Moves the card's glow to follow the pointer */
function trackPointer(event: React.PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
}

function matchingRuns(
  runs: CompletedRunRecord[],
  runType: ModuleCard["runType"],
  moduleNumber: ModuleNumber,
) {
  return runs.filter(
    (run) =>
      run.runType === runType &&
      (run.moduleNumber ?? 1) === moduleNumber &&
      run.correctCount !== null,
  );
}

function scoreLine(
  runs: CompletedRunRecord[],
  runType: ModuleCard["runType"],
  moduleNumber: ModuleNumber,
) {
  const scored = matchingRuns(runs, runType, moduleNumber);
  if (scored.length === 0) return <span>No runs yet</span>;
  const best = Math.max(...scored.map((run) => run.correctCount as number));
  return (
    <span>
      Last <strong>{scored[0].correctCount}/{scored[0].totalQuestions}</strong>
      {scored.length > 1 && <> · Best {best}</>}
    </span>
  );
}

export function ModulePicker({ onStartModule, runs = [] }: ModulePickerProps = {}) {
  const [timingMode, setTimingMode] = useState<TimingMode>("timed");
  const [selectedSets, setSelectedSets] = useState<Record<"rw" | "math", ModuleNumber>>({
    rw: 1,
    math: 1,
  });
  const timedButtonRef = useRef<HTMLButtonElement>(null);
  const untimedButtonRef = useRef<HTMLButtonElement>(null);
  const setButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, targetUrl: string) => {
    if (!onStartModule) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onStartModule(targetUrl);
  };

  const handleRadioKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, current: TimingMode) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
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

  const handleSetKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    runType: "rw" | "math",
    current: ModuleNumber,
  ) => {
    const idx = MODULE_NUMBERS.indexOf(current);
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % MODULE_NUMBERS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + MODULE_NUMBERS.length) % MODULE_NUMBERS.length;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    const nextNum = MODULE_NUMBERS[nextIdx];
    setSelectedSets((prev) => ({ ...prev, [runType]: nextNum }));
    setButtonRefs.current[`${runType}-${nextNum}`]?.focus();
  };

  const introHref = "/run/intro";

  return (
    <section id="modules" aria-label="Practice modules" className="rs-modules">
      <div className="a-page-head">
        <div>
          <h1 className="a-h1">Choose a Practice Run</h1>
          <p className="a-lede">Full SAT modules with the test-day timer and tools.</p>
        </div>
      </div>
      <div className="rs-toolbar" data-reveal>
        <div role="radiogroup" aria-label="Timing for full modules" className="rs-seg" data-mode={timingMode}>
          <span aria-hidden="true" className="rs-seg-thumb" />
          <button
            ref={timedButtonRef}
            type="button"
            role="radio"
            aria-label="Timed Mode (Standard)"
            aria-checked={timingMode === "timed"}
            tabIndex={timingMode === "timed" ? 0 : -1}
            onClick={() => setTimingMode("timed")}
            onKeyDown={(e) => handleRadioKeyDown(e, "timed")}
            className="rs-seg-btn"
          >
            Timed
          </button>
          <button
            ref={untimedButtonRef}
            type="button"
            role="radio"
            aria-label="Untimed Mode"
            aria-checked={timingMode === "untimed"}
            tabIndex={timingMode === "untimed" ? 0 : -1}
            onClick={() => setTimingMode("untimed")}
            onKeyDown={(e) => handleRadioKeyDown(e, "untimed")}
            className="rs-seg-btn"
          >
            Untimed
          </button>
        </div>
        <p className="rs-toolbar-note">
          {timingMode === "timed" ? "Test-day clock with a 5-minute warning" : "No clock. Take the time you need"}
        </p>
      </div>

      <ol className="rs-cards">
        {MODULE_CARDS.map((card, index) => {
          const activeSet = selectedSets[card.runType];
          const href = moduleRunUrl(card.runType, timingMode, activeSet);
          return (
            <li
              key={card.runType}
              className="rs-card"
              data-subject={card.runType}
              data-reveal
              style={{ "--i": index + 1 } as React.CSSProperties}
              onPointerMove={trackPointer}
            >
              <span className="rs-card-glyph" aria-hidden="true">
                {card.glyph}
              </span>
              <h3 className="rs-card-title">{card.title}</h3>
              <p className="rs-card-meta">
                {`${card.questions} questions · ${timingMode === "timed" ? `${card.minutes} min` : "untimed"}`}
              </p>
              <div
                role="radiogroup"
                aria-label={`${card.title} practice set`}
                className="rs-sets"
              >
                {MODULE_NUMBERS.map((num) => {
                  const selected = activeSet === num;
                  const done = matchingRuns(runs, card.runType, num).length > 0;
                  return (
                    <button
                      key={num}
                      ref={(el) => {
                        setButtonRefs.current[`${card.runType}-${num}`] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-label={done ? `Set ${num}, completed` : `Set ${num}`}
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      data-completed={done}
                      onClick={() =>
                        setSelectedSets((prev) => ({
                          ...prev,
                          [card.runType]: num,
                        }))
                      }
                      onKeyDown={(e) => handleSetKeyDown(e, card.runType, num)}
                      className="rs-set-btn"
                    >
                      <span>Set {num}</span>
                      {done && <span className="rs-set-dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <div className="rs-card-foot">
                <p className="rs-card-score">{scoreLine(runs, card.runType, activeSet)}</p>
                <Link to={href} onClick={(e) => handleLinkClick(e, href)} className="rs-btn rs-btn-primary">
                  <span>{card.actionLabel}</span>
                  <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="rs-intro" data-reveal style={{ "--i": 3 } as React.CSSProperties}>
        <div>
          <h3 className="rs-intro-title">Intro Mini-Run</h3>
          <p className="rs-intro-meta">New to the format? 4 questions · always untimed · about 3–5 min</p>
        </div>
        <Link to={introHref} onClick={(e) => handleLinkClick(e, introHref)} className="rs-btn rs-btn-ghost">
          <span>Start Intro Run</span>
          <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
