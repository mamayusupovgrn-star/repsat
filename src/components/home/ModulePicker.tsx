import { useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { getQuestionBank, MODULE_NUMBERS, moduleRunUrl, type ModuleNumber } from "../../data/questions";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { countLevels, DifficultyMix } from "./DifficultyBars";

type TimingMode = "timed" | "untimed";

export interface ModulePickerProps {
  onStartModule?: (targetUrl: string) => void;
  /** Completed runs, newest first, for each set's last and best score */
  runs?: CompletedRunRecord[];
}

const SECTIONS = [
  { runType: "rw", title: "Reading & Writing", short: "R&W", questions: 27, minutes: 32 },
  { runType: "math", title: "Math", short: "Math", questions: 22, minutes: 35 },
] as const;

function scoredRuns(runs: CompletedRunRecord[], runType: "rw" | "math", moduleNumber: ModuleNumber) {
  return runs.filter(
    (run) =>
      run.runType === runType && !run.build && (run.moduleNumber ?? 1) === moduleNumber && run.correctCount !== null,
  );
}

function ScoreLine({ runs }: { runs: CompletedRunRecord[] }) {
  if (runs.length === 0) return <>Not started</>;
  const best = Math.max(...runs.map((run) => run.correctCount as number));
  return (
    <>
      Last{" "}
      <strong>
        {runs[0].correctCount}/{runs[0].totalQuestions}
      </strong>
      {runs.length > 1 && <> · Best {best}</>}
    </>
  );
}

export function ModulePicker({ onStartModule, runs = [] }: ModulePickerProps = {}) {
  const [timingMode, setTimingMode] = useState<TimingMode>("timed");
  const timedRef = useRef<HTMLButtonElement>(null);
  const untimedRef = useRef<HTMLButtonElement>(null);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, targetUrl: string) => {
    if (!onStartModule) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onStartModule(targetUrl);
  };

  const onTimingKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const next: TimingMode = timingMode === "timed" ? "untimed" : "timed";
    setTimingMode(next);
    (next === "timed" ? timedRef : untimedRef).current?.focus();
  };

  const introHref = "/run/intro";

  return (
    <section id="modules" aria-labelledby="modules-heading" className="pr-block">
      <div className="pr-block-head">
        <h2 id="modules-heading" className="pr-h2">
          Full modules
        </h2>
        <p className="pr-note">Easy, medium and hard mixed together, like a real SAT module.</p>
        <div role="radiogroup" aria-label="Timing for full modules" className="rs-seg pr-head-tool" data-mode={timingMode}>
          <span aria-hidden="true" className="rs-seg-thumb" />
          {(["timed", "untimed"] as const).map((mode) => (
            <button
              key={mode}
              ref={mode === "timed" ? timedRef : untimedRef}
              type="button"
              role="radio"
              aria-label={mode === "timed" ? "Timed Mode (Standard)" : "Untimed Mode"}
              aria-checked={timingMode === mode}
              tabIndex={timingMode === mode ? 0 : -1}
              onClick={() => setTimingMode(mode)}
              onKeyDown={onTimingKey}
              className="rs-seg-btn"
            >
              {mode === "timed" ? "Timed" : "Untimed"}
            </button>
          ))}
        </div>
      </div>

      <ul className="pr-sets">
        {SECTIONS.flatMap((section) =>
          MODULE_NUMBERS.map((num) => {
            const href = moduleRunUrl(section.runType, timingMode, num);
            const scored = scoredRuns(runs, section.runType, num);
            const counts = countLevels(getQuestionBank(section.runType, num).questions);
            return (
              <li key={`${section.runType}-${num}`} className="pr-set" data-subject={section.runType} data-done={scored.length > 0}>
                <h3 className="pr-set-title">
                  <span className="pr-set-section">{section.title}</span>{" "}
                  <span className="pr-set-num">Set {num}</span>
                </h3>
                <p className="pr-set-meta pr-num">
                  {section.questions} questions · {timingMode === "timed" ? `${section.minutes} min` : "untimed"}
                </p>
                <DifficultyMix counts={counts} />
                <div className="pr-set-foot">
                  <span className="pr-set-score pr-num">
                    <ScoreLine runs={scored} />
                  </span>
                  <Link to={href} onClick={(e) => handleLinkClick(e, href)} className="pr-set-go">
                    <span>
                      {"Start "}
                      <span className="sr-only">{`${section.short} Set ${num}`}</span>
                    </span>
                    <ArrowRight size={16} strokeWidth={2.25} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            );
          }),
        )}
      </ul>

      <div className="pr-intro">
        <div>
          <h3 className="pr-intro-title">Intro Tour</h3>
          <p className="pr-intro-meta">New to the format? 4 questions · always untimed · about 3–5 min</p>
        </div>
        <Link to={introHref} onClick={(e) => handleLinkClick(e, introHref)} className="pr-ghost">
          <span>Start the intro tour</span>
          <ArrowRight size={16} strokeWidth={2.25} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
