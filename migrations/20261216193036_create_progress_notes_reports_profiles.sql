-- Per-user app state: the whole sync payload (progress/stats, placement,
-- exam history, daily words, profile preference, the user's own notes and
-- their view of reports) as one JSONB document per user. RLS keeps every
-- user out of everyone else's row — notes and stats included.
create table public.progress (
  owner_id   text primary key default auth.uid() references auth."user"(id) on delete cascade,
  payload    jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "progress_select_own" on public.progress for select
  to authenticated using ((select auth.uid()) = owner_id);
create policy "progress_insert_own" on public.progress for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "progress_update_own" on public.progress for update
  to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "progress_delete_own" on public.progress for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.progress to authenticated;

-- Identity + role. The app upserts the row once at first sign-in. The
-- developer's own row is later flipped to 'admin' (plain data, set with
-- db query) so the admin panel can read every report.
create table public.profiles (
  id         text primary key references auth."user"(id) on delete cascade,
  role       text not null default 'user',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles for select
  to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles for insert
  to authenticated with check ((select auth.uid()) = id);

grant select, insert on public.profiles to authenticated;

-- ⚠️ reports: one row per submitted report — the developer's feed. The
-- author still reads their own rows (stats screen); an admin reads them all.
create table public.reports (
  id         uuid primary key default gen_random_uuid(),
  owner_id   text not null default auth.uid() references auth."user"(id) on delete cascade,
  payload    jsonb not null,
  created_at timestamptz not null default now()
);

create index reports_owner_idx on public.reports (owner_id);
create index reports_created_idx on public.reports (created_at desc);

alter table public.reports enable row level security;

create policy "reports_select_own_or_admin" on public.reports for select
  to authenticated using (
    (select auth.uid()) = owner_id
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
create policy "reports_insert_own" on public.reports for insert
  to authenticated with check ((select auth.uid()) = owner_id);
create policy "reports_delete_own" on public.reports for delete
  to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, delete on public.reports to authenticated;
