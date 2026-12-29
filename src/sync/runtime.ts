// Sign-in and background sync, as one small store the pages read with useSync().
import {
  ACTIVE_RUN_STORAGE_KEY,
  GOAL_STORAGE_KEY,
  NAME_STORAGE_KEY,
  PRACTICE_TESTS_STORAGE_KEY,
  TEST_DATE_STORAGE_KEY,
  WELCOME_STORAGE_KEY,
} from "../storage/storage-schema";
import { HEARD_FROM } from "../progress/welcome";
import type { Account, Backend } from "./client";
import { SYNC_CONFIGURED } from "./config";
import { type RemoteStore, syncOnce } from "./engine";
import { type Bundle, readLocalBundle, type SyncKey } from "./keys";
import { fingerprint, reconcile } from "./merge";
import { forgetSession, isSessionKey } from "./session";
import { startOver } from "./start-over";
import {
  clearedElsewhere,
  clearLocalProgress,
  clearSyncState,
  hasLocalChanges,
  loadAccountName,
  loadHeardFrom,
  loadSyncState,
  markLeftover,
  saveAccountName,
  saveHeardFrom,
  saveSyncState,
  type SyncState,
  tellCleared,
} from "./state";
import { isNetworkFailure } from "./status";

/** What to ask before this browser's progress and an account's meet for the first time */
export type Question = "is-it-yours" | "replace" | null;

export interface SyncSnapshot {
  /** False: this build has no accounts, and nothing about them is shown */
  configured: boolean;
  signedIn: boolean;
  email: string | null;
  /** The name Google sent with the sign-in, when there is one */
  name: string | null;
  /** How the student signed in: "google" or "email" */
  provider: string | null;
  /** When the account was made, as the sign-in service writes it */
  since: string | null;
  status: "off" | "idle" | "syncing" | "offline" | "error" | "outdated";
  lastSyncedAt: number | null;
  question: Question;
  /** Goes up whenever sync changed this browser's progress, so pages can read it again */
  progressVersion: number;
}

const SYNC_EVERY_MS = 10_000;
/** After a failure the wait doubles, up to this */
const SLOWEST_MS = 5 * 60_000;
/** How often a page in view asks whether another device saved something */
const LOOK_EVERY_MS = 30_000;
/** The same as the student opens another page */
const LOOK_GAP_MS = 5_000;
/** How long signing out waits for the last sync */
const LAST_SYNC_MS = 5_000;

/** Screens where a student is answering questions: sync sends from them, but changes nothing in the browser */
const EXAM_PATH = /^\/(run\/|test(\/|$)|daily(\/|$)|practice\/topic\/|mistakes\/review(\/|$))/;

type User = Account;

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
let unwatch: (() => void) | null = null;
let failures = 0;
let lastTry = 0;
let lastLook = 0;
/** Goes up at every sign-out, so an answer that was on its way can tell it came too late */
let signOuts = 0;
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
    // Known from the last visit, so the greeting doesn't change a moment after the page opens
    name: state?.signedIn ? loadAccountName() : null,
    provider: null,
    since: null,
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
const noConnection = () => typeof navigator !== "undefined" && navigator.onLine === false;
const isOffline = (error: unknown) =>
  noConnection() ||
  isNetworkFailure(String((error as { message?: unknown } | null)?.message ?? error));

const held = (value: string) => !["[]", "{}", ""].includes(value);

/** True when a bundle holds anything a merge would carry over (a cleared list doesn't count) */
const hasProgress = (bundle: Bundle) => Object.values(bundle).some(held);

/** What a student sets, not what they practiced */
const SETTINGS: string[] = [TEST_DATE_STORAGE_KEY, GOAL_STORAGE_KEY, NAME_STORAGE_KEY, WELCOME_STORAGE_KEY];

/** True when a bundle holds practice. A test date, a goal, a name or welcome answers on their own are not worth a question. */
const hasPractice = (bundle: Bundle) => Object.entries(bundle).some(([key, value]) => !SETTINGS.includes(key) && held(value));

/** True when a test is half finished in this browser. It never syncs, but it is still its student's. */
const hasUnfinishedTest = () => [ACTIVE_RUN_STORAGE_KEY, PRACTICE_TESTS_STORAGE_KEY].some((key) => held(localStorage.getItem(key) ?? ""));

const emailMark = (account: User) => (account.email ? fingerprint(account.email.toLowerCase()) : null);

