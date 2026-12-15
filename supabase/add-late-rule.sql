-- Late-submission rule: weeks are locked after their deadline unless the admin grants an extension.
alter table public.profiles add column if not exists late_until timestamptz;
