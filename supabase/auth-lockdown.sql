-- ============================================================
-- Lock the database down to signed-in users only.
-- Run this ONCE on your EXISTING project (the one with real data).
-- It does NOT touch your data — it only replaces the access policy.
--
-- IMPORTANT: create a user FIRST (Supabase -> Authentication -> Users -> Add user,
-- with a password, and "Auto Confirm User" checked). Otherwise you'll have no way
-- to log in after this runs.
-- ============================================================

alter table public.entries enable row level security;

-- Remove the old open policy that let the public key read/write everything.
drop policy if exists "allow all" on public.entries;
drop policy if exists "authenticated access" on public.entries;

-- New policy: only the one owner account (by email) can read or write. Scoping
-- to the email means that even if someone managed to sign up, they still can't
-- read the data. Must match NEXT_PUBLIC_LOGIN_EMAIL in the app.
create policy "owner only" on public.entries
  for all
  to authenticated
  using ((auth.jwt() ->> 'email') = 'tracker@hourstracker.app')
  with check ((auth.jwt() ->> 'email') = 'tracker@hourstracker.app');
