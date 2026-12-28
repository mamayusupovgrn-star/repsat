import { POOL_TOPICS } from "../data/pool";
import type { DifficultyLevel, QuestionInfo, SectionType } from "../data/schemas/question-schema";
import { gradeSingleQuestion } from "../engine/scoring-engine";
import { estimateSectionScore, LEVEL_MIX, type Route } from "../progress/sat-estimate";

export type { Route };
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

/**
 * The order of the skills in a Reading and Writing module, and how often each comes next to the others in its domain.
 * The rest share their domain evenly. The two grammar skills are mixed on the SAT, so they aren't in the order.
 */
const SKILL_SHARE: Record<string, number> = {
  "Words in Context": 5,
  "Text Structure and Purpose": 2,
  "Cross-Text Connections": 1,
  "Central Ideas and Details": 2,
  "Command of Evidence": 3,
  Inferences: 2,
  Transitions: 1,
  "Rhetorical Synthesis": 1,
};
const SKILL_ORDER = Object.keys(SKILL_SHARE);

/** Math questions with a typed answer: a quarter of the section, as on the SAT */
const TYPED: Record<"first" | Route, number> = { first: 6, harder: 5, easier: 5 };

const LEVELS: DifficultyLevel[] = ["easy", "medium", "hard"];

/** Module 1 score at or above this share of right answers routes to the harder Module 2 */
export const ROUTE_THRESHOLD = 0.6;

const POOL_BY_ID = new Map(POOL_TOPICS.flatMap((topic) => topic.questions.map((q) => [q.id, q] as const)));

export function poolQuestion(id: string): QuestionInfo | undefined {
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
 * Picks one module's question ids. Every domain, skill, level and way of answering gets its share, and no two
 * questions of a section look alike. Unseen questions come first. Once a level of a domain runs out, the seen ones
 * come back, longest ago first: `seen` lists them in that order. `exclude` is the section's first module.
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
    levelCounts(total, LEVEL_MIX[kind]).flatMap((count, i) => Array<DifficultyLevel>(count).fill(LEVELS[i])),
    random,
  );
  const slots = mix.flatMap(([domain, n]) => Array<string>(n).fill(domain));
  const types = shuffle(slots.map((_, i) => (section === "math" && i < TYPED[kind] ? "grid-in" : "mcq")), random);

  const lastSeen = new Map([...seen].map((id, i) => [id, i]));
  const taken = new Set(exclude);
  const skillCount = new Map<string | undefined, number>();
  const take = (question: QuestionInfo) => {
    taken.add(question.id);
    skillCount.set(question.skill, (skillCount.get(question.skill) ?? 0) + 1);
  };
  exclude.forEach((id) => {
    const question = poolQuestion(id);
    if (question) take(question);
  });

  const picked: QuestionInfo[] = [];
  slots.forEach((domain, i) => {
    const topics = shuffle(POOL_TOPICS.filter((t) => t.section === section && t.domain === domain), random);
    // The skill furthest behind its share is next
    const behind = (skill: string) => ((skillCount.get(skill) ?? 0) + 1) / (SKILL_SHARE[skill] ?? 1);
    const { skill } = topics.reduce((a, b) => (behind(b.skill) < behind(a.skill) ? b : a));
    const candidates = topics
      .flatMap((t) => t.questions)
      .filter((q) => !taken.has(q.id) && !q.like?.some((id) => taken.has(id)));
    // The level comes before everything else, being new too: the score is counted for this mix of levels
    const level = candidates.filter((q) => q.difficulty === levels[i]);
    const fresh = level.filter((q) => !seen.has(q.id));
    const typed = fresh.filter((q) => q.type === types[i]);
    const tier = [typed.filter((q) => q.skill === skill), typed, fresh].find((list) => list.length > 0);
    const question = tier
      ? tier[Math.floor(random() * tier.length)]
      : [...level].sort((a, b) => lastSeen.get(a.id)! - lastSeen.get(b.id)!)[0];
    if (!question) return;
    take(question);
    picked.push(question);
  });

  // RW runs domain by domain, skill by skill but for grammar, and easy to hard within each; Math runs easy to hard
  const domainOrder = mix.map(([domain]) => domain);
  const rank = (q: QuestionInfo) =>
    (section === "rw" ? domainOrder.indexOf(q.domain) * 100 + SKILL_ORDER.indexOf(q.skill ?? "") * 10 : 0) + LEVELS.indexOf(q.difficulty);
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
  score: number;
  low: number;
  high: number;
  correct: number;
  total: number;
  route: Route;
}

export function estimateSection(
  section: SectionType,
  ids: string[],
  answers: Record<string, string | null>,
  route: Route,
): SectionEstimate {
  const correct = countCorrect(ids, answers);
  return { ...estimateSectionScore(section, correct, ids.length, route), correct, total: ids.length, route };
}
