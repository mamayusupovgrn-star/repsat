import { ARROW, LETTER, MARK_BOX } from "./mark";

/** The RepSAT mark: the R in the color of the text around it, its arrow in the green of the page it stands on */
export function BrandMark({ size }: { size: number }) {
  return (
    <svg className="a-mark" height={size} viewBox={MARK_BOX} aria-hidden="true">
      <path d={LETTER} fill="currentColor" />
      <path className="a-arrow" d={ARROW} />
    </svg>
  );
}
