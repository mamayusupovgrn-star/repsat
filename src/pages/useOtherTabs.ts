import { useEffect, useLayoutEffect, useRef } from "react";
import type { ActiveRunState } from "../storage/storage-schema";
import { activeRunFromAnotherTab } from "../storage/storage-service";

/**
 * Watches for the same test open in another tab. Each tab saves the whole run, so one that did not hear of the
 * other's answers would wipe them out with its next save.
 */
export function useOtherTabs({
  runId,
  onSaved,
  onGone,
}: {
  runId: string;
  /** The other tab saved this run: this one takes its answers */
  onSaved: (run: ActiveRunState) => void;
  /** It was handed in or discarded there, or another test took its place */
  onGone: () => void;
}) {
  const handlers = useRef({ onSaved, onGone });
  useLayoutEffect(() => {
    handlers.current = { onSaved, onGone };
  });

  useEffect(() => {
    const check = () => {
      const run = activeRunFromAnotherTab();
      if (run === undefined) return;
      if (run?.runId === runId) handlers.current.onSaved(run);
      else handlers.current.onGone();
    };
    // A tab that was asleep misses the browser's message, so it also looks when it comes back
    const onVisible = () => {
      if (document.visibilityState !== "hidden") check();
    };
    window.addEventListener("storage", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("storage", check);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [runId]);
}
