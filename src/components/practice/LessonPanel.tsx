import { useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { Link } from "react-router";
import { LESSONS } from "../../data/lessons";
import { MathText } from "../exam/MathText";
import { DOCK_BELOW } from "../tools/FloatingPanel";
import { LessonText } from "./LessonText";

const onResize = (change: () => void) => {
  window.addEventListener("resize", change);
  return () => window.removeEventListener("resize", change);
};

/** The right half of a wide window, which the question moves out of. Null where the lesson covers the question. */
export function useLessonPlace() {
  const windowWidth = useSyncExternalStore(onResize, () => window.innerWidth);
  return windowWidth < DOCK_BELOW ? null : { left: windowWidth / 2, right: windowWidth, windowWidth };
}

/** A skill's lesson, opened from the practice screen: beside the question, or over it on a phone */
export function LessonPanel({ slug, beside, onClose }: { slug: string; beside: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Closing it here gives the keyboard back to the button that opened it
  useLayoutEffect(() => {
    const dialog = ref.current!;
    if (beside) dialog.show();
    else dialog.showModal();
    dialog.focus();
    return () => dialog.close();
  }, [beside]);

  // Over the question, the browser closes it on Escape by itself
  useEffect(() => {
    if (!beside) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"], .q-list')) return;
      event.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [beside, onClose]);

  return (
    <dialog
      ref={ref}
      id="practice-lesson"
      role="dialog"
      className="a-lesson-panel"
      aria-modal={beside ? undefined : true}
      aria-labelledby={titleId}
      tabIndex={-1}
      // Said a moment late: by then it may be open again, in the other way
      onClose={() => !ref.current?.open && onClose()}
      onClick={(event) => event.target === event.currentTarget && !beside && onClose()}
    >
      <div>
        <header>
          <h2 id={titleId}>How to solve these</h2>
          <button type="button" className="a-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <p className="a-lesson-ask">
          <MathText text={LESSONS[slug].ask} />
        </p>
        <LessonText lesson={LESSONS[slug]} heading="h3" />
        <Link to={`/lessons/${slug}`} className="a-link">
          Open this lesson on its own page
        </Link>
      </div>
    </dialog>
  );
}
