/** The Repset mark: an R drawn with parallel lines, in the color of the text around it. This is the two-line cut, which stays sharp in a menu or a browser tab; the app icons in public/ use three lines. */
export function BrandMark({ size }: { size: number }) {
  return (
    <svg className="a-mark" height={size} viewBox="7.5 3 84 89" fill="none" stroke="currentColor" strokeWidth="13" aria-hidden="true">
      <path d="M14 100V9.5H56a26.5 26.5 0 0 1 9.5 51.2L88.2 100" />
      <path d="M35 100V30.5H56a5.5 5.5 0 0 1 0 11H35M35 50.9L63.4 100" />
    </svg>
  );
}
