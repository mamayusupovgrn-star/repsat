import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import App from "../src/App";
import { createResultCardBlob } from "../src/components/summary/shareResultCard";
import { saveCompletedRun } from "../src/storage/storage-service";
import { validRun } from "./sync-helpers";
import { resetSync, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

const flags = vi.hoisted(() => ({ configured: true, email: false }));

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
  flags.email = false;
  setSync(SIGNED_OUT);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Every line of text the share card draws, with the canvas itself stood in for */
async function shareCardText(): Promise<string[]> {
  const drawn: string[] = [];
  const pen = new Proxy(
    {},
    {
      get: (_target, name) =>
        name === "fillText"
          ? (text: string) => drawn.push(text)
          : name === "measureText"
            ? () => ({ width: 100 })
            : name === "createRadialGradient" || name === "createLinearGradient"
              ? () => ({ addColorStop() {} })
              : () => undefined,
      set: () => true,
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(pen as never);
  vi.stubGlobal("Path2D", class {});
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) => done(new Blob()));
  await createResultCardBlob({
    moduleTitle: "Reading and Writing",
    timingMode: "timed",
    correctCount: 20,
    totalQuestions: 27,
    accuracyPercent: 74,
    elapsedSeconds: 1500,
    isNewBest: false,
    satScore: { section: "Reading and Writing", score: 610 },
  });
  return drawn;
}

describe("what the site says once accounts exist", () => {
  it("the shared card leads with the estimated score and says it is not official", async () => {
    const drawn = await shareCardText();
    expect(drawn).toContain("610");
    expect(drawn).toContain("20 of 27 right in 25 min 00 sec");
    expect(drawn.join(" ")).toMatch(/not an official SAT score/);
  });

  it("the Privacy page lists what signing in stores and how to remove it", () => {
    const text = textAt("/privacy");
    expect(text).not.toContain("No account, no user database");
    expect(text).toContain("Accounts are optional");
    expect(text).toContain("email address");
    expect(text).toContain("profile-picture address");
    expect(text).toContain("Your name is shown to you only, on your Account page and in the greeting on Today");
    expect(text).toContain("the name you go by");
    expect(text).toContain("what you said you want to get better at");
    expect(text).toContain("added to a total without your name");
    expect(text).not.toContain("doesn't show or use them");
    expect(text).toContain("IP address and your browser");
    expect(text).toContain("Supabase");
    expect(text).toContain("Delete my account");
    expect(text).toMatch(/Vercel/);
    expect(text).not.toMatch(/Netlify/);
    expect(text).toContain("Feedback form");
    expect(text).not.toMatch(/Google Form/);
  });

  it("the Privacy page says what signing in keeps in this browser", () => {
    const text = textAt("/privacy");
    expect(text).toContain("a sign-in token, which keeps you signed in until you sign out");
    expect(text).toContain("your account's ID");
  });

  it("the Privacy page says how long things are kept, how to ask about them, the age for accounts and when it last changed", () => {
    const text = textAt("/privacy");
    expect(text).toMatch(/Last changed [A-Z][a-z]+ \d{1,2}, \d{4}/);
    expect(text).toContain("How Long Things Are Kept");
    expect(text).toContain("until you delete the account");
    expect(text).toContain("Deleting your account doesn't remove feedback you sent");
    expect(text).toContain("Asking About Your Data");
    expect(text).toContain("Accounts are for students aged 13 and over");
  });

  it("the Privacy page says that older copies of the saved progress are kept, for how long, and that they go with the account", () => {
    const text = textAt("/privacy");
    expect(text).toContain("one copy for each of the last 7 days it was saved on");
    expect(text).toContain("can stay in these copies until newer ones take their place");
    expect(text).toContain("That erases your account, your saved progress and its safety copies");
    flags.configured = false;
    cleanup();
    expect(textAt("/privacy")).not.toContain("afety copies");
  });

  it("the Privacy page names everything kept in the browser, not only the tests", () => {
    const text = textAt("/privacy");
    for (const kept of ["your mistakes list", "daily-question answers", "the words you learned", "the days you practiced", "your goal score", "your test date", "the name you go by"])
      expect(text.slice(0, text.indexOf("If You Sign In"))).toContain(kept);
  });

  it("the Privacy page speaks of emailed codes only where they are offered", () => {
    expect(textAt("/privacy")).not.toContain("emailed code");
    cleanup();
    flags.email = true;
    expect(textAt("/privacy")).toContain("emailed code");
  });

  it("the sign-in card gives the age for accounts", () => {
    expect(textAt("/account")).toContain("Accounts are for students aged 13 and over.");
  });

  it("the share card says an account isn't needed, not that none exists", async () => {
    expect(await shareCardText()).toContain("Free digital SAT practice · no account needed");
    flags.configured = false;
    expect(await shareCardText()).toContain("Free digital SAT practice · no account");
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
    expect(text).toContain("Free, no account needed.");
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
    // Supabase is still named once, for the feedback form; the accounts entry is the one that must be gone
    expect(privacy).not.toContain("accounts and the database");
    expect(privacy).not.toMatch(/13 and over|delete the account|Deleting your account/);
    // Feedback is kept and can be asked about either way
    expect(privacy).toContain("Asking About Your Data");
    cleanup();
    expect(textAt("/terms")).not.toContain("13 and over");
    cleanup();
    expect(textAt("/about")).toContain("no accounts, sign-up walls");
    cleanup();
    const home = textAt("/");
    expect(home).toContain("Free, no account.");
    expect(home).not.toContain("Sign in only if");
  });
});
