import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { defineConfig, runnerImport, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SITE_URL } from "./src/config/site";
import { CATALOG_TOPICS } from "./src/data/catalog";
import { questionParts } from "./vite-questions";

/** Public pages worth a search result; the app screens and runs depend on what is saved in the browser */
const INDEXED_PATHS = [
  "/",
  "/practice",
  "/daily",
  "/about",
  "/privacy",
  "/terms",
  ...CATALOG_TOPICS.map((topic) => `/practice/topic/${topic.slug}`),
];

/** Writes robots.txt, and once SITE_URL is set, sitemap.xml and the link-preview image tags */
function searchFiles(siteUrl: string): Plugin {
  return {
    name: "repset-search-files",
    apply: "build",
    transformIndexHtml() {
      if (!siteUrl) return [];
      return [
        { tag: "meta", attrs: { property: "og:image", content: `${siteUrl}/og-image.png` }, injectTo: "head" },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" }, injectTo: "head" },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "twitter:image", content: `${siteUrl}/og-image.png` }, injectTo: "head" },
      ];
    },
    generateBundle() {
      const robots = ["User-agent: *", "Disallow: /run/", "Disallow: /review/", "Disallow: /mistakes/review"];
      if (siteUrl) robots.push("", `Sitemap: ${siteUrl}/sitemap.xml`);
      this.emitFile({ type: "asset", fileName: "robots.txt", source: `${robots.join("\n")}\n` });

      if (!siteUrl) return;
      const urls = INDEXED_PATHS.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

/**
 * Writes sw.js: the app's code is saved on the first visit so it opens offline afterwards.
 * Pages always try the network first, so a new deploy shows up on the next visit.
 */
function serviceWorker(): Plugin {
  return {
    name: "repset-service-worker",
    apply: "build",
    generateBundle(_options, bundle) {
      // Code, styles, and the Latin text and math fonts (other alphabets load on demand)
      // Not the sign-in code: only students who sign in download it (it is saved on first use, like any other file)
      const signIn = (file: string) => {
        const chunk = bundle[file];
        return (
          chunk.type === "chunk" &&
          chunk.isDynamicEntry &&
          !chunk.isEntry &&
          (chunk.facadeModuleId ?? "").replaceAll("\\", "/").includes("/src/sync/client.")
        );
      };
      // If the build ever stops splitting it out, fail here instead of quietly shipping it to everyone
      if (!Object.keys(bundle).some(signIn)) this.error("The sign-in code (src/sync/client.ts) must be in a chunk of its own");
      const built = Object.keys(bundle).filter(
        (file) => (/\.(js|css)$/.test(file) && !signIn(file)) || /(-latin-(?!ext)|KaTeX_).*\.woff2$/.test(file),
      );
      const precache = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", ...built.map((file) => `/${file}`)];
      const version = createHash("sha256").update(precache.sort().join("\n")).digest("hex").slice(0, 12);
      const source = `const CACHE = "repset-${version}";
const PRECACHE = ${JSON.stringify(precache)};

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("repset-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  // Every route is the same single-page app: fresh from the network, the saved copy when offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put("/", copy));
          }
          return response;
        })
        .catch(() => caches.match("/", { ignoreVary: true })),
    );
    return;
  }

  // Icons and the manifest keep their names when they change: fresh from the network, the saved copy when offline
  if (!url.pathname.startsWith("/assets/")) {
    event.respondWith(fetch(request).catch(() => caches.match(request, { ignoreVary: true, ignoreSearch: true })));
    return;
  }

  // Built files have content hashes in their names, so a saved copy is never stale.
  // ignoreVary: servers send "Vary: Origin", and crossorigin scripts would otherwise never match
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (hit) =>
        hit ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
`;
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}

/** Draws the homepage into the built index.html (src/prerender.tsx), so it shows before the app's code loads */
function prerenderHome(): Plugin {
  let env: Record<string, unknown> = {};
  return {
    name: "repset-prerender-home",
    apply: "build",
    configResolved(config) {
      env = config.env;
    },
    transformIndexHtml: {
      order: "post",
      async handler(html) {
        // runnerImport reads no .env files, so hand it the build's own settings: a homepage drawn
        // without them would not match the one the browser builds (for example the "Sign in" link)
        const define = Object.fromEntries(
          Object.entries(env)
            .filter(([key]) => key.startsWith("VITE_"))
            .map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
        );
        const { module } = await runnerImport<{ prerenderIndexHtml(html: string): string }>(resolve("src/prerender.tsx"), { define });
        return module.prerenderIndexHtml(html);
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), questionParts(), searchFiles(SITE_URL), serviceWorker(), prerenderHome()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
    // Tests run as a build with no accounts, no Desmos and a made-up feedback address, whatever .env.local holds
    env: {
      VITE_SUPABASE_URL: "",
      VITE_SUPABASE_ANON_KEY: "",
      VITE_AUTH_EMAIL: "",
      VITE_FEEDBACK_URL: "https://db.test/rest/v1/feedback",
      VITE_FEEDBACK_KEY: "test-key",
      VITE_DESMOS_KEY: "",
    },
  },
});
