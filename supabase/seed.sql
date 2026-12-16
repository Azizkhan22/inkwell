-- Demo users for the mock sign-in. Run after schema.sql.
-- Idempotent: re-running keeps existing users and refreshes their display names.
--
-- The fixed UUIDs make the demo users easy to reference in curl requests and tests.

insert into public.users (id, email, name) values
  ('00000000-0000-4000-8000-000000000001', 'alice@ajaia.test', 'Alice'),
  ('00000000-0000-4000-8000-000000000002', 'bob@ajaia.test',   'Bob'),
  ('00000000-0000-4000-8000-000000000003', 'carol@ajaia.test', 'Carol')
on conflict (email) do update
  set name = excluded.name;
