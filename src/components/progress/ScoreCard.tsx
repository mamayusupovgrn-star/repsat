import { useState } from "react";
import type { ScoreHistory, ScorePoint } from "../../progress/score-history";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";

const NAMES = { rw: "Reading and Writing", math: "Math" } as const;
/** More dots than this can't be pressed apart on a phone */
const SHOWN = 10;

const day = (point: ScorePoint) =>
  new Date(point.atEpochMs).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function change(points: ScorePoint[], point: ScorePoint): string {
  const first = points[0];
  if (point === first) return points.length === 1 ? "Your first score" : `${day(first)} · your first score`;
  const by = point.score - first.score;
  const since = by === 0 ? `Same as ${day(first)}` : `${by > 0 ? "+" : "−"}${Math.abs(by)} since ${day(first)}`;
  return point === points.at(-1) ? since : `${day(point)} · ${since}`;
}

/** The liquid's surface is the history: one dot a test, each a button that shows that day's score */
function LiquidHistory({ points, picked, onPick }: { points: ScorePoint[]; picked: ScorePoint; onPick: (point: ScorePoint) => void }) {
  const shown = points.slice(-SHOWN);
  const low = Math.min(...shown.map((p) => p.score));
  // At least 100 points tall, so a 10-point wobble doesn't look like a mountain
  const span = Math.max(100, Math.max(...shown.map((p) => p.score)) - low);
  const spots = shown.map((point, i) => ({
    point,
    x: 7 + (i / (shown.length - 1)) * 86,
    y: 66 - ((point.score - low) / span) * 48,
  }));
  let surface = `M-5 ${spots[0].y}L${spots[0].x} ${spots[0].y}`;
  spots.slice(1).forEach(({ x, y }, i) => {
    const middle = (spots[i].x + x) / 2;
    surface += `C${middle} ${spots[i].y} ${middle} ${y} ${x} ${y}`;
  });
  surface += `L105 ${spots[spots.length - 1].y}V130H-5Z`;

  return (
    <div className="a-tide">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={surface} />
        <path d={surface} />
      </svg>
      {spots.map(({ point, x, y }) => (
        <button
          key={point.atEpochMs}
          type="button"
          aria-label={`${day(point)}: ${point.score}`}
          aria-pressed={point === picked}
          style={{ left: `${x}%`, top: `${y}%` }}
          onClick={() => onPick(point)}
          onPointerEnter={() => onPick(point)}
          onFocus={() => onPick(point)}
        />
      ))}
    </div>
  );
}

/** The estimated SAT score at the top of Progress. Nothing shows until a full module gives one. */
export function ScoreCard({ history }: { history: ScoreHistory }) {
  const main = history.total.length > 0 ? "total" : history.rw.length > 0 ? "rw" : "math";
  const points = history[main];
  const [picked, setPicked] = useState<ScorePoint | null>(null);
  const latest = points.at(-1);
  if (!latest) return null;
  const point = picked && points.includes(picked) ? picked : latest;

  return (
    <section aria-labelledby="score-heading" className="a-score">
      <div className="a-panel a-score-main" onPointerLeave={() => picked && setPicked(latest)}>
        <h2 id="score-heading" className="r-label">
          {main === "total" ? "Estimated SAT score" : `Estimated SAT ${NAMES[main]} score`}
        </h2>
        <p className="r-score-num">{picked ? point.score : <CountUp value={latest.score} />}</p>
        <p className="r-label" aria-live="polite">
          {change(points, point)}
        </p>
        {main !== "total" && (
          <p className="r-label">Finish a {NAMES[main === "rw" ? "math" : "rw"]} module to see your total</p>
        )}
        {points.length > 1 ? (
          <LiquidHistory points={points} picked={point} onPick={setPicked} />
        ) : (
          <Liquid level={main === "total" ? (latest.score - 400) / 1200 : (latest.score - 200) / 600} />
        )}
      </div>
      {main === "total" &&
        (["rw", "math"] as const).map((section) => {
          const now = history[section][history[section].length - 1];
          return (
            <div key={section} className="a-panel a-score-part">
              <Liquid level={(now.score - 200) / 600} />
              <h3 className="r-label">{NAMES[section]}</h3>
              <p className="r-score-num">
                <CountUp value={now.score} />
              </p>
              <p className="r-label">{change(history[section], now)}</p>
              <p className="r-label">
                Likely {now.low} to {now.high}
              </p>
            </div>
          );
        })}
      <p className="r-fine">
        Estimated from your full modules and full practice tests. Not an official score.
      </p>
    </section>
  );
}
