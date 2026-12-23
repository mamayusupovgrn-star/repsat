import { useState } from "react";
import { Row } from "../app/Row";
import { getQuestionBank, MODULE_NUMBERS, moduleRunUrl, type ModuleNumber } from "../../data/questions";
import type { Question } from "../../data/schemas/question-schema";
import type { CompletedRunRecord, TimingMode } from "../../storage/storage-schema";
import { runScore } from "../../progress/score-history";
import { Choice } from "./TestBuilder";

export interface ModulePickerProps {
  onStartModule: (targetUrl: string) => void;
  /** Completed runs, newest first, for each set's last and best score */
  runs: CompletedRunRecord[];
}

const SECTIONS = [
  { runType: "rw", title: "Reading & Writing", short: "R&W", questions: 27, minutes: 32 },
  { runType: "math", title: "Math", short: "Math", questions: 22, minutes: 35 },
] as const;

function scoreLine(runs: CompletedRunRecord[], runType: "rw" | "math", moduleNumber: ModuleNumber): string | undefined {
  const scored = runs.filter(
    (run) =>
      run.runType === runType && !run.build && (run.moduleNumber ?? 1) === moduleNumber && run.correctCount !== null,
  );
  if (scored.length === 0) return undefined;
  const scores = scored.map((run) => runScore(run)?.score ?? 0);
  return scores.length > 1 ? `Last ${scores[0]} · Best ${Math.max(...scores)}` : `Last ${scores[0]}`;
}

function difficultyLine(questions: Question[]): string {
  const count = (level: string) => questions.filter((question) => question.difficulty === level).length;
  return `${count("easy")} easy · ${count("medium")} medium · ${count("hard")} hard`;
}

export function ModulePicker({ onStartModule, runs }: ModulePickerProps) {
  const [timing, setTiming] = useState<TimingMode>("timed");

  // A plain click goes through the "replace your unfinished test?" check; new-tab clicks stay ordinary links
  const guarded = (href: string) => (event: React.MouseEvent<HTMLElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onStartModule(href);
  };

  return (
    <section aria-labelledby="modules-heading">
      <div className="pr-head">
        <div>
          <h2 id="modules-heading" className="a-section-title">
            Full modules
          </h2>
          <p className="a-sub">Easy, medium and hard mixed together, like a real SAT module.</p>
        </div>
        <Choice
          label="Timing for full modules"
          hideLabel
          variant="seg"
          value={timing}
          onChange={setTiming}
          options={[
            { value: "timed", label: "Timed", name: "Timed Mode (Standard)" },
            { value: "untimed", label: "Untimed", name: "Untimed Mode" },
          ]}
        />
      </div>

      {SECTIONS.map((section) => (
        <div key={section.runType} className="pr-group">
          <h3 className="a-h2">{section.title}</h3>
          <ul className="a-list">
            {MODULE_NUMBERS.map((num) => {
              const href = moduleRunUrl(section.runType, timing, num);
              return (
                <li key={num}>
                  <Row
                    title={`Set ${num}`}
                    note={
                      <>
                        <span>
                          {section.questions} questions · {timing === "timed" ? `${section.minutes} min` : "untimed"}
                        </span>
                        <span className="pr-mix">{difficultyLine(getQuestionBank(section.runType, num).questions)}</span>
                      </>
                    }
                    side={scoreLine(runs, section.runType, num)}
                    to={href}
                    onClick={guarded(href)}
                    label={`Start ${section.short} Set ${num}`}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="pr-group">
        <h3 className="a-h2">New to the format?</h3>
        <ul className="a-list">
          <li>
            <Row
              title="Intro Tour"
              note="4 questions · always untimed · about 3–5 min"
              to="/run/intro"
              onClick={guarded("/run/intro")}
              label="Start the intro tour"
            />
          </li>
        </ul>
      </div>
    </section>
  );
}
