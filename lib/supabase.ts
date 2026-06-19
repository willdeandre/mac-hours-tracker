import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Configured = both env vars present. When false, the UI shows a setup notice
// instead of crashing, so the app still builds and runs before Supabase is wired up.
export const isSupabaseConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }
  if (!client) {
    client = createClient(url as string, anonKey as string);
  }
  return client;
}

export const ENTRIES_TABLE = "entries";

// The app uses a single account. Supabase auth needs an email, but the user only
// ever types a password — this fixed email is used behind the scenes. It is not a
// secret (the password is what protects the data). Create a Supabase user with
// EXACTLY this email, then the password you set becomes the app's login password.
export const LOGIN_EMAIL =
  process.env.NEXT_PUBLIC_LOGIN_EMAIL || "tracker@hourstracker.app";
