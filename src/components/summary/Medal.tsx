import { useEffect, useRef } from "react";
import { BrandMark } from "../app/BrandMark";

/** How thick the coin is, as a stack of thin discs */
const EDGE = Array.from({ length: 13 }, (_, i) => i - 6);
const ARRIVE_MS = 2700;
const SETTLE_MS = 1300;

const canMove = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

/** A coin for a top score. It spins in once, then it can be dragged round or pressed; the score always ends in front. */
export function Medal({ face, perfect, arrive }: { face: string; perfect: boolean; arrive: boolean }) {
  const coin = useRef<HTMLSpanElement>(null);
  const spin = useRef({ angle: 0, speed: 0, x: 0, travelled: 0, held: false, frame: 0 });

  const turnTo = (angle: number) => {
    spin.current.angle = angle;
    const style = coin.current?.style;
    if (!style) return;
    style.setProperty("--turn", `${angle}deg`);
    // The band of light crosses once each half turn
    const half = ((((angle + 90) % 180) + 180) % 180) - 90;
    style.setProperty("--shine", `${half * 3.2 + 74}px`);
  };

  const glideTo = (goal: number, ms: number, power: number) => {
    const from = spin.current.angle;
    const start = performance.now();
    cancelAnimationFrame(spin.current.frame);
    const step = () => {
      const part = Math.min(1, (performance.now() - start) / ms);
      turnTo(goal + (from - goal) * (1 - part) ** power);
      if (part < 1) spin.current.frame = requestAnimationFrame(step);
    };
    step();
  };

  useEffect(() => {
    const state = spin.current;
    if (arrive && canMove()) {
      turnTo(-1080);
      glideTo(0, ARRIVE_MS, 3);
    } else turnTo(0);
    return () => cancelAnimationFrame(state.frame);
    // Arrives once, when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <button
      type="button"
      className="r-medal"
      aria-label="Spin the medal"
      data-perfect={perfect}
      data-arrive={arrive}
      onPointerDown={(event) => {
        cancelAnimationFrame(spin.current.frame);
        event.currentTarget.setPointerCapture?.(event.pointerId);
        Object.assign(spin.current, { held: true, x: event.clientX, speed: 0, travelled: 0 });
      }}
      onPointerMove={(event) => {
        const state = spin.current;
        if (!state.held) return;
        state.speed = (event.clientX - state.x) * 0.8;
        state.travelled += Math.abs(event.clientX - state.x);
        state.x = event.clientX;
        turnTo(state.angle + state.speed);
      }}
      onPointerUp={() => {
        const state = spin.current;
        state.held = false;
        // A drag ends on the nearest whole turn; a plain press is the click below
        if (state.travelled > 4) glideTo(Math.round((state.angle + state.speed * 14) / 360) * 360, SETTLE_MS, 4);
      }}
      onPointerCancel={() => {
        spin.current.held = false;
        glideTo(Math.round(spin.current.angle / 360) * 360, SETTLE_MS, 4);
      }}
      onClick={() => {
        if (spin.current.travelled > 4) {
          spin.current.travelled = 0;
          return;
        }
        const next = Math.round(spin.current.angle / 360) * 360 + 360;
        if (canMove()) glideTo(next, 1600, 3);
      }}
    >
      <span ref={coin} className="r-coin" aria-hidden="true">
        {EDGE.map((z) => (
          <i key={z} style={{ transform: `translateZ(${z}px)` }} />
        ))}
        <span className="r-face">
          <b data-long={face.length > 3}>{face}</b>
          <u />
        </span>
        <span className="r-face r-face-back">
          <BrandMark size={86} />
          <u />
        </span>
      </span>
    </button>
  );
}
