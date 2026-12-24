import type { Ref } from "react";
import { Flag } from "lucide-react";
import { slowestQuestions, timeLevel } from "../../engine/question-time";
import type { GradedQuestionResult } from "../../engine/scoring-engine";
import { formatClock } from "../../engine/timer-engine";

export const OUTCOME_WORDS = { correct: "Correct", incorrect: "Incorrect", unanswered: "Skipped" } as const;

export interface AnswerMapProps {
  label: string;
  results: GradedQuestionResult[];
  /** The question on the screen now, and where to send the focus when the map opens over it */
  current?: number;
  currentRef?: Ref<HTMLButtonElement>;
  onSelect: (index: number, tile: HTMLButtonElement) => void;
}

/** Every question of a module as a number: right, wrong or skipped at a glance */
export function AnswerMap({ label, results, current, currentRef, onSelect }: AnswerMapProps) {
  const count = (outcome: GradedQuestionResult["outcome"]) => results.filter((r) => r.outcome === outcome).length;
  const legend = [
    ["correct", "Right"],
    ["incorrect", "Wrong"],
    ["unanswered", "Skipped"],
  ] as const;

  return (
    <>
      <ol className="v-map" aria-label={label}>
        {results.map((item, i) => (
          <li key={item.questionId}>
            <button
              ref={i === current ? currentRef : undefined}
              type="button"
              className="v-tile a-num"
              data-outcome={item.outcome}
              aria-label={`Question ${i + 1}, ${OUTCOME_WORDS[item.outcome]}${item.flagged ? ", Marked for review" : ""}`}
              aria-current={i === current ? "step" : undefined}
              onClick={(event) => onSelect(i, event.currentTarget)}
            >
              {i + 1}
              {item.flagged && (
                <span className="v-flag" aria-hidden="true">
                  <Flag size={10} strokeWidth={2.5} />
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>
      <p className="v-legend">
        {legend.map(([outcome, word]) => (
          <span key={outcome}>
            <i className="v-tile" data-outcome={outcome} aria-hidden="true" />
            <span>{`${word} ${count(outcome)}`}</span>
          </span>
        ))}
      </p>
    </>
  );
}

/** Every question of a module as a number with the time it took: the slow ones are darker */
export function TimeMap({ results, seconds, pace, onSelect }: Pick<AnswerMapProps, "results" | "onSelect"> & {
  seconds: number[];
  /** Untimed practice has no pace: its slowest questions stand out instead */
  pace: number | null;
}) {
  const slowest = slowestQuestions(seconds);
  const levelOf = (i: number) => (pace === null ? (slowest.includes(i) && seconds[i] > 0 ? 2 : 0) : timeLevel(seconds[i], pace));
  const legend = pace === null ? [[2, "Your slowest 3"]] : [[0, "On pace"], [1, `Over ${formatClock(pace)}`], [2, "More than double"]];

  return (
    <>
      <ol className="v-map v-times" aria-label="Your time">
        {results.map((item, i) => (
          <li key={item.questionId}>
            <button
              type="button"
              className="v-tile a-num"
              data-level={levelOf(i)}
              aria-label={`Question ${i + 1}, ${Math.floor(seconds[i] / 60)} min ${seconds[i] % 60} sec, ${OUTCOME_WORDS[item.outcome]}`}
              onClick={(event) => onSelect(i, event.currentTarget)}
            >
              {i + 1}
              <small>{formatClock(seconds[i])}</small>
            </button>
          </li>
        ))}
      </ol>
      <p className="v-legend">
        {legend.map(([level, words]) => (
          <span key={level}>
            <i className="v-tile" data-level={level} aria-hidden="true" />
            <span>{words}</span>
          </span>
        ))}
      </p>
    </>
  );
}
