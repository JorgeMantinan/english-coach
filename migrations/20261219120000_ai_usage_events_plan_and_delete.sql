-- Scale-up batch: per-user AI grading quota (freemium-ready), first-party
-- analytics events, a plan flag on profiles and the account-deletion path.

-- 1) AI usage: one row per successful oral-exam grading. The client checks
--    the count before calling /api/oral-grade and logs after a 200; the
--    server keeps a coarse global backstop of its own.
create table public.ai_usage (
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  day        date not null default current_date,
  created_at timestamptz not null default now()
);

create index ai_usage_owner_day_idx on public.ai_usage (owner_id, day);

alter table public.ai_usage enable row level security;

create policy "ai_usage_select_own_or_admin" on public.ai_usage for select
  to authenticated using (
    (select auth.uid()) = owner_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
create policy "ai_usage_insert_own" on public.ai_usage for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "ai_usage_delete_own" on public.ai_usage for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, delete on public.ai_usage to authenticated;

-- 2) Analytics events: first-party and cookie-free (no external tracker).
--    Authenticated users insert only their own rows; admins read everything
--    for the usage dashboard and the CSV export. owner rows cascade away
--    with the account (right to erasure).
create table public.events (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  name       text not null,
  props      jsonb,
  created_at timestamptz not null default now()
);

create index events_name_created_idx on public.events (name, created_at desc);
create index events_owner_idx on public.events (owner_id);

alter table public.events enable row level security;

create policy "events_select_own_or_admin" on public.events for select
  to authenticated using (
    (select auth.uid()) = owner_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
create policy "events_insert_own" on public.events for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "events_delete_own" on public.events for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, delete on public.events to authenticated;

-- 3) profiles: freemium plan flag (set to 'paid' by the developer with
--    `db query` once payments exist) and self-deletion for the account
--    removal flow. NOTE: no admin SELECT policy on profiles itself — a
--    policy on a table that queries the same table recurses in Postgres;
--    admin metrics read events/ai_usage instead.
alter table public.profiles add column plan text not null default 'free';

create policy "profiles_delete_own" on public.profiles for delete
  to authenticated using ((select auth.uid()) = id);

grant delete on public.profiles to authenticated;
