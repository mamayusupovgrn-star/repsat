import type { SectionType } from "../data/schemas/question-schema";
import { GOAL_STORAGE_KEY } from "../storage/storage-schema";

/** The score a student aims for in each section. The two add up to their goal. */
export type Goal = Record<SectionType, number>;

const isSectionScore = (value: unknown): value is number =>
  typeof value === "number" && value >= 200 && value <= 800 && value % 10 === 0;

export function parseGoal(value: string | null): Goal | null {
  try {
    const raw = JSON.parse(value ?? "null");
    return isSectionScore(raw?.rw) && isSectionScore(raw?.math) ? { rw: raw.rw, math: raw.math } : null;
  } catch {
    return null;
  }
}

export function loadGoal(): Goal | null {
  try {
    return parseGoal(localStorage.getItem(GOAL_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveGoal(goal: Goal | null): void {
  try {
    // A removed goal is saved as an empty one: sync reads a missing key as "nothing new" and would bring it back
    localStorage.setItem(GOAL_STORAGE_KEY, JSON.stringify(goal ?? {}));
  } catch {
    // storage full or blocked: the goal lasts until the page closes
  }
}

/** Shares the points left evenly between the sections, up to 800 each. For a goal of at least the two scores together. */
export function splitGoal(total: number, rw: number, math: number): Goal {
  const even = Math.round((rw + (total - rw - math) / 2) / 10) * 10;
  const own = Math.min(800, Math.max(total - 800, even));
  return { rw: own, math: total - own };
}
