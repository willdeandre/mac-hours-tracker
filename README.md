# Clinical Hours Tracker

A Next.js app to track progress toward **3,000 clinical supervision hours** (plus
the Direct Client Care, Direct Clinical Supervision, Direct Observation, and Group
Supervision sub-goals). Built from the "Utah MAC Clinical Supervision Tracker"
spreadsheet.

## Pages

- **Dashboard** (`/`) — Big circular progress ring wrapping toward the 3,000-hour
  goal, with the hours worked shown big and bold, plus horizontal bars for each
  category goal. Has a **Export CSV** button.
- **Log Hours** (`/intake`) — Quick intake form: date (defaults to today), hours
  (quick buttons + "Other"), category and activity (quick-select bubbles + "Other"),
  tags, and notes. Submitting updates the dashboard and calendar instantly, and you
  can **Undo** a save right after.
- **Calendar** (`/calendar`) — One week at a time, **Monday → Sunday**. See what was
  done each day, page back through past weeks, and page forward to **schedule** future
  work (cancellable). Click any entry to **edit** or **remove (un-submit)** it.

## One-time setup

You need a free Supabase project for storage (data persists and syncs across devices).

### 1. Create the database

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. In the Supabase dashboard, open **SQL Editor → New query**.
3. Paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) and **Run**.
   This creates the `entries` table. (The public repo ships **no** seed data, since the
   original entries contain private notes.)

### 2. Set your environment variables

In Supabase: **Project Settings → API Keys**. Copy into `.env.local`
(`cp .env.local.example .env.local`):

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **Publishable** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_PASSWORD` → the front-end gate password (defaults to `tulsa`)

### 3. Run locally

```bash
npm install
npm run dev
```

Open the printed URL (e.g. http://localhost:3000) and enter the password to unlock.

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In [vercel.com](https://vercel.com), **Add New → Project**, and import the repo.
3. Under **Environment Variables**, add `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_APP_PASSWORD` (same values as
   `.env.local`).
4. **Deploy.** That's it — it's live.

> If you skip the env vars, the app still builds and runs but shows a friendly
> "connect the database" notice instead of data.

## How the data works

Everything derives from one `entries` table. Each row is one logged or scheduled
activity:

| Column | Meaning |
| --- | --- |
| `entry_date` | The day it happened (or is planned for) |
| `category` | Which goal it counts toward (Direct Client Care, etc.) |
| `activity` | What was done (Individual Therapy, Documentation, …) |
| `hours` | Number of hours |
| `notes` | Free text |

- **Completed vs. scheduled is derived from the date:** an entry dated today or
  earlier is **completed**; anything dated after today is **scheduled**. A scheduled
  item automatically becomes completed once its date arrives.
- The **dashboard totals** sum only completed hours per category. The grand **Total**
  is every completed hour.
- **Scheduled** items show on future calendar days but do **not** count toward goals
  yet. Cancel one anytime from the calendar if a plan falls through.

## CSV export

The **Export CSV** button (dashboard and calendar) downloads every entry in the same
column layout as the original spreadsheet's *Hours Log* (Date, Week Ending, Group?,
Supervision?, Category, Activity, Hours, Notes) plus a Status column.

## Automatic backups

Because the Supabase free tier has no automatic backups, a local rotating backup
runs daily on this Mac.

- **What:** pulls the live data from Supabase and writes it as CSV (same format as
  the in-app export, with the Cumulative Hours column).
- **Where:** `/Users/williamdeandre/Offline/hours-backups/` — three files
  (`hours-backup-1.csv`, `-2.csv`, `-3.csv`). Each run overwrites the **oldest** of
  the three, so you always keep the 3 most recent snapshots. `backup.log` records
  each run.
- **When:** daily at 8:00 PM, plus at login (so a powered-off day is still caught).
  If the Mac is asleep/off at 8 PM, the run happens at the next wake.

Run it by hand anytime:

```bash
npm run backup
```

Manage the schedule (macOS launchd):

```bash
# pause auto-backups
launchctl bootout gui/$(id -u)/com.williamdeandre.hourstracker.backup
# resume
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.williamdeandre.hourstracker.backup.plist
# force a run now
launchctl kickstart -k gui/$(id -u)/com.williamdeandre.hourstracker.backup
```

To change the time, edit `Hour`/`Minute` in
`~/Library/LaunchAgents/com.williamdeandre.hourstracker.backup.plist`, then boot it
out and bootstrap it again.

> Note: these backups run on **this** machine. They protect against accidental
> deletion / data loss in Supabase, but only while this Mac is the one running them.

## Editing goals or options

- Goal targets and category accent colors: [`lib/goals.ts`](lib/goals.ts) (`GOALS`).
- Quick-select activity bubbles: `ACTIVITIES` in the same file.
- Quick hour buttons: `HOUR_PRESETS` in the same file.

## A note on dependencies

Pinned to Next.js `14.2.35`. `npm audit` flags several Next advisories whose only
"fix" is a breaking jump to Next 16; they target features this app does not use
(next/image optimizer, middleware/i18n, SSR of untrusted input). Safe to upgrade
later if desired.

## Security — read this

The app is gated by a **front-end password** (`NEXT_PUBLIC_APP_PASSWORD`, default
`tulsa`). This is a **soft UI lock, not real security**:

- The password ships in the browser bundle, and the Supabase database uses an open
  policy reachable with the publishable key. A technical person could still read the
  data directly. It stops casual viewing — nothing more.
- So treat the data as effectively semi-public. Keep the deployed URL private.
- If you ever need the private notes to be genuinely unreadable online, switch to
  **Supabase Auth** with a row-level-security policy (that path was scaffolded once
  and can be restored), or keep the app local instead of deploying it.
