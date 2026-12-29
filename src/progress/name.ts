import { NAME_STORAGE_KEY } from "../storage/storage-schema";

export const MAX_NAME = 40;

/** One line, single spaces, no longer than a greeting can hold */
const tidy = (name: string) => [...name.trim().replace(/\s+/g, " ")].slice(0, MAX_NAME).join("").trim();

/** True for a name exactly as saveName writes it: sync takes nothing else from another device */
export const isName = (value: string) => value === tidy(value);

/** What the student asked to be called, or null */
export function loadName(): string | null {
  try {
    const kept = localStorage.getItem(NAME_STORAGE_KEY);
    return kept && isName(kept) ? kept : null;
  } catch {
    return null;
  }
}

/** An empty name removes it. It stays as an empty value, so the student's other devices drop it too. */
export function saveName(name: string): void {
  try {
    localStorage.setItem(NAME_STORAGE_KEY, tidy(name));
  } catch {
    // storage full or blocked: the name isn't kept
  }
}

/** The name to greet with: the chosen one whole, or else the first word of the one Google sent */
export function greetingName(fromGoogle: string | null): string | null {
  return loadName() ?? (fromGoogle?.trim().split(/\s+/)[0] || null);
}
