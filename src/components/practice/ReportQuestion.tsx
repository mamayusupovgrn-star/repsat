import { useState } from "react";
import { Flag } from "lucide-react";
import { FEEDBACK_FORM_URL } from "../../config/site";

/**
 * Opens the feedback form and copies the question's ID for pasting into it.
 * The form can't be prefilled, so the ID also stays on screen for typing in by hand.
 */
export function ReportQuestion({ questionId }: { questionId: string }) {
  const [copied, setCopied] = useState(false);

  function copyId() {
    navigator.clipboard?.writeText(`Question ${questionId}`).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  }

  return (
    <p className="a-report">
      <a href={FEEDBACK_FORM_URL} target="_blank" rel="noopener noreferrer" onClick={copyId}>
        <Flag size={14} strokeWidth={2} aria-hidden="true" />
        Report a problem with this question
      </a>
      <span className="a-report-id" aria-live="polite">
        {copied ? `ID ${questionId} copied. Paste it into the form.` : `ID ${questionId}`}
      </span>
    </p>
  );
}
