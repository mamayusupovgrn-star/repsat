import { useEffect, useRef, useState } from "react";
import { StickyNote } from "lucide-react";
import type { QuestionAsset } from "../../data/schemas/question-schema";
import {
  type HighlightColor,
  type HighlightRecord,
  splitSegmentsByParagraph,
} from "../../engine/highlight-engine";
import { HighlightPopover } from "../tools/HighlightPopover";
import { MathText } from "./MathText";

export interface PassagePaneProps {
  questionId: string;
  passage?: string;
  assets?: QuestionAsset[];
  enableHighlights?: boolean;
  highlights?: HighlightRecord[];
  disabled?: boolean;
  onAddHighlight?: (
    incoming: Omit<HighlightRecord, "id"> & { id?: string },
  ) => void;
  onUpdateHighlight?: (
    id: string,
    patch: { color?: HighlightColor; note?: string },
  ) => void;
  onDeleteHighlight?: (id: string) => void;
}

type PopoverState =
  | {
      mode: "create";
      startOffset: number;
      endOffset: number;
      anchorRect: { top: number; left: number; bottom: number; right: number };
    }
  | {
      mode: "edit";
      highlight: HighlightRecord;
      anchorRect: { top: number; left: number; bottom: number; right: number };
    };

function getCanonicalOffsetFromPoint(
  root: HTMLElement,
  node: Node,
  offset: number,
): number | null {
  if (!root.contains(node)) return null;

  const targetEl =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as Element)
      : node.parentElement;
  let paraEl = targetEl?.closest<HTMLElement>("[data-para-start]") ?? null;

  if (!paraEl && node === root) {
    const paras = root.querySelectorAll<HTMLElement>("[data-para-start]");
    if (paras.length === 0) return null;
    if (offset >= root.childNodes.length) {
      const lastPara = paras[paras.length - 1];
      const lastStart = Number(lastPara.dataset.paraStart);
      return Number.isFinite(lastStart)
        ? lastStart + (lastPara.textContent?.length ?? 0)
        : null;
    }
    const candidate = root.childNodes[offset];
    if (candidate instanceof HTMLElement && candidate.dataset.paraStart) {
      paraEl = candidate;
      const start = Number(paraEl.dataset.paraStart);
      return Number.isFinite(start) ? start : null;
    }
  }

  if (!paraEl || !root.contains(paraEl)) return null;
  const paraStart = Number(paraEl.dataset.paraStart);
  if (!Number.isFinite(paraStart)) return null;

  const preRange = document.createRange();
  preRange.setStart(paraEl, 0);
  preRange.setEnd(node, offset);
  return paraStart + preRange.toString().length;
}

function getHighlightStyle(record: HighlightRecord): React.CSSProperties {
  const base: React.CSSProperties = {
    cursor: "pointer",
    borderRadius: 2,
    padding: "0 1px",
  };

  if (record.color === "yellow") {
    base.backgroundColor = "var(--color-hl-yellow)";
    base.color = "var(--color-text-primary)";
  } else if (record.color === "blue") {
    base.backgroundColor = "var(--color-hl-blue)";
    base.color = "var(--color-text-primary)";
  } else if (record.color === "pink") {
    base.backgroundColor = "var(--color-hl-pink)";
    base.color = "var(--color-text-primary)";
  } else if (record.color === "underline") {
    base.backgroundColor = "transparent";
    base.color = "inherit";
    base.textDecoration = "underline";
    base.textDecorationThickness = "2px";
    base.textDecorationColor = "var(--color-brand-primary)";
    base.textUnderlineOffset = "3px";
  }

  if (record.note.length > 0 && record.color !== "underline") {
    base.borderBottom = "2px dotted #1B2264";
  }

  return base;
}

function getHighlightAriaLabel(record: HighlightRecord): string {
  const colorLabel =
    record.color === "underline"
      ? "Underlined text"
      : `${record.color.charAt(0).toUpperCase()}${record.color.slice(1)} highlight`;
  return record.note.length > 0
    ? `${colorLabel} with note: ${record.note}`
    : colorLabel;
}

