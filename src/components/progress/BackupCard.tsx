import { useRef, useState } from "react";
import { Link } from "react-router";
import { ConfirmDialog } from "../exam/ConfirmDialog";
import { type Backup, downloadBackup, readBackup, restoreBackup } from "../../storage/backup";
import { SYNC_KEYS } from "../../sync/keys";
import { forceKeys } from "../../sync/runtime";
import { savedToAccount, syncStatusLine } from "../../sync/status";
import { useSync } from "../../sync/useSync";

export function BackupCard() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState("");
  const sync = useSync();

  function download() {
    downloadBackup();
    setMessage("Backup saved to your downloads.");
  }

  async function pick(file: File | undefined) {
    if (!file) return;
    const result = readBackup(await file.text());
    if (fileInput.current) fileInput.current.value = "";
    if (result.ok) {
      setMessage("");
      setPending(result.backup);
    } else {
      setMessage(result.error);
    }
  }

  const savedOn = pending ? new Date(pending.exportedAt) : null;

  return (
    <section className="a-card a-backup" aria-labelledby="backup-heading">
      <div>
        <h2 id="backup-heading" className="a-h2">
          Your data
        </h2>
        {sync.signedIn ? (
          <p className="a-sub">
            Your progress is saved to your account. <span role="status">{syncStatusLine(sync)}</span> ·{" "}
            <Link to="/account">Account</Link>
          </p>
        ) : sync.configured ? (
          <p className="a-sub">
            Your progress lives only in this browser. <Link to="/account">Sign in</Link> to keep it on every device, or save a backup
            file.
          </p>
        ) : (
          <p className="a-sub">
            Your progress lives only in this browser. Save a backup file to keep it safe or move it to another device.
          </p>
        )}
      </div>
      <div className="a-backup-actions">
        <button type="button" className="a-btn a-btn-primary" onClick={download}>
          Download backup
        </button>
        <button type="button" className="a-btn a-btn-ghost" onClick={() => fileInput.current?.click()}>
          Restore from file
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="Backup file"
          onChange={(event) => void pick(event.target.files?.[0])}
        />
      </div>
      <p className="a-backup-note" role="status">
        {message}
      </p>

      <ConfirmDialog
        isOpen={pending !== null}
        title="Replace your progress with this backup?"
        body={`Everything ${savedToAccount(sync) ? "in your account, on every device," : "saved in this browser"} will be replaced by the backup${
          savedOn && !Number.isNaN(savedOn.getTime())
            ? ` from ${savedOn.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}`
            : ""
        }. This can't be undone.`}
        cancelLabel="Cancel"
        confirmLabel="Replace progress"
        confirmVariant="destructive"
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) restoreBackup(pending);
          // Signed in: the backup also replaces the account's copy, whatever it holds (a no-op when signed out)
          forceKeys(SYNC_KEYS);
          // Every page reads storage when it mounts, so a reload shows the restored progress everywhere
          window.location.reload();
        }}
      />
    </section>
  );
}
