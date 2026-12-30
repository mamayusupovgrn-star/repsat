import { useSyncExternalStore } from "react";

/** The width under which the app has its phone layout (the tab bar at the bottom, in app.css) */
const PHONE = "(max-width: 760px)";

const screen = () => (typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(PHONE) : null);

function watch(changed: () => void) {
  const query = screen();
  query?.addEventListener?.("change", changed);
  return () => query?.removeEventListener?.("change", changed);
}

/** True on a screen as narrow as a phone's. False in a page drawn at build time, which no screen has seen yet. */
export const usePhone = (): boolean => useSyncExternalStore(watch, () => screen()?.matches ?? false, () => false);
