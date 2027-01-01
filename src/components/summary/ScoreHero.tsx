import { ViewTransition } from "react";
import { CountUp } from "../app/CountUp";
import { Liquid } from "../app/Liquid";
import { Medal } from "./Medal";

/** Share of right answers that earns the medal: 25 of 27, 20 of 22, 9 of 10 */
const MEDAL_SHARE = 0.9;

export interface ScoreHeroProps {
  label: string;
  correct: number;
  total: number;
  /** The SAT score and the most it can be; without one, right answers lead */
  estimate: { score: number; low: number; high: number; outOf: 800 | 1600 } | null;
  /** Just finished, so the score makes its entrance */
  fresh: boolean;
  scoreTransitionName?: string;
}

/** The score's own panel: liquid up to the score, or a medal for a top one */
export function ScoreHero({ label, correct, total, estimate, fresh, scoreTransitionName }: ScoreHeroProps) {
  const likely = estimate && `Likely ${estimate.low} to ${estimate.high}, out of ${estimate.outOf}`;
  const lowest = estimate && estimate.outOf / 4;

  if (total > 0 && correct / total >= MEDAL_SHARE) {
    const perfect = correct === total;
    return (
      <div className="a-panel a-deep r-hero r-hero-medal" data-fresh={fresh}>
        <Medal face={estimate ? String(estimate.score) : `${correct}/${total}`} perfect={perfect} arrive={fresh} />
        <p className="r-word">{perfect ? "Perfect" : "Outstanding"}</p>
        {estimate && <p className="sr-only">{estimate.score}</p>}
        <p className="r-label">{label}</p>
        {likely && <p className="r-label">{likely}</p>}
      </div>
    );
  }

  return (
    <div className="a-panel a-deep r-hero" data-fresh={fresh}>
      <Liquid level={estimate && lowest ? (estimate.score - lowest) / (estimate.outOf - lowest) : total > 0 ? correct / total : 0} />
      <p className="r-label">{label}</p>
      <ViewTransition name={scoreTransitionName} share="auto" default="none">
        <p className="r-score-num">
          {estimate ? fresh ? <CountUp value={estimate.score} /> : estimate.score : `${correct} / ${total}`}
        </p>
      </ViewTransition>
      {likely && <p className="r-label">{likely}</p>}
    </div>
  );
}
