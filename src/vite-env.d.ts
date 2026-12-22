/// <reference types="vite/client" />

declare module "*.svg" {
  const src: string;
  export default src;
}

interface ImportMetaEnv {
  /** Accounts are off unless both Supabase settings are present in the build */
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** "1" once an email service is connected: shows the email-code option */
  readonly VITE_AUTH_EMAIL?: string;
}
