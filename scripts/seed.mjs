// Optional alternative to pasting supabase/schema.sql.
// Loads the 24 starter entries via the Supabase service-role key.
//
//   1. Run supabase/schema.sql first (creates the table).
//   2. Put NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
//   3. npm run seed
//
// NOTE: schema.sql already inserts these rows, so you usually do NOT need this.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createClient } from "@supabase/supabase-js";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Minimal .env.local loader (avoids an extra dependency).
try {
  const env = readFileSync(join(__dirname, "..", ".env.local"), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const rows = JSON.parse(readFileSync(join(__dirname, "..", "supabase", "seed.json"), "utf8")).map(
  (r) => ({ ...r, status: "logged" })
);

const supabase = createClient(url, key);
const { error } = await supabase.from("entries").insert(rows);
if (error) {
  console.error("Seed failed:", error.message);
  process.exit(1);
}
console.log(`Seeded ${rows.length} entries.`);
