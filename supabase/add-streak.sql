-- Login streak and badges shown in the portal top bar (students only). Safe to run more than once.
alter table public.profiles add column if not exists streak_count integer not null default 0;
alter table public.profiles add column if not exists streak_best integer not null default 0;
alter table public.profiles add column if not exists streak_day date;
alter table public.profiles add column if not exists badges_seen text[] not null default '{}';
