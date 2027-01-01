import { afterEach, describe, expect, it, vi } from "vitest";
import config from "../vercel.json";
import indexHtml from "../index.html?raw";
import { prerenderPages, prerenderIndexHtml } from "../src/prerender";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the live site's settings", () => {
  it("send the browser's protections with every page", () => {
    const everywhere = config.headers.find((rule) => rule.source === "/(.*)")?.headers ?? [];
    const sent = Object.fromEntries(everywhere.map(({ key, value }) => [key, value]));
    expect(sent["X-Frame-Options"]).toBe("DENY");
    expect(sent["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(sent["X-Content-Type-Options"]).toBe("nosniff");
    expect(sent["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(sent["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=(), payment=()");
  });

  it("let a page run only the site's own code and the calculator's, and send only to the site and its database", () => {
    const rule = config.headers.find(({ source }) => source === "/(.*)")!.headers.find(({ key }) => key === "Content-Security-Policy")!.value;
    const allowed = Object.fromEntries(rule.split("; ").map((part) => [part.split(" ")[0], part.split(" ").slice(1)]));
    expect(allowed["default-src"]).toEqual(["'self'"]);
    // The calculator builds some of its code as it runs, so that is allowed; code written into a page is not
    expect(allowed["script-src"].filter((from) => !from.startsWith("'sha256-"))).toEqual(["'self'", "'unsafe-eval'", "https://www.desmos.com"]);
    expect(allowed["connect-src"]).toEqual(["'self'", "https://qkbopfbheomwyezhrqld.supabase.co"]);
    expect(allowed["frame-src"]).toEqual(["'none'"]);
  });

  it("know every script written into the site's pages: a changed one would be blocked on the live site", async () => {
    const rule = config.headers.find(({ source }) => source === "/(.*)")!.headers.find(({ key }) => key === "Content-Security-Policy")!.value;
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
