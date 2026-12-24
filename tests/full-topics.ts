import { POOL_TOPICS } from "../src/data/pool";
import { textOf } from "../src/data/question-store";

/** The topics with the text of their questions, which tests/setup.ts loads */
export const FULL_TOPICS = POOL_TOPICS.map((topic) => ({ ...topic, questions: textOf(topic.questions) }));
