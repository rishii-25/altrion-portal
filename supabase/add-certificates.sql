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
