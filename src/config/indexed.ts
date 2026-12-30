import { CATALOG_TOPICS } from "../data/catalog";

/**
 * The pages worth a search result: the ones for reading or for starting. The build lists them in sitemap.xml, and
 * every other page's file asks search engines to leave it out: the app's screens show what one browser has saved,
 * and are nearly empty to anyone else. The word cards are left out for the list of words, which is their page to read.
 */
export const INDEXED_PATHS = [
  "/",
  "/practice",
  "/daily",
  "/words/list",
  "/about",
  "/privacy",
  "/terms",
  ...CATALOG_TOPICS.map((topic) => `/practice/topic/${topic.slug}`),
  ...CATALOG_TOPICS.map((topic) => `/lessons/${topic.slug}`),
];
