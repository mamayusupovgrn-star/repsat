// The only file that imports the Supabase library. Reach it through import("./client") so the
// library is downloaded only by students who sign in.
import { createClient, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./config";
import { FORMAT, type RemoteDoc, type RemoteStore } from "./engine";

export interface Backend {
  /** The signed-in student, or null. Throws when that can't be known (offline). */
  getUser(): Promise<{ id: string; email: string } | null>;
  /** Leaves the page for Google, which sends the student back to redirectTo */
  signInWithGoogle(redirectTo: string): Promise<void>;
  sendEmailCode(email: string): Promise<void>;
  verifyEmailCode(email: string, code: string): Promise<void>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
  remote(userId: string): RemoteStore;
}

const UNIQUE_VIOLATION = "23505";

function isDoc(value: unknown): value is RemoteDoc {
  if (typeof value !== "object" || value === null) return false;
  const { format, keys } = value as Record<string, unknown>;
  return typeof format === "number" && typeof keys === "object" && keys !== null && !Array.isArray(keys);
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
      const local = { id: saved.session.user.id, email: saved.session.user.email ?? "" };
      // Then the server: the account may have been deleted from another device
      const { data, error } = await client.auth.getUser();
      if (data.user) return { id: data.user.id, email: data.user.email ?? "" };
      if (error && isAuthRetryableFetchError(error)) return local;
      await client.auth.signOut({ scope: "local" });
      return null;
    },

    async signInWithGoogle(redirectTo) {
      // Asked first, so a project where Google isn't switched on yet says so here instead of on an error page
      const settings: unknown = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
        .then((response) => response.json())
        .catch(() => null);
      if ((settings as { external?: { google?: boolean } } | null)?.external?.google === false) {
        throw new Error("Google sign-in isn't set up yet.");
      }
      const { error } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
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
      const { error } = await client.auth.signOut({ scope: "local" });
      if (error) throw new Error(error.message);
    },

    async deleteAccount() {
      const { error } = await client.rpc("delete_my_account");
      if (error) throw new Error(error.message);
    },

    remote(userId) {
      return {
        async load() {
          const { data, error } = await client.from("progress").select("data, version").eq("user_id", userId).maybeSingle();
          if (error) throw new Error(error.message);
          if (!data) return null;
          // A row this app can't read counts as empty: the merge then keeps the device's progress
          return { doc: isDoc(data.data) ? data.data : { format: FORMAT, keys: {} }, version: Number(data.version) };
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
