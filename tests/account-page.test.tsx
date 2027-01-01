import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { SyncNudge } from "../src/components/sync/SyncNudge";
import { MISTAKES_STORAGE_KEY, RUN_HISTORY_STORAGE_KEY } from "../src/storage/storage-schema";
import { runs } from "./sync-helpers";
import { resetSync, runtimeMock, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

const flags = vi.hoisted(() => ({ configured: true, email: true }));

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);
vi.mock("../src/sync/config", () => ({
  get SYNC_CONFIGURED() {
    return flags.configured;
  },
  get EMAIL_SIGN_IN() {
    return flags.email;
  },
  SUPABASE_URL: "",
  SUPABASE_KEY: "",
}));

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  resetSync();
  // These students answered the welcome questions long ago
  localStorage.setItem("repsat:v1:welcome", '{"want":[],"done":"2026-12-01"}');
  flags.configured = true;
  flags.email = true;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Account page, signed out", () => {
  it("says accounts aren't set up when the build has none", () => {
    flags.configured = false;
    renderAt("/account");
    expect(screen.getByRole("heading", { level: 1, name: "Accounts aren't set up yet" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Continue with Google" })).toBeNull();
    expect(screen.getByRole("link", { name: "Back to practice" })).toHaveAttribute("href", "/app");
  });

  it("offers Google sign-in, and loads the sign-in code only here", () => {
    setSync(SIGNED_OUT);
    renderAt("/account");
    expect(screen.getByRole("heading", { level: 1, name: "Sign in to keep your progress" })).toBeInTheDocument();
    expect(screen.getByText(/Practice works the same without an account/)).toBeInTheDocument();
    expect(runtimeMock.start).toHaveBeenCalledWith({ force: true });
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(runtimeMock.signInWithGoogle).toHaveBeenCalled();
  });

  it("hides the email option until an email service is connected", () => {
    flags.email = false;
    setSync(SIGNED_OUT);
    renderAt("/account");
    expect(screen.queryByLabelText("Email")).toBeNull();
  });

  it("signs in with an emailed code", async () => {
    setSync(SIGNED_OUT);
    renderAt("/account");
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: " a@b.co " } });
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    expect(runtimeMock.sendEmailCode).toHaveBeenCalledWith("a@b.co");
    fireEvent.change(await screen.findByLabelText("6-digit code"), { target: { value: "123456" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(runtimeMock.verifyEmailCode).toHaveBeenCalledWith("a@b.co", "123456");
  });

  it("says in plain words why sign-in failed", async () => {
    setSync(SIGNED_OUT);
    runtimeMock.signInWithGoogle.mockRejectedValueOnce(new Error("Google sign-in isn't set up yet."));
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Google sign-in isn't set up yet.");

    runtimeMock.sendEmailCode.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    expect(await screen.findByText("Couldn't reach the server. Check your connection and try again.")).toBeInTheDocument();
  });

  it("explains a dropped connection in Safari's words too", async () => {
    setSync(SIGNED_OUT);
    runtimeMock.sendEmailCode.mockRejectedValueOnce(new TypeError("Load failed"));
    renderAt("/account");
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    expect(await screen.findByText("Couldn't reach the server. Check your connection and try again.")).toBeInTheDocument();
  });

  it("does not repeat the waiting question's notice on the Account page itself", () => {
    setSync({ ...SIGNED_IN, question: "is-it-yours" });
    renderAt("/account");
    expect(screen.queryByRole("link", { name: "Answer it" })).toBeNull();
  });

  it("rejects a wrong code without a stack trace", async () => {
    setSync(SIGNED_OUT);
    runtimeMock.verifyEmailCode.mockRejectedValueOnce(new Error("Token has expired or is invalid"));
    renderAt("/account");
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    fireEvent.click(screen.getByRole("button", { name: "Email me a code" }));
    fireEvent.change(await screen.findByLabelText("6-digit code"), { target: { value: "000000" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("That code didn't work. Check it, or ask for a new one.");
  });

  it("explains a Google sign-in that came back unfinished", () => {
    setSync(SIGNED_OUT);
    renderAt("/account?error=access_denied&error_description=User+denied");
    expect(screen.getByRole("alert")).toHaveTextContent("Sign-in didn't finish. Try again.");
  });
});

describe("Account page, signed in", () => {
  it("shows the email and when the progress was last saved", () => {
    setSync({ ...SIGNED_IN, lastSyncedAt: Date.now() });
    renderAt("/account");
    expect(screen.getByRole("heading", { level: 1, name: "Account" })).toBeInTheDocument();
    expect(screen.getByText("a@b.co")).toBeInTheDocument();
    expect(screen.getByText("Saved just now")).toBeInTheDocument();
  });

  it.each([
    [{ status: "idle", lastSyncedAt: Date.now() - 5 * 60_000 }, "Saved 5 minutes ago"],
    [{ status: "idle", lastSyncedAt: Date.now() - 60_000 }, "Saved 1 minute ago"],
    [{ status: "syncing" }, "Saving…"],
    [{ status: "offline" }, "Offline: will save when you're back online"],
    [{ status: "error" }, "Couldn't save. It will try again."],
    [{ status: "outdated" }, "Reload the page to keep saving"],
  ] as const)("says %j as %s", (patch, line) => {
    setSync({ ...SIGNED_IN, ...patch });
    renderAt("/account");
    expect(screen.getByText(line)).toBeInTheDocument();
  });

  it("asks whether signed-out practice on this browser is yours", () => {
    setSync({ ...SIGNED_IN, question: "is-it-yours" });
    renderAt("/account");
    const panel = screen.getByRole("region", { name: "This browser already has practice on it. Is it yours?" });
    expect(within(panel).getByText(/Add it to your account, or remove it from this browser/)).toBeInTheDocument();
    // A backup file could not be put back anywhere
    expect(within(panel).queryByRole("button", { name: /backup/i })).toBeNull();
    fireEvent.click(within(panel).getByRole("button", { name: "Add it to my account" }));
    expect(runtimeMock.answerQuestion).toHaveBeenLastCalledWith("merge");
    fireEvent.click(within(panel).getByRole("button", { name: "It's not mine" }));
    expect(runtimeMock.answerQuestion).toHaveBeenLastCalledWith("replace");
    // Nothing else can be done to the account until the question is answered
    expect(screen.queryByRole("button", { name: "Sync now" })).toBeNull();
  });

  it("asks before replacing another account's progress", () => {
    setSync({ ...SIGNED_IN, question: "replace" });
    renderAt("/account");
    const panel = screen.getByRole("region", { name: "This browser has progress from another account" });
    expect(within(panel).getByText("Replace it with yours? The two are never mixed.")).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole("button", { name: "Replace it with mine" }));
    expect(runtimeMock.answerQuestion).toHaveBeenLastCalledWith("replace");
    fireEvent.click(within(panel).getByRole("button", { name: "Cancel" }));
    expect(runtimeMock.answerQuestion).toHaveBeenLastCalledWith("cancel");
  });

  it("signing out asks whether to keep or remove this browser's progress", async () => {
    setSync({ ...SIGNED_IN, lastSyncedAt: Date.now() });
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    const panel = screen.getByRole("region", { name: "Sign out" });
    expect(within(panel).getByText(/Your account keeps its copy either way/)).toBeInTheDocument();
    expect(within(panel).queryByText(/isn't saved to your account yet/)).toBeNull();
    fireEvent.click(within(panel).getByRole("button", { name: "Keep it here" }));
    expect(runtimeMock.signOut).toHaveBeenLastCalledWith(true);

    await waitFor(() => expect(screen.getByRole("button", { name: "Sign out" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove from this browser" }));
    expect(runtimeMock.signOut).toHaveBeenLastCalledWith(false);
  });

  it("tries a sync as the sign-out choice opens, so its warning is about now", () => {
    setSync(SIGNED_IN);
    renderAt("/account");
    expect(runtimeMock.syncNow).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(runtimeMock.syncNow).toHaveBeenCalledTimes(1);
  });

  it("can back out of signing out", () => {
    setSync(SIGNED_IN);
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Stay signed in" }));
    expect(screen.queryByRole("region", { name: "Sign out" })).toBeNull();
    expect(runtimeMock.signOut).not.toHaveBeenCalled();
  });

  it("warns when the latest practice hasn't reached the account", () => {
    setSync({ ...SIGNED_IN, status: "offline" });
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(screen.getByText(/Your latest practice isn't saved to your account yet\./)).toBeInTheDocument();
  });

  it("asks once more before practice that never reached the account is lost", async () => {
    setSync({ ...SIGNED_IN, status: "offline" });
    runtimeMock.signOut.mockResolvedValueOnce(false);
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove from this browser" }));
    const panel = await screen.findByRole("region", { name: "Some practice isn't in your account yet" });
    expect(within(panel).getByText(/If you remove it now, it's gone for good/)).toBeInTheDocument();
    await waitFor(() => expect(within(panel).getByRole("heading")).toHaveFocus());
    fireEvent.click(within(panel).getByRole("button", { name: "Remove it anyway" }));
    expect(runtimeMock.signOut).toHaveBeenLastCalledWith(false, true);
  });

  it("offers no backup file when signing out or replacing progress", () => {
    setSync(SIGNED_IN);
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(screen.getByRole("button", { name: "Stay signed in" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /backup/i })).toBeNull();
    cleanup();
    setSync({ ...SIGNED_IN, question: "replace" });
    renderAt("/account");
    expect(screen.getByRole("button", { name: "Replace it with mine" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /backup/i })).toBeNull();
  });

  it("deletes the account only after a clear warning", async () => {
    setSync(SIGNED_IN);
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Delete my account" }));
    const dialog = screen.getByRole("dialog", { name: "Delete your account?" });
    expect(within(dialog).getByText(/Progress in this browser stays\. This can't be undone\./)).toBeInTheDocument();
    expect(runtimeMock.deleteAccount).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete account" }));
    expect(runtimeMock.deleteAccount).toHaveBeenCalled();
  });

  it("says so when deleting the account failed", async () => {
    setSync(SIGNED_IN);
    runtimeMock.deleteAccount.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    renderAt("/account");
    fireEvent.click(screen.getByRole("button", { name: "Delete my account" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't reach the server");
  });
});

describe("sign-in entry points", () => {
  it("the top bar links to the account, and says which state you are in", () => {
    setSync(SIGNED_OUT);
    renderAt("/progress");
    const nav = document.querySelector<HTMLElement>(".a-top")!;
    expect(within(nav).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
    act(() => setSync(SIGNED_IN));
    expect(within(nav).getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
    expect(within(nav).queryByRole("link", { name: "Sign in" })).toBeNull();
  });

  it("the homepage offers sign-in in the top bar", () => {
    setSync(SIGNED_OUT);
    renderAt("/");
    const nav = document.querySelector<HTMLElement>(".a-top")!;
    expect(within(nav).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
  });

  it("nothing about accounts shows in a build without them", () => {
    flags.configured = false;
    renderAt("/progress");
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Account" })).toBeNull();
    cleanup();
    renderAt("/");
    expect(screen.queryByRole("link", { name: "Sign in" })).toBeNull();
  });

  it("the set-complete line shows only to a signed-out student", () => {
    setSync(SIGNED_OUT);
    const { container } = render(
      <MemoryRouter>
        <SyncNudge />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Sign in to keep this on all your devices" })).toHaveAttribute("href", "/account");
    act(() => setSync(SIGNED_IN));
    expect(container).toBeEmptyDOMElement();
    act(() => resetSync());
    expect(container).toBeEmptyDOMElement();
  });
});

describe("App", () => {
  it("tells sync which page is open, and starts it", () => {
    renderAt("/progress");
    expect(runtimeMock.start).toHaveBeenCalledWith();
    expect(runtimeMock.setPath).toHaveBeenLastCalledWith("/progress");
  });

  it("keeps a half-written message when a sync changes progress", () => {
    setSync(SIGNED_IN);
    renderAt("/feedback");
    const message = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: /message/i });
    fireEvent.change(message(), { target: { value: "This answer looks wrong because" } });
    act(() => setSync({ progressVersion: 1 }));
    expect(message().value).toBe("This answer looks wrong because");
  });

  it("waits with a redraw while a dialog is open, then shows the new progress", async () => {
    setSync(SIGNED_IN);
    localStorage.setItem(RUN_HISTORY_STORAGE_KEY, runs(["r1", Date.now()]));
    renderAt("/progress");
    fireEvent.click(screen.getByRole("button", { name: "Clear History" }));
    localStorage.removeItem(RUN_HISTORY_STORAGE_KEY);
    act(() => setSync({ progressVersion: 1 }));
    const dialog = screen.getByRole("dialog");
    expect(screen.queryByText(/No tests yet/)).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(await screen.findByText(/No tests yet/, {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it("keeps the keyboard where it was when a page is redrawn", () => {
    setSync(SIGNED_IN);
    renderAt("/progress");
    const button = () => screen.getByRole("link", { name: "Choose a skill" });
    const before = button();
    before.focus();
    act(() => setSync({ progressVersion: 1 }));
    expect(button()).not.toBe(before);
    expect(button()).toHaveFocus();
  });

  it("keeps Undo on Mistakes, and shows the new list on the next page", () => {
    setSync(SIGNED_IN);
    const entry = { box: 1, dueOn: "2026-01-01", addedOn: "2026-01-01" };
    localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify({ "RW-0001": entry, "RW-0002": entry }));
    renderAt("/mistakes");
    fireEvent.click(screen.getAllByRole("button", { name: /^Remove from mistakes/ })[0]);
    act(() => setSync({ progressVersion: 1 }));
    expect(screen.getByRole("button", { name: /^Undo remove/ })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("link", { name: /^Progress/ })[0]);
    fireEvent.click(screen.getAllByRole("link", { name: /^Mistakes/ })[0]);
    expect(screen.queryByRole("button", { name: /^Undo remove/ })).toBeNull();
  });

  it("re-reads progress after a sync changed it", () => {
    setSync(SIGNED_IN);
    renderAt("/progress");
    expect(screen.getByText(/No tests yet/)).toBeInTheDocument();
    localStorage.setItem(RUN_HISTORY_STORAGE_KEY, runs(["r1", Date.now()]));
    act(() => setSync({ progressVersion: 1 }));
    expect(screen.queryByText(/No tests yet/)).toBeNull();
  });
});
