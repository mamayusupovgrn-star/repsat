import { SUPABASE_KEY, SUPABASE_URL, SYNC_CONFIGURED } from "../sync/config";

/**
 * Where the count of right and wrong answers goes: a database function that adds to a question's totals and does
 * nothing else (supabase/migrations). Empty unless the build asks for it, so that trying the site out on a computer
 * or a test copy doesn't count.
 */
export const COUNT_URL = SYNC_CONFIGURED && import.meta.env.VITE_COUNT_ANSWERS === "1" ? `${SUPABASE_URL}/rest/v1/rpc/count_answers` : "";
export const COUNT_KEY = SUPABASE_KEY;
