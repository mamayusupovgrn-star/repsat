import { useRef, useState } from "react";
import { ConfirmDialog } from "../exam/ConfirmDialog";
import { type Backup, createBackup, readBackup, restoreBackup } from "../../storage/backup";
import { toIsoDay } from "../../progress/dates";

export function BackupCard() {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [message, setMessage] = useState("");

  function download() {
    const url = URL.createObjectURL(new Blob([createBackup()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `repset-backup-${toIsoDay(new Date())}.json`;
    link.click();
    URL.revokeObjectURL(url);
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
        <p className="a-sub">
          Your progress lives only in this browser. Save a backup file to keep it safe or move it to another device.
        </p>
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
        body={`Everything saved in this browser will be replaced by the backup${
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
          // Every page reads storage when it mounts, so a reload shows the restored progress everywhere
          window.location.reload();
        }}
      />
    </section>
  );
}
