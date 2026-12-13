-- Game Master by Google account (Paul, 13 Dec 2026): a signed-in player whose account is in qc_gm becomes GM on every device.
-- The list is checked on the server; nobody can read the table from the game (RLS on, no policies).
create table if not exists public.qc_gm (
  email text primary key,
  note text,
  added_at timestamptz not null default now()
);
alter table public.qc_gm enable row level security;

create or replace function public.qc_is_gm()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and exists (
    select 1 from qc_gm where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke execute on function public.qc_is_gm() from public, anon;
grant execute on function public.qc_is_gm() to authenticated;

insert into public.qc_gm (email, note) values ('ra14105@gmail.com', 'Paul') on conflict (email) do nothing;
