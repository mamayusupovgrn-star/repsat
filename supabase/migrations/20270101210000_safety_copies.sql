-- Safety copies: what each account's progress looked like at the end of each of the last 7 days it was saved on.
-- For putting back progress that a mistake spoiled (docs/accounts-setup.md says how). Not a backup: same database.
create table public.progress_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  data jsonb not null,
  version integer not null,
  primary key (user_id, day)
);
alter table public.progress_days enable row level security;
-- No policy and no rights: only the project's owner reads these
revoke all on public.progress_days from anon, authenticated;

-- "security definer" because the student who saves has no rights on the copies
create function public.keep_day() returns trigger
  language plpgsql
  security definer
  set search_path = ''
as $$
begin
  insert into public.progress_days (user_id, day, data, version)
    values (old.user_id, (old.saves_at at time zone 'utc')::date, old.data, old.version)
    on conflict (user_id, day) do update set data = excluded.data, version = excluded.version;
  delete from public.progress_days
    where user_id = old.user_id
      and day not in (select day from public.progress_days where user_id = old.user_id order by day desc limit 7);
  return null;
exception when others then
  -- The student's own save matters more than its copy
  raise warning 'No safety copy was kept: %', sqlerrm;
  return null;
end;
$$;
revoke all on function public.keep_day() from public, anon, authenticated;

-- The first save of a new day keeps how the last day ended. saves_at is the database's own time, not the browser's.
create trigger keep_day after update on public.progress
  for each row
  when ((old.saves_at at time zone 'utc')::date < (new.saves_at at time zone 'utc')::date)
  execute function public.keep_day();
