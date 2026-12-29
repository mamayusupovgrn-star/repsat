// The only file that imports the Supabase library. Reach it through import("./client") so the
// library is downloaded only by students who sign in.
import { createClient, isAuthRetryableFetchError, isAuthSessionMissingError } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";
import { type RemoteStore, toRemoteDoc } from "./engine";
import { forgetSession } from "./session";

export interface Backend {
  /** The signed-in student, or null. Throws when that can't be known (offline). */
  getUser(): Promise<Account | null>;
  /** Leaves the page for Google, which sends the student back to redirectTo */
  signInWithGoogle(redirectTo: string): Promise<void>;
  sendEmailCode(email: string): Promise<void>;
  verifyEmailCode(email: string, code: string): Promise<void>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
  remote(userId: string): RemoteStore;
}

const UNIQUE_VIOLATION = "23505";
/** How long signing out waits for the library, which can hold on for half a minute without a connection */
const SIGN_OUT_MS = 5_000;


/** Who is signed in. The name is the one Google sent with the sign-in: the Account page shows it to the student. */
export type Account = { id: string; email: string; name?: string };

function account(user: { id: string; email?: string; user_metadata?: Record<string, unknown> }): Account {
  const given = user.user_metadata?.full_name ?? user.user_metadata?.name;
  const name = typeof given === "string" ? given.trim().slice(0, 80) : "";
  return { id: user.id, email: user.email ?? "", ...(name && { name }) };
}

export function createBackend(): Backend {
  const client = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: "pkce" } });

  return {
    async getUser() {
      // The saved session first: it answers without the network
      const { data: saved, error: savedError } = await client.auth.getSession();
      if (!saved.session) {
        if (savedError && isAuthRetryableFetchError(savedError)) throw savedError;
        return null;
      }
      const local = account(saved.session.user);
      // Then the server: the account may have been deleted from another device
      const { data, error } = await client.auth.getUser();
      if (data.user) return account(data.user);
      // Only the server saying "not you" signs this browser out. A busy, broken or paused server says nothing
      // about the student, who stays signed in on the saved session.
      const refused = !error || isAuthSessionMissingError(error) || error.status === 401 || error.status === 403;
      if (!refused) return local;
      await client.auth.signOut({ scope: "local" });
      return null;
    },

    async signInWithGoogle(redirectTo) {
      // Asked first, so a project where Google isn't switched on yet says so here instead of on an error page
      const settings: unknown = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
        // No connection throws here, so the student stays on the page and is told
        .then((response) => response.json().catch(() => null));
      if ((settings as { external?: { google?: boolean } } | null)?.external?.google === false) {
        throw new Error("Google sign-in isn't set up yet.");
      }
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        // On a shared computer Google may still be signed in as the last student
        options: { redirectTo, queryParams: { prompt: "select_account" } },
      });
      if (error) throw new Error(error.message);
    },

    async sendEmailCode(email) {
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) throw new Error(error.message);
    },

    async verifyEmailCode(email, code) {
      const { error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
      if (error) throw new Error(error.message);
    },

    async signOut() {
      // This browser only: other devices stay signed in
      try {
        await Promise.race([client.auth.signOut({ scope: "local" }), new Promise((resolve) => setTimeout(resolve, SIGN_OUT_MS))]);
      } finally {
        forgetSession();
      }
    },

    async deleteAccount() {
      const { error } = await client.rpc("delete_my_account");
      if (error) throw new Error(error.message);
    },

    remote(userId) {
      return {
        // retry(false) throughout: the runtime decides when to try again, and says "Offline" meanwhile
        async version() {
          const { data, error } = await client.from("progress").select("version").eq("user_id", userId).retry(false).maybeSingle();
          if (error) throw new Error(error.message);
          return data ? Number(data.version) : null;
        },

        async load() {
          const { data, error } = await client.from("progress").select("data, version").eq("user_id", userId).retry(false).maybeSingle();
          if (error) throw new Error(error.message);
          if (!data) return null;
          return { doc: toRemoteDoc(data.data), version: Number(data.version) };
        },

        async save(doc, expectedVersion) {
          if (expectedVersion === null) {
            const { error } = await client.from("progress").insert({ user_id: userId, data: doc, version: 1 });
            if (!error) return true;
            if (error.code === UNIQUE_VIOLATION) return false; // another device created the row first
            throw new Error(error.message);
          }
          const { data, error } = await client
            .from("progress")
            .update({ data: doc, version: expectedVersion + 1, updated_at: new Date().toISOString() })
            .eq("user_id", userId)
            .eq("version", expectedVersion)
            .select("version");
          if (error) throw new Error(error.message);
          return data.length > 0;
        },
      };
    },
  };
}
