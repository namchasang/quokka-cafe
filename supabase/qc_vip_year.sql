-- Kip's Club yearly plan (Paul, 20 Dec 2026: "ทาง ก"). Run once in the Supabase SQL editor AFTER qc_vip.sql. Safe to run again.
-- Yearly members pay once a year (A$19.20, Stripe price price_1UodeOEbTScdka3GarDHSQoo) and CLAIM 1,000 gems in the game once
-- each calendar month (Perth time) while the membership is active. A refund/cancel ends the claims; nothing is paid out ahead.
-- Monthly members keep getting their gems on each paid invoice (qc_vip_paid).
-- The webhook calls qc_vip_year for a paid invoice whose period is longer than 40 days.

alter table public.qc_vip add column if not exists plan text;   -- 'month' | 'year' | null (trial, not paid yet)

-- monthly paid invoice: as before, and remember the plan
create or replace function public.qc_vip_paid(p_ref text, p_customer text, p_end timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid; g int := qc_vip_gems();
begin
  select user_id into u from qc_vip where customer = p_customer;
  if u is null then return jsonb_build_object('ok', false, 'reason', 'unknown customer'); end if;
  update qc_vip set status = 'active', plan = 'month', period_end = p_end, updated_at = now() where user_id = u;
  if exists (select 1 from qc_gem_tx where ref = p_ref) then return jsonb_build_object('ok', true, 'dup', true); end if;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (u, 'vip', p_ref, g);
  insert into qc_accounts (user_id, gems) values (u, g)
    on conflict (user_id) do update set gems = qc_accounts.gems + g, updated_at = now();
  return jsonb_build_object('ok', true, 'gems', g);
end $$;

-- webhook only: a paid YEARLY invoice. Extends the period, no gems here (they are claimed month by month).
create or replace function public.qc_vip_year(p_ref text, p_customer text, p_end timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  select user_id into u from qc_vip where customer = p_customer;
  if u is null then return jsonb_build_object('ok', false, 'reason', 'unknown customer'); end if;
  update qc_vip set status = 'active', plan = 'year', period_end = p_end, updated_at = now() where user_id = u;
  return jsonb_build_object('ok', true, 'plan', 'year');
end $$;

create or replace function public.qc_vip_month_key() returns text language sql stable as $$
  select to_char(now() at time zone 'Australia/Perth', 'YYYY-MM')
$$;

-- player: claim this month's 1,000 gems (yearly members only, once per calendar month)
create or replace function public.qc_vip_claim() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); v qc_vip%rowtype; g int := qc_vip_gems(); r text;
begin
  if u is null then return jsonb_build_object('ok', false, 'reason', 'sign in'); end if;
  select * into v from qc_vip where user_id = u;
  if v.user_id is null or v.plan is distinct from 'year' or not qc_vip_active(u) then
    return jsonb_build_object('ok', false, 'reason', 'not a yearly member'); end if;
  r := 'vipy:' || u::text || ':' || qc_vip_month_key();
  if exists (select 1 from qc_gem_tx where ref = r) then return jsonb_build_object('ok', false, 'reason', 'claimed', 'dup', true); end if;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (u, 'vip', r, g);
  insert into qc_accounts (user_id, gems) values (u, g)
    on conflict (user_id) do update set gems = qc_accounts.gems + g, updated_at = now();
  return jsonb_build_object('ok', true, 'gems', g, 'total', (select gems from qc_accounts where user_id = u));
end $$;

-- qc_me: also the plan and whether this month's yearly gems were claimed
create or replace function public.qc_me()
returns jsonb language plpgsql security definer set search_path = public as $$
declare a qc_accounts%rowtype; s jsonb; v qc_vip%rowtype; act boolean;
begin
  if auth.uid() is null then return null; end if;
  insert into qc_accounts (user_id) values (auth.uid()) on conflict do nothing;
  select * into a from qc_accounts where user_id = auth.uid();
  select coalesce(jsonb_agg(jsonb_build_object('slot', slot, 'day', day, 'saved_at', saved_at) order by slot), '[]'::jsonb) into s from qc_cloud where user_id = auth.uid();
  select * into v from qc_vip where user_id = auth.uid();
  act := qc_vip_active(auth.uid());
  return jsonb_build_object('nick', a.nick, 'owned', a.owned, 'saves', s, 'gems', a.gems,
    'vip', act or qc_is_gm(), 'vip_paid', act, 'vip_end', v.period_end, 'vip_plan', v.plan, 'vip_status', v.status,
    'vip_claimed', exists (select 1 from qc_gem_tx where ref = 'vipy:' || auth.uid()::text || ':' || qc_vip_month_key()));
end $$;

revoke execute on function public.qc_vip_paid(text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.qc_vip_year(text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.qc_vip_paid(text, text, timestamptz) to service_role;
grant execute on function public.qc_vip_year(text, text, timestamptz) to service_role;
revoke execute on function public.qc_vip_claim() from public, anon;
grant execute on function public.qc_vip_claim() to authenticated;
revoke execute on function public.qc_me() from public, anon;
grant execute on function public.qc_me() to authenticated;
