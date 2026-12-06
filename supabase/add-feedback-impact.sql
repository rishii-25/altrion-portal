-- Run once in Supabase → SQL Editor. Adds the impact questions to feedback.
alter table public.feedback add column if not exists helped_text   text;                                         -- how Altrion helped, in their own words
alter table public.feedback add column if not exists most_useful   text;                                         -- one option id
alter table public.feedback add column if not exists review_rating int check (review_rating between 1 and 5);    -- AI review feedback
