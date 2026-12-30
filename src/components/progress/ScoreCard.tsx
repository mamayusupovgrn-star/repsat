import { type CSSProperties, useId, useState } from "react";
import { type Goal, loadGoal, saveGoal, splitGoal } from "../../progress/goal";
import type { ScoreHistory, ScorePoint } from "../../progress/score-history";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";

const NAMES = { rw: "Reading and Writing", math: "Math" } as const;
/** More dots than this can't be pressed apart on a phone */
const SHOWN = 10;

/** How full a section's box is at a score. An 800 stays under the edge, so its goal line can be seen. */
const level = (score: number) => ((score - 200) / 600) * 0.84;

const toGoal = (goal: number, score: number, unit: string) =>
  score >= goal ? `Goal ${goal} reached` : `Goal ${goal} · ${goal - score} ${unit}`;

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
      {/* Plain boxes rise and swell, and the drawings stand still in them: a browser moves a box without drawing it again */}
      <span className="a-tide-water" aria-hidden="true">
        <span className="a-tide-swell">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d={surface} />
          </svg>
        </span>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={surface} />
        </svg>
      </span>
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
      {/* The dots say their day too */}
      <p className="a-tide-days" aria-hidden="true">
        {[...new Set([day(shown[0]), day(shown[shown.length - 1])])].map((text) => (
          <span key={text}>{text}</span>
        ))}
      </p>
    </div>
  );
}

/** The goal under the total: a line of text, or the slider that sets it. The section lines follow the slider. */
function GoalSetter({
  goal,
  score,
  now,
  draft,
  onDraft,
  onSave,
}: {
  goal: number | null;
  /** The score on show, which may be an earlier one */
  score: number;
  now: number;
  draft: number | null;
  onDraft: (total: number | null) => void;
  onSave: (total: number | null) => void;
}) {
  const id = useId();
  const [opened, setOpened] = useState(false);
  const least = Math.min(1600, now + 10);

  if (draft === null) {
    if (goal === null && now >= 1600) return null;
    return (
      <p className="r-label a-goal">
        {goal !== null && <span>{toGoal(goal, score, "points to go")}</span>}
        <button
          type="button"
          className="a-link"
          // Back to this button when the slider closes
          autoFocus={opened}
          onClick={() => {
            setOpened(true);
            onDraft(Math.max(least, goal ?? Math.min(1600, Math.ceil((now + 50) / 100) * 100)));
          }}
        >
          {goal === null ? "Set a goal" : "Change goal"}
        </button>
      </p>
    );
  }

  return (
    <form
      className="a-goal-form"
      data-keep
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
    >
      <div className="a-goal-head">
        <label htmlFor={id} className="r-label">
          Goal score
        </label>
        <output htmlFor={id}>{draft}</output>
      </div>
      <input id={id} type="range" min={least} max={1600} step={10} value={draft} autoFocus onChange={(event) => onDraft(Number(event.target.value))} />
      <p className="r-label">The points left are split evenly between the two sections.</p>
      <div className="a-goal-actions">
        <button type="submit" className="a-btn a-btn-primary">
          Save goal
        </button>
        <button type="button" className="a-btn a-btn-ghost" onClick={() => onDraft(null)}>
          Cancel
        </button>
        {goal !== null && (
          <button type="button" className="a-link" onClick={() => onSave(null)}>
            Remove goal
          </button>
        )}
      </div>
    </form>
  );
}

/** The estimated SAT score at the top of Progress. Nothing shows until a full module gives one. */
export function ScoreCard({ history }: { history: ScoreHistory }) {
  const main = history.total.length > 0 ? "total" : history.rw.length > 0 ? "rw" : "math";
  const points = history[main];
  const [picked, setPicked] = useState<ScorePoint | null>(null);
  const [goal, setGoal] = useState<Goal | null>(loadGoal);
  const [draft, setDraft] = useState<number | null>(null);
  const latest = points.at(-1);
  if (!latest) return null;
  const point = picked && points.includes(picked) ? picked : latest;
  const split = (total: number) => splitGoal(total, history.rw.at(-1)!.score, history.math.at(-1)!.score);
  const aim = draft === null ? goal : split(draft);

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
        {main === "total" && (
          <GoalSetter
            goal={goal && goal.rw + goal.math}
            score={point.score}
            now={latest.score}
            draft={draft}
            onDraft={setDraft}
            onSave={(total) => {
              const next = total === null ? null : split(total);
              saveGoal(next);
              setGoal(next);
              setDraft(null);
            }}
          />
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
              <Liquid level={level(now.score)} />
              {aim && <span className="a-goal-line" style={{ "--fill": 0.1 + level(aim[section]) * 0.98 } as CSSProperties} aria-hidden="true" />}
              <h3 className="r-label">{NAMES[section]}</h3>
              <p className="r-score-num">
                <CountUp value={now.score} />
              </p>
              {aim && <p className="r-label a-goal-text">{toGoal(aim[section], now.score, "to go")}</p>}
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
