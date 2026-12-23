// Sign-in and background sync, as one small store the pages read with useSync().
import { GOAL_STORAGE_KEY, TEST_DATE_STORAGE_KEY } from "../storage/storage-schema";
import type { Backend } from "./client";
import { SYNC_CONFIGURED } from "./config";
import { type RemoteStore, syncOnce } from "./engine";
import { type Bundle, readLocalBundle, type SyncKey } from "./keys";
import { reconcile } from "./merge";
import { clearLocalProgress, clearSyncState, hasLocalChanges, loadSyncState, saveSyncState, type SyncState } from "./state";
import { isNetworkFailure } from "./status";

/** What to ask before this browser's progress and an account's meet for the first time */
export type Question = "is-it-yours" | "replace" | null;

export interface SyncSnapshot {
  /** False: this build has no accounts, and nothing about them is shown */
  configured: boolean;
  signedIn: boolean;
  email: string | null;
  status: "off" | "idle" | "syncing" | "offline" | "error" | "outdated";
  lastSyncedAt: number | null;
  question: Question;
  /** Goes up whenever sync changed this browser's progress, so pages can read it again */
  progressVersion: number;
}

const SYNC_EVERY_MS = 10_000;

/** Screens where a student is answering questions: sync stays away from them */
const EXAM_PATH = /^\/(run\/|test(\/|$)|daily(\/|$)|practice\/topic\/|mistakes\/review(\/|$))/;

type User = { id: string; email: string };

let loadBackend: () => Promise<Backend> | Backend = async () => (await import("./client")).createBackend();
let backend: Backend | null = null;
let user: User | null = null;
let remote: RemoteStore | null = null;
/** The account this tab has already matched with this browser's progress */
let adoptedFor: string | null = null;
let path = currentPath();
let running: Promise<void> | null = null;
let runAgain = false;
let starting: Promise<void> | null = null;
let detach: (() => void) | null = null;
let snapshot = initialSnapshot(0);
const listeners = new Set<() => void>();

function currentPath(): string {
  return typeof window === "undefined" ? "/" : window.location.pathname;
}

function initialSnapshot(progressVersion: number): SyncSnapshot {
  // The last known answer, so a signed-in student doesn't see "Sign in" while the sign-in code loads
  const state = SYNC_CONFIGURED ? loadSyncState() : null;
  return {
    configured: SYNC_CONFIGURED,
    signedIn: state?.signedIn ?? false,
    email: null,
    status: state?.signedIn ? "idle" : "off",
    lastSyncedAt: state?.lastSyncedAt ?? null,
    question: null,
    progressVersion,
  };
}

function set(patch: Partial<SyncSnapshot>): void {
  snapshot = { ...snapshot, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): SyncSnapshot {
  return snapshot;
}

const onExamPath = () => EXAM_PATH.test(path);
const isOffline = (error: unknown) =>
  (typeof navigator !== "undefined" && navigator.onLine === false) ||
  isNetworkFailure(String((error as { message?: unknown } | null)?.message ?? error));

const held = (value: string) => value !== "[]" && value !== "{}";

/** True when a bundle holds anything a merge would carry over (a cleared list doesn't count) */
const hasProgress = (bundle: Bundle) => Object.values(bundle).some(held);

/** True when a bundle holds practice. A test date or a goal on its own is not worth a question. */
const hasPractice = (bundle: Bundle) =>
  Object.entries(bundle).some(([key, value]) => key !== TEST_DATE_STORAGE_KEY && key !== GOAL_STORAGE_KEY && held(value));

/** A fresh record for an account this browser hasn't synced with: everything gets merged, nothing is assumed */
const freshState = (userId: string): SyncState => ({ userId, signedIn: true, base: {}, version: null, forced: [], lastSyncedAt: null });

export function decideQuestion(state: SyncState, userId: string, localHasProgress: boolean, remoteHasProgress: boolean): Question {
  if (state.userId === userId) return null;
  // Progress that belongs to another account is never mixed in. A browser holding none has nothing to ask about.
  if (state.userId !== null) return localHasProgress ? "replace" : null;
  // Signed-out practice on a shared computer may be a sibling's: ask before it joins an account that has its own
  return localHasProgress && remoteHasProgress ? "is-it-yours" : null;
}

async function getBackend(): Promise<Backend> {
  backend ??= await loadBackend();
  return backend;
}

function attachTriggers(): void {
  if (detach || typeof window === "undefined") return;
  const onVisible = () => {
    if (document.visibilityState === "visible") void sync();
  };
  const onOnline = () => void sync();
  const timer = window.setInterval(() => {
    // "outdated" waits for a new version of the app, not for ten more seconds
    if (user && !snapshot.question && snapshot.status !== "outdated" && hasLocalChanges(loadSyncState())) void sync();
  }, SYNC_EVERY_MS);
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", onOnline);
  detach = () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("online", onOnline);
    detach = null;
  };
}

