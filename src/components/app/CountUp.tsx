import { useLayoutEffect, useRef } from "react";

const DURATION_MS = 1100;

/** A number that counts up to its value when it appears. With less motion asked for, it is simply there. */
export function CountUp({ value, decimals = 0, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = value.toFixed(decimals) + suffix;

  // Writes to the text itself, so sixty steps a second don't redraw the page around it
  useLayoutEffect(() => {
    const node = ref.current?.firstChild;
    if (!node || value === 0) return;
    if (typeof window.matchMedia !== "function" || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const start = performance.now();
    let frame = 0;
    const step = () => {
      const part = Math.min(1, (performance.now() - start) / DURATION_MS);
      node.nodeValue = part < 1 ? (value * (1 - (1 - part) ** 4)).toFixed(decimals) + suffix : text;
      if (part < 1) frame = requestAnimationFrame(step);
    };
    step();
    return () => {
      cancelAnimationFrame(frame);
      node.nodeValue = text;
    };
  }, [value, decimals, suffix, text]);

  return <span ref={ref}>{text}</span>;
}
