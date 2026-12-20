-- Beta window + GM Console (Paul, 20 Dec 2026). Run once in the Supabase SQL editor AFTER qc_beta.sql, qc_gm.sql, qc_gems.sql and qc_vip.sql. Safe to run again.
-- 1. qc_beta_cfg: one row that says who gets the Beta Tester Pack and when.
--      mode 'off'  = nobody gets it, 'list' = only emails in qc_beta, 'all' = every signed-in player between starts_at and ends_at
--      (plus the list, whenever mode is not 'off'). Dates are only read in mode 'all'.
-- 2. qc_beta_claims: who already got what (one row per account), so the pack is given once per account.
--      basic = 300 gems (the game adds coins, the camper van and the Beta badge once per save); full = cars + Kip's home styles (list only).
-- 3. qc_beta_claim() is rewritten for that. Everything qc_gm_* is for the GM Console page (gm.html) and works only for accounts in qc_gm.
-- 4. qc_gm_log: every change a GM makes through the console.

create table if not exists public.qc_beta_cfg (
  id int primary key default 1 check (id = 1),
  mode text not null default 'all' check (mode in ('off', 'list', 'all')),
  starts_at timestamptz,
  ends_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.qc_beta_cfg enable row level security;
insert into public.qc_beta_cfg (id, mode, starts_at, ends_at)
  values (1, 'all', '2026-12-20 00:00:00+08', '2027-01-04 00:00:00+08') on conflict (id) do nothing;

create table if not exists public.qc_beta_claims (
  user_id uuid primary key references auth.users on delete cascade,
  basic_at timestamptz,
  full_at timestamptz
);
alter table public.qc_beta_claims enable row level security;

create table if not exists public.qc_gm_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  gm text not null,
  action text not null,
  target text,
  detail jsonb
);
alter table public.qc_gm_log enable row level security;

create or replace function public.qc_beta_open()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select mode = 'all' and now() >= coalesce(starts_at, '-infinity') and now() < coalesce(ends_at, 'infinity') from qc_beta_cfg where id = 1), false)
$$;

-- who is a tester (list or GM); the game uses it for beta-only features
create or replace function public.qc_is_beta()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    exists (select 1 from qc_beta where email = lower(coalesce(auth.jwt() ->> 'email', '')))
    or exists (select 1 from qc_gm where email = lower(coalesce(auth.jwt() ->> 'email', ''))));
$$;

create or replace function public.qc_beta_claim()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  e text; uid uuid := auth.uid(); mode text; listed boolean; open boolean; c qc_beta_claims%rowtype;
  first boolean := false; ffirst boolean := false; g int; o jsonb;
  items jsonb := '{"car_conv":true,"car_fourwd":true,"car_hatch":true,"car_camperute":true,"car_utetrailer":true,"set_hs_riviera":true,"set_hs_cottage":true,"set_hs_queenslander":true,"set_hs_townhouse":true}'::jsonb;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  e := lower(coalesce(auth.jwt() ->> 'email', ''));
  select cfg.mode into mode from qc_beta_cfg cfg where cfg.id = 1;
  if coalesce(mode, 'off') = 'off' then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;
  listed := exists (select 1 from qc_beta where email = e);
  open := qc_beta_open();
  if not listed and not open then return jsonb_build_object('ok', false, 'reason', 'closed'); end if;
  insert into qc_beta_claims (user_id) values (uid) on conflict do nothing;
  select * into c from qc_beta_claims where user_id = uid for update;
  if c.basic_at is null then
    insert into qc_accounts (user_id, gems) values (uid, 300)
      on conflict (user_id) do update set gems = qc_accounts.gems + 300, updated_at = now();
    insert into qc_gem_tx (user_id, kind, ref, gems) values (uid, 'beta', 'beta:' || uid::text, 300) on conflict (ref) do nothing;
    update qc_beta_claims set basic_at = now() where user_id = uid;
    first := true;
  end if;
  if listed and c.full_at is null then
    insert into qc_accounts (user_id, owned) values (uid, items)
      on conflict (user_id) do update set owned = qc_accounts.owned || items, updated_at = now();
    update qc_beta_claims set full_at = now() where user_id = uid;
    update qc_beta set claimed_at = coalesce(claimed_at, now()) where email = e;
    ffirst := true;
  end if;
  select gems, owned into g, o from qc_accounts where user_id = uid;
  return jsonb_build_object('ok', true, 'first', first, 'full_first', ffirst, 'listed', listed, 'gems', g, 'owned', o);
