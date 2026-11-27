import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import type { QuestionAsset } from "../../data/schemas/question-schema";

export interface DiagramZoomModalProps {
  asset: QuestionAsset | null;
  returnFocusTo?: HTMLElement | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DiagramZoomModal({
  asset,
  returnFocusTo,
  onClose,
}: DiagramZoomModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const returnFocusRef = useRef(returnFocusTo);

  onCloseRef.current = onClose;
  returnFocusRef.current = returnFocusTo;

  const isOpen = Boolean(asset && asset.svgMarkup);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      returnFocusRef.current ?? (document.activeElement as HTMLElement | null);

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      const target =
        returnFocusRef.current && returnFocusRef.current.isConnected
          ? returnFocusRef.current
          : previousFocusRef.current;
      if (target && target.isConnected) {
        target.focus();
      }
    };
  }, [isOpen]);

  if (!asset || !asset.svgMarkup) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(27,34,100,0.5)] p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[88vh] w-[calc(100%-32px)] max-w-[900px] flex-col rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-5 shadow-lg focus:outline-none"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2
            id={titleId}
            className="text-[18px] font-bold leading-snug text-[var(--color-brand-navy)]"
          >
            {asset.title}
          </h2>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)]"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <div
          role="img"
          aria-label={asset.altText}
          className="flex flex-1 items-center justify-center overflow-auto rounded-[6px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)] p-4 [&_svg]:h-auto [&_svg]:w-full [&_svg]:max-w-[680px]"
          dangerouslySetInnerHTML={{ __html: asset.svgMarkup }}
        />

        <p className="mt-2.5 text-[13px] leading-[1.4] text-[var(--color-text-secondary)]">
          {asset.altText}
        </p>
      </div>
    </div>
  );
}
