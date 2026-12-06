import { useRef, type CSSProperties, type ReactNode } from "react";
import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";
import { useScrollReveal } from "../home/useScrollReveal";

interface DocLayoutProps {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
  /** Full-width band after the text, before the footer. */
  closing?: ReactNode;
}

/** Shared frame for the text pages: About, Privacy, Terms. */
export function DocLayout({ title, lead, children, closing }: DocLayoutProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionEnabled = useScrollReveal(rootRef);

  return (
    <div
      ref={rootRef}
      className={`flex min-h-svh flex-col ui-canvas h-paper theme-auto${motionEnabled ? " h-motion" : ""}`}
    >
      <PublicHeader />

      <main className="flex-1">
        <header className="h-wrap d-hero">
          <h1 className="h-display d-title ui-reveal ui-stagger-0">{title}</h1>
          {lead && (
            <p className="h-lead d-lead ui-reveal ui-stagger-1">{lead}</p>
          )}
        </header>

        <div className="h-wrap d-body">{children}</div>
        {closing}
      </main>

      <PublicFooter />
    </div>
  );
}

interface DocSectionProps {
  id: string;
  heading: ReactNode;
  children: ReactNode;
}

export function DocSection({ id, heading, children }: DocSectionProps) {
  return (
    <section aria-labelledby={id} className="h-grid d-section">
      <h2 id={id} className="d-h2" data-reveal>
        {heading}
      </h2>
      <div
        className="d-text"
        data-reveal
        style={{ "--i": 1 } as CSSProperties}
      >
        {children}
      </div>
    </section>
  );
}
