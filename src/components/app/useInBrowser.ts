import { useSyncExternalStore } from "react";

const nothing = () => () => {};

/**
 * False in a page drawn at build time, and in the browser until the app has taken that page over. What only the
 * student's browser knows waits for it: the page would not match what the build drew.
 */
export const useInBrowser = (): boolean => useSyncExternalStore(nothing, () => true, () => false);
