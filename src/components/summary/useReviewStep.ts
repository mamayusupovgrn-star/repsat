import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";

/**
 * The answer review as a step of its own in the browser's history, so the phone's Back button closes it
 * and stays on the results. The address does not change.
 */
export function useReviewStep<T>() {
  const { pathname, search, hash, state } = useLocation();
  const navigate = useNavigate();
  // New for every results screen: a step left over from an earlier one opens nothing
  const [id] = useState(() => `${Date.now()}-${Math.random()}`);
  const [wanted, setWanted] = useState<T | null>(null);
  const isOpen = wanted !== null && state?.review === id;

  const scrollTop = useRef(0);
  const wasOpen = useRef(false);
  const closing = useRef(false);

  const open = (review: T) => {
    scrollTop.current = window.scrollY;
    setWanted(review);
    navigate({ pathname, search, hash }, { state: { ...state, review: id }, preventScrollReset: true });
  };

  const close = () => {
    // Going back takes a moment: a second press must not leave the results too
    if (closing.current) return;
    closing.current = true;
    navigate(-1);
  };

  // The router opens a page at its top; the results come back where they were left
  useLayoutEffect(() => {
    if (wasOpen.current && !isOpen) window.scrollTo({ top: scrollTop.current, behavior: "instant" });
    wasOpen.current = isOpen;
    closing.current = false;
  }, [isOpen]);

  return { review: isOpen ? wanted : null, open, close };
}
