import { useEffect, useId, useRef, useState } from "react";
import { Trash2, Underline, X } from "lucide-react";
import type { HighlightColor } from "../../engine/highlight-engine";

export interface HighlightPopoverProps {
  mode: "create" | "edit";
  anchorRect: { top: number; left: number; bottom: number; right: number };
  initialColor: HighlightColor;
  initialNote: string;
  onSave: (color: HighlightColor, note: string) => void;
  onCancel: () => void;
  onDelete?: () => void;
}

const SWATCHES: Array<{
  color: HighlightColor;
  label: string;
  bg: string;
}> = [
  { color: "yellow", label: "Yellow highlight", bg: "var(--color-hl-yellow)" },
  { color: "blue", label: "Blue highlight", bg: "var(--color-hl-blue)" },
  { color: "pink", label: "Pink highlight", bg: "var(--color-hl-pink)" },
  { color: "underline", label: "Underline", bg: "var(--color-bg-surface)" },
];

export function HighlightPopover({
  mode,
  anchorRect,
  initialColor,
  initialNote,
  onSave,
  onCancel,
  onDelete,
}: HighlightPopoverProps) {
  const headingId = useId();
  const noteId = useId();
  const popoverRef = useRef<HTMLDivElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  const [color, setColor] = useState<HighlightColor>(initialColor);
  const [note, setNote] = useState(initialNote);

  useEffect(() => {
    setColor(initialColor);
    setNote(initialNote);
  }, [initialColor, initialNote, mode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      onCancelRef.current();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        onCancelRef.current();
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1024;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 768;
  const popoverWidth = Math.min(280, Math.max(200, viewportWidth - 32));
  const clampedLeft = Math.min(
    Math.max(16, anchorRect.left),
    Math.max(16, viewportWidth - popoverWidth - 16),
  );

  const estimatedHeight = 225;
  const preferredTop = anchorRect.bottom + 8;
  const clampedTop =
    preferredTop + estimatedHeight <= viewportHeight - 16
      ? preferredTop
      : Math.max(16, anchorRect.top - estimatedHeight - 8);

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-labelledby={headingId}
      style={{
        position: "fixed",
        top: clampedTop,
        left: clampedLeft,
        width: 280,
        maxWidth: "calc(100vw - 32px)",
        boxShadow: "0 8px 24px rgba(27, 34, 100, 0.14)",
      }}
      className="z-40 rounded-[8px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3
          id={headingId}
          className="text-[14px] font-bold text-[var(--color-brand-navy)]"
        >
          {mode === "create" ? "Highlight & Note" : "Edit Highlight"}
        </h3>
        <button
          type="button"
          aria-label="Cancel"
          onClick={onCancel}
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand-navy)]"
        >
          <X size={16} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      {/* Style Swatches */}
      <div className="mt-2.5 flex items-center gap-2.5">
        {SWATCHES.map((swatch) => {
          const isActive = color === swatch.color;
          return (
            <button
              key={swatch.color}
              type="button"
              aria-label={swatch.label}
              aria-pressed={isActive}
              onClick={() => setColor(swatch.color)}
              style={{ backgroundColor: swatch.bg }}
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 transition-colors ${
                isActive
                  ? "border-[var(--color-brand-primary)] ring-2 ring-[var(--color-brand-soft)]"
                  : "border-[var(--color-border-control)]"
              }`}
            >
              {swatch.color === "underline" && (
                <Underline
                  size={14}
                  strokeWidth={2}
                  className="text-[var(--color-brand-primary)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Note Input */}
      <div className="mt-3">
        <label htmlFor={noteId} className="sr-only">
          Highlight note
        </label>
        <input
          id={noteId}
          type="text"
          maxLength={240}
          value={note}
          placeholder="Add a short note (optional)"
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-2.5 py-2 text-[14px] font-normal text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]"
        />
      </div>

      {/* Actions */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        {mode === "edit" && onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-[6px] border border-[var(--color-error-text)] bg-[var(--color-error-bg)] px-2.5 py-1.5 text-[13px] font-medium text-[var(--color-error-text)] transition-opacity hover:opacity-90"
          >
            <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
            <span>Delete highlight</span>
          </button>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(color, note.trim().slice(0, 240))}
            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)]"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
