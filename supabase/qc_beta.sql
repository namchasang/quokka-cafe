-- Close beta (Paul, 20 Dec 2026). Run once in the Supabase SQL editor, after qc_gems.sql and qc_gm.sql.
-- qc_beta = Google emails of beta testers (RLS on, no policies: nobody can read it from the game).
-- qc_is_beta() tells the game if the signed-in account is a tester (opens beta-only features).
-- qc_beta_claim() gives the Beta Tester Pack ONCE per account: 300 gems + every drivable car + the four Kip's home
-- styles (owned keys, so the Garage shows them as bought). Coins and the Beta badge piece are added by the game
-- when this answers first=true.
create table if not exists public.qc_beta (
  email text primary key,
  note text,
  added_at timestamptz not null default now(),
  claimed_at timestamptz
);
alter table public.qc_beta enable row level security;

create or replace function public.qc_is_beta()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and (
    exists (select 1 from qc_beta where email = lower(coalesce(auth.jwt() ->> 'email', '')))
    or exists (select 1 from qc_gm where email = lower(coalesce(auth.jwt() ->> 'email', ''))));
$$;

create or replace function public.qc_beta_claim()
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text; b qc_beta%rowtype; g int; o jsonb;
  items jsonb := '{"car_conv":true,"car_fourwd":true,"car_hatch":true,"car_camperute":true,"car_utetrailer":true,"set_hs_riviera":true,"set_hs_cottage":true,"set_hs_queenslander":true,"set_hs_townhouse":true}'::jsonb;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  e := lower(coalesce(auth.jwt() ->> 'email', ''));
  select * into b from qc_beta where email = e for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'not beta'); end if;
  if b.claimed_at is not null then return jsonb_build_object('ok', true, 'first', false); end if;
  insert into qc_accounts (user_id, gems, owned) values (auth.uid(), 300, items)
    on conflict (user_id) do update set gems = qc_accounts.gems + 300, owned = qc_accounts.owned || items, updated_at = now()
    returning gems, owned into g, o;
  update qc_beta set claimed_at = now() where email = e;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (auth.uid(), 'beta', 'beta:' || auth.uid()::text, 300) on conflict (ref) do nothing;
  return jsonb_build_object('ok', true, 'first', true, 'gems', g, 'owned', o);
end $$;

revoke execute on function public.qc_is_beta() from public, anon;
grant execute on function public.qc_is_beta() to authenticated;
revoke execute on function public.qc_beta_claim() from public, anon;
grant execute on function public.qc_beta_claim() to authenticated;

-- add testers like this (one row each):
-- insert into public.qc_beta (email, note) values ('tester@gmail.com', 'name') on conflict (email) do nothing;
