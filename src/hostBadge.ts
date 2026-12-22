/**
 * Netlify's free plan pins a "Powered by Netlify" badge to the bottom-right corner of every page, above
 * everything else, and it cannot be hidden. Where Netlify adds it, the bottom strip of the screen is left to
 * the badge (--host-badge in global.css), so it never covers a button. Call before the first render.
 */
export function reserveHostBadge(): void {
  const present = document.querySelector('script[data-nf-variant="public"]') !== null;
  document.documentElement.classList.toggle("host-badge", present);
}