end $$;

revoke execute on function public.qc_beta_open() from public, anon;
grant execute on function public.qc_beta_open() to authenticated;
revoke execute on function public.qc_is_beta() from public, anon;
grant execute on function public.qc_is_beta() to authenticated;
revoke execute on function public.qc_beta_claim() from public, anon;
grant execute on function public.qc_beta_claim() to authenticated;

-- ---------------- GM Console (all functions check qc_is_gm() first) ----------------
create or replace function public.qc_gm_who() returns text language sql stable security definer set search_path = public as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.qc_gm_log_add(p_action text, p_target text, p_detail jsonb)
returns void language sql security definer set search_path = public as $$
  insert into qc_gm_log (gm, action, target, detail) values (qc_gm_who(), p_action, p_target, p_detail)
$$;

-- overview: config, tester list, counts
create or replace function public.qc_gm_beta_get()
returns jsonb language plpgsql security definer set search_path = public as $$
declare cfg qc_beta_cfg%rowtype;
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  select * into cfg from qc_beta_cfg where id = 1;
  return jsonb_build_object('ok', true,
    'mode', cfg.mode, 'starts_at', cfg.starts_at, 'ends_at', cfg.ends_at, 'open', qc_beta_open(), 'now', now(),
    'list', coalesce((select jsonb_agg(jsonb_build_object('email', email, 'note', note, 'added_at', added_at, 'claimed_at', claimed_at) order by added_at) from qc_beta), '[]'::jsonb),
    'counts', jsonb_build_object(
      'accounts', (select count(*) from qc_accounts),
      'new_24h', (select count(*) from auth.users where created_at > now() - interval '1 day'),
      'new_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
      'beta_basic', (select count(*) from qc_beta_claims where basic_at is not null),
      'beta_full', (select count(*) from qc_beta_claims where full_at is not null),
      'vip', (select count(*) from qc_vip where qc_vip_active(user_id)),
      'gems_total', (select coalesce(sum(gems), 0) from qc_accounts)),
    'gms', coalesce((select jsonb_agg(email order by email) from qc_gm), '[]'::jsonb));
end $$;

create or replace function public.qc_gm_beta_set(p_mode text, p_starts timestamptz, p_ends timestamptz)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if p_mode not in ('off', 'list', 'all') then return jsonb_build_object('ok', false, 'reason', 'mode'); end if;
  if p_starts is not null and p_ends is not null and p_ends <= p_starts then return jsonb_build_object('ok', false, 'reason', 'dates'); end if;
  insert into qc_beta_cfg (id, mode, starts_at, ends_at) values (1, p_mode, p_starts, p_ends)
    on conflict (id) do update set mode = p_mode, starts_at = p_starts, ends_at = p_ends, updated_at = now();
  perform qc_gm_log_add('beta_set', p_mode, jsonb_build_object('starts', p_starts, 'ends', p_ends));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.qc_gm_beta_list_add(p_email text, p_note text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return jsonb_build_object('ok', false, 'reason', 'email'); end if;
  insert into qc_beta (email, note) values (e, left(coalesce(p_note, ''), 80)) on conflict (email) do update set note = excluded.note;
  perform qc_gm_log_add('beta_list_add', e, jsonb_build_object('note', p_note));
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.qc_gm_beta_list_remove(p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, '')));
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  delete from qc_beta where email = e;
  perform qc_gm_log_add('beta_list_remove', e, null);
  return jsonb_build_object('ok', true);
end $$;

-- find accounts by email, nickname or user id (empty = newest first)
create or replace function public.qc_gm_accounts(p_q text, p_limit int default 40)
returns jsonb language plpgsql security definer set search_path = public as $$
declare q text := lower(trim(coalesce(p_q, ''))); r jsonb;
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  select coalesce(jsonb_agg(x order by (x ->> 'created_at') desc), '[]'::jsonb) into r from (
    select jsonb_build_object(
      'user_id', u.id, 'email', u.email, 'nick', a.nick, 'gems', coalesce(a.gems, 0), 'owned', coalesce(a.owned, '{}'::jsonb),
      'created_at', u.created_at, 'last_sign_in', u.last_sign_in_at,
      'saves', (select count(*) from qc_cloud c where c.user_id = u.id),
      'vip', coalesce((select v.status from qc_vip v where v.user_id = u.id), 'none'),
      'beta_basic', (select b.basic_at from qc_beta_claims b where b.user_id = u.id),
      'beta_full', (select b.full_at from qc_beta_claims b where b.user_id = u.id),
      'listed', exists (select 1 from qc_beta l where l.email = lower(u.email)),
      'gm', exists (select 1 from qc_gm m where m.email = lower(u.email))) as x
    from auth.users u left join qc_accounts a on a.user_id = u.id
    where q = '' or lower(coalesce(u.email, '')) like '%' || q || '%' or lower(coalesce(a.nick, '')) like '%' || q || '%' or u.id::text = q
    order by u.created_at desc limit greatest(1, least(coalesce(p_limit, 40), 200))) s;
  return jsonb_build_object('ok', true, 'accounts', r);
