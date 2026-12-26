import { useState, ViewTransition } from "react";
import { Link } from "react-router";
import { answeredIn, type CompletedRunRecord } from "../../storage/storage-schema";
import { runScore } from "../../progress/score-history";
import { savedToAccount } from "../../sync/status";
import { useSync } from "../../sync/useSync";
import { Liquid } from "../app/Liquid";

/** Shown until the rest are asked for */
const FIRST = 3;

export interface RecentRunsListProps {
  runs: CompletedRunRecord[];
  onRequestClear: () => void;
}

function formatSavedDate(epochMs: number): string {
  const date = new Date(epochMs);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: thisYear ? undefined : "numeric" });
}

/** Finished tests, newest first: the result as a small tank, and the whole row opens its review */
export function RecentRunsList({ runs, onRequestClear }: RecentRunsListProps) {
  const signedIn = savedToAccount(useSync());
  const [all, setAll] = useState(false);
  if (runs.length === 0) return null;

  return (
    <section aria-labelledby="recent-runs-heading" className="a-card">
      <div className="a-card-head">
        <h2 id="recent-runs-heading" className="a-h2">
          Tests
        </h2>
        {runs.length > FIRST && (
          <button type="button" className="a-link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `See all ${runs.length}`}
          </button>
        )}
      </div>
      <ul className="m-list">
        {(all ? runs : runs.slice(0, FIRST)).map((run) => {
          const score = runScore(run)?.score;
          const date = formatSavedDate(run.completedAtEpochMs);
          return (
            <li key={run.runId} className="m-row">
              <span className="m-tank a-num">
                <Liquid level={score ? (score - 200) / 600 : (run.accuracyPercent ?? 0) / 100} />
                <ViewTransition name={`score-${run.runId}`} share="auto" default="none">
                  <span>{score ?? (run.accuracyPercent === null ? "–" : `${Math.round(run.accuracyPercent)}%`)}</span>
                </ViewTransition>
              </span>
              <div className="m-body">
                <Link to={`/review/${run.runId}`} className="m-text" aria-label={`Review ${run.moduleTitle}, ${date}`}>
                  {run.moduleTitle}
                </Link>
                <p className="a-sub a-num">
                  {date} · {run.timingMode === "timed" ? "Timed" : "Untimed"} · {Math.max(1, Math.round(run.elapsedSeconds / 60))} min ·{" "}
                  {run.correctCount === null ? `Not finished · ${answeredIn(run.submittedAnswers)} of ${run.totalQuestions} answered` : `${run.correctCount} of ${run.totalQuestions} right`}
                </p>
              </div>
              <span className="a-chev" aria-hidden="true" />
            </li>
          );
        })}
      </ul>
      <div className="a-card-head a-tests-foot">
        <p className="a-sub">{signedIn ? "Saved to your account." : "Saved only in this browser on this device."}</p>
        <button type="button" onClick={onRequestClear} className="rs-link rs-link-danger">
          Clear History
        </button>
      </div>
    </section>
  );
}
