import { Flag } from "lucide-react";
import { feedbackPath } from "../../config/site";

/** Opens the feedback form in a new tab, so the question stays open, with the question's ID already filled in */
export function ReportQuestion({ questionId }: { questionId: string }) {
  return (
    <p className="a-report">
      <a href={feedbackPath(questionId)} target="_blank" rel="noopener noreferrer">
        <Flag size={14} strokeWidth={2} aria-hidden="true" />
        Report a problem with this question
      </a>
      <span className="a-report-id">ID {questionId}</span>
    </p>
  );
}
