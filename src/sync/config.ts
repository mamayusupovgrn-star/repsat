// Kept apart from config/site.ts: that file is also read by the build script, where import.meta.env doesn't exist.

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "";
/** The publishable key: safe in the browser, it only grants what the database rules allow */
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

/** Without both settings the app has no accounts at all, and shows no sign-in anywhere */
export const SYNC_CONFIGURED = SUPABASE_URL !== "" && SUPABASE_KEY !== "";

/** Off until an email service is connected: the built-in sender allows only a few emails an hour */
export const EMAIL_SIGN_IN = import.meta.env.VITE_AUTH_EMAIL === "1";
