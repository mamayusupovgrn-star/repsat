import { useEffect, useRef, useState } from "react";
import {
  MATH_DURATION_SECONDS,
  RW_DURATION_SECONDS,
  formatSecondsMMSS,
} from "../../engine/timer-engine";

function ClockFigure({ seconds }: { seconds: number }) {
  const text = formatSecondsMMSS(seconds);
  return (
    <span className="h-display h-specimen-figure" aria-hidden="true">
      {text.split("").map((char, index) =>
        char === ":" ? (
          <span key={index} className="h-colon">
            :
          </span>
        ) : (
          <span key={index} className="h-digit">
            {char}
          </span>
        ),
      )}
    </span>
  );
}

/**
 * Two module clocks set as giant specimens on the yellow field. While the
 * section is on screen they count down in real seconds, the way the exam does.
 */
export function TimingShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const node = sectionRef.current;
    if (
      !node ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let intervalId: number | null = null;
    const stop = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && intervalId === null) {
          intervalId = window.setInterval(() => {
            setElapsed((prev) => (prev + 1) % RW_DURATION_SECONDS);
          }, 1000);
        } else if (!entry.isIntersecting) {
          stop();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      stop();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="timing-heading"
      className="h-timing"
    >
      <div className="h-grid h-wrap h-timing-top">
        <h2 id="timing-heading" className="h-head" data-reveal>
          Timed like test day
        </h2>
        <p
          className="h-body"
          data-reveal
          style={{ "--i": 1 } as React.CSSProperties}
        >
          The clock counts down to a fixed deadline, so closing the tab
          doesn&rsquo;t pause it. Hide it if it distracts you; with five
          minutes left it comes back by itself and stays. When time runs out,
          your answers are submitted for you.
        </p>
      </div>

      <div className="h-grid h-wrap h-specimens">
        <div className="h-specimen" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          <ClockFigure seconds={RW_DURATION_SECONDS - elapsed} />
          <p className="h-body h-specimen-caption">
            <strong>Reading &amp; Writing</strong>: 27 questions in 32 minutes,
            about 71 seconds each.
          </p>
        </div>
        <div className="h-specimen" data-reveal style={{ "--i": 3 } as React.CSSProperties}>
          <ClockFigure seconds={MATH_DURATION_SECONDS - elapsed} />
          <p className="h-body h-specimen-caption">
            <strong>Math</strong>: 22 questions in 35 minutes, about 95 seconds
            each.
          </p>
        </div>
      </div>
    </section>
  );
}
