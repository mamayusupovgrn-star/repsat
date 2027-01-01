import type { ReactNode } from "react";

interface DocLayoutProps {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}

/** Shared frame for the text pages (About, Privacy, Terms), inside the app shell. */
export function DocLayout({ title, lead, children }: DocLayoutProps) {
  return (
    <div className="a-page a-doc">
      <header className="a-scene">
        <h1 className="a-h1">{title}</h1>
        {lead && <p className="a-lede">{lead}</p>}
      </header>
      {children}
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
    <section aria-labelledby={id}>
      <h2 id={id} className="a-section-title">
        {heading}
      </h2>
      {children}
    </section>
  );
}
