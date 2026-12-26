import { TOPIC_ANSWERS_STORAGE_KEY } from "../storage/storage-schema";

export interface TopicAnswer {
  answer: string;
  /** Already graded: it counted for the day and, when wrong, went to the mistakes */
  checked: boolean;
  seconds: number;
}

/** Question id → the last answer given in topic practice */
export type TopicAnswers = Record<string, TopicAnswer>;

/** `at` is when it was saved */
export type SavedTopicAnswers = Record<string, TopicAnswer & { at: number }>;

/** An entry without an answer was cleared: it keeps an older answer from another device away. */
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
  write({ ...load(), ...stamped });
}

function write(stored: Stored): void {
  try {
    localStorage.setItem(TOPIC_ANSWERS_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // storage full or blocked: the topic starts from the last answer that was saved
  }
}

export function loadTopicAnswers(): SavedTopicAnswers {
  return Object.fromEntries(
    Object.entries(load()).flatMap(([id, entry]) =>
      typeof entry?.answer === "string" && entry.answer.trim() !== ""
        ? [[id, { answer: entry.answer, checked: entry.checked === true, seconds: Number(entry.seconds) || 0, at: Number(entry.at) || 0 }]]
        : [],
    ),
  );
}

/** Where to go on: after the last answer, or back to the first question left out when the end was reached */
export function nextLeft(done: boolean[]): number | undefined {
  const after = done.lastIndexOf(true) + 1;
  const next = after < done.length ? after : done.indexOf(false);
  return next < 0 ? undefined : next;
}

/** Adds these answers to the saved ones, or replaces them */
export const saveTopicAnswers = (answers: TopicAnswers): void => put(answers);

/** Keeps when each answer was given; one step later, so that it wins over the unchecked copy on another device */
export function markTopicAnswersChecked(ids: string[]): void {
  const stored = load();
  for (const id of ids) stored[id] = { ...stored[id], checked: true, at: stored[id].at + 1 };
  write(stored);
}

export const forgetTopicAnswers = (ids: string[]): void => put(Object.fromEntries(ids.map((id) => [id, {}])));
