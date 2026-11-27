import { useEffect, useId, useRef } from "react";

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  confirmVariant?: "primary" | "destructive";
  onCancel: () => void;
  onConfirm: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function ConfirmDialog({
  isOpen,
  title,
  body,
  cancelLabel,
  confirmLabel,
  confirmVariant = "primary",
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancelRef.current();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const confirmClasses =
    confirmVariant === "destructive"
      ? "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-error-text)] px-4 py-2 text-[14px] font-medium text-white transition-opacity hover:opacity-90 md:min-h-[40px]"
      : "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] bg-[var(--color-brand-primary)] px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-[var(--color-brand-primary-hover)] md:min-h-[40px]";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(27, 34, 100, 0.45)" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="w-[calc(100%-32px)] max-w-[440px] rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] p-6 shadow-lg"
      >
        <h2
          id={titleId}
          className="text-[18px] font-bold leading-[1.3] text-[var(--color-brand-navy)]"
        >
          {title}
        </h2>

        <p
          id={bodyId}
          className="mt-3 text-[15px] font-normal leading-[1.6] text-[var(--color-text-primary)]"
        >
          {body}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-[6px] border border-[var(--color-border-control)] bg-[var(--color-bg-surface)] px-3.5 py-2 text-[14px] font-medium text-[var(--color-brand-navy)] transition-colors hover:bg-[var(--color-brand-soft)] md:min-h-[40px]"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className={confirmClasses}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
