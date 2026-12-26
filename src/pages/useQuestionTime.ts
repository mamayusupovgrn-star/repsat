import { useEffect, useLayoutEffect, useRef } from "react";

export type QuestionSeconds = Record<string, number>;

/**
 * How long each question of a run has been on the screen. Refs, not state: nothing is drawn from it during the
 * test. `saved` is undefined for a run begun before times were measured, which then stays without them.
 */
export function useQuestionTime({
  runId,
  questionId,
  deadline,
  saved,
  onLeave,
}: {
  runId: string;
  /** The question on the screen, or null on any other screen */
  questionId: string | null;
  deadline: number | null;
  saved: QuestionSeconds | undefined;
  /** The page is hidden, closed or left: the last moment to save */
  onLeave: () => void;
}) {
  const times = useRef(saved);
  const open = useRef<{ id: string; since: number } | null>(null);
  const deadlineRef = useRef(deadline);
  const onLeaveRef = useRef(onLeave);
  useLayoutEffect(() => {
    deadlineRef.current = deadline;
    onLeaveRef.current = onLeave;
  });

  /** Seconds per question up to now */
  const read = (): QuestionSeconds | undefined => {
    const on = open.current;
    if (on && times.current) {
      // A computer that slept past the end of a timed module wakes up long after it
      const now = Math.min(Date.now(), deadlineRef.current ?? Infinity);
      times.current = {
        ...times.current,
        [on.id]: (times.current[on.id] ?? 0) + Math.max(0, now - on.since) / 1000,
      };
      on.since = now;
    }
    return times.current;
  };
  const readRef = useRef(read);

  useLayoutEffect(() => {
    const start = () => {
      open.current = questionId && document.visibilityState !== "hidden" ? { id: questionId, since: Date.now() } : null;
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        onLeaveRef.current();
        open.current = null;
      } else if (!open.current) start();
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      readRef.current();
      open.current = null;
    };
  }, [runId, questionId]);

  useEffect(() => {
    const leave = () => onLeaveRef.current();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);

  /** Takes in the time spent in another tab, which counted on from what this one had saved */
  const adopt = (other: QuestionSeconds | undefined) => {
    const mine = read();
    if (!mine || !other) return;
    const merged = { ...mine };
    for (const [id, seconds] of Object.entries(other)) merged[id] = Math.max(seconds, mine[id] ?? 0);
    times.current = merged;
  };

  return { read, adopt };
}
