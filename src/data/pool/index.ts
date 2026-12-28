import { sets, topics } from "../question-index";
import type { QuestionInfo, SectionType } from "../schemas/question-schema";

export interface PoolTopic {
  /** The file name, used in the URL: /practice/topic/<slug> */
  slug: string;
  skill: string;
  section: SectionType;
  domain: string;
  /** Ordered easy to hard, as in the file */
  questions: QuestionInfo[];
}

// Every topic file in rw/ and math/ is picked up (vite-questions.ts), so new ones need no code change
export const POOL_TOPICS: PoolTopic[] = topics;

const skillByQuestion = new Map([
  ...topics.flatMap(({ slug, questions }) => questions.map(({ id }) => [id, slug] as const)),
  ...Object.values(sets).flatMap(({ questions }) => questions.map(({ id, skill }) => [id, skill] as const)),
]);

/** The slug of a question's skill. The questions of the numbered sets have one too, though the skill's own list leaves them out. */
export const skillOf = (questionId: string): string | undefined => skillByQuestion.get(questionId);

export function findPoolTopic(slug: string): PoolTopic | undefined {
  return POOL_TOPICS.find((topic) => topic.slug === slug);
}
