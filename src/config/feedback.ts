// Kept apart from config/site.ts: that file is also read by the build script, where import.meta.env doesn't exist.
// Settings of their own, not the account ones (sync/config.ts): the form works on a build with no sign-in.

/** The feedback table's address. It takes new rows and nothing else (supabase/migrations) */
export const FEEDBACK_URL = import.meta.env.VITE_FEEDBACK_URL ?? "";
/** The publishable key: safe in the browser, it only grants what the database rules allow */
export const FEEDBACK_KEY = import.meta.env.VITE_FEEDBACK_KEY ?? "";
