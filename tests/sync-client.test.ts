import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError, AuthUnknownError } from "@supabase/supabase-js";
import { createBackend } from "../src/sync/client";

/** A stand-in for the Supabase client's sign-in half */
const auth = vi.hoisted(() => ({
  session: null as { user: { id: string; email: string } } | null,
  server: { data: { user: null as { id: string; email: string } | null }, error: null as unknown },
  signOut: vi.fn(async (): Promise<{ error: null }> => ({ error: null })),
  signInWithOAuth: vi.fn(async (_options: unknown) => ({ error: null })),
}));

vi.mock("../src/sync/config", () => ({ SUPABASE_URL: "https://accounts.test", SUPABASE_KEY: "k" }));
vi.mock("@supabase/supabase-js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@supabase/supabase-js")>()),
  createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: auth.session }, error: null }),
      getUser: async () => auth.server,
      signOut: auth.signOut,
      signInWithOAuth: auth.signInWithOAuth,
    },
  }),
}));

const SAVED = { id: "u1", email: "a@b.co" };

beforeEach(() => {
  auth.session = { user: SAVED };
  auth.server = { data: { user: null }, error: null };
  auth.signOut.mockClear();
  auth.signInWithOAuth.mockClear();
});

describe("Google sign-in", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("always lets the student choose the account: the last one may be someone else's", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ external: { google: true } }));
    await createBackend().signInWithGoogle("https://x.test/account");
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: { redirectTo: "https://x.test/account", queryParams: { prompt: "select_account" } },
    });
  });

  it("stays on the page without a connection", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("Failed to fetch")));
    await expect(createBackend().signInWithGoogle("https://x.test/account")).rejects.toThrow("Failed to fetch");
    expect(auth.signInWithOAuth).not.toHaveBeenCalled();
  });
});

describe("signing out", () => {
  it("leaves no sign-in behind when the library is stuck without a connection", async () => {
    vi.useFakeTimers();
    localStorage.setItem("sb-accounts-auth-token", "{}");
    localStorage.setItem("sb-accounts-auth-token-code-verifier", "x");
    localStorage.setItem("sb-other-auth-token", "{}");
    auth.signOut.mockImplementationOnce(() => new Promise(() => {}));
    const out = createBackend().signOut();
    await vi.advanceTimersByTimeAsync(5_000);
    await out;
    expect(Object.keys(localStorage)).toEqual(["sb-other-auth-token"]);
    vi.useRealTimers();
  });
});

describe("who is signed in", () => {
  it("is nobody without a saved session", async () => {
    auth.session = null;
    expect(await createBackend().getUser()).toBeNull();
  });

  it("carries the name Google gave, for the Account page", async () => {
    auth.server = { data: { user: { id: "u1", email: "a@b.co", user_metadata: { full_name: " Ada Park " } } as never }, error: null };
    expect(await createBackend().getUser()).toEqual({ id: "u1", email: "a@b.co", name: "Ada Park" });
    auth.server = { data: { user: { id: "u1", email: "a@b.co", user_metadata: { name: 7 } } as never }, error: null };
    expect((await createBackend().getUser())?.name).toBeUndefined();
  });

  it("is the student the server confirms", async () => {
    auth.server = { data: { user: { id: "u1", email: "new@b.co" } }, error: null };
    expect(await createBackend().getUser()).toEqual({ id: "u1", email: "new@b.co" });
  });

  it.each([
    ["the account was deleted", new AuthApiError("User from sub claim in JWT does not exist", 403, "user_not_found")],
    ["the sign-in is no longer accepted", new AuthApiError("Invalid JWT", 401, "bad_jwt")],
    ["the session was ended elsewhere", new AuthSessionMissingError()],
  ])("signs this browser out when %s", async (_why, error) => {
    auth.server = { data: { user: null }, error };
    expect(await createBackend().getUser()).toBeNull();
    expect(auth.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it.each([
    ["the server can't be reached", new AuthRetryableFetchError("Failed to fetch", 0)],
    ["the server is asking everyone to slow down", new AuthApiError("Request rate limit reached", 429, "over_request_rate_limit")],
    ["the server has a fault of its own", new AuthApiError("Internal error", 500, "unexpected_failure")],
    ["the server answers with something unreadable (a paused project)", new AuthUnknownError("Unexpected token <", null)],
  ])("keeps the student signed in when %s", async (_why, error) => {
    auth.server = { data: { user: null }, error };
    expect(await createBackend().getUser()).toEqual(SAVED);
    expect(auth.signOut).not.toHaveBeenCalled();
  });
});
