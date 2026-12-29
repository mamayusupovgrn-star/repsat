-- How many students got each question right and wrong on their first try, to find the ones that are too easy, too
-- hard or wrong. Two totals for each question and nothing else: not who answered, from where, or when.
create table public.question_counts (
  question_id text primary key,
  right_count integer not null default 0,
  wrong_count integer not null default 0,
  -- The shapes a question's number can have. Made-up numbers can't fill the free database: there are about 22,000 at most.
  constraint question_counts_id check (question_id ~ '^((M|RW)-[0-9]{4}|(M|RW)[0-9]-[0-9]{2})$')
);

-- One row: how many answers came in this hour, from everybody together
create table public.question_counts_hour (
  only_row boolean primary key default true check (only_row),
  started timestamptz not null,
  answers integer not null
);

-- No rules for anyone: the owner reads the totals in the Supabase dashboard, and the site adds to them
-- through count_answers alone
alter table public.question_counts enable row level security;
alter table public.question_counts_hour enable row level security;
revoke all on public.question_counts, public.question_counts_hour from anon, authenticated;

create function public.count_answers(correct text[], wrong text[]) returns void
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

  -- Nobody signs in to be counted, so made-up answers can't be told from real ones. This keeps them few.
  insert into public.question_counts_hour as h (started, answers)
    values (date_trunc('hour', now()), given)
    on conflict (only_row) do update set
      answers = excluded.answers + case when h.started = excluded.started then h.answers else 0 end,
      started = excluded.started
    returning h.answers into this_hour;
  if this_hour > 3000 then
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

-- Not for signed-in requests: the site sends counts without the student's sign-in, and this holds it to that
revoke all on function public.count_answers(text[], text[]) from public, anon, authenticated;
grant execute on function public.count_answers(text[], text[]) to anon;
