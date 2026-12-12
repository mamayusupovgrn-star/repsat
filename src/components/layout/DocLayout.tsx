import type { CSSProperties, ReactNode } from "react";

interface DocLayoutProps {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
  /** Full-width band after the text, before the footer. */
  closing?: ReactNode;
}

/** Shared frame for the text pages (About, Privacy, Terms), inside the app shell. */
export function DocLayout({ title, lead, children, closing }: DocLayoutProps) {
  return (
    <div className="a-doc">
      <div>
        <header className="h-wrap d-hero">
          <h1 className="h-display d-title ui-reveal ui-stagger-0">{title}</h1>
          {lead && (
            <p className="h-lead d-lead ui-reveal ui-stagger-1">{lead}</p>
          )}
        </header>

        <div className="h-wrap d-body">{children}</div>
        {closing}
      </div>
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
