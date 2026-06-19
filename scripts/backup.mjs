// Daily backup of the live Supabase data to rotating CSV files.
//
// Writes the same CSV format as the in-app "Export CSV" button (including the
// running Cumulative Hours column) into 3 fixed slots in the Offline folder.
// Each run overwrites the OLDEST of the 3 slots, so you always keep the 3 most
// recent days, written in place over those three spots.
//
// Run manually:  npm run backup
// Runs automatically once a day via the installed launchd job.

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = join(__dirname, "..");
const BACKUP_DIR = "/Users/williamdeandre/Offline/hours-backups";
const SLOTS = 3;

// --- load env (.env.local) -------------------------------------------------
function loadEnv() {
  try {
    const txt = readFileSync(join(PROJECT_DIR, ".env.local"), "utf8");
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {}
}
loadEnv();

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
// The database is locked to logged-in users, so the public key can't read it.
// Backups run with the secret (service-role) key, which bypasses RLS. This key
// lives only in .env.local (gitignored) and never reaches the browser.
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !KEY) {
  console.error(
    "[backup] Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local — aborting."
  );
  process.exit(1);
}

// --- fetch ALL rows (paginated so it never truncates as data grows) --------
async function fetchAllEntries() {
  const pageSize = 1000;
  let from = 0;
  const all = [];
  for (;;) {
    const res = await fetch(
      `${URL}/rest/v1/entries?select=*&order=entry_date.asc&order=created_at.asc`,
      {
        headers: {
          apikey: KEY,
          Authorization: `Bearer ${KEY}`,
          Range: `${from}-${from + pageSize - 1}`,
          "Range-Unit": "items",
        },
      }
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${await res.text()}`);
    }
    const batch = await res.json();
    all.push(...batch);
    if (batch.length < pageSize) break;
    from += pageSize;
  }
  return all;
}

// --- CSV (mirrors lib/csv.ts) ---------------------------------------------
function escapeCell(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function addDays(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function startOfWeek(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  dt.setDate(dt.getDate() + (day === 0 ? -6 : 1 - day));
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function todayISO() {
  const dt = new Date();
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function toCSV(entries) {
  const rows = [...entries].sort((a, b) =>
    a.entry_date < b.entry_date ? -1 : a.entry_date > b.entry_date ? 1 : 0
  );
  const headers = [
    "Date", "Week Ending", "Category", "Activity",
    "Hours", "Cumulative Hours", "Notes", "Status",
  ];
  const lines = [headers.join(",")];
  const today = todayISO();
  let cumulative = 0;
  for (const e of rows) {
    const scheduled = e.entry_date > today;
    let cum = "";
    if (!scheduled) {
      cumulative += Number(e.hours) || 0;
      cum = cumulative;
    }
    lines.push(
      [
        e.entry_date,
        addDays(startOfWeek(e.entry_date), 4),
        e.category,
        e.activity,
        e.hours,
        cum,
        e.notes ?? "",
        scheduled ? "scheduled" : "completed",
      ].map(escapeCell).join(",")
    );
  }
  return lines.join("\n");
}

// --- pick the oldest (or missing) of the 3 slots ---------------------------
function pickOldestSlot() {
  let target = null;
  let oldest = Infinity;
  for (let i = 1; i <= SLOTS; i++) {
    const path = join(BACKUP_DIR, `hours-backup-${i}.csv`);
    let mtime = -1; // missing files are "oldest" and get filled first
    try {
      mtime = statSync(path).mtimeMs;
    } catch {}
    if (mtime < oldest) {
      oldest = mtime;
      target = path;
    }
  }
  return target;
}

// --- run -------------------------------------------------------------------
try {
  mkdirSync(BACKUP_DIR, { recursive: true });
  const entries = await fetchAllEntries();
  const csv = toCSV(entries);
  const target = pickOldestSlot();
  writeFileSync(target, csv);
  const stamp = new Date().toISOString().replace("T", " ").slice(0, 19);
  console.log(`[backup] ${stamp} — wrote ${entries.length} entries to ${target}`);
} catch (err) {
  console.error(`[backup] FAILED: ${err.message}`);
  process.exit(1);
}
