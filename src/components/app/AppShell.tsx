import { ViewTransition } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { ArrowUpRight, BookOpen, CalendarCheck, ChartColumn, Info, RotateCcw } from "lucide-react";
import repsatMark from "../../assets/repsat-mark.svg";
import { FEEDBACK_FORM_URL, SITE_NAME } from "../../config/site";
import { PublicFooter } from "../layout/PublicFooter";
import { ThemeSwitch } from "../layout/ThemeSwitch";
import { findQuestion } from "../../data/questions";
import { dueMistakeIds, loadMistakes } from "../../progress/mistakes";
import { toIsoDay } from "../../progress/dates";

const NAV_ITEMS = [
  { to: "/", label: "Today", Icon: CalendarCheck },
  { to: "/practice", label: "Practice", Icon: BookOpen },
  { to: "/mistakes", label: "Mistakes", Icon: RotateCcw },
  { to: "/progress", label: "Progress", Icon: ChartColumn },
] as const;

/** Sidebar on desktop; on phones the same nav becomes a bottom tab bar */
export function AppShell() {
  const { pathname } = useLocation();
  // Ids that left the bank can never be reviewed, so they never count (same as the Mistakes page)
  const dueCount = dueMistakeIds(loadMistakes(), toIsoDay(new Date())).filter((id) => findQuestion(id)).length;

  return (
    <div className="app theme-auto">
      <a href="#main" className="a-skip">
        Skip to content
      </a>

      <aside className="a-side">
        <Link to="/" className="a-wordmark" aria-label={`${SITE_NAME} home`}>
          <img src={repsatMark} alt="" width={28} height={28} />
          <span>{SITE_NAME}</span>
        </Link>

        <nav aria-label="Primary" className="a-nav">
          {NAV_ITEMS.map(({ to, label, Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className="a-nav-link">
              {({ isActive }) => (
                <>
                  {isActive && (
                    // Same name on every item, so the pill slides to the new one on navigation
                    <ViewTransition name="nav-pill">
                      <span className="a-nav-pill" aria-hidden="true" />
                    </ViewTransition>
                  )}
                  <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                  <span className="a-nav-label">{label}</span>
                  {to === "/mistakes" && dueCount > 0 && (
                    <span className="a-badge" aria-label={`${dueCount} due`}>
                      {dueCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="a-side-foot">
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
        {/* Keyed by path, so a navigation exits one page and enters the next */}
        <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
          <div className="ui-route-enter">
            <Outlet />
          </div>
        </ViewTransition>
      </main>

      <PublicFooter />
    </div>
  );
}
