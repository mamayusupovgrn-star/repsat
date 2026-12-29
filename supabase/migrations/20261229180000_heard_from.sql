-- How students say they heard about the site, asked once after signing in. One total for each answer and nothing
-- else: not who gave it, or when.
create table public.heard_from (
  answer text primary key,
  students integer not null default 0,
  -- The answers the site offers, and no others
  constraint heard_from_answer check (answer in ('search', 'friend', 'teacher', 'telegram', 'social', 'youtube', 'other'))
);

-- Which accounts have answered, so that each is counted once. It does not say what the answer was, and the row
-- goes when the account is deleted.
create table public.heard_from_told (
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- No rules for anyone: the owner reads the totals in the Supabase dashboard, and the site adds to them
-- through tell_heard_from alone
alter table public.heard_from enable row level security;
alter table public.heard_from_told enable row level security;
revoke all on public.heard_from, public.heard_from_told from anon, authenticated;

create function public.tell_heard_from(answer text) returns void
  language plpgsql
  security definer -- the site may not touch the tables themselves
  set search_path = ''
as $$
declare
  given alias for $1;
begin
  if auth.uid() is null then
    raise exception 'Sign in first' using errcode = '28000';
  end if;
  if given is null or given not in ('search', 'friend', 'teacher', 'telegram', 'social', 'youtube', 'other') then
    raise exception 'Not one of the answers' using errcode = '22023';
  end if;

  insert into public.heard_from_told (user_id) values (auth.uid()) on conflict do nothing;
  -- Already answered: an account is counted once, whatever it sends later
  if not found then
    return;
  end if;

  insert into public.heard_from as h (answer, students) values (given, 1)
    on conflict on constraint heard_from_pkey do update set students = h.students + 1;
end;
$$;

-- Signed-in students only: an account is what keeps a made-up answer from being sent again and again
revoke all on function public.tell_heard_from(text) from public, anon, authenticated;
grant execute on function public.tell_heard_from(text) to authenticated;
