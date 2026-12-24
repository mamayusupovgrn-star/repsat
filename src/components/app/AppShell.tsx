import { Link, Outlet, useLocation } from "react-router";
import { PageTransition } from "./PageTransition";
import { TopBar } from "./TopBar";
import { PublicFooter } from "../layout/PublicFooter";
import { findQuestionInfo } from "../../data/questions";
import { dueMistakeIds, loadMistakes } from "../../progress/mistakes";
import { toIsoDay } from "../../progress/dates";
import { useSync } from "../../sync/useSync";

/** The bar, the page and the footer around everything except the homepage and the full-screen question pages */
export function AppShell() {
  const { pathname } = useLocation();
  const sync = useSync();
  // Ids that left the bank can never be reviewed, so they never count (same as the Mistakes page)
  const dueCount = dueMistakeIds(loadMistakes(), toIsoDay(new Date())).filter((id) => findQuestionInfo(id)).length;

  return (
    <div className="app theme-auto">
      <a href="#main" className="a-skip">
        Skip to content
      </a>

      <TopBar home="/app" dueCount={dueCount}>
        {sync.configured && (
          <Link to="/account" className="a-top-link">
            {sync.signedIn ? "Account" : "Sign in"}
          </Link>
        )}
      </TopBar>

      <main id="main" className="a-main" tabIndex={-1}>
        {/* A sign-in question blocks syncing until answered, so it is said on every page, not only Account */}
        {sync.question && pathname !== "/account" && (
          <p role="status" className="a-notice a-notice-shell">
            <span>Sign-in isn&apos;t finished. One question is waiting for your answer.</span>
            <Link to="/account" className="a-notice-link">
              Answer it
            </Link>
          </p>
        )}
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>

      <PublicFooter />
    </div>
  );
}
