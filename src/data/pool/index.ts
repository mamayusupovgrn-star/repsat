import { topics } from "../question-index";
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

export function findPoolTopic(slug: string): PoolTopic | undefined {
  return POOL_TOPICS.find((topic) => topic.slug === slug);
}
