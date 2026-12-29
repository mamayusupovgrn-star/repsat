import type { CompletedRunRecord } from "../src/storage/storage-schema";

/** A saved set that passes the app's own history check */
export function validRun(runId: string, completedAtEpochMs: number): CompletedRunRecord {
  return {
    schemaVersion: 1,
    runId,
    runType: "rw",
    moduleTitle: "Reading and Writing",
    timingMode: "timed",
    completedAtEpochMs,
    elapsedSeconds: 60,
    expiredByTimer: false,
    totalQuestions: 2,
    correctCount: 1,
    accuracyPercent: 50,
    toolUsage: {
      usedNavigation: false,
      highlightsCreated: 0,
      crossOutsUsed: 0,
      questionsFlagged: 0,
      calculatorOpened: false,
      referenceSheetOpened: false,
      gridInEntered: false,
    },
    submittedAnswers: { "RW-0001": "A", "RW-0002": null },
  };
}

export const runs = (...ids: [string, number][]) => JSON.stringify(ids.map(([id, at]) => validRun(id, at)));

import type { RemoteDoc, RemoteStore } from "../src/sync/engine";

type Row = { doc: RemoteDoc; version: number };

/** An in-memory account row with the same "replace version N" rule as the server */
export function fakeRemote(initial: Row | null = null) {
  const remote = {
    row: initial as Row | null,
    loads: 0,
    looks: 0,
    saves: 0,
    /** Runs once, after the next load: stages a change made while a sync is in flight */
    afterLoad: undefined as (() => void) | undefined,
    /** Runs once, at the start of the next save: stages another device saving first */
    beforeSave: undefined as (() => void) | undefined,
    async version(): Promise<number | null> {
      remote.looks += 1;
      return remote.row?.version ?? null;
    },
    async load(): Promise<Row | null> {
      remote.loads += 1;
      const row = remote.row ? structuredClone(remote.row) : null;
      const hook = remote.afterLoad;
      remote.afterLoad = undefined;
      hook?.();
      return row;
    },
    async save(doc: RemoteDoc, expectedVersion: number | null): Promise<boolean> {
      const hook = remote.beforeSave;
      remote.beforeSave = undefined;
      hook?.();
      if ((remote.row?.version ?? null) !== expectedVersion) return false;
      remote.saves += 1;
      remote.row = { doc: structuredClone(doc), version: (expectedVersion ?? 0) + 1 };
      return true;
    },
  };
  return remote satisfies RemoteStore;
}

import type { Account, Backend } from "../src/sync/client";

/** A sign-in service and account row that live in memory */
export function fakeBackend(options: { user?: Account | null; row?: Row | null } = {}) {
  const store = fakeRemote(options.row ?? null);
  const backend = {
    user: (options.user ?? null) as Account | null,
    /** Who a correct email code signs in */
    nextUser: { id: "u1", email: "a@b.co" } as Account | null,
    /** The sign-in service can't be reached for a sign-out on every device */
    everywhereFails: false,
    /** The count of how students heard about the site can't be reached */
    heardFails: false,
    store,
    calls: [] as string[],
    async getUser() {
      return backend.user;
    },
    async signInWithGoogle(redirectTo: string) {
      backend.calls.push(`google:${redirectTo}`);
    },
    async sendEmailCode(email: string) {
      backend.calls.push(`send:${email}`);
    },
    async verifyEmailCode(email: string, code: string) {
      backend.calls.push(`verify:${email}:${code}`);
      backend.user = backend.nextUser;
    },
    async signOut() {
      backend.calls.push("signOut");
      backend.user = null;
    },
    async signOutEverywhere() {
      if (backend.everywhereFails) throw new TypeError("Failed to fetch");
      backend.calls.push("signOutEverywhere");
      backend.user = null;
    },
    async tellHeardFrom(answer: string) {
      if (backend.heardFails) throw new TypeError("Failed to fetch");
      backend.calls.push(`heardFrom:${answer}`);
    },
    async deleteAccount() {
      backend.calls.push("deleteAccount");
      store.row = null;
    },
    remote() {
      return store;
    },
  };
  return backend satisfies Backend;
}