function becomeSignedOut(): void {
  user = null;
  remote = null;
  adoptedFor = null;
  set({ signedIn: false, email: null, status: "off", question: null });
}

/** Finds out who is signed in, then syncs. Never throws: a failure only shows in the status. */
async function resolveUser(): Promise<void> {
  const service = await getBackend();
  attachTriggers();
  let found: User | null;
  try {
    found = await service.getUser();
  } catch {
    // Can't reach the sign-in service: keep the last known answer and try again on the next trigger
    if (loadSyncState().signedIn) set({ signedIn: true, status: "offline" });
    return;
  }
  if (!found) {
    // Session expired, or the account was deleted elsewhere: back to signed-out, progress untouched
    const state = loadSyncState();
    if (state.signedIn) saveSyncState({ ...state, signedIn: false });
    becomeSignedOut();
    return;
  }
  user = found;
  remote = service.remote(found.id);
  adoptedFor = null;
  set({ signedIn: true, email: found.email, status: snapshot.status === "off" ? "idle" : snapshot.status });
  await sync();
}

/** The first meeting of this browser and this account: asks if needed. True when sync may go ahead. */
async function adopt(account: User, store: RemoteStore): Promise<boolean> {
  const state = loadSyncState();
  if (state.userId === account.id) {
    if (!state.signedIn) saveSyncState({ ...state, signedIn: true });
    return true;
  }
  const local = readLocalBundle();
  const signedOutPractice = state.userId === null && hasPractice(local);
  let remoteHasProgress = false;
  if (signedOutPractice) {
    const row = await store.load();
    remoteHasProgress = row !== null && hasPractice(reconcile({ local: {}, remote: row.doc.keys ?? {}, base: {}, forced: [] }));
  }
  // Another account's leftovers count down to a test date; a signed-out browser is only asked about practice
  const localHasProgress = state.userId === null ? signedOutPractice : hasProgress(local);
  const question = decideQuestion(state, account.id, localHasProgress, remoteHasProgress);
  if (question) {
    set({ question, status: "idle" });
    return false;
  }
  saveSyncState(freshState(account.id));
  return true;
}

async function syncRound(account: User, store: RemoteStore): Promise<void> {
  set({ status: "syncing" });
  let failure: unknown = null;
  try {
    if (adoptedFor === account.id) {
      // Another tab may have signed out since, or signed in as someone else: follow it, never undo it
      const state = loadSyncState();
      if (state.userId !== account.id || !state.signedIn) return becomeSignedOut();
    } else {
      if (!(await adopt(account, store))) return;
      adoptedFor = account.id;
    }
    const outcome = await syncOnce(store, { canWriteLocal: () => !onExamPath(), now: Date.now });
    if (outcome.kind === "synced") {
      set({
        status: outcome.unreadable ? "outdated" : "idle",
        lastSyncedAt: loadSyncState().lastSyncedAt,
        progressVersion: snapshot.progressVersion + (outcome.wroteLocal ? 1 : 0),
      });
      return;
    }
    if (outcome.kind === "busy") return set({ status: "idle" });
    if (outcome.kind === "outdated") return set({ status: "outdated" });
    failure = outcome.error;
  } catch (error) {
    failure = error;
  }
  if (isOffline(failure)) return set({ status: "offline" });
  // Not the network: the account itself may be gone
  const still = await backend?.getUser().catch(() => account);
  if (still) return set({ status: "error" });
  const state = loadSyncState();
  saveSyncState({ ...state, signedIn: false });
  becomeSignedOut();
}

