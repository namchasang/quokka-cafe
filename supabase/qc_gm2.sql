-- GM Console round 2 (Paul, 20 Dec 2026): game-wide switches, announcements, GM admin list. Run after qc_gm.sql, qc_beta2.sql. Safe to run again.
-- qc_flags: key/value settings the game reads (public, no secrets!). qc_announce: messages shown once to every player in the game.
create table if not exists public.qc_flags (key text primary key, value jsonb not null default 'null'::jsonb, note text, updated_at timestamptz not null default now());
alter table public.qc_flags enable row level security;
create table if not exists public.qc_announce (
  id bigserial primary key, text_en text not null, text_th text, level text not null default 'info' check (level in ('info','warn')),
  starts_at timestamptz not null default now(), ends_at timestamptz, active boolean not null default true, created_by text, created_at timestamptz not null default now());
alter table public.qc_announce enable row level security;

-- public read for the game (anon + signed in)
create or replace function public.qc_public_config() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'flags', coalesce((select jsonb_object_agg(key, value) from qc_flags), '{}'::jsonb),
    'announce', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'en', text_en, 'th', text_th, 'level', level) order by id)
       from qc_announce where active and now() >= starts_at and (ends_at is null or now() < ends_at)), '[]'::jsonb))
$$;
grant execute on function public.qc_public_config() to anon, authenticated;

create or replace function public.qc_gm_flags_get() returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  return jsonb_build_object('ok', true, 'flags', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'value', value, 'note', note, 'updated_at', updated_at) order by key) from qc_flags), '[]'::jsonb));
end $$;
create or replace function public.qc_gm_flag_set(p_key text, p_value jsonb, p_note text default null) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if p_key !~ '^[a-z0-9_]{2,40}$' then return jsonb_build_object('ok', false, 'reason', 'key'); end if;
  insert into qc_flags (key, value, note) values (p_key, coalesce(p_value, 'null'::jsonb), left(p_note, 120))
    on conflict (key) do update set value = excluded.value, note = coalesce(excluded.note, qc_flags.note), updated_at = now();
  perform qc_gm_log_add('flag_set', p_key, jsonb_build_object('value', p_value));
  return jsonb_build_object('ok', true);
end $$;
create or replace function public.qc_gm_flag_del(p_key text) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  delete from qc_flags where key = p_key; perform qc_gm_log_add('flag_del', p_key, null); return jsonb_build_object('ok', true);
end $$;

create or replace function public.qc_gm_announce_list() returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  return jsonb_build_object('ok', true, 'list', coalesce((select jsonb_agg(to_jsonb(a) order by a.id desc) from (select * from qc_announce order by id desc limit 50) a), '[]'::jsonb));
end $$;
create or replace function public.qc_gm_announce_add(p_en text, p_th text, p_level text, p_starts timestamptz, p_ends timestamptz) returns jsonb language plpgsql security definer set search_path = public as $$
declare i bigint;
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if coalesce(trim(p_en), '') = '' or length(p_en) > 300 then return jsonb_build_object('ok', false, 'reason', 'text'); end if;
  if p_level not in ('info', 'warn') then return jsonb_build_object('ok', false, 'reason', 'level'); end if;
  insert into qc_announce (text_en, text_th, level, starts_at, ends_at, created_by) values (trim(p_en), nullif(trim(coalesce(p_th, '')), ''), p_level, coalesce(p_starts, now()), p_ends, qc_gm_who()) returning id into i;
  perform qc_gm_log_add('announce_add', i::text, jsonb_build_object('en', p_en));
  return jsonb_build_object('ok', true, 'id', i);
end $$;
create or replace function public.qc_gm_announce_set(p_id bigint, p_active boolean) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  update qc_announce set active = p_active where id = p_id; perform qc_gm_log_add('announce_set', p_id::text, jsonb_build_object('active', p_active)); return jsonb_build_object('ok', true);
end $$;

-- GM admin list: add by email, remove (never yourself, never the last one)
create or replace function public.qc_gm_admins_add(p_email text, p_note text default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return jsonb_build_object('ok', false, 'reason', 'email'); end if;
  insert into qc_gm (email, note) values (e, left(coalesce(p_note, ''), 80)) on conflict (email) do update set note = excluded.note;
  perform qc_gm_log_add('gm_add', e, null); return jsonb_build_object('ok', true);
end $$;
create or replace function public.qc_gm_admins_remove(p_email text) returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if e = qc_gm_who() then return jsonb_build_object('ok', false, 'reason', 'self'); end if;
  if (select count(*) from qc_gm) <= 1 then return jsonb_build_object('ok', false, 'reason', 'last'); end if;
  delete from qc_gm where email = e; perform qc_gm_log_add('gm_remove', e, null); return jsonb_build_object('ok', true);
end $$;

do $$ declare f text; begin
  foreach f in array array['qc_gm_flags_get()', 'qc_gm_flag_set(text,jsonb,text)', 'qc_gm_flag_del(text)', 'qc_gm_announce_list()',
    'qc_gm_announce_add(text,text,text,timestamptz,timestamptz)', 'qc_gm_announce_set(bigint,boolean)', 'qc_gm_admins_add(text,text)', 'qc_gm_admins_remove(text)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
