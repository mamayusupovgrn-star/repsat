import { useLayoutEffect, type ReactNode } from "react";
import { QUESTION_TITLE_ID } from "./QuestionStrip";
import type { PanelPlace } from "../tools/FloatingPanel";
import { useDivider } from "./useDivider";

export interface SplitPaneProps {
  /** Changes with the question, so each one opens at its top */
  id: string;
  /** The passage or the figure; without one the question has the page to itself */
  left?: ReactNode;
  leftLabel?: string;
  right: ReactNode;
  /** The open calculator and reference sheet, which the question moves out from under */
  beside?: Array<PanelPlace | null>;
}

/** As .a-test-pane > * in app.css */
const COLUMN = 720;
/** Less than this is no room at all: the panels then lie over the question and can be dragged */
const LEAST_ROOM = 400;
/** Two columns need this much; with less, the figure goes above its question */
const ROOM_FOR_TWO = 1000;

/** The widest part of the window that no panel covers, or null when the question can stay where it is */
function roomBeside(beside: Array<PanelPlace | null>, split: boolean) {
  const panels = beside.filter((panel) => panel !== null && "left" in panel).sort((a, b) => a.left - b.left);
  if (panels.length === 0) return null;
  const { windowWidth } = panels[0];
  const covered = panels.some(({ left, right }) => right > (windowWidth - COLUMN) / 2 && left < (windowWidth + COLUMN) / 2);
  if (!split && !covered) return null;

  let from = 0;
  let widest = { start: 0, end: 0 };
  for (const { left, right } of [...panels, { left: windowWidth, right: windowWidth }]) {
    if (left - from > widest.end - widest.start) widest = { start: from, end: left };
    from = Math.max(from, right);
  }
  const { start, end } = widest;
  if (end - start < LEAST_ROOM) return null;
  return { room: end - start, margin: { marginLeft: start || undefined, marginRight: windowWidth - end || undefined } };
}

/** The two halves of a question, with a divider that moves. Phones show one above the other. */
export function SplitPane({ id, left, leftLabel, right, beside = [] }: SplitPaneProps) {
  const { containerRef, leftPercent, dividerProps } = useDivider();
  const split = Boolean(left);
  const place = roomBeside(beside, split);
  const stacked = split && place !== null && place.room < ROOM_FOR_TWO;

  // Stacked, the two scroll together, and stay when the question changes
  useLayoutEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [id, containerRef]);

  return (
    <div
      ref={containerRef}
      className="a-test-body"
      data-split={split}
      data-stacked={stacked}
      style={{ ["--left" as string]: `${leftPercent}%`, ...place?.margin }}
    >
      {split && (
        <>
          <section key={`left-${id}`} className="a-test-pane" aria-label={leftLabel} tabIndex={0}>
            {left}
          </section>
          <div {...dividerProps} className="a-test-divider">
            <span aria-hidden="true" />
          </div>
        </>
      )}
      <section key={id} className="a-test-pane a-test-question" aria-labelledby={QUESTION_TITLE_ID} tabIndex={-1}>
        {right}
      </section>
    </div>
  );
}
