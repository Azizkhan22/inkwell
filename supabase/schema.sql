-- Inkwell database schema (Supabase Postgres).
--
-- Run this first, then seed.sql (Supabase dashboard → SQL Editor → New query).
-- The script is idempotent: running it again leaves existing data untouched.
--
-- Access model: the app talks to the database only from server code, using the
-- service-role key, and enforces every permission check in lib/access.ts.
-- Row Level Security is enabled with NO policies, so the public anon key and
-- any signed-in Supabase client are denied by default (service role bypasses RLS).

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id    uuid primary key default gen_random_uuid(),
  email text not null unique,
  name  text not null,

  constraint users_email_lowercase check (email = lower(email)),
  constraint users_name_not_blank  check (length(trim(name)) > 0)
);

-- ---------------------------------------------------------------------------
-- documents
-- ---------------------------------------------------------------------------
create table if not exists public.documents (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.users (id) on delete cascade,
  title      text not null default 'Untitled document',
  content    text not null default '',            -- Tiptap HTML
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Mirrors the API validation (1–200 chars) so bad data can't slip in another way.
  constraint documents_title_length check (char_length(title) between 1 and 200)
);

-- Dashboard query: "my documents, most recently edited first".
create index if not exists documents_owner_id_updated_at_idx
  on public.documents (owner_id, updated_at desc);

-- ---------------------------------------------------------------------------
-- document_shares
-- ---------------------------------------------------------------------------
create table if not exists public.document_shares (
  document_id uuid not null references public.documents (id) on delete cascade,
  user_id     uuid not null references public.users (id) on delete cascade,
  created_at  timestamptz not null default now(),

  primary key (document_id, user_id)
);

-- "Shared with me" query looks shares up by user; the primary key covers lookups by document.
create index if not exists document_shares_user_id_idx
  on public.document_shares (user_id);

-- ---------------------------------------------------------------------------
-- Keep documents.updated_at correct on every update, whoever writes the row.
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists documents_set_updated_at on public.documents;
create trigger documents_set_updated_at
  before update on public.documents
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security: deny-by-default for every non-service-role client.
-- ---------------------------------------------------------------------------
alter table public.users           enable row level security;
alter table public.documents       enable row level security;
alter table public.document_shares enable row level security;
