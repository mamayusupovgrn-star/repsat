import type { SectionType } from "../data/schemas/question-schema";

export interface ModuleScore {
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

/** The tables give about 25 points either way for a whole section; one module has under half the questions */
const EITHER_WAY = 40;

/** Only for a module that mixes difficulties: an all-easy test has no place on this curve */
export function estimateModuleScore(section: SectionType, correct: number, total: number): ModuleScore {
  const curve = CURVE[section];
  const at = total > 0 ? (correct / total) * 10 : 0;
  const step = Math.min(9, Math.floor(at));
  const score = Math.round((curve[step] + (curve[step + 1] - curve[step]) * (at - step)) / 10) * 10;
  return { score, low: Math.max(200, score - EITHER_WAY), high: Math.min(800, score + EITHER_WAY) };
}
