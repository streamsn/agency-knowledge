-- Team invites, and closing the door on open sign-up.
-- Safe to run more than once.

create table if not exists public.invites (
  id          uuid primary key default gen_random_uuid(),
  agency_id   uuid not null references public.agencies(id) on delete cascade,
  email       text not null,
  role        text not null default 'staff',
  token       text not null unique,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '14 days'),
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete set null
);

alter table public.invites enable row level security;

create index if not exists invites_agency_idx on public.invites (agency_id);

-- Only people already in the agency can see or manage its invites.
drop policy if exists "agency reads invites" on public.invites;
create policy "agency reads invites"
  on public.invites for select
  using (agency_id = public.current_agency_id());

drop policy if exists "agency creates invites" on public.invites;
create policy "agency creates invites"
  on public.invites for insert
  with check (agency_id = public.current_agency_id());

drop policy if exists "agency deletes invites" on public.invites;
create policy "agency deletes invites"
  on public.invites for delete
  using (agency_id = public.current_agency_id());


-- Someone holding an invite link is not signed in yet, so they cannot read the
-- table. This returns just enough to show them who invited them — the agency
-- name and the email the invite was issued to. Nothing else leaks.
create or replace function public.invite_preview(invite_token text)
returns table (agency_name text, email text, valid boolean)
language sql
security definer
set search_path = public
as $$
  select
    a.name,
    i.email,
    (i.accepted_at is null and i.expires_at > now())
  from public.invites i
  join public.agencies a on a.id = i.agency_id
  where i.token = invite_token
  limit 1;
$$;

grant execute on function public.invite_preview(text) to anon, authenticated;


-- Called straight after the invited person creates their account. Attaches
-- them to the inviting agency.
--
-- The email check is the security here: an invite link only works for the
-- address it was issued to, so a forwarded link is useless to anyone else.
create or replace function public.accept_invite(
  invite_token text,
  user_full_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite public.invites%rowtype;
  v_email  text;
begin
  if auth.uid() is null then
    raise exception 'You must be signed in to accept an invite.';
  end if;

  select email into v_email from auth.users where id = auth.uid();

  select * into v_invite
  from public.invites
  where token = invite_token
  for update;

  if not found then
    raise exception 'That invite link is not valid.';
  end if;
  if v_invite.accepted_at is not null then
    raise exception 'That invite has already been used.';
  end if;
  if v_invite.expires_at <= now() then
    raise exception 'That invite has expired. Ask for a new one.';
  end if;
  if lower(v_invite.email) <> lower(v_email) then
    raise exception 'That invite was sent to a different email address.';
  end if;
  if exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'This account is already attached to an agency.';
  end if;

  insert into public.profiles (id, full_name, role, agency_id)
  values (auth.uid(), user_full_name, v_invite.role, v_invite.agency_id);

  update public.invites
     set accepted_at = now(),
         accepted_by = auth.uid()
   where id = v_invite.id;
end;
$$;

grant execute on function public.accept_invite(text, text) to authenticated;
