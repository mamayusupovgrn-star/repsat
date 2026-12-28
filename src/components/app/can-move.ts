/** False for someone who asks for less motion, and where that can't be told */
export const canMove = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
