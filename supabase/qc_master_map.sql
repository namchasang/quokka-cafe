-- Quokka Cafe: the Master Builder publishes the Rottnest map straight into the real game (Paul, 5 Dec 2026)
-- Run once in the Quokka Cafe Supabase project: Supabase -> SQL Editor -> New query -> paste this file -> change the
-- password on the last line -> Run. Safe to run again (running it again with a new password changes the password).
-- After that, every "Download" in the Master Builder (Rottnest) also publishes the map; the game picks up the newest one.
create extension if not exists pgcrypto with schema extensions;

-- published maps (newest wins); everyone may read them
create table if not exists public.qc_master_map (
  id bigserial primary key,
  town text not null default 'rott',
  map jsonb not null check (pg_column_size(map) < 1500000),
  ver int,
  published_at timestamptz not null default now()
);
alter table public.qc_master_map enable row level security;
drop policy if exists "qc master map read" on public.qc_master_map;
create policy "qc master map read" on public.qc_master_map for select to anon, authenticated using (true);

-- the publish password (stored as a hash; nobody can read this table)
create table if not exists public.qc_master_key (
  id int primary key default 1 check (id = 1),
  hash text not null
);
alter table public.qc_master_key enable row level security;

-- publish: only with the right password; keeps the last 20 maps per town
create or replace function public.qc_publish_master(p_key text, p_map jsonb, p_town text default 'rott')
returns bigint language plpgsql security definer set search_path = public, extensions as $$
declare h text; nid bigint;
begin
  select hash into h from public.qc_master_key where id = 1;
  if h is null or extensions.crypt(p_key, h) <> h then raise exception 'wrong publish password'; end if;
  if p_map is null or jsonb_typeof(p_map->'h') <> 'array' then raise exception 'not a map'; end if;
  insert into public.qc_master_map (town, map, ver) values (coalesce(p_town, 'rott'), p_map, nullif(p_map->>'ver', '')::int) returning id into nid;
  delete from public.qc_master_map where town = coalesce(p_town, 'rott') and id < nid - 20;
  return nid;
end $$;
revoke all on function public.qc_publish_master(text, jsonb, text) from public;
grant execute on function public.qc_publish_master(text, jsonb, text) to anon, authenticated;

-- YOUR PUBLISH PASSWORD: change 'change-this-password' before running (the Master Builder asks for it once per device)
insert into public.qc_master_key (id, hash) values (1, extensions.crypt('change-this-password', extensions.gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;
