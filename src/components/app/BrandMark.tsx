/** The Repset mark: three rising bars. Colors come from --brand-tile/--brand-bar/--brand-lead so it follows the theme. */
export function BrandMark({ size }: { size: number }) {
  return (
    <svg className="a-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="11" fill="var(--brand-tile)" />
      <rect x="10" y="27" width="7.5" height="10" rx="2" fill="var(--brand-bar)" />
      <rect x="20.25" y="20" width="7.5" height="17" rx="2" fill="var(--brand-bar)" />
      <rect x="30.5" y="11" width="7.5" height="26" rx="2" fill="var(--brand-lead)" />
    </svg>
  );
}
