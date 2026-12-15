-- Altrion portal database. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- All writes happen on the server with the service-role key after the app checks who the user is.
-- Row-level security is on, so the public (anon) key can only ever read a user's own rows.

create table if not exists public.allowlist (
  email       text primary key,
  full_name   text,
  role        text not null default 'student' check (role in ('student','mentor','admin')),
  track       text check (track in ('ml','vlsi','robotics','embedded','ev')),
  created_at  timestamptz not null default now()
);

create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  email               text not null unique,
  full_name           text,
  role                text not null default 'student' check (role in ('student','mentor','admin')),
  track               text check (track in ('ml','vlsi','robotics','embedded','ev')),
  project_id          text,
  project_started_at  timestamptz,
  round               int not null default 1,                  -- 1 = first project, 2+ = next projects
  last_active_at      timestamptz,
  created_at          timestamptz not null default now()
);

-- One row per milestone a student has submitted.
create table if not exists public.progress (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  project_id       text not null,
  milestone_index  int  not null check (milestone_index between 0 and 3),
  status           text not null default 'submitted' check (status in ('submitted','approved','changes_requested')),
  evidence_url     text not null,
  note             text,
  mentor_comment   text,
  submitted_at     timestamptz not null default now(),
  reviewed_at      timestamptz,
  reviewed_by      uuid references public.profiles(id),
  unique (user_id, project_id, milestone_index)
);

create table if not exists public.chat_messages (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  project_id       text not null,
  milestone_index  int  not null,
  role             text not null check (role in ('user','assistant')),
  content          text not null,
  created_at       timestamptz not null default now()
);
create index if not exists chat_messages_user_idx on public.chat_messages (user_id, project_id, created_at desc);

create table if not exists public.usage_daily (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  day      date not null,
  count    int  not null default 0,
  primary key (user_id, day)
);

-- Raised by the tutor (stuck) or the daily monitor (inactive); mentors resolve them.
create table if not exists public.flags (
  id               bigint generated always as identity primary key,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  kind             text not null check (kind in ('stuck','inactive')),
  milestone_index  int,
  detail           text,
  resolved         boolean not null default false,
  created_at       timestamptz not null default now()
);

