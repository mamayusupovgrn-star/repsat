import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { defineConfig, runnerImport, type IndexHtmlTransformContext, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { mainFont } from "./src/config/early-font";
import { SITE_URL } from "./src/config/site";
import { CATALOG_TOPICS } from "./src/data/catalog";
import type { BuiltFiles } from "./src/prerender";
import { questionParts } from "./vite-questions";

/** Public pages worth a search result; the app screens and runs depend on what is saved in the browser */
const INDEXED_PATHS = [
  "/",
  "/practice",
  "/daily",
  "/words",
  "/words/list",
  "/about",
  "/privacy",
  "/terms",
  ...CATALOG_TOPICS.map((topic) => `/practice/topic/${topic.slug}`),
  ...CATALOG_TOPICS.map((topic) => `/lessons/${topic.slug}`),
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

  // Fresh from the network. Offline, every address opens with the saved homepage file: the app draws the rest
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && url.pathname === "/") {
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

type Bundle = NonNullable<IndexHtmlTransformContext["bundle"]>;

/**
 * Every page asks for the text font together with its styles. Found only once the styles are read, the font came
 * seconds after the first words on a slow connection, and the words jumped when it took over from the stand-in.
 */
function earlyFont(): Plugin {
  return {
    name: "repset-early-font",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle }) {
        const font = mainFont(Object.keys(bundle!));
        // If the build ever names it differently, fail here instead of quietly losing the early download
        if (!font) throw new Error("No built file for the text font");
        // crossorigin: fonts are fetched that way, and a plain request would download it a second time
        return [{ tag: "link", attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: "", href: `/${font}` }, injectTo: "head" }];
      },
    },
  };
}

/** The files that pages other than the homepage open with, for src/prerender.tsx to ask for early */
function builtFiles(bundle: Bundle, html: string): BuiltFiles {
  const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
  const from = (part: string) => chunks.filter(({ facadeModuleId }) => facadeModuleId?.replaceAll("\\", "/").includes(part));
  /** With everything they import, but not what index.html asks for already */
  const files = (starts: string[]) => {
    const all = new Set(starts);
    for (const name of all) for (const next of chunks.find(({ fileName }) => fileName === name)?.imports ?? []) all.add(next);
    return [...all].map((name) => `/${name}`).filter((address) => !html.includes(address));
  };
  const names = (part: string) => {
    const found = from(part).map(({ fileName }) => fileName);
    // If the build ever names these differently, fail here instead of quietly losing the early download
    if (found.length === 0) throw new Error(`No built file for ${part}`);
    return found;
  };
  const app = files(names("/src/App.tsx"));
  const rest = (part: string) => files(names(part)).filter((address) => !app.includes(address));
  return {
    app,
    math: rest("/node_modules/katex/"),
    questions: Object.fromEntries(CATALOG_TOPICS.map(({ slug, section }) => [slug, rest(`question-part/pool/${section}/${slug}:`)])),
  };
}

/** Draws the homepage into the built index.html, and writes a file for every other page, the lessons and the word list with their text (src/prerender.tsx) */
function prerender(): Plugin {
  let env: Record<string, unknown> = {};
  let pages: Record<string, string> = {};
  return {
    name: "repset-prerender",
    apply: "build",
    configResolved(config) {
      env = config.env;
    },
    transformIndexHtml: {
      order: "post",
      async handler(html, { bundle }) {
        // runnerImport reads no .env files, so hand it the build's own settings: a homepage drawn
        // without them would not match the one the browser builds (for example the "Sign in" link)
        const define = Object.fromEntries(
          Object.entries(env)
            .filter(([key]) => key.startsWith("VITE_"))
            .map(([key, value]) => [`import.meta.env.${key}`, JSON.stringify(value)]),
        );
        const { module } = await runnerImport<typeof import("./src/prerender")>(resolve("src/prerender.tsx"), { define });
        const drawn = await runnerImport<typeof import("./src/prerender-pages")>(resolve("src/prerender-pages.ts"), {
          define,
          plugins: [questionParts()],
        });
        pages = module.prerenderPages(html, builtFiles(bundle!, html), drawn.module.default);
        return module.prerenderIndexHtml(html);
      },
    },
    async writeBundle({ dir }) {
      await Promise.all(
        Object.entries(pages).map(async ([name, html]) => {
          const file = resolve(dir!, name);
          await mkdir(dirname(file), { recursive: true });
          await writeFile(file, html);
        }),
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), questionParts(), searchFiles(SITE_URL), serviceWorker(), earlyFont(), prerender()],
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
      VITE_COUNT_ANSWERS: "",
      VITE_DESMOS_KEY: "",
    },
  },
});