/** A fresh record for an account this browser hasn't synced with: everything gets merged, nothing is assumed */
const freshState = (account: User): SyncState => ({
  userId: account.id,
  email: emailMark(account),
  signedIn: true,
  base: {},
  shadow: {},
  pending: [],
  version: null,
  forced: [],
  lastSyncedAt: null,
});

export function decideQuestion(state: SyncState, userId: string, localHasProgress: boolean, remoteHasProgress: boolean): Question {
  if (state.userId === userId) return null;
  // Progress that belongs to another account is never mixed in. A browser holding none has nothing to ask about.
  if (state.userId !== null) return localHasProgress ? "replace" : null;
  // The student who deleted an account may not be the one signing in now
  if (state.leftover) return localHasProgress ? "is-it-yours" : null;
  // Signed-out practice on a shared computer may be a sibling's: ask before it joins an account that has its own
  return localHasProgress && remoteHasProgress ? "is-it-yours" : null;
}

async function getBackend(): Promise<Backend> {
  backend ??= await loadBackend();
  return backend;
}

function attachTriggers(): void {
  if (detach || typeof window === "undefined") return;
  const onVisibility = () => {
    // On the way out too: the student may be closing the app, or picking up another device
    if (document.visibilityState === "visible" || hasLocalChanges(loadSyncState())) void sync();
  };
  const onOnline = () => {
    failures = 0;
    void sync();
  };
  const onOffline = () => snapshot.signedIn && set({ status: "offline" });
  const timer = window.setInterval(tick, 2_000);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("online", onOnline);
  window.addEventListener("offline", onOffline);
  detach = () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("online", onOnline);
    window.removeEventListener("offline", onOffline);
    detach = null;
  };
}

/** Another tab signed out, or removed the progress: this one stops showing the student who left */
function follow(): void {
  if (clearedElsewhere()) {
    becomeSignedOut();
    startOver();
  } else if (snapshot.signedIn && !loadSyncState().signedIn && (!user || adoptedFor === user.id)) becomeSignedOut();
}

/** In every tab, signed in or not: another one may do the signing in and out */
function watchOtherTabs(): void {
  if (unwatch) return;
  const onStorage = ({ key, newValue }: StorageEvent) => {
    follow();
    // A tab still asking whose practice this is has nothing saved yet that would tell it
    if (isSessionKey(key) && newValue === null && snapshot.signedIn) becomeSignedOut();
  };
  // A tab that was asleep misses the browser's message, so it also looks when it comes back
  window.addEventListener("storage", onStorage);
  window.addEventListener("pageshow", follow);
  document.addEventListener("visibilitychange", follow);
  unwatch = () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pageshow", follow);
    document.removeEventListener("visibilitychange", follow);
    unwatch = null;
  };
}

function tick(): void {
  if (running || starting || noConnection() || snapshot.question || !snapshot.signedIn) return;
  // "outdated" waits for a new version of the app, not for ten more seconds
  if (snapshot.status === "outdated" || Date.now() - lastTry < Math.min(SYNC_EVERY_MS * 2 ** failures, SLOWEST_MS)) return;
  if (!user || hasLocalChanges(loadSyncState())) void sync();
  else if (document.visibilityState === "visible" && Date.now() - lastLook >= LOOK_EVERY_MS) void look();
}

/** Asks only for the account's version number, and syncs when another device has saved a newer one */
async function look(): Promise<void> {
  if (!user || !remote || running || snapshot.question || onExamPath() || noConnection()) return;
  lastLook = Date.now();
  try {
    const version = await remote.version();
    failures = 0;
    // Or when the last sync failed: the service answers again
    if (version !== loadSyncState().version || snapshot.status !== "idle") void sync();
  } catch {
    // Nothing is waiting to be sent, so there is nothing to tell the student
    failures += 1;
    lastTry = Date.now();
  }
}

/** Nothing syncs from here on, and whatever is still on its way is ignored */
function dropUser(): void {
  user = null;
  remote = null;
  adoptedFor = null;
  signOuts += 1;
}

/** Ends the sign-in in this browser. The saved session goes even when the service, or its code, can't be reached. */
async function endSession(): Promise<void> {
  try {
    await (await getBackend()).signOut();
  } catch {
    // the service forgets this sign-in by itself in time
  } finally {
    forgetSession();
  }
}

function becomeSignedOut(): void {
  dropUser();
  saveAccountName(null);
  // Not yet counted: the next student at this browser didn't give this answer
  saveHeardFrom(null);
  set({ signedIn: false, email: null, name: null, provider: null, since: null, status: "off", question: null });
}

