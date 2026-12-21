import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SITE_URL } from "./src/config/site";
import { CATALOG_TOPICS } from "./src/data/catalog";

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

export default defineConfig({
  plugins: [react(), tailwindcss(), searchFiles(SITE_URL)],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup.ts"],
  },
});
