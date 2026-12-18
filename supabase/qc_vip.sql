-- Quokka Cafe VIP membership "Kip's Club" (Paul, 19 Dec 2026: $2 a month, 1,000 gems a month). Run once in the Supabase SQL editor,
-- AFTER qc_gems.sql and qc_gm.sql. Safe to run again.
-- Flow: the game opens a Stripe subscription Payment Link with ?client_reference_id=<user id>; the webhook (qc-stripe-webhook) calls
--   qc_vip_link on checkout.session.completed (mode subscription), qc_vip_paid on every invoice.paid (extends the period and credits the
--   monthly gems once per invoice), and qc_vip_status on customer.subscription.updated / deleted. The game reads AUTH.me.vip from qc_me.
-- Perks last until the paid period ends plus 3 days. The stipend is the one number in qc_vip_gems(): change it here.

create table if not exists public.qc_vip (
  user_id uuid primary key references auth.users on delete cascade,
  customer text unique,
  subscription text,
  status text not null default 'none',        -- active, trialing, past_due, canceled, none
  period_end timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.qc_vip enable row level security;
drop policy if exists "qc own vip" on public.qc_vip;
create policy "qc own vip" on public.qc_vip for select to authenticated using (user_id = auth.uid());

create or replace function public.qc_vip_gems() returns int language sql immutable as $$ select 1000 $$;

create or replace function public.qc_vip_active(p_user uuid) returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select status in ('active','trialing','past_due') and period_end is not null and period_end + interval '3 days' > now()
                   from qc_vip where user_id = p_user), false)
$$;

-- webhook only (service role): remember which Stripe customer is which player
create or replace function public.qc_vip_link(p_user uuid, p_customer text, p_sub text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  insert into qc_vip (user_id, customer, subscription, status) values (p_user, p_customer, p_sub, 'active')
    on conflict (user_id) do update set customer = excluded.customer, subscription = excluded.subscription, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- webhook only: a paid invoice. Extends the period and credits the monthly gems once (ref = invoice id).
create or replace function public.qc_vip_paid(p_ref text, p_customer text, p_end timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid; g int := qc_vip_gems();
begin
  select user_id into u from qc_vip where customer = p_customer;
  if u is null then return jsonb_build_object('ok', false, 'reason', 'unknown customer'); end if;   -- webhook answers 500 so Stripe retries
  update qc_vip set status = 'active', period_end = p_end, updated_at = now() where user_id = u;
  if exists (select 1 from qc_gem_tx where ref = p_ref) then return jsonb_build_object('ok', true, 'dup', true); end if;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (u, 'vip', p_ref, g);
  insert into qc_accounts (user_id, gems) values (u, g)
    on conflict (user_id) do update set gems = qc_accounts.gems + g, updated_at = now();
  return jsonb_build_object('ok', true, 'gems', g);
end $$;

-- webhook only: subscription changed or ended
create or replace function public.qc_vip_status(p_customer text, p_status text, p_end timestamptz) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  update qc_vip set status = p_status, period_end = coalesce(p_end, period_end), updated_at = now() where customer = p_customer;
  return jsonb_build_object('ok', found);
end $$;

-- qc_me also returns vip (true for a paying member; GM accounts count as members so they can test)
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
    'vip', act or qc_is_gm(), 'vip_paid', act, 'vip_end', v.period_end);
end $$;

revoke execute on function public.qc_vip_link(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.qc_vip_paid(text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.qc_vip_status(text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.qc_vip_link(uuid, text, text) to service_role;
grant execute on function public.qc_vip_paid(text, text, timestamptz) to service_role;
grant execute on function public.qc_vip_status(text, text, timestamptz) to service_role;
revoke execute on function public.qc_me() from public, anon;
grant execute on function public.qc_me() to authenticated;
