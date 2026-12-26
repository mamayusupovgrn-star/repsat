import { TOPIC_ANSWERS_STORAGE_KEY } from "../storage/storage-schema";

export interface TopicAnswer {
  answer: string;
  /** Already graded: it counted for the day and, when wrong, went to the mistakes */
  checked: boolean;
  seconds: number;
}

/** Question id → the last answer given in topic practice */
export type TopicAnswers = Record<string, TopicAnswer>;

/** `at` is when it was saved. An entry without an answer was cleared: it keeps an older answer from another device away. */
type Stored = Record<string, Partial<TopicAnswer> & { at: number }>;

function load(): Stored {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(TOPIC_ANSWERS_STORAGE_KEY) ?? "{}");
    return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Stored) : {};
  } catch {
    return {};
  }
}

function put(changes: Record<string, Partial<TopicAnswer>>): void {
  const at = Date.now();
  const stamped = Object.fromEntries(Object.entries(changes).map(([id, change]) => [id, { ...change, at }]));
  try {
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify({ ...load(), ...stamped }));
  } catch {
    // storage full or blocked: the topic starts from the last answer that was saved
  }
}

export function loadTopicAnswers(): TopicAnswers {
  return Object.fromEntries(
    Object.entries(load()).flatMap(([id, entry]) =>
      typeof entry?.answer === "string" && entry.answer.trim() !== ""
        ? [[id, { answer: entry.answer, checked: entry.checked === true, seconds: Number(entry.seconds) || 0 }]]
        : [],
    ),
  );
}

/** Adds these answers to the saved ones, or replaces them */
export const saveTopicAnswers = (answers: TopicAnswers): void => put(answers);

export const forgetTopicAnswers = (ids: string[]): void => put(Object.fromEntries(ids.map((id) => [id, {}])));
