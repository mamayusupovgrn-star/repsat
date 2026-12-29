import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthApiError, AuthRetryableFetchError, AuthSessionMissingError, AuthUnknownError } from "@supabase/supabase-js";
import { createBackend } from "../src/sync/client";

/** A stand-in for the Supabase client's sign-in half */
const auth = vi.hoisted(() => ({
  session: null as { user: { id: string; email: string }; access_token?: string } | null,
  out: { error: null as unknown },
  server: { data: { user: null as { id: string; email: string } | null }, error: null as unknown },
  signOut: vi.fn(async (_options?: unknown): Promise<{ error: unknown }> => auth.out),
  signInWithOAuth: vi.fn(async (_options: unknown) => ({ error: null })),
  rpc: vi.fn(async (_name: string, _args?: unknown): Promise<{ error: { message: string } | null }> => ({ error: null })),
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
    rpc: auth.rpc,
  }),
}));

const SAVED = { id: "u1", email: "a@b.co" };

beforeEach(() => {
  auth.session = { user: SAVED, access_token: "tok" };
  auth.server = { data: { user: null }, error: null };
  auth.out = { error: null };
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

describe("telling how the student heard about Repset", () => {
  it("adds the answer to the total through the one function the service offers for it", async () => {
    auth.rpc.mockClear();
    await createBackend().tellHeardFrom("friend");
    expect(auth.rpc).toHaveBeenCalledWith("tell_heard_from", { answer: "friend" });
  });

  it("says so when it wasn't counted", async () => {
    auth.rpc.mockResolvedValueOnce({ error: { message: "Failed to fetch" } });
    await expect(createBackend().tellHeardFrom("friend")).rejects.toThrow("Failed to fetch");
  });
});

describe("signing out everywhere", () => {
  afterEach(() => vi.unstubAllGlobals());

  const service = (answer: () => Promise<Response>) => {
    const sent = vi.fn((_url: string, _init?: RequestInit) => answer());
    vi.stubGlobal("fetch", sent);
    return sent;
  };

  it("asks the service to end every device's sign-in, and forgets this one once it said yes", async () => {
    localStorage.setItem("sb-accounts-auth-token", "{}");
    const sent = service(async () => new Response(null, { status: 204 }));
    await createBackend().signOutEverywhere();
    expect(sent).toHaveBeenCalledTimes(1);
    const [url, init] = sent.mock.calls[0];
    expect(url).toBe("https://accounts.test/auth/v1/logout?scope=global");
    expect(init).toMatchObject({ method: "POST", headers: { apikey: "k", Authorization: "Bearer tok" } });
    expect(localStorage.getItem("sb-accounts-auth-token")).toBeNull();
  });

  it("says so, and keeps this sign-in, when the service can't be reached", async () => {
    localStorage.setItem("sb-accounts-auth-token", "{}");
    service(() => Promise.reject(new TypeError("Failed to fetch")));
    await expect(createBackend().signOutEverywhere()).rejects.toThrow("Failed to fetch");
    expect(localStorage.getItem("sb-accounts-auth-token")).toBe("{}");
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  // The sign-in library reports these as a sign-out that worked, with the other devices still signed in
  it.each([401, 403, 404])("doesn't say the other devices are signed out when the service refuses with %i", async (status) => {
    localStorage.setItem("sb-accounts-auth-token", "{}");
    service(async () => Response.json({ error_code: "session_not_found" }, { status }));
    await expect(createBackend().signOutEverywhere()).rejects.toThrow(/weren't signed out/);
    expect(localStorage.getItem("sb-accounts-auth-token")).toBe("{}");
    expect(auth.signOut).not.toHaveBeenCalled();
  });

  it("doesn't say it when the service has a fault of its own", async () => {
    localStorage.setItem("sb-accounts-auth-token", "{}");
    service(async () => new Response("oops", { status: 500 }));
    await expect(createBackend().signOutEverywhere()).rejects.toThrow();
    expect(localStorage.getItem("sb-accounts-auth-token")).toBe("{}");
  });

  it("doesn't say it when this browser holds no sign-in to end the others with", async () => {
    auth.session = null;
    const sent = service(async () => new Response(null, { status: 204 }));
    await expect(createBackend().signOutEverywhere()).rejects.toThrow(/weren't signed out/);
    expect(sent).not.toHaveBeenCalled();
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

  it("carries how the student signed in and since when", async () => {
    const user = { id: "u1", email: "a@b.co", created_at: "2026-12-22T10:00:00Z", app_metadata: { provider: "google" } };
    auth.server = { data: { user: user as never }, error: null };
    expect(await createBackend().getUser()).toEqual({ id: "u1", email: "a@b.co", provider: "google", since: "2026-12-22T10:00:00Z" });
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
