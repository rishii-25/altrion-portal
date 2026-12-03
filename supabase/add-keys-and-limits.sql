-- Run once in Supabase → SQL Editor. Own Gemini keys for the tutor + daily email counter. Safe to run again.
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
