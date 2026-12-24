/** The questions that took the longest, longest first */
export function slowestQuestions(seconds: number[], count = 3): number[] {
  return seconds
    .map((_, i) => i)
    .sort((a, b) => seconds[b] - seconds[a])
    .slice(0, count);
}

const SHARES = [
  [3 / 4, "three quarters"],
  [1 / 2, "half"],
  [1 / 3, "a third"],
  [1 / 4, "a quarter"],
  [1 / 5, "a fifth"],
] as const;

/** Where the time of a module went, in one sentence */
export function timeSentence(seconds: number[]): string {
  const slowest = slowestQuestions(seconds);
  const share = slowest.reduce((sum, i) => sum + seconds[i], 0) / seconds.reduce((sum, s) => sum + s, 0);
  const words = SHARES.find(([least]) => share > least)?.[1];
  // Three questions of a short test are a big part of it anyway: only well over their fair part is worth saying
  if (!words || share < (1.5 * slowest.length) / seconds.length) return "Your time was spread evenly across the questions.";
  const [a, b, c] = slowest.map((i) => i + 1).sort((x, y) => x - y);
  return `More than ${words} of your time went to 3 questions: ${a}, ${b} and ${c}.`;
}

/** 0 on the pace of the module, 1 over it, 2 more than double */
export function timeLevel(seconds: number, pace: number): 0 | 1 | 2 {
  return seconds > 2 * pace ? 2 : seconds > pace ? 1 : 0;
}
