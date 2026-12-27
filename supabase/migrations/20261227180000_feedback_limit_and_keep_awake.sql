-- The feedback form needs no sign-in, so without a limit anyone could fill the free database through it.
-- 40 messages an hour and 200 a day, from everybody together: at their longest, well under 1 MB a day.
create function public.limit_feedback() returns trigger
  language plpgsql
  security definer -- the sender may not read the table, so may not count it either
  set search_path = ''
as $$
declare
  last_hour integer;
  last_day integer;
begin
  -- One at a time, so messages sent together can't all be counted as the last one allowed
  perform pg_advisory_xact_lock(hashtext('public.feedback'));
  select count(*) filter (where created_at > now() - interval '1 hour'), count(*)
    into last_hour, last_day
    from public.feedback
    where created_at > now() - interval '1 day';
  if last_hour >= 40 or last_day >= 200 then
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'too_many', 'message', 'Too many messages right now')::text,
      detail = json_build_object('status', 429, 'headers', json_build_object())::text;
  end if;
  return new;
end;
$$;

revoke all on function public.limit_feedback() from public, anon, authenticated;

create trigger limit_feedback before insert on public.feedback
  for each row execute function public.limit_feedback();

-- What the site's scheduled visit asks (api/keep-awake.js), so the free project isn't paused. It reads no table.
create function public.keep_awake() returns boolean
  language sql stable
  set search_path = ''
as $$ select true $$;

revoke all on function public.keep_awake() from public, authenticated;
grant execute on function public.keep_awake() to anon;
