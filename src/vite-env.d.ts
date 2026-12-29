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
  /** The feedback table's address and the publishable key that may add rows to it */
  readonly VITE_FEEDBACK_URL?: string;
  readonly VITE_FEEDBACK_KEY?: string;
  /** "1" on the live site only: counts how many students got each question right and wrong */
  readonly VITE_COUNT_ANSWERS?: string;
  /** Desmos's key: with it the Math calculator is the Desmos graphing one */
  readonly VITE_DESMOS_KEY?: string;
}
