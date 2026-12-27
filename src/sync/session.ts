import { SUPABASE_URL } from "./config";

const sessionKey = () => `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`;

/** True for the saved sign-in itself, not the notes the library keeps beside it */
export const isSessionKey = (key: string | null): boolean => key !== null && key === sessionKey();

/**
 * Takes the saved sign-in out of this browser: the next student at a shared computer must not find it.
 * Apart from the Supabase library, so it works when that couldn't be loaded.
 */
export function forgetSession(): void {
  try {
    const prefix = sessionKey();
    for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
  } catch {
    // storage blocked: no sign-in was saved either
  }
}
