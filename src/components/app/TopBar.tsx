import { type CSSProperties, type ReactNode, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { BookOpen, CalendarCheck, ChartColumn, RotateCcw } from "lucide-react";
import { SITE_NAME } from "../../config/site";
import { ThemeSwitch } from "../layout/ThemeSwitch";
import { BrandMark } from "./BrandMark";

const NAV_ITEMS = [
  { to: "/app", label: "Today", Icon: CalendarCheck },
  { to: "/practice", label: "Practice", Icon: BookOpen },
  { to: "/mistakes", label: "Mistakes", Icon: RotateCcw },
  { to: "/progress", label: "Progress", Icon: ChartColumn },
] as const;

/** The green of .a-scene by day. A phone paints its own bar, above the page, with it. */
const GREEN = "#0e5a3c";

/** The bar on every page, the homepage included. On phones its menu becomes a tab bar at the bottom. */
export function TopBar({ home, dueCount = 0, children }: { home: string; dueCount?: number; children?: ReactNode }) {
  const { pathname } = useLocation();
  const activeIndex = NAV_ITEMS.findIndex(({ to }) => (to === "/app" ? pathname === to : pathname.startsWith(to)));

  // The pages with a question have no green bar, so theirs goes back to plain
  useEffect(() => {
    const before = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map((meta) => [meta, meta.content] as const);
    for (const [meta] of before) meta.content = GREEN;
    return () => {
      for (const [meta, content] of before) meta.content = content;
    };
  }, []);

  return (
    <header className="a-top a-scene">
      <Link to={home} className="a-wordmark" aria-label={`${SITE_NAME} home`}>
        <BrandMark size={24} />
        <span>
          {SITE_NAME.slice(0, 3)}
          <b>{SITE_NAME.slice(3)}</b>
        </span>
      </Link>

      {/* One pill that slides with a CSS transform: a named view transition would paint it over the labels */}
      <nav aria-label="Primary" className="a-nav" style={{ "--i": activeIndex } as CSSProperties}>
        {activeIndex >= 0 && <span className="a-nav-pill" aria-hidden="true" />}
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === "/app"} className="a-nav-link">
            <Icon size={21} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
            {to === "/mistakes" && dueCount > 0 && (
              <span className="a-badge" aria-label={`${dueCount} due`}>
                {dueCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="a-top-end">
        {children}
        <ThemeSwitch />
      </div>
    </header>
  );
}
