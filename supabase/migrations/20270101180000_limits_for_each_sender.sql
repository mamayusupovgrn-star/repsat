-- The feedback form and the answer totals need no sign-in, and their limits counted everybody together: one person
-- could use them up for all. Now each sender has a limit of their own, well under the one for everybody.
-- A sender is an internet address. It is never stored: only a code made from it and a secret that changes every hour,
-- and both go when the next hour's first message or answer comes in. Students of one school can share an address.
create table public.sender_hour (
  only_row boolean primary key default true check (only_row),
  started timestamptz not null,
  secret text not null
);
create table public.senders (
  started timestamptz not null,
  sender text not null,
  what text not null,
  uses integer not null,
  primary key (sender, what)
);
alter table public.sender_hour enable row level security;
alter table public.senders enable row level security;
revoke all on public.sender_hour, public.senders from public, anon, authenticated;

create function public.limit_sender(kind text, amount integer, most integer) returns void
  language plpgsql
  security definer
  set search_path = ''
as $$
declare
  -- Written by Supabase's own network for every request. x-forwarded-for would not do: a sender can put anything there.
  address inet := nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip';
  this_hour timestamptz := date_trunc('hour', now());
  hour_secret text;
  used integer;
begin
  -- One home has billions of the longer addresses, so their first half stands for the sender
  if family(address) = 6 then
    address := network(set_masklen(address, 64));
  end if;

  insert into public.sender_hour as h (started, secret) values (this_hour, gen_random_uuid()::text)
    on conflict (only_row) do update set
      secret = case when h.started = excluded.started then h.secret else excluded.secret end,
      started = excluded.started
    returning h.secret into hour_secret;
  delete from public.senders where started < this_hour;

  insert into public.senders as s (started, sender, what, uses)
    values (this_hour, encode(sha256(convert_to(hour_secret || coalesce(host(address), ''), 'UTF8')), 'hex'), kind, amount)
    on conflict (sender, what) do update set uses = s.uses + excluded.uses
    returning uses into used;
  if used > most then
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'too_many', 'message', 'Too many from you right now')::text,
      detail = json_build_object('status', 429, 'headers', json_build_object())::text;
  end if;
end;
$$;
revoke all on function public.limit_sender(text, integer, integer) from public, anon, authenticated;

-- Feedback: 8 an hour from one sender. 100 an hour and 500 a day from everybody, which one sender can't use up.
create or replace function public.limit_feedback() returns trigger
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
  perform public.limit_sender('feedback', 1, 8);
  select count(*) filter (where created_at > now() - interval '1 hour'), count(*)
    into last_hour, last_day
    from public.feedback
    where created_at > now() - interval '1 day';
  if last_hour >= 100 or last_day >= 500 then
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'too_many', 'message', 'Too many messages right now')::text,
      detail = json_build_object('status', 429, 'headers', json_build_object())::text;
  end if;
  return new;
end;
$$;

-- Answers: 300 an hour from one sender, three times a full practice test. 10,000 from everybody.
create or replace function public.count_answers(correct text[], wrong text[]) returns void
  language plpgsql
  security definer -- the site may not touch the tables themselves
  set search_path = ''
as $$
declare
  given integer := coalesce(cardinality(correct), 0) + coalesce(cardinality(wrong), 0);
  this_hour integer;
begin
  if given < 1 or given > 60 then
    raise exception 'Send 1 to 60 answers' using errcode = '22023';
  end if;
  perform public.limit_sender('answers', given, 300);

  -- Nobody signs in to be counted, so made-up answers can't be told from real ones. This keeps them few.
  insert into public.question_counts_hour as h (started, answers)
    values (date_trunc('hour', now()), given)
    on conflict (only_row) do update set
      answers = excluded.answers + case when h.started = excluded.started then h.answers else 0 end,
      started = excluded.started
    returning h.answers into this_hour;
  if this_hour > 10000 then
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'too_many', 'message', 'Too many answers right now')::text,
      detail = json_build_object('status', 429, 'headers', json_build_object())::text;
  end if;

  -- A question counts once in a call, however often it is listed
  insert into public.question_counts as c (question_id, right_count, wrong_count)
    select a.id, bool_and(a.ok)::integer, (not bool_and(a.ok))::integer
    from (select unnest(correct) as id, true as ok union all select unnest(wrong), false) as a
    group by a.id
    order by a.id
    on conflict (question_id) do update set
      right_count = c.right_count + excluded.right_count,
      wrong_count = c.wrong_count + excluded.wrong_count;
end;
$$;

-- Saving: an account has 30 saves, and gets one back every 6 seconds. The site saves every 10 seconds at most, so
-- two devices in use together stay under it. A refused save is tried again by the site, and nothing is lost.
alter table public.progress
  add column saves_left real not null default 30,
  add column saves_at timestamptz not null default now();

create function public.limit_saves() returns trigger
  language plpgsql
  set search_path = ''
as $$
begin
  -- Worked out from the old row: whatever the browser sends for these two is thrown away
  if tg_op = 'INSERT' then
    new.saves_left := 29;
  else
    new.saves_left := least(30, old.saves_left + extract(epoch from now() - old.saves_at) / 6) - 1;
    if new.saves_left < 0 then
      raise sqlstate 'PGRST' using
        message = json_build_object('code', 'too_many', 'message', 'Too many saves right now')::text,
        detail = json_build_object('status', 429, 'headers', json_build_object())::text;
    end if;
  end if;
  new.saves_at := now();
  return new;
end;
$$;
revoke all on function public.limit_saves() from public, anon, authenticated;

create trigger limit_saves before insert or update on public.progress
  for each row execute function public.limit_saves();
