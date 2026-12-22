-- Reports from the feedback form. Anyone may add one, signed in or not; nobody can read, change or delete
-- them through the API. The owner reads them in the Supabase dashboard.
create table public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  topic text not null,
  question text not null default '',
  message text not null,
  email text not null default '',
  -- The form has no sign-in, so the sizes are held here
  constraint feedback_topic_size check (char_length(topic) between 1 and 60),
  constraint feedback_question_size check (char_length(question) <= 80),
  constraint feedback_message_size check (char_length(btrim(message)) >= 1 and char_length(message) <= 4000),
  constraint feedback_email_size check (char_length(email) <= 254)
);

alter table public.feedback enable row level security;

create policy "anyone: send" on public.feedback for insert to anon, authenticated
  with check (true);

-- Only the four fields the form sends: the id and the time are the database's own
revoke all on public.feedback from anon, authenticated;
grant insert (topic, question, message, email) on public.feedback to anon, authenticated;
