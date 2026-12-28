import { Link } from "react-router";
import { useSync } from "../../sync/useSync";

/** One quiet line for students whose progress lives only in this browser */
export function SyncNudge({ keep = "this" }: { keep?: string }) {
  const { configured, signedIn } = useSync();
  if (!configured || signedIn) return null;
  return (
    <p className="a-sync-nudge">
      <Link to="/account">Sign in to keep {keep} on all your devices</Link>
    </p>
  );
}
