import type { Question, SectionType } from "../schemas/question-schema";

export interface PoolTopic {
  /** The file name, used in the URL: /practice/topic/<slug> */
  slug: string;
  skill: string;
  section: SectionType;
  domain: string;
  /** Ordered easy to hard, as in the file */
  questions: Question[];
}

// Every topic file in rw/ and math/ is picked up, so new ones need no code change
const files = import.meta.glob<Omit<PoolTopic, "slug">>("./*/*.json", { eager: true, import: "default" });

export const POOL_TOPICS: PoolTopic[] = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([path, topic]) => ({ ...topic, slug: path.slice(path.lastIndexOf("/") + 1, -".json".length) }));

export function findPoolTopic(slug: string): PoolTopic | undefined {
  return POOL_TOPICS.find((topic) => topic.slug === slug);
}
