-- Run once in Supabase → SQL Editor. Adds AI review results and reminder tracking.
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
