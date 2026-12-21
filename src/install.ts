import { useSyncExternalStore } from "react";

/** Chrome's install event; not in the DOM typings yet */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/** Starts at page load, because the browser can offer install before the app's sidebar mounts */
export function startInstallListener(): void {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** A function that opens the browser's install dialog, or null when the browser isn't offering install */
export function useInstallPrompt(): (() => void) | null {
  const event = useSyncExternalStore(subscribe, () => deferred, () => null);
  if (!event) return null;
  return () => {
    // The browser allows one prompt per event; it fires a fresh event if install becomes possible again
    deferred = null;
    notify();
    void event.prompt();
  };
}
