-- Contact messages from the public /contact page.
--
-- The Terms and the Privacy Policy both tell people to get in touch about
-- their data, so this has to work before either of those pages is true.
-- Safe to run more than once.

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  email      text not null,
  name       text,
  message    text not null,
  source     text not null default 'contact',
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

-- Anyone may write one. Nobody may read them back through the API: they are
-- read in the Supabase dashboard. An anonymous insert-only policy keeps a
-- scraper from pulling other people's messages out.
drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);

-- No select policy on purpose. With RLS on and no policy, reads return
-- nothing for every client key.
