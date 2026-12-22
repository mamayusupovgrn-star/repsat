import { ViewTransition } from "react";
import { Link } from "react-router";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { formatDurationReadable } from "../summary/ModuleSummaryScreen";
import { buildDomainStats } from "../../progress/stats";
import { savedToAccount } from "../../sync/status";
import { useSync } from "../../sync/useSync";

export interface RecentRunsListProps {
  runs: CompletedRunRecord[];
  onRequestClear: () => void;
}

export interface ModuleTrend {
  runType: CompletedRunRecord["runType"];
  label: string;
  totalQuestions: number;
  /** Correct answers per run, oldest first */
  values: number[];
}

/** Score trend per module, for modules with at least two scored runs. */
export function buildModuleTrends(runs: CompletedRunRecord[]): ModuleTrend[] {
  const trends: ModuleTrend[] = [];
  for (const runType of ["rw", "math"] as const) {
    const scored = runs
      .filter((run) => run.runType === runType && run.correctCount !== null)
      .reverse();
    if (scored.length < 2) continue;
    const latest = scored[scored.length - 1];
    trends.push({
      runType,
      label: latest.moduleTitle.replace(/ Module(?: \d+)?$/, ""),
      totalQuestions: latest.totalQuestions,
      values: scored.map((run) => run.correctCount as number),
    });
  }
  return trends;
}

function TrendCard({ trend, lostMost }: { trend: ModuleTrend; lostMost?: string }) {
  const width = 320;
  const height = 72;
  const pad = 6;
  const { values, totalQuestions } = trend;
  // Scale to the student's own range so a 17 → 19 climb is visible, not a flat line near the top
  const low = Math.min(...values);
  const span = Math.max(...values) - low;
  const points = values.map((value, i) => {
    const x = pad + (i / (values.length - 1)) * (width - pad * 2);
    const y = span === 0 ? height / 2 : height - pad - ((value - low) / span) * (height - pad * 2);
    return [x, y] as const;
  });
  const line = points.map((p) => p.join(",")).join(" ");
  const [lastX, lastY] = points[points.length - 1];
  const change = values[values.length - 1] - values[0];

  return (
    <div className="rs-trend" data-subject={trend.runType} data-reveal>
      <div className="rs-trend-head">
        <p className="rs-trend-label">{trend.label}</p>
        <p className="rs-trend-change" data-up={change > 0}>
          {change === 0
            ? "Holding steady"
            : `${change > 0 ? "+" : "−"}${Math.abs(change)} since your first`}
        </p>
      </div>
      <svg
        className="rs-trend-line"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Correct answers in your last ${values.length} ${trend.label} tests: ${values.join(", ")} out of ${totalQuestions}`}
      >
        <polygon points={`${pad},${height} ${line} ${width - pad},${height}`} />
        <polyline points={line} />
        <circle cx={lastX} cy={lastY} r={4} />
      </svg>
      <p className="rs-trend-figures">{values.join(" → ")}</p>
      {lostMost && <p className="rs-trend-figures">Lost the most points: {lostMost}</p>}
    </div>
  );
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

  const trends = buildModuleTrends(runs);
  // Most questions missed across saved runs, per section
  const missed = buildDomainStats(runs).sort((a, b) => b.attempted - b.correct - (a.attempted - a.correct));
  const lostMostIn = (runType: string) => missed.find((stat) => stat.section === runType && stat.correct < stat.attempted)?.domain;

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

      {trends.length > 0 && (
        <div className="rs-trends">
          {trends.map((trend) => (
            <TrendCard key={trend.runType} trend={trend} lostMost={lostMostIn(trend.runType)} />
          ))}
        </div>
      )}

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
                <span>
                  {run.correctCount} / {run.totalQuestions}
                </span>
              </ViewTransition>{" "}
              · {run.accuracyPercent}%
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
