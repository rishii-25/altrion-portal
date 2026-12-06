-- Run once in Supabase → SQL Editor. "Build your next project": paid unlock of a 2nd (3rd…) project.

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
