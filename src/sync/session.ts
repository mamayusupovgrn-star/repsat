import { SUPABASE_URL } from "./config";

/**
 * Takes the saved sign-in out of this browser: the next student at a shared computer must not find it.
 * Apart from the Supabase library, so it works when that couldn't be loaded.
 */
export function forgetSession(): void {
  try {
    const prefix = `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`;
    for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
  } catch {
    // storage blocked: no sign-in was saved either
  }
}
