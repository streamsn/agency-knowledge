-- Question history: keep the answer, not just the question.
-- Safe to run more than once.

-- 1. Settle on one name for the timestamp column.
--    If the table was created with created_at, rename it to asked_at.
--    If neither exists, add it.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'questions'
      and column_name = 'created_at'
  ) and not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'questions'
      and column_name = 'asked_at'
  ) then
    alter table public.questions rename column created_at to asked_at;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'questions'
      and column_name = 'asked_at'
  ) then
    alter table public.questions
      add column asked_at timestamptz not null default now();
  end if;
end $$;

-- 2. Keep the answer and the sources, so nobody has to ask twice.
alter table public.questions
  add column if not exists answer        text,
  add column if not exists sources       jsonb,
  add column if not exists asked_by_name text;

-- 3. Everyone in the agency can read the agency's history. That is the whole
--    point: one person asks, the whole office can see the answer.
drop policy if exists "read agency questions" on public.questions;
create policy "read agency questions"
  on public.questions for select
  using (agency_id = public.current_agency_id());

drop policy if exists "insert agency questions" on public.questions;
create policy "insert agency questions"
  on public.questions for insert
  with check (agency_id = public.current_agency_id());

-- 4. History is read newest-first, filtered to one agency.
create index if not exists questions_agency_asked_idx
  on public.questions (agency_id, asked_at desc);
