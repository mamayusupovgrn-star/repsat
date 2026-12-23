import { ViewTransition } from "react";
import { Link } from "react-router";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { formatDurationReadable } from "../summary/ModuleSummaryScreen";
import { runScore } from "../../progress/score-history";
import { savedToAccount } from "../../sync/status";
import { useSync } from "../../sync/useSync";

export interface RecentRunsListProps {
  runs: CompletedRunRecord[];
  onRequestClear: () => void;
}

function formatSavedDate(epochMs: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(epochMs));
}

export function RecentRunsList({ runs, onRequestClear }: RecentRunsListProps) {
  const signedIn = savedToAccount(useSync());
  if (runs.length === 0) {
    return (
      <section aria-labelledby="recent-runs-heading" className="rs-recent">
        <div className="rs-section-head" data-reveal>
          <h2 id="recent-runs-heading" className="rs-h2">Recent Tests</h2>
        </div>
        <div className="rs-empty" data-reveal>
          <svg className="rs-empty-line" viewBox="0 0 220 64" aria-hidden="true">
            <polyline points="6,52 76,42 146,28 214,10" />
          </svg>
          <p>Finish a Reading &amp; Writing or Math module and your score starts this line.</p>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="recent-runs-heading" className="rs-recent">
      <div className="rs-section-head" data-reveal>
        <h2 id="recent-runs-heading" className="rs-h2">Recent Tests</h2>
        <div className="rs-section-tools">
          <p className="rs-section-note">{signedIn ? "Saved to your account." : "Saved only in this browser on this device."}</p>
          <button type="button" onClick={onRequestClear} className="rs-link rs-link-danger">
            Clear History
          </button>
        </div>
      </div>

      <ul className="rs-runs">
        {/* shortcut: the newest 10 only; add paging if students ask for older runs */}
        {runs.slice(0, 10).map((run, idx) => (
          <li
            key={run.runId}
            className="rs-run"
            data-subject={run.runType}
            data-reveal
            style={{ "--i": Math.min(idx, 5) } as React.CSSProperties}
          >
            <span className="rs-run-soft">{formatSavedDate(run.completedAtEpochMs)}</span>
            <span className="rs-run-name">
              {run.moduleTitle}
              <span className="rs-run-soft">
                {" · "}
                {run.timingMode === "timed" ? "Timed" : "Untimed"}
              </span>
            </span>
            <span className="rs-run-score">
              <ViewTransition name={`score-${run.runId}`} share="auto" default="none">
                <span>{runScore(run)?.score ?? `${run.correctCount} / ${run.totalQuestions}`}</span>
              </ViewTransition>
              <span className="rs-run-soft">
                {runScore(run) && ` · ${run.correctCount} / ${run.totalQuestions}`} · {run.accuracyPercent}%
              </span>
            </span>
            <span className="rs-run-soft">{formatDurationReadable(run.elapsedSeconds)}</span>
            <Link to={`/review/${run.runId}`} className="rs-btn rs-btn-ghost rs-btn-sm">
              Review
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
