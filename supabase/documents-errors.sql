-- Store why a document failed, so the screen can say something useful.
alter table public.documents
  add column if not exists error_message text;