/** One sync at a time; a request that arrives during one runs right after it */
function sync(): Promise<void> {
  // The app was opened without a connection: who is signed in is still unknown, so find out first
  if (!user && !starting && SYNC_CONFIGURED && loadSyncState().signedIn) return start();
  if (!user || !remote || snapshot.question || onExamPath()) return Promise.resolve();
  if (running) {
    runAgain = true;
    return running;
  }
  running = (async () => {
    do {
      runAgain = false;
      if (!user || !remote || snapshot.question || onExamPath()) break;
      await syncRound(user, remote);
    } while (runAgain);
  })().finally(() => {
    running = null;
  });
  return running;
}

/** Call once when the app opens. Loads the sign-in code only for a browser that has signed in (or when forced). */
export function start({ force = false }: { force?: boolean } = {}): Promise<void> {
  if (!SYNC_CONFIGURED) return Promise.resolve();
  if (!force && !loadSyncState().signedIn) return Promise.resolve();
  if (user) return sync();
  starting ??= resolveUser()
    .catch((error: unknown) => set({ status: !loadSyncState().signedIn ? "off" : isOffline(error) ? "offline" : "error" }))
    .finally(() => {
      starting = null;
    });
  return starting;
}

/** The app reports each page it shows; leaving an exam screen lets a waiting sync run */
export function setPath(pathname: string): void {
  const wasExam = onExamPath();
  path = pathname;
  if (wasExam && !onExamPath()) void sync();
}

export async function signInWithGoogle(): Promise<void> {
  await (await getBackend()).signInWithGoogle(`${window.location.origin}/account`);
}

export async function sendEmailCode(email: string): Promise<void> {
  await (await getBackend()).sendEmailCode(email);
}

export async function verifyEmailCode(email: string, code: string): Promise<void> {
  await (await getBackend()).verifyEmailCode(email, code);
  await resolveUser();
}

export async function answerQuestion(answer: "merge" | "replace" | "cancel"): Promise<void> {
  if (!user || !snapshot.question) return;
  if (answer === "cancel") {
    await backend?.signOut().catch(() => undefined);
    becomeSignedOut();
    return;
  }
  if (answer === "replace") clearLocalProgress();
  saveSyncState(freshState(user.id));
  set({ question: null, progressVersion: snapshot.progressVersion + (answer === "replace" ? 1 : 0) });
  await sync();
}

export function syncNow(): Promise<void> {
  return sync();
}

/** Clear History and Restore: the device's value for these keys replaces the account's, whatever it holds */
export function forceKeys(keys: readonly SyncKey[]): void {
  if (!SYNC_CONFIGURED) return;
  const state = loadSyncState();
  if (!state.signedIn) return;
  saveSyncState({ ...state, forced: [...new Set([...state.forced, ...keys])] });
  void sync();
}

export async function signOut(keepProgress: boolean): Promise<void> {
  // Best effort: send the latest practice up first, so the account's copy is complete
  await sync();
  await (await getBackend()).signOut().catch(() => undefined);
  if (keepProgress) {
    saveSyncState({ ...loadSyncState(), signedIn: false });
    becomeSignedOut();
    return;
  }
  clearLocalProgress();
  clearSyncState();
  becomeSignedOut();
  set({ progressVersion: snapshot.progressVersion + 1 });
}

/** Erases the account and its saved copy. This browser keeps its progress, belonging to no account. */
export async function deleteAccount(): Promise<void> {
  const service = await getBackend();
  await service.deleteAccount();
  await service.signOut().catch(() => undefined);
  clearSyncState();
  becomeSignedOut();
}

/** Tests only: a clean runtime wired to the given sign-in service (null: the real one) */
export function __setBackendForTests(factory: (() => Backend) | null): void {
  detach?.();
  loadBackend = factory ?? (async () => (await import("./client")).createBackend());
  backend = null;
  user = null;
  remote = null;
  adoptedFor = null;
  running = null;
  runAgain = false;
  starting = null;
  path = "/";
  snapshot = initialSnapshot(snapshot.progressVersion);
}