/** Finds out who is signed in, then syncs. Never throws: a failure only shows in the status. */
async function resolveUser(): Promise<void> {
  // First, so a browser that can't even load the sign-in code tries again when the connection returns
  attachTriggers();
  lastTry = Date.now();
  const signOutsBefore = signOuts;
  const service = await getBackend();
  let found: User | null;
  try {
    found = await service.getUser();
    if (signOuts !== signOutsBefore) return;
  } catch {
    if (signOuts !== signOutsBefore) return;
    // Can't reach the sign-in service: keep the last known answer and try again on the next trigger
    failures += 1;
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
  saveAccountName(found.name ?? null);
  set({
    signedIn: true,
    email: found.email,
    name: found.name ?? null,
    provider: found.provider ?? null,
    since: found.since ?? null,
    status: snapshot.status === "off" ? "idle" : snapshot.status,
  });
  await sync();
  void sendHeardFrom();
}

/** The first meeting of this browser and this account: asks if needed. True when sync may go ahead. */
async function adopt(account: User, store: RemoteStore): Promise<boolean> {
  const state = loadSyncState();
  if (state.userId === account.id) {
    if (!state.signedIn || state.email !== emailMark(account)) saveSyncState({ ...state, signedIn: true, email: emailMark(account) });
    return true;
  }
  // The same student with a new account, after deleting the first one: this is still their own practice
  if (state.userId !== null && state.email !== null && state.email === emailMark(account)) {
    saveSyncState(freshState(account));
    return true;
  }
  const local = readLocalBundle();
  const signedOutPractice = state.userId === null && !state.leftover && hasPractice(local);
  let remoteHasProgress = false;
  if (signedOutPractice) {
    const row = await store.load();
    // Signed out meanwhile, here or in another tab
    const now = loadSyncState();
    if (user !== account || now.userId !== state.userId || now.signedIn !== state.signedIn) return false;
    remoteHasProgress = row !== null && hasPractice(reconcile({ local: {}, remote: row.doc.keys ?? {}, base: {}, forced: [] }));
  }
  // Another account's leftovers count down to a test date; a signed-out browser is only asked about practice
  const fromAnAccount = state.userId !== null || state.leftover === true;
  const localHasProgress = fromAnAccount ? hasProgress(local) || hasUnfinishedTest() : signedOutPractice;
  const question = decideQuestion(state, account.id, localHasProgress, remoteHasProgress);
  if (question) {
    set({ question, status: "idle" });
    return false;
  }
  // Nothing worth a question, but another student's choices and notes don't stay either
  if (fromAnAccount) clearLocalProgress();
  saveSyncState(freshState(account));
  if (fromAnAccount) tellCleared();
  return true;
}

async function syncRound(account: User, store: RemoteStore): Promise<void> {
  // A first meeting may need an answer, or write into this browser: it waits for the end of the test
  if (onExamPath() && loadSyncState().userId !== account.id) return;
  lastTry = Date.now();
  set({ status: "syncing" });
  let failure: unknown = null;
  try {
    if (adoptedFor === account.id) {
      // Another tab may have signed out since, or signed in as someone else: follow it, never undo it
      const state = loadSyncState();
      if (state.userId !== account.id || !state.signedIn) return becomeSignedOut();
    } else {
      if (!(await adopt(account, store))) {
        if (user === account) set({ status: "idle" });
        return;
      }
      adoptedFor = account.id;
    }
    const outcome = await syncOnce(store, { canWriteLocal: () => !onExamPath(), now: Date.now });
    if (user !== account) return; // signed out while it ran
    if (outcome.kind !== "error") failures = 0;
    if (outcome.kind === "synced") {
      lastLook = Date.now();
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
  if (user !== account) return;
  failures += 1;
  if (isOffline(failure)) return set({ status: "offline" });
  // Not the network: the account itself may be gone
  const still = await backend?.getUser().catch(() => account);
  if (user !== account) return;
  if (still) return set({ status: "error" });
  const state = loadSyncState();
  saveSyncState({ ...state, signedIn: false });
  becomeSignedOut();
}

/** Whether a sync has anything to do here: an exam screen only sends */
const ready = () => user !== null && remote !== null && !snapshot.question && (!onExamPath() || hasLocalChanges(loadSyncState()));

/** One sync at a time; a request that arrives during one runs right after it */
function sync(): Promise<void> {
  // The app was opened without a connection: who is signed in is still unknown, so find out first
  if (!user && !starting && SYNC_CONFIGURED && loadSyncState().signedIn) return start();
  if (!ready()) return Promise.resolve();
  if (noConnection()) {
    set({ status: "offline" });
    return Promise.resolve();
  }
  if (running) {
    runAgain = true;
    return running;
  }
  running = (async () => {
    do {
      runAgain = false;
      if (!user || !remote || !ready()) break;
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
  watchOtherTabs();
  if (!force && !loadSyncState().signedIn) return Promise.resolve();
  if (user) return sync();
  if (noConnection() && snapshot.signedIn) set({ status: "offline" });
  starting ??= resolveUser()
    .catch((error: unknown) => {
      failures += 1;
      set({ status: !loadSyncState().signedIn ? "off" : isOffline(error) ? "offline" : "error" });
    })
    .finally(() => {
      starting = null;
    });
  return starting;
}

/** The app reports each page it shows; leaving an exam screen lets the account's news in, and other pages ask for it */
export function setPath(pathname: string): void {
  const wasExam = onExamPath();
  const moved = path !== pathname;
  path = pathname;
  if (wasExam && !onExamPath()) void sync();
  else if (moved && failures === 0 && Date.now() - lastLook >= LOOK_GAP_MS) void look();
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
    await endSession();
    becomeSignedOut();
    return;
  }
  if (answer === "replace") clearLocalProgress();
  saveSyncState(freshState(user));
  if (answer === "replace") tellCleared();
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

/**
 * False, with nothing done, when the progress to remove holds practice the account doesn't have:
 * only a student who insists (evenUnsent) loses it.
 */
export async function signOut(keepProgress: boolean, evenUnsent = false): Promise<boolean> {
  // Best effort: send the latest practice up first, so the account's copy is complete
  await Promise.race([sync(), new Promise((resolve) => setTimeout(resolve, LAST_SYNC_MS))]);
  if (!keepProgress && !evenUnsent && hasLocalChanges(loadSyncState())) return false;
  // Before the wait for the service, so a sync still on its way can't bring anything back
  dropUser();
  if (keepProgress) saveSyncState({ ...loadSyncState(), signedIn: false });
  else {
    clearLocalProgress();
    clearSyncState();
  }
  await endSession();
  // Said only now, when the saved sign-in is gone
  becomeSignedOut();
  if (!keepProgress) {
    set({ progressVersion: snapshot.progressVersion + 1 });
    // Told earlier, another tab could take up the saved sign-in again as it opens afresh
    tellCleared();
  }
  return true;
}

/** Adds the answer to the total. Left in the browser when that fails, and tried again at the next visit. */
async function sendHeardFrom(): Promise<void> {
  const answer = loadHeardFrom();
  const teller = user;
  if (!answer || !teller) return;
  try {
    await (await getBackend()).tellHeardFrom(answer);
    if (user === teller && loadHeardFrom() === answer) saveHeardFrom(null);
  } catch {
    // counted at the next visit
  }
}

/** How a signed-in student heard about the site: counted once for the account, without their name */
export function heardFrom(answer: string): void {
  if (!(HEARD_FROM as readonly string[]).includes(answer)) return;
  saveHeardFrom(answer);
  void sendHeardFrom();
}

/**
 * Ends the sign-in on every device, for a lost phone or a computer left signed in. This browser keeps its progress.
 * Throws, with nothing changed, when the sign-in service can't be reached.
 */
export async function signOutEverywhere(): Promise<void> {
  // Best effort: the latest practice goes up first, as it does before any sign-out
  await Promise.race([sync(), new Promise((resolve) => setTimeout(resolve, LAST_SYNC_MS))]);
  await (await getBackend()).signOutEverywhere();
  dropUser();
  saveSyncState({ ...loadSyncState(), signedIn: false });
  forgetSession();
  becomeSignedOut();
}

/** Erases the account and its saved copy. This browser keeps its progress, and asks before any other account takes it. */
export async function deleteAccount(): Promise<void> {
  const service = await getBackend();
  await service.deleteAccount();
  await endSession();
  markLeftover();
  becomeSignedOut();
}

/** Tests only: a clean runtime wired to the given sign-in service (null: the real one) */
export function __setBackendForTests(factory: (() => Backend) | null): void {
  detach?.();
  unwatch?.();
  clearedElsewhere();
  loadBackend = factory ?? (async () => (await import("./client")).createBackend());
  backend = null;
  user = null;
  remote = null;
  adoptedFor = null;
  running = null;
  runAgain = false;
  starting = null;
  failures = 0;
  lastTry = 0;
  lastLook = 0;
  path = "/";
  snapshot = initialSnapshot(snapshot.progressVersion);
}