-- Short messages shown on a student's dashboard.
create table if not exists public.nudges (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  message     text not null,
  dismissed   boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Atomic daily counter used by the tutor's message cap.
create or replace function public.bump_usage(p_user uuid, p_day date)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into usage_daily (user_id, day, count) values (p_user, p_day, 1)
  on conflict (user_id, day) do update set count = usage_daily.count + 1
  returning count into n;
  return n;
end $$;
revoke all on function public.bump_usage(uuid, date) from public, anon, authenticated;

alter table public.allowlist     enable row level security;
alter table public.profiles      enable row level security;
alter table public.progress      enable row level security;
alter table public.chat_messages enable row level security;
alter table public.usage_daily   enable row level security;
alter table public.flags         enable row level security;
alter table public.nudges        enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "own progress" on public.progress;
create policy "own progress" on public.progress for select using (auth.uid() = user_id);
drop policy if exists "own chats" on public.chat_messages;
create policy "own chats" on public.chat_messages for select using (auth.uid() = user_id);
drop policy if exists "own nudges" on public.nudges;
create policy "own nudges" on public.nudges for select using (auth.uid() = user_id);
-- allowlist, usage_daily and flags have no public policies: only the server can read them.

-- ---------- AI review and reminders (also in add-ai-review.sql) ----------
alter table public.progress add column if not exists ai_verdict      text;
alter table public.progress add column if not exists ai_score        int;
alter table public.progress add column if not exists ai_review       jsonb;
alter table public.progress add column if not exists ai_reviewed_at  timestamptz;
alter table public.progress add column if not exists reviewed_by_ai  boolean not null default false;
alter table public.progress add column if not exists human_requested boolean not null default false;
create table if not exists public.reminders (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  week       int  not null,
  kind       text not null,
  created_at timestamptz not null default now(),
  unique (user_id, week, kind)
);
alter table public.reminders enable row level security;
-- Run once in Supabase → SQL Editor. Verifiable certificates.
create table if not exists public.certificates (
  code        text primary key,
  user_id     uuid not null unique references public.profiles(id) on delete cascade,
  full_name   text not null,
  project_id  text not null,
  track       text not null,
  level       text not null,
  github_url  text,
  cohort      text not null default 'Winter Cohort 01',
  distinction boolean not null default false,
  avg_score   int,
  issued_at   timestamptz not null default now(),
  revoked     boolean not null default false
);
alter table public.certificates enable row level security;

-- ---------- Own Gemini keys and email counter (also in add-keys-and-limits.sql) ----------
create table if not exists public.user_keys (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  provider   text not null default 'gemini',
  enc        text not null,                -- AES-256-GCM encrypted on the server; never sent to the browser
  last4      text not null,
  status     text not null default 'ok' check (status in ('ok','invalid','quota')),
  added_at   timestamptz not null default now(),
  checked_at timestamptz
);
alter table public.user_keys enable row level security;
-- No policies: only the server (service role) can read or write keys.

-- Free messages on Altrion's key are counted separately from the total.
alter table public.usage_daily add column if not exists shared int not null default 0;

create or replace function public.bump_shared_usage(p_user uuid, p_day date)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into usage_daily (user_id, day, count, shared) values (p_user, p_day, 0, 1)
  on conflict (user_id, day) do update set shared = usage_daily.shared + 1
  returning shared into n;
  return n;
end $$;
revoke all on function public.bump_shared_usage(uuid, date) from public, anon, authenticated;

-- Emails sent per day, so the portal stays under Gmail's ~500/day limit.
create table if not exists public.email_daily (
  day   date primary key,
  count int not null default 0
);
alter table public.email_daily enable row level security;

create or replace function public.bump_email(p_day date, p_n int)
returns int language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into email_daily (day, count) values (p_day, p_n)
  on conflict (day) do update set count = email_daily.count + p_n
  returning count into c;
  return c;
end $$;
revoke all on function public.bump_email(date, int) from public, anon, authenticated;

-- ---------- Feedback (also in add-feedback.sql) ----------
create table if not exists public.feedback (
  user_id      uuid primary key references public.profiles(id) on delete cascade,
  project_id   text not null,
  track        text not null,
  rating       int  not null check (rating between 1 and 5),      -- overall cohort
  tutor_rating int  not null check (tutor_rating between 1 and 5), -- AI tutor
  review       text not null,                                       -- what they built and learned (can be public)
  improve      text,                                                -- private, only staff see it
  public_ok    boolean not null default false,                      -- student allowed it on the public reviews page
  display_name text not null,
  college      text,
  hidden       boolean not null default false,                      -- staff hide spam or abuse only
  helped_text   text,                                               -- how Altrion helped, in their own words
  most_useful   text,                                               -- most useful part (option id)
  review_rating int check (review_rating between 1 and 5),          -- AI review feedback
  created_at   timestamptz not null default now()
);
alter table public.feedback enable row level security;
-- No policies: only the server reads and writes feedback.

-- ---------- Next projects (also in add-next-project.sql) ----------
-- Which project number the student is on (1 = first). Next projects run on their own 4-week calendar.
alter table public.profiles add column if not exists round int not null default 1;

-- Payment requests (UTR) and direct unlocks.
create table if not exists public.project_unlocks (
  id                bigint generated always as identity primary key,
  user_id           uuid not null references public.profiles(id) on delete cascade,
  email             text not null,
  full_name         text,
  utr               text,                 -- UPI transaction reference; null when given directly by an admin
  payer_name        text,                 -- name on the student's UPI account
  requested_track   text,
  track             text,                 -- track the admin approved
  completed_project text,                 -- the project they finished before asking
  round             int,
  status            text not null default 'pending' check (status in ('pending','approved','rejected')),
  note              text,
  created_at        timestamptz not null default now(),
  decided_at        timestamptz
);
-- One payment can't unlock two projects (a rejected request can be sent again).
create unique index if not exists project_unlocks_utr_once on public.project_unlocks (upper(utr)) where utr is not null and status <> 'rejected';
-- One open request per student.
create unique index if not exists project_unlocks_one_pending on public.project_unlocks (user_id) where status = 'pending';
alter table public.project_unlocks enable row level security;   -- server-only (no policies)

-- One certificate per project instead of one per student, and its own dates.
alter table public.certificates drop constraint if exists certificates_user_id_key;
create unique index if not exists certificates_user_project on public.certificates (user_id, project_id);
alter table public.certificates add column if not exists started_at timestamptz;

-- One feedback per project instead of one per student.
alter table public.feedback drop constraint if exists feedback_pkey;
alter table public.feedback add primary key (user_id, project_id);

-- Login streak shown in the portal top bar (students only).
alter table public.profiles add column if not exists streak_count integer not null default 0;
alter table public.profiles add column if not exists streak_best integer not null default 0;
alter table public.profiles add column if not exists streak_day date;
alter table public.profiles add column if not exists badges_seen text[] not null default '{}';

-- Late-submission extension granted by the admin (see supabase/add-late-rule.sql)
alter table public.profiles add column if not exists late_until timestamptz;
