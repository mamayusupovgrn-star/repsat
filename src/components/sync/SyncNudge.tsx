import { Link } from "react-router";
import { useSync } from "../../sync/useSync";

/** One quiet line after a finished set, for students whose progress lives only in this browser */
export function SyncNudge() {
  const { configured, signedIn } = useSync();
  if (!configured || signedIn) return null;
  return (
    <p className="a-sync-nudge">
      <Link to="/account">Sign in to keep this on all your devices</Link>
    </p>
  );
}
