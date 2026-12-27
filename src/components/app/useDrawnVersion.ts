import { useLayoutEffect, useRef, useState } from "react";
import { loadPageQuestions } from "../../page-questions";

/** The pages that read the student's progress when they open. The others have nothing to read again. */
const SHOWS_PROGRESS = /^\/(app|practice|mistakes|progress|review\/[^/]+)?$/;

/** What a redraw would take away: an open dialog, an opened list, or anything a page marks with data-keep */
const IN_USE = '[role="dialog"], main details[open], main [data-keep]';
const FOCUSABLE = "main :is(a[href], button, summary, [tabindex='0'])";

const inUse = () => document.querySelector(IN_USE) !== null || document.activeElement?.matches("input, textarea, select") === true;
const nameOf = (element: Element) => `${element.tagName} ${element.getAttribute("aria-label") ?? element.textContent}`;

/**
 * The version of the progress the open page shows. When a sync brings in more, the page is drawn again with it:
 * not while the student is in the middle of something, and with the keyboard left where it was.
 */
export function useDrawnVersion(version: number, { pathname, search }: { pathname: string; search: string }): number {
  const [drawn, setDrawn] = useState({ version, pathname });
  const focused = useRef<string | null>(null);

  // A page that has just opened has read the newest progress already
  if (drawn.pathname !== pathname) setDrawn({ version, pathname });

  useLayoutEffect(() => {
    if (drawn.version === version || !SHOWS_PROGRESS.test(pathname)) return;
    let left = false;
    let timer = 0;
    const draw = () => {
      if (left) return;
      if (inUse()) {
        timer = window.setTimeout(draw, 1000);
        return;
      }
      const active = document.activeElement;
      focused.current = active?.matches(FOCUSABLE) ? nameOf(active) : null;
      setDrawn({ version, pathname });
    };
    // Once the text of any new questions is here. Offline the page stays as it is, and the next one reads the new values.
    const wait = loadPageQuestions({ pathname, search });
    if (wait) wait.then(draw, () => {});
    else draw();
    return () => {
      left = true;
      window.clearTimeout(timer);
    };
  }, [drawn.version, version, pathname, search]);

  useLayoutEffect(() => {
    const name = focused.current;
    focused.current = null;
    if (name === null) return;
    const again = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].find((element) => nameOf(element) === name);
    again?.focus({ preventScroll: true });
  }, [drawn]);

  return drawn.version;
}
