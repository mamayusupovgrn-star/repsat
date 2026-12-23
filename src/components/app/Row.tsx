import type { ReactNode } from "react";
import { Link } from "react-router";

/** One line of a list: a name, an optional note under it, a detail on the right. The whole line is the link. */
export function Row({
  title,
  note,
  side,
  to,
  onClick,
  label,
  mark,
}: {
  title: ReactNode;
  note?: ReactNode;
  side?: ReactNode;
  to?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  label?: string;
  mark?: ReactNode;
}) {
  const inside = (
    <>
      {mark}
      <span className="a-row-text">
        {title}
        {note && <small>{note}</small>}
      </span>
      {side && <span className="a-row-side a-num">{side}</span>}
      {(to || onClick) && <span className="a-chev" aria-hidden="true" />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className="a-row" aria-label={label} onClick={onClick}>
        {inside}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" className="a-row" aria-label={label} onClick={onClick}>
        {inside}
      </button>
    );
  }
  return <div className="a-row">{inside}</div>;
}
