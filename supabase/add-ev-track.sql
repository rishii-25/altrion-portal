-- Run once in Supabase → SQL Editor to allow the new EV track.
alter table public.allowlist drop constraint if exists allowlist_track_check;
alter table public.allowlist add constraint allowlist_track_check check (track in ('ml','vlsi','robotics','embedded','ev'));
alter table public.profiles drop constraint if exists profiles_track_check;
alter table public.profiles add constraint profiles_track_check check (track in ('ml','vlsi','robotics','embedded','ev'));
