/** Made from the question files by vite-questions.ts: there is no question-index.js to look for */
import type { PoolTopic } from "./pool";
import type { BankInfo, Question } from "./schemas/question-schema";

export const topics: PoolTopic[];
/** The fixed sets by file name, for example rw-module-1 */
export const sets: Record<string, BankInfo>;
/** The full questions, in the order of the topics and then the sets */
export const parts: { count: number; load: () => Promise<{ default: Question[] }> }[];
