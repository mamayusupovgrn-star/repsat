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

export type Route = "harder" | "easier";

/** Share of easy, medium and hard questions in Module 1 and in each Module 2 */
export const LEVEL_MIX: Record<"first" | Route, [number, number, number]> = {
  first: [1 / 3, 1 / 3, 1 / 3],
  harder: [0, 1 / 3, 2 / 3],
  easier: [1 / 2, 1 / 2, 0],
};

/**
 * How far apart the three levels are, on the scale of ability below. Set from scores the official app gave (30 and
 * 43 right in Reading and Writing, 15 in Math), so that each comes out within 30 points.
 * shortcut: three real results; refit when more are known.
 */
const LEVEL_GAP = 2.1;

/** The share a student of this ability gets right in a mix of levels */
const shareRight = (ability: number, mix: readonly number[]): number =>
  mix.reduce((sum, part, level) => sum + part / (1 + Math.exp((level - 1) * LEVEL_GAP - ability)), 0);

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

/**
 * Both modules of a section. Finds the ability that gets this many right in Module 1 and the Module 2 taken, then
 * scores it as if both had been the mix of the tables: the same student gets about the same score on either route.
 */
export function estimateSectionScore(
  section: SectionType,
  correct: number,
  total: number,
  route: Route,
): ScoreEstimate {
  const share = total > 0 ? correct / total : 0;
  let [low, high] = [-20, 20];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if ((shareRight(middle, LEVEL_MIX.first) + shareRight(middle, LEVEL_MIX[route])) / 2 < share) low = middle;
    else high = middle;
  }
  return estimate(section, shareRight(high, LEVEL_MIX.first), 30);
}
