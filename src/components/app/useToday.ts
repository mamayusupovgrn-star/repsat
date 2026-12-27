import { useSyncExternalStore } from "react";
import { toIsoDay } from "../../progress/dates";

/** Looks at the date every minute, and at once when the page is looked at again: a phone stops timers in between */
function subscribe(check: () => void): () => void {
  const id = window.setInterval(check, 60_000);
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("focus", check);
  };
}

const today = () => toIsoDay(new Date());

/** The local day, also after midnight on a page left open */
export function useToday(): string {
  return useSyncExternalStore(subscribe, today, today);
}