end $$;

create or replace function public.qc_gm_account_tx(p_user uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  return jsonb_build_object('ok', true, 'tx', coalesce((select jsonb_agg(jsonb_build_object('at', at, 'kind', kind, 'gems', gems, 'item', item) order by at desc)
    from (select * from qc_gem_tx where user_id = p_user order by at desc limit 40) t), '[]'::jsonb));
end $$;

-- give or take gems / owned keys for one account (gems change -100000..100000, never below 0)
create or replace function public.qc_gm_give(p_user uuid, p_gems int, p_add jsonb, p_remove text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare d int := coalesce(p_gems, 0); k text; g int; g0 int; o jsonb; add_ jsonb := coalesce(p_add, '{}'::jsonb);
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  if d < -100000 or d > 100000 then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
  if jsonb_typeof(add_) <> 'object' then return jsonb_build_object('ok', false, 'reason', 'items'); end if;
  if not exists (select 1 from auth.users where id = p_user) then return jsonb_build_object('ok', false, 'reason', 'no account'); end if;
  insert into qc_accounts (user_id) values (p_user) on conflict do nothing;
  select gems into g0 from qc_accounts where user_id = p_user;
  update qc_accounts set gems = greatest(0, gems + d), owned = owned || add_, updated_at = now() where user_id = p_user;
  if p_remove is not null then
    foreach k in array p_remove loop update qc_accounts set owned = owned - k where user_id = p_user; end loop;
  end if;
  select gems, owned into g, o from qc_accounts where user_id = p_user;
  if g <> g0 then insert into qc_gem_tx (user_id, kind, ref, gems) values (p_user, 'gm', 'gm:' || gen_random_uuid()::text, g - g0); end if;
  perform qc_gm_log_add('give', p_user::text, jsonb_build_object('gems', d, 'add', add_, 'remove', p_remove));
  return jsonb_build_object('ok', true, 'gems', g, 'owned', o);
end $$;

-- let a player claim the beta pack again (clears their claim rows; the next sign-in in the window gives gems again)
create or replace function public.qc_gm_beta_reset(p_user uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  delete from qc_beta_claims where user_id = p_user;
  delete from qc_gem_tx where user_id = p_user and ref = 'beta:' || p_user::text;
  update qc_beta set claimed_at = null where email = (select lower(email) from auth.users where id = p_user);
  perform qc_gm_log_add('beta_reset', p_user::text, null);
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.qc_gm_log_get(p_limit int default 60)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_is_gm() then return jsonb_build_object('ok', false, 'reason', 'not gm'); end if;
  return jsonb_build_object('ok', true, 'log', coalesce((select jsonb_agg(to_jsonb(l) order by l.at desc)
    from (select at, gm, action, target, detail from qc_gm_log order by at desc limit greatest(1, least(coalesce(p_limit, 60), 300))) l), '[]'::jsonb));
end $$;

do $$ declare f text; begin
  foreach f in array array[
    'qc_gm_who()', 'qc_gm_log_add(text,text,jsonb)', 'qc_gm_beta_get()', 'qc_gm_beta_set(text,timestamptz,timestamptz)',
    'qc_gm_beta_list_add(text,text)', 'qc_gm_beta_list_remove(text)', 'qc_gm_accounts(text,int)', 'qc_gm_account_tx(uuid)',
    'qc_gm_give(uuid,int,jsonb,text[])', 'qc_gm_beta_reset(uuid)', 'qc_gm_log_get(int)']
  loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated';
  end loop;
end $$;
-- the two helpers are for the functions above only: nobody calls them from outside
revoke execute on function public.qc_gm_who() from authenticated;
revoke execute on function public.qc_gm_log_add(text, text, jsonb) from authenticated;
