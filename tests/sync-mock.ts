import { vi } from "vitest";
import type { SyncSnapshot } from "../src/sync/runtime";

// A stand-in for src/sync/runtime in page tests:
//   vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

const OFF: SyncSnapshot = {
  configured: false,
  signedIn: false,
  email: null,
  name: null,
  provider: null,
  since: null,
  status: "off",
  lastSyncedAt: null,
  question: null,
  progressVersion: 0,
};

let snapshot = OFF;
const listeners = new Set<() => void>();

export const runtimeMock = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => snapshot,
  start: vi.fn(async () => {}),
  setPath: vi.fn(),
  signInWithGoogle: vi.fn(async () => {}),
  sendEmailCode: vi.fn(async (_email: string) => {}),
  verifyEmailCode: vi.fn(async (_email: string, _code: string) => {}),
  answerQuestion: vi.fn(async (_answer: string) => {}),
  syncNow: vi.fn(async () => {}),
  forceKeys: vi.fn((_keys: readonly string[]) => {}),
  signOut: vi.fn(async (_keep: boolean, _evenUnsent?: boolean) => true),
  signOutEverywhere: vi.fn(async () => {}),
  heardFrom: vi.fn((_answer: string) => {}),
  deleteAccount: vi.fn(async () => {}),
};

/** Wrap in act() when a page is on screen */
export function setSync(patch: Partial<SyncSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
}

/** Back to a build with no accounts, with every call forgotten */
export function resetSync(): void {
  snapshot = OFF;
  for (const value of Object.values(runtimeMock)) {
    if (vi.isMockFunction(value)) value.mockReset();
  }
  runtimeMock.start.mockImplementation(async () => {});
  for (const name of ["signInWithGoogle", "sendEmailCode", "verifyEmailCode", "answerQuestion", "syncNow", "deleteAccount", "signOutEverywhere"] as const) {
    runtimeMock[name].mockImplementation(async () => {});
  }
  runtimeMock.signOut.mockImplementation(async () => true);
}

export const SIGNED_OUT: Partial<SyncSnapshot> = { configured: true };
export const SIGNED_IN: Partial<SyncSnapshot> = { configured: true, signedIn: true, email: "a@b.co", status: "idle" };
