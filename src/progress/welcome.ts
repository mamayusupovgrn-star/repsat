import { WELCOME_STORAGE_KEY } from "../storage/storage-schema";

/** What a student can say they want to get better at, in the order it is shown */
export const WANTS = ["rw", "math", "words", "tests"] as const;
export type Want = (typeof WANTS)[number];

export const WANT_NAMES: Record<Want, string> = {
  rw: "Reading and Writing",
  math: "Math",
  words: "Vocabulary",
  tests: "Full practice tests",
};

/** How a student can have heard about the site. The count on the server takes these words and no others. */
export const HEARD_FROM = ["search", "friend", "teacher", "telegram", "social", "youtube", "other"] as const;
export type HeardFrom = (typeof HEARD_FROM)[number];

export interface Welcome {
  want: Want[];
  /** The day the welcome questions were finished, or passed over: they aren't asked again */
  done?: string;
}

/** Null for anything the app didn't write */
export function parseWelcome(value: string): Welcome | null {
  try {
    const raw: unknown = JSON.parse(value);
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
    const { want, done } = raw as Record<string, unknown>;
    if (!Array.isArray(want) || !want.every((one) => (WANTS as readonly unknown[]).includes(one))) return null;
    if (done !== undefined && !(typeof done === "string" && /^\d{4}-\d{2}-\d{2}$/.test(done))) return null;
    return { want: WANTS.filter((one) => want.includes(one)), ...(done !== undefined && { done }) };
  } catch {
    return null;
  }
}

/** Null for a student who hasn't met the welcome questions */
export function loadWelcome(): Welcome | null {
  try {
    return parseWelcome(localStorage.getItem(WELCOME_STORAGE_KEY) ?? "");
  } catch {
    return null;
  }
}

export function saveWelcome({ want, done }: Welcome): void {
  try {
    localStorage.setItem(WELCOME_STORAGE_KEY, JSON.stringify({ want: WANTS.filter((one) => want.includes(one)), ...(done !== undefined && { done }) }));
  } catch {
    // storage full or blocked: the questions come once more
  }
}

/** True when the student said they want to get better at it */
export const wants = (one: Want): boolean => loadWelcome()?.want.includes(one) ?? false;

/** The section the student asked for, when they asked for one of the two. Otherwise the app chooses. */
export function startSection(): "rw" | "math" | undefined {
  const want = loadWelcome()?.want ?? [];
  const rw = want.includes("rw");
  return rw === want.includes("math") ? undefined : rw ? "rw" : "math";
}
