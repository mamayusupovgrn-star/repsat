import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { loadGoal, saveGoal } from "../src/progress/goal";
import { loadName, saveName } from "../src/progress/name";
import { countsAnswers } from "../src/progress/question-counts";
import { loadTestDate, saveTestDate } from "../src/storage/storage-service";
import { loadThemePreference } from "../src/theme";
import { resetSync, runtimeMock, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

const flags = vi.hoisted(() => ({ counts: true }));

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);
vi.mock("../src/sync/config", () => ({ SYNC_CONFIGURED: true, EMAIL_SIGN_IN: false, SUPABASE_URL: "", SUPABASE_KEY: "" }));
vi.mock("../src/config/counts", () => ({
  get COUNT_URL() {
    return flags.counts ? "https://db.test/count" : "";
  },
  COUNT_KEY: "k",
}));

function open(path = "/account") {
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
  flags.counts = true;
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2027, 0, 10, 12));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete document.documentElement.dataset.theme;
});

describe("the profile at the top of the account page", () => {
  it("shows the student's name from Google, their initials and their email", () => {
    setSync({ ...SIGNED_IN, name: "ada  lovelace park", lastSyncedAt: Date.now() });
    open();
    expect(screen.getByRole("heading", { level: 1, name: "Account" })).toBeInTheDocument();
    const top = within(document.querySelector<HTMLElement>(".a-me")!);
    expect(top.getByText("ada lovelace park")).toBeInTheDocument();
    expect(top.getByText("AP")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("a@b.co")).toBeInTheDocument();
  });

  it("uses the email's first letter when the account has no name", () => {
    setSync({ ...SIGNED_IN, lastSyncedAt: Date.now() });
    open();
    expect(screen.getByText("A")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("a@b.co")).toBeInTheDocument();
  });

  it("says the progress is saved, and has no button to sync by hand", () => {
    setSync({ ...SIGNED_IN, lastSyncedAt: Date.now() - 2 * 60_000 });
    open();
    expect(screen.getByRole("status")).toHaveTextContent("Saved 2 minutes ago");
    expect(screen.queryByRole("button", { name: "Sync now" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it.each(["offline", "error"] as const)("offers to try again when saving is %s", (status) => {
    setSync({ ...SIGNED_IN, status });
    open();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(runtimeMock.syncNow).toHaveBeenCalled();
  });
});

describe("the account's details", () => {
  it("says how the student signed in and since when", () => {
    setSync({ ...SIGNED_IN, provider: "google", since: "2026-12-22T10:00:00Z" });
    open();
    const how = within(document.querySelector<HTMLElement>(".a-me-how")!);
    expect(how.getByText("Signed in with Google")).toBeInTheDocument();
    expect(how.getByText("Member since December 2026")).toBeInTheDocument();
  });

  it("leaves out what it doesn't know", () => {
    setSync({ ...SIGNED_IN, provider: "email" });
    open();
    expect(screen.getByText("Signed in with email")).toBeInTheDocument();
    expect(screen.queryByText(/Member since/)).toBeNull();
  });
});

describe("the name on the account page", () => {
  it("starts from Google's, is saved tidy, and shows at the top", () => {
    setSync({ ...SIGNED_IN, name: "Maria Lopez" });
    open();
    const row = screen.getByRole("button", { name: /^Name/ });
    expect(row).toHaveTextContent("Maria Lopez");
    fireEvent.click(row);
    const input = screen.getByRole("textbox", { name: "What should we call you?" });
    expect(input).toHaveValue("Maria Lopez");
    expect(input).toHaveAttribute("maxlength", "40");
    expect(screen.queryByRole("button", { name: "Remove name" })).toBeNull();
    fireEvent.change(input, { target: { value: "  Sam   Lee " } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    expect(loadName()).toBe("Sam Lee");
    expect(row).toHaveTextContent("Sam Lee");
    expect(row).toHaveFocus();
    const top = within(document.querySelector<HTMLElement>(".a-me")!);
    expect(top.getByText("Sam Lee")).toBeInTheDocument();
    expect(top.getByText("SL")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByText("Maria Lopez")).toBeNull();
  });

  it("goes back to Google's name when the chosen one is removed", () => {
    saveName("Sam");
    setSync({ ...SIGNED_IN, name: "Maria Lopez" });
    open();
    const row = screen.getByRole("button", { name: /^Name/ });
    expect(row).toHaveTextContent("Sam");
    fireEvent.click(row);
    fireEvent.click(screen.getByRole("button", { name: "Remove name" }));
    expect(loadName()).toBeNull();
    expect(row).toHaveTextContent("Maria Lopez");
  });

  it("can be set without an account, and emptied again", () => {
    setSync(SIGNED_OUT);
    open();
    const row = screen.getByRole("button", { name: /^Name/ });
    expect(row).toHaveTextContent("Not set");
    fireEvent.click(row);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Sam" } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    expect(loadName()).toBe("Sam");
    fireEvent.click(row);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Save name" }));
    expect(loadName()).toBeNull();
    expect(row).toHaveTextContent("Not set");
  });

  it("keeps a name to forty letters, and ignores one that isn't text", () => {
    saveName("x".repeat(60));
    expect(loadName()).toBe("x".repeat(40));
    localStorage.setItem("repsat:v1:name", "x".repeat(41));
    expect(loadName()).toBeNull();
  });
});

describe("the greeting on Today", () => {
  const greeting = () => screen.getByRole("heading", { level: 1 }).textContent;

  it("uses the name the student chose", () => {
    saveName("Sam Lee");
    setSync({ ...SIGNED_IN, name: "Maria Lopez" });
    open("/app");
    expect(greeting()).toBe("Good afternoon, Sam Lee");
  });

  it("uses the first name from Google when none was chosen", () => {
    setSync({ ...SIGNED_IN, name: "Ada Lovelace Park" });
    open("/app");
    expect(greeting()).toBe("Good afternoon, Ada");
  });

  it("stays as it was without a name", () => {
    setSync(SIGNED_OUT);
    open("/app");
    expect(greeting()).toBe("Good afternoon");
  });
});

describe("signing out on every device", () => {
  it("asks first, and says what it does", () => {
    setSync(SIGNED_IN);
    open();
    fireEvent.click(screen.getByRole("button", { name: "Sign out everywhere" }));
    const dialog = screen.getByRole("dialog", { name: "Sign out on every device?" });
    expect(within(dialog).getByText(/this one too/)).toBeInTheDocument();
    expect(within(dialog).getByText(/up to an hour/)).toBeInTheDocument();
    expect(runtimeMock.signOutEverywhere).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Sign out everywhere" }));
    expect(runtimeMock.signOutEverywhere).toHaveBeenCalled();
  });

  it("can be cancelled", () => {
    setSync(SIGNED_IN);
    open();
    fireEvent.click(screen.getByRole("button", { name: "Sign out everywhere" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(runtimeMock.signOutEverywhere).not.toHaveBeenCalled();
  });

  it("says so when the other devices couldn't be reached", async () => {
    setSync(SIGNED_IN);
    runtimeMock.signOutEverywhere.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    open();
    fireEvent.click(screen.getByRole("button", { name: "Sign out everywhere" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sign out everywhere" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't reach the server");
  });

  it("says so plainly when the other devices were not signed out", async () => {
    setSync(SIGNED_IN);
    runtimeMock.signOutEverywhere.mockRejectedValueOnce(new Error("Your other devices weren't signed out. Sign out here, sign in again, then try once more."));
    open();
    fireEvent.click(screen.getByRole("button", { name: "Sign out everywhere" }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sign out everywhere" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Your other devices weren't signed out. Sign out here, sign in again, then try once more.");
  });

  it("is not offered to a signed-out student", () => {
    setSync(SIGNED_OUT);
    open();
    expect(screen.queryByRole("button", { name: "Sign out everywhere" })).toBeNull();
  });
});

describe("help on the account page", () => {
  it.each([SIGNED_IN, SIGNED_OUT])("links to how it works, feedback, privacy and terms", (sync) => {
    setSync(sync);
    open();
    const help = within(screen.getByRole("list", { name: "Help" }));
    expect(help.getByRole("link", { name: "How it works" })).toHaveAttribute("href", "/about");
    expect(help.getByRole("link", { name: "Send feedback" })).toHaveAttribute("href", "/feedback");
    expect(help.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    expect(help.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
  });
});

describe("signing in from the account page", () => {
  it("says what signing in keeps, and that practice works without it", () => {
    setSync(SIGNED_OUT);
    open();
    const card = screen.getByRole("region", { name: "Sign in to keep your progress" });
    expect(within(card).getByRole("heading", { level: 1 })).toHaveTextContent("Sign in to keep your progress");
    expect(within(card).getAllByRole("listitem")).toHaveLength(3);
    expect(within(card).getByText(/Practice works the same without an account/)).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/terms");
    fireEvent.click(within(card).getByRole("button", { name: "Continue with Google" }));
    expect(runtimeMock.signInWithGoogle).toHaveBeenCalled();
  });

  it("shows the settings to a signed-out student too", () => {
    setSync(SIGNED_OUT);
    open();
    expect(screen.getByRole("button", { name: /SAT date/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Appearance" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete my account" })).toBeNull();
  });
});

describe("the SAT date on the account page", () => {
  it("says when none is set, and sets one from the official dates", () => {
    setSync(SIGNED_IN);
    open();
    const row = screen.getByRole("button", { name: /SAT date/ });
    expect(row).toHaveTextContent("Not set");
    expect(row).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(within(screen.getByRole("list", { name: "Official SAT dates" })).getByRole("button", { name: /Mar 6/ }));
    expect(loadTestDate()).toBe("2027-03-06");
    expect(row).toHaveTextContent("March 6 · 55 days");
    expect(row).toHaveAttribute("aria-expanded", "false");
    expect(row).toHaveFocus();
  });

  it("shows the date already chosen, and takes another day", () => {
    saveTestDate("2027-05-01");
    setSync(SIGNED_IN);
    open();
    const row = screen.getByRole("button", { name: /SAT date/ });
    expect(row).toHaveTextContent("May 1 · 111 days");
    fireEvent.click(row);
    expect(screen.getByRole("button", { name: /May 1/, pressed: true })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Another date"), { target: { value: "2027-04-14" } });
    expect(loadTestDate()).toBe("2027-04-14");
    expect(row).toHaveTextContent("April 14 · 94 days");
  });

  it("ignores a day that has passed, and treats a past date as not set", () => {
    saveTestDate("2026-12-05");
    setSync(SIGNED_IN);
    open();
    const row = screen.getByRole("button", { name: /SAT date/ });
    expect(row).toHaveTextContent("Not set");
    fireEvent.click(row);
    fireEvent.change(screen.getByLabelText("Another date"), { target: { value: "2027-01-02" } });
    expect(loadTestDate()).toBe("2026-12-05");
  });
});

describe("the score goal on the account page", () => {
  it("sets a goal before any score, split evenly", () => {
    setSync(SIGNED_IN);
    open();
    const row = screen.getByRole("button", { name: /Score goal/ });
    expect(row).toHaveTextContent("Not set");
    fireEvent.click(row);
    const slider = screen.getByRole("slider", { name: "Goal score" });
    expect(slider).toHaveAttribute("min", "400");
    fireEvent.change(slider, { target: { value: "1450" } });
    fireEvent.click(screen.getByRole("button", { name: "Save goal" }));
    expect(loadGoal()).toEqual({ rw: 730, math: 720 });
    expect(row).toHaveTextContent("1450");
    expect(row).toHaveFocus();
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("shows the goal already set, and removes it", () => {
    saveGoal({ rw: 700, math: 700 });
    setSync(SIGNED_IN);
    open();
    const row = screen.getByRole("button", { name: /Score goal/ });
    expect(row).toHaveTextContent("1400");
    fireEvent.click(row);
    expect(screen.getByRole("slider", { name: "Goal score" })).toHaveValue("1400");
    fireEvent.click(screen.getByRole("button", { name: "Remove goal" }));
    expect(loadGoal()).toBeNull();
    expect(row).toHaveTextContent("Not set");
  });

  it("changes nothing when cancelled", () => {
    saveGoal({ rw: 700, math: 700 });
    setSync(SIGNED_IN);
    open();
    fireEvent.click(screen.getByRole("button", { name: /Score goal/ }));
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1500" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(loadGoal()).toEqual({ rw: 700, math: 700 });
    expect(screen.getByRole("button", { name: /Score goal/ })).toHaveTextContent("1400");
  });
});

describe("the preferences on the account page", () => {
  it("chooses light, dark or the device's own", () => {
    setSync(SIGNED_IN);
    open();
    const group = screen.getByRole("group", { name: "Appearance" });
    expect(within(group).getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(within(group).getByRole("button", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(loadThemePreference()).toBe("dark");
    expect(within(group).getByRole("button", { name: "Dark" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Auto" })).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(within(group).getByRole("button", { name: "Auto" }));
    expect(loadThemePreference()).toBe("auto");
  });

  it("follows the light or dark button in the top bar", async () => {
    setSync(SIGNED_IN);
    open();
    fireEvent.click(screen.getByRole("button", { name: "Switch between light and dark" }));
    const group = screen.getByRole("group", { name: "Appearance" });
    expect(await within(group).findByRole("button", { name: "Dark", pressed: true })).toBeInTheDocument();
  });

  it("turns the answer count off and on", () => {
    setSync(SIGNED_IN);
    open();
    const toggle = screen.getByRole("switch", { name: "Count my answers" });
    expect(toggle).toBeChecked();
    fireEvent.click(toggle);
    expect(countsAnswers()).toBe(false);
    expect(toggle).not.toBeChecked();
    fireEvent.click(toggle);
    expect(countsAnswers()).toBe(true);
    expect(screen.getByRole("link", { name: "What is counted" })).toHaveAttribute("href", "/privacy#counts-heading");
  });

  it("has no answer-count switch on a site that doesn't count", () => {
    flags.counts = false;
    setSync(SIGNED_IN);
    open();
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
