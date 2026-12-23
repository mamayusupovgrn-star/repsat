import type { SectionType } from "../data/schemas/question-schema";

export interface ScoreEstimate {
  score: number;
  low: number;
  high: number;
}

/**
 * Section score at 0%, 10% … 100% right: the average of the tables the College Board prints for its
 * paper practice tests 4, 5, 6 and 9 (satsuite.collegeboard.org, scoring-sat-practice-test-N-digital.pdf).
 * Those tests mix every difficulty and don't adapt, like our modules.
 */
const CURVE: Record<SectionType, readonly number[]> = {
  rw: [200, 220, 285, 370, 420, 470, 530, 590, 655, 725, 800],
  math: [200, 215, 315, 365, 400, 455, 520, 580, 645, 740, 800],
};

/**
 * How much a right answer counts against a wrong one once the second module is harder or easier than
 * the tables' mix. Set from scores the official app gave (30 and 43 right in Reading and Writing, 15 in
 * Math), so a 560 on either route comes out within 30 points.
 * shortcut: three real results; refit when more are known.
 */
const ROUTE_WEIGHT = { harder: 1.6, easier: 0.5 } as const;

function estimate(section: SectionType, share: number, eitherWay: number): ScoreEstimate {
  const curve = CURVE[section];
  const at = share * 10;
  const step = Math.min(9, Math.floor(at));
  const score = Math.round((curve[step] + (curve[step + 1] - curve[step]) * (at - step)) / 10) * 10;
  return { score, low: Math.max(200, score - eitherWay), high: Math.min(800, score + eitherWay) };
}

/** One module that mixes difficulties: an all-easy test has no place on this curve */
export function estimateModuleScore(section: SectionType, correct: number, total: number): ScoreEstimate {
  return estimate(section, total > 0 ? correct / total : 0, 40);
}

/** Both modules of a section. Twice the questions, so a narrower range than one module */
export function estimateSectionScore(
  section: SectionType,
  correct: number,
  total: number,
  route: keyof typeof ROUTE_WEIGHT,
): ScoreEstimate {
  const right = correct * ROUTE_WEIGHT[route];
  return estimate(section, total > 0 ? right / (right + total - correct) : 0, 30);
}
