import { POOL_TOPICS } from "../data/pool";
import type { DifficultyLevel, Question, SectionType } from "../data/schemas/question-schema";
import { gradeSingleQuestion } from "../engine/scoring-engine";

export type Route = "harder" | "easier";
export type ModuleStage = 1 | 2;

/** One module's size and time, as on the digital SAT */
export const MODULE_SPEC: Record<SectionType, { questions: number; seconds: number }> = {
  rw: { questions: 27, seconds: 32 * 60 },
  math: { questions: 22, seconds: 35 * 60 },
};

export const BREAK_SECONDS = 10 * 60;

/** Questions per domain in one module, close to the SAT's published proportions; also the order RW modules run in */
const DOMAIN_MIX: Record<SectionType, Array<[string, number]>> = {
  rw: [
    ["Craft and Structure", 8],
    ["Information and Ideas", 7],
    ["Standard English Conventions", 7],
    ["Expression of Ideas", 5],
  ],
  math: [
    ["Algebra", 8],
    ["Advanced Math", 8],
    ["Problem-Solving and Data Analysis", 3],
    ["Geometry and Trigonometry", 3],
  ],
};

/** Share of easy / medium / hard questions in each kind of module */
const DIFFICULTY_MIX: Record<"first" | Route, [number, number, number]> = {
  first: [1 / 3, 1 / 3, 1 / 3],
  harder: [0, 1 / 3, 2 / 3],
  easier: [1 / 2, 1 / 2, 0],
};

const LEVELS: DifficultyLevel[] = ["easy", "medium", "hard"];

/** Module 1 score at or above this share of right answers routes to the harder Module 2 */
export const ROUTE_THRESHOLD = 0.6;

const POOL_BY_ID = new Map(POOL_TOPICS.flatMap((topic) => topic.questions.map((q) => [q.id, q] as const)));

export function poolQuestion(id: string): Question | undefined {
  return POOL_BY_ID.get(id);
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Exact counts per level that add up to n, rounding the largest remainders up */
function levelCounts(n: number, shares: [number, number, number]): number[] {
  const raw = shares.map((share) => share * n);
  const counts = raw.map(Math.floor);
  const order = raw.map((value, i) => [value - Math.floor(value), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; counts.reduce((a, b) => a + b, 0) < n; k++) counts[order[k % 3][1]]++;
  return counts;
}

/**
 * Picks one module's question ids. Every domain gets its share and every level its share;
 * unseen questions come first, and seen ones fill in only once a domain runs out.
 */
export function pickModule(
  section: SectionType,
  kind: "first" | Route,
  seen: ReadonlySet<string>,
  exclude: ReadonlySet<string> = new Set(),
  random: () => number = Math.random,
): string[] {
  const mix = DOMAIN_MIX[section];
  const total = mix.reduce((sum, [, n]) => sum + n, 0);
  const levels = shuffle(
    levelCounts(total, DIFFICULTY_MIX[kind]).flatMap((count, i) => Array<DifficultyLevel>(count).fill(LEVELS[i])),
    random,
  );
  const slots = mix.flatMap(([domain, n]) => Array<string>(n).fill(domain));

  const taken = new Set<string>();
  const picked: Question[] = [];
  slots.forEach((domain, i) => {
    const candidates = POOL_TOPICS.filter((t) => t.section === section && t.domain === domain)
      .flatMap((t) => t.questions)
      .filter((q) => !taken.has(q.id) && !exclude.has(q.id));
    const level = levels[i];
    const tiers = [
      candidates.filter((q) => q.difficulty === level && !seen.has(q.id)),
      candidates.filter((q) => !seen.has(q.id) && Math.abs(LEVELS.indexOf(q.difficulty) - LEVELS.indexOf(level)) === 1),
      candidates.filter((q) => q.difficulty === level),
      candidates,
    ];
    const tier = tiers.find((list) => list.length > 0);
    if (!tier) return;
    const question = tier[Math.floor(random() * tier.length)];
    taken.add(question.id);
    picked.push(question);
  });

  // RW runs domain by domain and easy to hard within each; Math runs easy to hard
  const domainOrder = mix.map(([domain]) => domain);
  const rank = (q: Question) =>
    (section === "rw" ? domainOrder.indexOf(q.domain) * 10 : 0) + LEVELS.indexOf(q.difficulty);
  return picked.sort((a, b) => rank(a) - rank(b)).map((q) => q.id);
}

export function countCorrect(ids: string[], answers: Record<string, string | null>): number {
  return ids.filter((id) => {
    const question = poolQuestion(id);
    return question !== undefined && gradeSingleQuestion(question, answers[id] ?? null).outcome === "correct";
  }).length;
}

export function routeFor(module1Ids: string[], answers: Record<string, string | null>): Route {
  return countCorrect(module1Ids, answers) >= Math.ceil(ROUTE_THRESHOLD * module1Ids.length) ? "harder" : "easier";
}

export interface SectionEstimate {
  low: number;
  high: number;
  correct: number;
  total: number;
  route: Route;
}

const roundTo10 = (n: number) => Math.round(n / 10) * 10;
const clampScore = (n: number) => Math.min(800, Math.max(200, n));

/**
 * shortcut: a straight line from share of right answers to the 200–800 scale, with the easier
 * Module 2 topping out near 610 as on the real test. The SAT uses item statistics we don't have;
 * replace this once there is real calibration data.
 */
export function estimateSection(ids: string[], answers: Record<string, string | null>, route: Route): SectionEstimate {
  const correct = countCorrect(ids, answers);
  const share = ids.length > 0 ? correct / ids.length : 0;
  const middle = route === "harder" ? 440 + 360 * share : 200 + 410 * share;
  return {
    low: clampScore(roundTo10(middle - 30)),
    high: clampScore(roundTo10(middle + 30)),
    correct,
    total: ids.length,
    route,
  };
}
