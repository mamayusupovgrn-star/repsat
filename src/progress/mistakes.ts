import { MISTAKES_STORAGE_KEY, type CompletedRunRecord } from "../storage/storage-schema";
import { addDays, ISO_DAY } from "./dates";
import { gradeRun } from "./stats";

export interface MistakeEntry {
  box: 1 | 2 | 3;
  dueOn: string;
  addedOn: string;
}

export type MistakeQueue = Record<string, MistakeEntry>;

/** Days until the next review after a correct answer in each box */
const NEXT_GAP = { 1: 3, 2: 7 } as const;

function isEntry(value: unknown): value is MistakeEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    (entry.box === 1 || entry.box === 2 || entry.box === 3) &&
    typeof entry.dueOn === "string" &&
    ISO_DAY.test(entry.dueOn) &&
    typeof entry.addedOn === "string" &&
    ISO_DAY.test(entry.addedOn)
  );
}

export function loadMistakes(): MistakeQueue {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(MISTAKES_STORAGE_KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    const queue: MistakeQueue = {};
    for (const [id, entry] of Object.entries(raw)) {
      if (isEntry(entry)) queue[id] = { box: entry.box, dueOn: entry.dueOn, addedOn: entry.addedOn };
    }
    return queue;
  } catch {
    return {};
  }
}

function saveMistakes(queue: MistakeQueue): void {
  try {
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // storage full or blocked: the queue is rebuilt from the next run
  }
}

export function addMistakes(ids: string[], today: string): void {
  const queue = loadMistakes();
  for (const id of ids) {
    queue[id] = { box: 1, dueOn: today, addedOn: queue[id]?.addedOn ?? today };
  }
  saveMistakes(queue);
}

export function answerMistake(id: string, correct: boolean, today: string): "promoted" | "mastered" | "reset" {
  const queue = loadMistakes();
  const entry = queue[id];
  let outcome: "promoted" | "mastered" | "reset";
  if (!entry || !correct) {
    queue[id] = { box: 1, dueOn: addDays(today, 1), addedOn: entry?.addedOn ?? today };
    outcome = "reset";
  } else if (entry.box === 3) {
    delete queue[id];
    outcome = "mastered";
  } else {
    queue[id] = { ...entry, box: (entry.box + 1) as 2 | 3, dueOn: addDays(today, NEXT_GAP[entry.box]) };
    outcome = "promoted";
  }
  saveMistakes(queue);
  return outcome;
}

/** Takes a question out of the queue; returns its entry so it can be put back */
export function removeMistake(id: string): MistakeEntry | undefined {
  const queue = loadMistakes();
  const entry = queue[id];
  if (!entry) return undefined;
  delete queue[id];
  saveMistakes(queue);
  return entry;
}

export function restoreMistake(id: string, entry: MistakeEntry): void {
  saveMistakes({ ...loadMistakes(), [id]: entry });
}

export function dueMistakeIds(queue: MistakeQueue, today: string): string[] {
  return Object.entries(queue)
    .filter(([, entry]) => entry.dueOn <= today)
    .sort(([, a], [, b]) => a.dueOn.localeCompare(b.dueOn) || a.addedOn.localeCompare(b.addedOn))
    .map(([id]) => id);
}

/** Seeds the queue from saved runs (newest first) the first time the app sees this browser */
export function backfillMistakes(runs: CompletedRunRecord[], today: string): void {
  try {
    if (localStorage.getItem(MISTAKES_STORAGE_KEY) !== null) return;
  } catch {
    return;
  }
  const newest = new Map<string, boolean>();
  for (const answer of runs.flatMap(gradeRun)) {
    if (!newest.has(answer.questionId)) newest.set(answer.questionId, answer.correct);
  }
  addMistakes(
    [...newest].filter(([, correct]) => !correct).map(([id]) => id),
    today,
  );
}
