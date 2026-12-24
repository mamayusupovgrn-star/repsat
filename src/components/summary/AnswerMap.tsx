import type { Ref } from "react";
import { Flag } from "lucide-react";
import type { GradedQuestionResult } from "../../engine/scoring-engine";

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
