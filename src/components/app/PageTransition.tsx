import { ViewTransition, type ReactNode } from "react";
import { useLocation } from "react-router";

/**
 * Animates a page change. The keyed boundary holds only a 1px marker, so the browser pictures the
 * screen, not the page: photographing a full-length page was slow enough that Chrome dropped the
 * animation on weaker laptops. The old screen's picture lifts away; the new page fades in live.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <>
      <ViewTransition key={`mark:${pathname}`} enter="page-mark" exit="page-mark" default="none">
        <span className="ui-page-mark" aria-hidden="true" />
      </ViewTransition>
      {/* Keyed too, so each address still opens a fresh page */}
      <div key={pathname} className="ui-route-enter">
        {children}
      </div>
    </>
  );
}
