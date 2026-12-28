import type { DifficultyLevel, QuestionInfo } from "./schemas/question-schema";

export const LEVELS: DifficultyLevel[] = ["easy", "medium", "hard"];

/** Reading and Writing skills in the SAT's order. Its two grammar skills are mixed, so they go by their domain */
const KINDS = [
  "words-in-context",
  "text-structure-and-purpose",
  "cross-text-connections",
  "central-ideas-and-details",
  "command-of-evidence",
  "inferences",
  "standard-english-conventions",
  "transitions",
  "rhetorical-synthesis",
];

const kindOf = (q: QuestionInfo): number => {
  const [skill, domain] = [q.skill ?? "", q.domain].map((name) => KINDS.indexOf(name.toLowerCase().replaceAll(" ", "-")));
  return skill < 0 ? domain : skill;
};

/** The order of a test on the SAT: Reading and Writing kind by kind, each easy to hard; Math all easy to hard */
export function inTestOrder(questions: readonly QuestionInfo[]): QuestionInfo[] {
  const rank = (q: QuestionInfo) => (q.section === "rw" ? kindOf(q) * 10 : 0) + LEVELS.indexOf(q.difficulty);
  return [...questions].sort((a, b) => rank(a) - rank(b));
}
