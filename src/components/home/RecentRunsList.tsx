import { ViewTransition } from "react";
import { Link } from "react-router";
import type { CompletedRunRecord } from "../../storage/storage-schema";
import { formatDurationReadable } from "../summary/ModuleSummaryScreen";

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
      label: latest.moduleTitle.replace(/ Module$/, ""),
      totalQuestions: latest.totalQuestions,
      values: scored.map((run) => run.correctCount as number),
    });
  }
  return trends;
}

function TrendCard({ trend }: { trend: ModuleTrend }) {
  const width = 220;
  const height = 64;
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
  const [lastX, lastY] = points[points.length - 1];
  const change = values[values.length - 1] - values[0];

  return (
    <div className="h-trend" data-reveal>
      <p className="h-trend-label">{trend.label}</p>
      <svg
        className="h-trend-line"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Correct answers in your last ${values.length} ${trend.label} runs: ${values.join(", ")} out of ${totalQuestions}`}
      >
        <polyline points={points.map((p) => p.join(",")).join(" ")} />
        <circle cx={lastX} cy={lastY} r={6} />
      </svg>
      <p className="h-trend-figures">
        <span>{values.join(" → ")}</span>
        <span className="h-trend-change">
          {change === 0
            ? "Holding steady"
            : `${change > 0 ? "+" : "−"}${Math.abs(change)} since your first`}
        </span>
      </p>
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
  if (runs.length === 0) {
    return (
      <section aria-labelledby="recent-runs-heading">
        <div className="h-part-head" data-reveal>
          <h2 id="recent-runs-heading">Recent Runs</h2>
        </div>
        <div className="h-trend h-trend-empty" data-reveal>
          <svg className="h-trend-line" viewBox="0 0 220 64" aria-hidden="true">
            <polyline points="6,52 76,42 146,28 214,10" />
            <circle cx={6} cy={52} r={6} />
          </svg>
          <p className="h-trend-figures">
            <span>Finish a Reading &amp; Writing or Math module and your score starts this line.</span>
          </p>
        </div>
      </section>
    );
  }

  const trends = buildModuleTrends(runs);

  return (
    <section aria-labelledby="recent-runs-heading">
      <div className="h-part-head" data-reveal>
        <h2 id="recent-runs-heading">Recent Runs</h2>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <p className="h-small m-0 text-[var(--ink-soft)]">
            Saved only in this browser on this device.
          </p>
          <button
            type="button"
            onClick={onRequestClear}
            className="inline-flex min-h-[44px] items-center rounded-none border-0 ui-btn-ghost ui-btn-discard px-3 text-[15px] font-semibold"
          >
            Clear History
          </button>
        </div>
      </div>

      {trends.length > 0 && (
        <div className="h-trends">
          {trends.map((trend) => (
            <TrendCard key={trend.runType} trend={trend} />
          ))}
        </div>
      )}

      <ul className="m-0 list-none p-0">
        {runs.map((run, idx) => (
          <li
            key={run.runId}
            className="h-run-row"
            data-reveal
            style={{ "--i": Math.min(idx, 5) } as React.CSSProperties}
          >
            <span className="h-run-soft">
              {formatSavedDate(run.completedAtEpochMs)}
            </span>
            <span>
              {run.moduleTitle}
              <span className="h-run-soft">
                {" · "}
                {run.timingMode === "timed" ? "Timed" : "Untimed"}
              </span>
            </span>
            <span className="font-semibold">
              <ViewTransition name={`score-${run.runId}`} share="auto" default="none">
                <span>
                  {run.correctCount} / {run.totalQuestions}
                </span>
              </ViewTransition>{" "}
              · {run.accuracyPercent}%
            </span>
            <span className="h-run-soft">
              {formatDurationReadable(run.elapsedSeconds)}
            </span>
            <span className="h-run-action">
              <Link
                to={`/review/${run.runId}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-none ui-btn-secondary px-5 text-[15px] font-semibold no-underline"
              >
                Review
              </Link>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
