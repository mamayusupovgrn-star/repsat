import { AlertTriangle, X } from "lucide-react";

/** A damaged save in the browser was reset */
export function RecoveryNotice({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div role="status" aria-live="polite" className="a-notice">
      <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" className="shrink-0" />
      <span>We reset a corrupted browser save so Repset can continue normally.</span>
      <button type="button" aria-label="Dismiss recovery notice" onClick={onDismiss} className="a-notice-close">
        <X size={18} strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  );
}
