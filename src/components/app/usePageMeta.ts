import { useEffect } from "react";
import { SITE_NAME } from "../../config/site";
import { CATALOG_TOPICS, TOTAL_QUESTION_COUNT } from "../../data/catalog";

/** The text index.html ships with, used on pages that don't write their own */
export const DEFAULT_DESCRIPTION = `Free digital SAT practice: ${TOTAL_QUESTION_COUNT.toLocaleString("en-US")} original questions across all ${CATALOG_TOPICS.length} skills, timed modules with the test-day tools, and mistakes that come back until you get them right. No account needed.`;

/** A page's whole title, as the tab shows it */
export const fullTitle = (title: string | null) => (title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} · Free digital SAT practice`);

/** Sets the tab title and the search-result description for the page on screen */
export function usePageMeta(title: string | null, description: string = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    document.title = fullTitle(title);
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
}
