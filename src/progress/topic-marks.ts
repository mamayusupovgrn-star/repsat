import type { HighlightRecord } from "../engine/highlight-engine";
import { TOPIC_MARKS_STORAGE_KEY } from "../storage/storage-schema";
import { isValidHighlightRecord } from "../storage/storage-service";

export type CrossedOut = Array<"A" | "B" | "C" | "D">;

/** What a student left on a question in topic practice, next to the answer */
export interface TopicMarks {
  flagged: boolean;
  crossedOut: CrossedOut;
  highlights: HighlightRecord[];
}

/** `at` is when it was saved. Cleared marks stay as an empty entry, so an older copy from another device can't undo that. */
type Stored = Record<string, Partial<TopicMarks> & { at: number }>;

function load(): Stored {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(TOPIC_MARKS_STORAGE_KEY) ?? "{}");
    return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Stored) : {};
  } catch {
    return {};
  }
}

const isLetter = (value: unknown): value is CrossedOut[number] => typeof value === "string" && /^[A-D]$/.test(value);

export function loadTopicMarks(): Record<string, TopicMarks> {
  return Object.fromEntries(
    Object.entries(load()).map(([id, entry]) => [
      id,
      {
        flagged: entry?.flagged === true,
        crossedOut: Array.isArray(entry?.crossedOut) ? entry.crossedOut.filter(isLetter) : [],
        highlights: Array.isArray(entry?.highlights) ? entry.highlights.filter(isValidHighlightRecord) : [],
      },
    ]),
  );
}

/** Adds these marks to the saved ones, or replaces them */
export function saveTopicMarks(changes: Record<string, Partial<TopicMarks>>): void {
  const at = Date.now();
  const stamped = Object.fromEntries(Object.entries(changes).map(([id, marks]) => [id, { ...marks, at }]));
  try {
    localStorage.setItem(TOPIC_MARKS_STORAGE_KEY, JSON.stringify({ ...load(), ...stamped }));
  } catch {
    // storage full or blocked: the marks last until the page is left
  }
}

export function forgetTopicMarks(ids: string[]): void {
  const stored = load();
  const marked = ids.filter((id) => id in stored);
  if (marked.length > 0) saveTopicMarks(Object.fromEntries(marked.map((id) => [id, {}])));
}
