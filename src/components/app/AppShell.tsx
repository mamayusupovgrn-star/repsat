import { type CSSProperties } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { PageTransition } from "./PageTransition";
import { ArrowUpRight, BookOpen, CalendarCheck, ChartColumn, Download, Info, RotateCcw, User } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";
import { PublicFooter } from "../layout/PublicFooter";
import { ThemeSwitch } from "../layout/ThemeSwitch";
import { findQuestion } from "../../data/questions";
import { dueMistakeIds, loadMistakes } from "../../progress/mistakes";
import { toIsoDay } from "../../progress/dates";
import { useInstallPrompt } from "../../install";
import { useSync } from "../../sync/useSync";

const NAV_ITEMS = [
  { to: "/app", label: "Today", Icon: CalendarCheck },
  { to: "/practice", label: "Practice", Icon: BookOpen },
  { to: "/mistakes", label: "Mistakes", Icon: RotateCcw },
  { to: "/progress", label: "Progress", Icon: ChartColumn },
] as const;

/** Sidebar on desktop; on phones the same nav becomes a bottom tab bar */
export function AppShell() {
  const { pathname } = useLocation();
  const activeIndex = NAV_ITEMS.findIndex(({ to }) => (to === "/app" ? pathname === to : pathname.startsWith(to)));
  // Ids that left the bank can never be reviewed, so they never count (same as the Mistakes page)
  const install = useInstallPrompt();
  const sync = useSync();
  const dueCount = dueMistakeIds(loadMistakes(), toIsoDay(new Date())).filter((id) => findQuestion(id)).length;

  return (
    <div className="app theme-auto">
      <a href="#main" className="a-skip">
        Skip to content
      </a>

      <aside className="a-side">
        <Link to="/app" className="a-wordmark" aria-label={`${SITE_NAME} home`}>
          <BrandMark size={28} />
          <span>{SITE_NAME}</span>
        </Link>

        {/* One pill that slides with a CSS transform: a named view transition would paint it over the labels */}
        <nav aria-label="Primary" className="a-nav" style={{ "--i": activeIndex } as CSSProperties}>
          {activeIndex >= 0 && <span className="a-nav-pill" aria-hidden="true" />}
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === "/app"} className="a-nav-link">
              <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
              <span className="a-nav-label">{label}</span>
              {to === "/mistakes" && dueCount > 0 && (
                <span className="a-badge" aria-label={`${dueCount} due`}>
                  {dueCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="a-side-foot">
          {install && (
            <button type="button" className="a-side-link a-install" onClick={install}>
              <Download size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>Install app</span>
            </button>
          )}
          {sync.configured && (
            <Link to="/account" className="a-side-link">
              <User size={18} strokeWidth={1.9} aria-hidden="true" />
              <span>{sync.signedIn ? "Account" : "Sign in"}</span>
            </Link>
          )}
          <Link to="/about" className="a-side-link">
            <Info size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>How it works</span>
          </Link>
          <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer" className="a-side-link">
            <ArrowUpRight size={18} strokeWidth={1.9} aria-hidden="true" />
            <span>Feedback</span>
          </a>
          <ThemeSwitch />
        </div>
      </aside>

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
