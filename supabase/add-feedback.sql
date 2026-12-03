-- Run once in Supabase → SQL Editor. Feedback and ratings, collected before the certificate is claimed.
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
  created_at   timestamptz not null default now()
);
alter table public.feedback enable row level security;
-- No policies: only the server reads and writes feedback.
