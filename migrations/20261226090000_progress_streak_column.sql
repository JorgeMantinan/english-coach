-- Retention: a light, queryable copy of the streak on the progress row.
-- The daily "your streak is at risk" job filters on this column instead of
-- pulling every user's whole jsonb payload over the data API.

alter table public.progress add column streak integer not null default 0;

-- backfill from the payloads that already exist
update public.progress
   set streak = coalesce((payload ->> 'streak')::int, 0);
