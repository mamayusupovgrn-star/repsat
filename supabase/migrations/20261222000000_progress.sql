-- One saved copy of each student's progress. See docs/superpowers/specs/2026-12-22-accounts-and-sync-design.md
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  -- An account is not free storage
  constraint progress_data_size check (octet_length(data::text) <= 1048576)
);

alter table public.progress enable row level security;

create policy "own row: read" on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "own row: create" on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "own row: change" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;

-- The browser can't delete users any other way; the row goes with the user (on delete cascade)
create function public.delete_my_account() returns void
  language sql security definer set search_path = ''
  as $$ delete from auth.users where id = (select auth.uid()); $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
