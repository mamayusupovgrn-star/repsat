import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { saveCompletedRun } from "../src/storage/storage-service";
import { validRun } from "./sync-helpers";
import { resetSync, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

const flags = vi.hoisted(() => ({ configured: true }));

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);
vi.mock("../src/sync/config", () => ({
  get SYNC_CONFIGURED() {
    return flags.configured;
  },
  EMAIL_SIGN_IN: false,
  SUPABASE_URL: "",
  SUPABASE_KEY: "",
}));

function textAt(path: string): string {
  const { container } = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return container.textContent ?? "";
}

beforeEach(() => {
  resetSync();
  flags.configured = true;
  setSync(SIGNED_OUT);
});

afterEach(cleanup);

describe("what the site says once accounts exist", () => {
  it("the Privacy page lists what signing in stores and how to remove it", () => {
    const text = textAt("/privacy");
    expect(text).not.toContain("No account, no user database");
    expect(text).toContain("Accounts are optional");
    expect(text).toContain("email address");
    expect(text).toContain("profile-picture address");
    expect(text).toContain("IP address and your browser");
    expect(text).toContain("Supabase");
    expect(text).toContain("Delete my account");
    expect(text).toMatch(/Netlify/);
    expect(text).toMatch(/Google Form/);
  });

  it("the Terms page gives the age for accounts and stops blaming device switches", () => {
    const text = textAt("/terms");
    expect(text).toContain("Accounts are for students aged 13 and over.");
    expect(text).toContain("Unless you are signed in");
  });

  it("the About page no longer says there are no accounts", () => {
    const text = textAt("/about");
    expect(text).not.toContain("no accounts, sign-up walls");
    expect(text).toContain("An account is optional");
    expect(text).toContain("Supabase");
  });

  it("the homepage says an account isn't needed, not that none exists", () => {
    const text = textAt("/");
    expect(text).toContain("No account needed");
    expect(text).not.toContain("No account. Start in seconds.");
    expect(text).toContain("Sign in only if you want your progress on every device.");
  });

  it("signed in, saved tests are described as saved to the account", () => {
    saveCompletedRun(validRun("r1", Date.now()));
    setSync(SIGNED_IN);
    expect(textAt("/progress")).toContain("Saved to your account.");
    cleanup();
    expect(textAt("/review/missing-run")).toContain("This practice test is no longer saved.");
  });
});

describe("what the site says in a build without accounts", () => {
  beforeEach(() => {
    flags.configured = false;
    resetSync();
  });

  it("keeps every no-account statement exactly as it was", () => {
    const privacy = textAt("/privacy");
    expect(privacy).toContain("No account, no user database");
    expect(privacy).not.toContain("Supabase");
    cleanup();
    expect(textAt("/terms")).not.toContain("13 and over");
    cleanup();
    expect(textAt("/about")).toContain("no accounts, sign-up walls");
    cleanup();
    const home = textAt("/");
    expect(home).toContain("No account. Start in seconds.");
    expect(home).not.toContain("Sign in only if");
  });
});
