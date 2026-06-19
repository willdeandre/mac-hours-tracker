// Create (or update) the single login account using the Supabase Admin API.
// The account uses a fixed email; the password is what you actually type to log in.
//
//   1. Put NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
//   2. node scripts/create-user.mjs [password]
//      (password defaults to "tulsa")
//
// Safe to re-run: if the account already exists, it just resets the password.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// minimal .env.local loader
try {
  const env = readFileSync(join(__dirname, "..", ".env.local"), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const EMAIL = process.env.NEXT_PUBLIC_LOGIN_EMAIL || "tracker@hourstracker.app";
const PASSWORD = process.argv[2] || "tulsa";

if (!URL || !SECRET) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const admin = createClient(URL, SECRET, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// Look for an existing user with this email (paginates if needed).
async function findUser(email) {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const hit = data.users.find((u) => u.email === email);
    if (hit) return hit;
    if (data.users.length < 1000) break;
  }
  return null;
}

try {
  const existing = await findUser(EMAIL);
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, {
      password: PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    console.log(`Updated password for ${EMAIL}.`);
  } else {
    const { error } = await admin.auth.admin.createUser({
      email: EMAIL,
      password: PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    console.log(`Created account ${EMAIL}.`);
  }
  console.log(`Login password is now: ${PASSWORD}`);
} catch (err) {
  console.error("Failed:", err.message);
  process.exit(1);
}
