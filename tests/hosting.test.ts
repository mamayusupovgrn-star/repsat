import { afterEach, describe, expect, it, vi } from "vitest";
import config from "../vercel.json";
import indexHtml from "../index.html?raw";
import { prerenderPages, prerenderIndexHtml } from "../src/prerender";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

/** Every address but the calculator's frame, which has rules of its own */
const PAGES = "/((?!calculator.html).*)";
const headersOf = (source: string) => Object.fromEntries((config.headers.find((rule) => rule.source === source)?.headers ?? []).map(({ key, value }) => [key, value]));
/** The sources a page may use, for each kind of thing */
const allowedBy = (source: string): Record<string, string[]> =>
  Object.fromEntries(headersOf(source)["Content-Security-Policy"].split("; ").map((part) => [part.split(" ")[0], part.split(" ").slice(1)]));

describe("the live site's settings", () => {
  it("send the browser's protections with every page", () => {
    const sent = headersOf(PAGES);
    expect(sent["X-Frame-Options"]).toBe("DENY");
    expect(sent["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(sent["X-Content-Type-Options"]).toBe("nosniff");
    expect(sent["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(sent["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=(), payment=()");
  });

  it("let a page run only the site's own code, and send only to the site and its database", () => {
    const allowed = allowedBy(PAGES);
    expect(allowed["default-src"]).toEqual(["'self'"]);
    // Nothing from Desmos, and no code made as the page runs: both are for the calculator's frame alone
    expect(allowed["script-src"].filter((from) => !from.startsWith("'sha256-"))).toEqual(["'self'"]);
    expect(allowed["connect-src"]).toEqual(["'self'", "https://qkbopfbheomwyezhrqld.supabase.co"]);
    expect(allowed["frame-src"]).toEqual(["'self'"]);
  });

  it("seal the calculator's frame: Desmos's code runs there with no way to the site's data or anywhere else", () => {
    const allowed = allowedBy("/calculator.html");
    // Sealed by the server too, so opening the address by itself doesn't unseal it. Never allow-same-origin
    expect(allowed.sandbox).toEqual(["allow-scripts"]);
    expect(allowed["default-src"]).toEqual(["'none'"]);
    expect(allowed["script-src"]).toEqual(["'self'", "'unsafe-eval'", "https://www.desmos.com"]);
    expect(allowed["connect-src"]).toBeUndefined();
    expect(allowed["frame-ancestors"]).toEqual(["'self'"]);
    expect(headersOf("/calculator.html")["X-Content-Type-Options"]).toBe("nosniff");
  });

  it("give every address one set of rules, never none or both", () => {
    const rules = config.headers.map(({ source }) => source).filter((source) => source !== "/assets/(.*)");
    for (const path of ["/", "/practice", "/review/abc", "/calculator.js", "/assets/App-x.js", "/calculator.html"]) {
      expect(rules.filter((source) => new RegExp(`^${source}$`).test(path)), path).toHaveLength(1);
    }
  });

  it("know every script written into the site's pages: a changed one would be blocked on the live site", async () => {
    const rule = headersOf(PAGES)["Content-Security-Policy"];
    const pages = [prerenderIndexHtml(indexHtml), ...Object.values(prerenderPages(indexHtml))];
    const scripts = new Set(pages.flatMap((page) => [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(([, code]) => code)));
    expect(scripts.size).toBe(2);
    const mark = async (code: string) => `'sha256-${btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code)))))}'`;
    const marks = await Promise.all([...scripts].map(mark));
    // Exactly these: one that is no longer used must not stay allowed
    expect(rule.match(/'sha256-[^']+'/g)?.sort()).toEqual(marks.sort());
  });

  it("run the visit that keeps the accounts service awake, several times a day, with no public address", () => {
    expect(config.functions["api/keep-awake.js"].experimentalTriggers).toEqual([{ type: "schedule/v1beta" }]);
    expect(config.schedules["keep-awake"]).toEqual({ schedule: "17 */4 * * *", function: "api/keep-awake" });
  });
});

describe("the visit", () => {
  // Plain JavaScript that only Vercel runs, so it has no types
  const file = "../api/keep-awake.js";
  const visit = async (): Promise<Response> => (await import(/* @vite-ignore */ file)).POST();

  it("asks the database one small question with the public key", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://accounts.test");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "public-key");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    expect((await visit()).status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("https://accounts.test/rest/v1/rpc/keep_awake");
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ apikey: "public-key" });
  });

  it("fails loudly, so Vercel's list of runs shows it, when the database doesn't answer", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(visit()).rejects.toThrow("503");
  });
});
