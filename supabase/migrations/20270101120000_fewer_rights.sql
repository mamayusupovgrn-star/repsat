-- Supabase gives signed-in students every right on a new table. They only ever read, add and change their own row:
-- the rules on rows do not cover emptying a table, so that right must not be there at all.
revoke delete, truncate, references, trigger on public.progress from authenticated;

-- From here on a new table, counter or function starts closed. One the site should reach must be opened by name.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
-- Postgres itself lets everyone run a new function, and that can only be taken back for all schemas at once
alter default privileges revoke execute on functions from public;
