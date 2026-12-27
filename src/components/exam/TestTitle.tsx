/** The name of the test in the top bar. When the bar is narrow it loses its start, then its middle, never the module's number */
export function TestTitle({ title }: { title: string }) {
  const parts = title.split(" · ");
  if (parts.length === 1) return <>{title}</>;
  const lead = parts[0] === "Practice test" && parts.length > 2 ? `${parts.shift()} · ` : "";
  const end = ` · ${parts.pop()}`;

  return (
    <>
      <span className="sr-only">{title}</span>
      <span className="a-title" aria-hidden="true">
        {lead && <span className="a-title-lead">{lead}</span>}
        <span className="a-title-middle">{parts.join(" · ")}</span>
        <span className="a-title-end">{end}</span>
      </span>
    </>
  );
}