export function PassagePane({
  questionId,
  passage,
  assets,
  enableHighlights = false,
  highlights = [],
  disabled = false,
  onAddHighlight,
  onUpdateHighlight,
  onDeleteHighlight,
}: PassagePaneProps) {
  const passageTextRef = useRef<HTMLDivElement>(null);
  const [popover, setPopover] = useState<PopoverState | null>(null);

  useEffect(() => {
    setPopover(null);
  }, [questionId, disabled]);

  const handlePassageMouseUp = () => {
    if (!enableHighlights || disabled || !passage || !passageTextRef.current) {
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      return;
    }

    const range = selection.getRangeAt(0);
    const startOffset = getCanonicalOffsetFromPoint(
      passageTextRef.current,
      range.startContainer,
      range.startOffset,
    );
    const endOffset = getCanonicalOffsetFromPoint(
      passageTextRef.current,
      range.endContainer,
      range.endOffset,
    );

    if (
      startOffset === null ||
      endOffset === null ||
      endOffset <= startOffset
    ) {
      return;
    }

    const selectedText = passage.slice(startOffset, endOffset);
    if (selectedText.trim().length === 0) {
      return;
    }

    const rawRect =
      typeof range.getBoundingClientRect === "function"
        ? range.getBoundingClientRect()
        : passageTextRef.current.getBoundingClientRect();

    const fallbackRect = passageTextRef.current.getBoundingClientRect();
    const anchorRect =
      rawRect.width === 0 && rawRect.height === 0
        ? {
            top: fallbackRect.top + 40,
            left: fallbackRect.left + 24,
            bottom: fallbackRect.top + 60,
            right: fallbackRect.left + 180,
          }
        : {
            top: rawRect.top,
            left: rawRect.left,
            bottom: rawRect.bottom,
            right: rawRect.right,
          };

    setPopover({
      mode: "create",
      startOffset,
      endOffset,
      anchorRect,
    });
  };

  const openEditPopover = (
    record: HighlightRecord,
    targetEl: HTMLElement,
  ) => {
    if (!enableHighlights || disabled) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed) {
      return;
    }

    const rect = targetEl.getBoundingClientRect();
    setPopover({
      mode: "edit",
      highlight: record,
      anchorRect: {
        top: rect.top,
        left: rect.left,
        bottom: rect.bottom,
        right: rect.right,
      },
    });
  };

  const paragraphSegments =
    enableHighlights && passage
      ? splitSegmentsByParagraph(passage, highlights)
      : [];

  const plainParagraphs =
    !enableHighlights && passage
      ? passage.split("\n\n").filter((p) => p.length > 0)
      : [];

  return (
    <div className="space-y-5">
      {enableHighlights && paragraphSegments.length > 0 && (
        <div
          ref={passageTextRef}
          onMouseUp={handlePassageMouseUp}
          className="space-y-4"
        >
          {paragraphSegments.map((segments, pIdx) => {
            const paraStart = segments[0]?.startOffset ?? 0;
            return (
              <p
                key={`${questionId}-p-${pIdx}`}
                data-para-start={paraStart}
                className="font-[var(--font-reading)] text-[1.0625rem] font-normal leading-[1.7] text-[var(--color-text-primary)]"
              >
                {segments.map((seg) => {
                  const key = `${seg.startOffset}-${seg.endOffset}`;
                  const innerContent = seg.text.includes("$") ? (
                    <MathText text={seg.text} />
                  ) : (
                    seg.text
                  );

                  if (!seg.highlight) {
                    return <span key={key}>{innerContent}</span>;
                  }

                  const hl = seg.highlight;
                  const sharedProps = {
                    role: "button" as const,
                    tabIndex: disabled ? -1 : 0,
                    "aria-label": getHighlightAriaLabel(hl),
                    title: hl.note || undefined,
                    style: getHighlightStyle(hl),
                    onClick: (e: React.MouseEvent<HTMLElement>) => {
                      e.stopPropagation();
                      openEditPopover(hl, e.currentTarget);
                    },
                    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openEditPopover(hl, e.currentTarget);
                      }
                    },
                  };

                  if (hl.color === "underline") {
                    return (
                      <span key={key} {...sharedProps}>
                        {innerContent}
                        {hl.note.length > 0 && (
                          <StickyNote
                            size={14}
                            strokeWidth={2}
                            className="ml-0.5 inline-block align-baseline text-[var(--color-brand-navy)]"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                    );
                  }

                  return (
                    <mark key={key} {...sharedProps}>
                      {innerContent}
                      {hl.note.length > 0 && (
                        <StickyNote
                          size={14}
                          strokeWidth={2}
                          className="ml-0.5 inline-block align-baseline text-[var(--color-brand-navy)]"
                          aria-hidden="true"
                        />
                      )}
                    </mark>
                  );
                })}
              </p>
            );
          })}
        </div>
      )}

      {!enableHighlights && plainParagraphs.length > 0 && (
        <div className="space-y-4">
          {plainParagraphs.map((paragraph, idx) => (
            <p
              key={idx}
              className="font-[var(--font-reading)] text-[1.0625rem] font-normal leading-[1.7] text-[var(--color-text-primary)]"
            >
              <MathText text={paragraph} />
            </p>
          ))}
        </div>
      )}

      {assets &&
        assets.length > 0 &&
        assets.map((asset) => {
          if (asset.kind === "table" && asset.tableData) {
            return (
              <div key={asset.id} className="w-full overflow-x-auto">
                <table className="w-full border-collapse">
                  <caption className="mb-2 text-left text-[14px] font-medium text-[var(--color-brand-navy)]">
                    {asset.tableData.caption}
                  </caption>
                  <thead>
                    <tr className="bg-[var(--color-brand-soft)]">
                      {asset.tableData.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          scope="col"
                          className="border border-[var(--color-border-subtle)] px-3 py-2 text-left text-[14px] font-bold text-[var(--color-brand-navy)]"
                        >
                          <MathText text={header} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {asset.tableData.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="bg-[var(--color-bg-surface)]"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className="border border-[var(--color-border-subtle)] px-3 py-2 text-[14px] font-normal text-[var(--color-text-primary)]"
                          >
                            <MathText text={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }

          if (asset.kind === "svg" && asset.svgMarkup) {
            return (
              <figure
                key={asset.id}
                className="rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-4"
              >
                <div
                  role="img"
                  aria-label={asset.altText}
                  className="flex justify-center overflow-x-auto [&_svg]:h-auto [&_svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: asset.svgMarkup }}
                />
                <figcaption className="mt-2 text-center text-[13px] font-medium text-[var(--color-text-secondary)]">
                  {asset.title}
                </figcaption>
              </figure>
            );
          }

          return null;
        })}

      {enableHighlights && popover && !disabled && (
        <HighlightPopover
          mode={popover.mode}
          anchorRect={popover.anchorRect}
          initialColor={
            popover.mode === "edit" ? popover.highlight.color : "yellow"
          }
          initialNote={popover.mode === "edit" ? popover.highlight.note : ""}
          onCancel={() => setPopover(null)}
          onSave={(color, note) => {
            if (popover.mode === "create") {
              onAddHighlight?.({
                questionId,
                startOffset: popover.startOffset,
                endOffset: popover.endOffset,
                color,
                note,
              });
              window.getSelection()?.removeAllRanges();
            } else {
              onUpdateHighlight?.(popover.highlight.id, { color, note });
            }
            setPopover(null);
          }}
          onDelete={
            popover.mode === "edit"
              ? () => {
                  onDeleteHighlight?.(popover.highlight.id);
                  setPopover(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
