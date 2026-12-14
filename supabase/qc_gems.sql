-- Quokka Cafe gems (gem shop round 2, Paul 13 Dec 2026). Run once AFTER qc_accounts_rank_shop.sql:
--   Supabase -> SQL Editor -> New query -> paste this file -> Run. Safe to run again.
-- How a purchase works:
--   1. The game opens a Stripe Payment Link with ?client_reference_id=<the player's Supabase user id>.
--   2. Stripe sends checkout.session.completed to the Edge Function qc-stripe-webhook (supabase/functions/qc-stripe-webhook).
--   3. The function checks Stripe's signature and calls qc_gem_credit with the service role: gems go onto qc_accounts.gems.
--   4. In the game the player spends gems with qc_gem_spend(item): the price comes from qc_gem_items (never from the game),
--      the item is added to qc_accounts.owned. Gems buy looks only (rides, decor sets, cars, boats, bedrooms, outfits).
-- After creating the Stripe Payment Links, put each link's id (plink_...) into qc_gem_packs (see the bottom of this file).

alter table public.qc_accounts add column if not exists gems int not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'qc_accounts_gems_nonneg') then
    alter table public.qc_accounts add constraint qc_accounts_gems_nonneg check (gems >= 0);
  end if; end $$;

-- gem packs sold through Stripe Payment Links (no policies: only the functions below read it)
create table if not exists public.qc_gem_packs (
  link_id text primary key,                 -- Stripe Payment Link id, plink_...
  pack text not null,                       -- p1..p5, pw
  gems int not null check (gems > 0),
  aud_cents int not null check (aud_cents > 0),
  once boolean not null default false,      -- welcome pack: items only the first time
  items jsonb not null default '[]'::jsonb  -- owned keys given with the pack
);
alter table public.qc_gem_packs enable row level security;

-- what gems can buy, and the price (the game shows these; the server charges these)
create table if not exists public.qc_gem_items (
  item text primary key,
  gems int not null check (gems > 0),
  kind text not null default 'look'
);
alter table public.qc_gem_items enable row level security;
drop policy if exists "qc gem items are public" on public.qc_gem_items;
create policy "qc gem items are public" on public.qc_gem_items for select using (true);

insert into public.qc_gem_items (item, gems, kind) values
  ('ride_cruiser',350,'ride'),('ride_scooter',450,'ride'),('ride_cargo',550,'ride'),('ride_tandem',600,'ride'),('ride_quad',650,'ride'),
  ('set_dx',400,'set'),('set_ds',350,'set'),('set_dw',400,'set'),('set_thai',400,'set'),
  ('car_conv',800,'car'),('car_fourwd',900,'car'),('int_beach',300,'bedroom'),('int_star',350,'bedroom'),('int_xmas',300,'bedroom'),
  ('ride_bigbike',700,'ride'),('ride_chopper',650,'ride'),('car_hatch',750,'car'),('car_camperute',950,'car'),('car_utetrailer',1100,'car'),
  ('boat_row',300,'boat'),('boat_kayak',450,'boat'),('boat_sail',600,'boat'),('boat_glass',700,'boat'),('boat_coffeeboat',750,'boat'),
  ('skin_brick',120,'skin'),('skin_sea',120,'skin'),('skin_sage',120,'skin'),('skin_mustard',120,'skin'),('skin_coral',120,'skin')
on conflict (item) do update set gems = excluded.gems, kind = excluded.kind;

-- every gem movement (purchase credit or spend); ref = Stripe Checkout Session id, so a webhook sent twice credits once
create table if not exists public.qc_gem_tx (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null,                 -- 'buy:p3' or 'spend'
  ref text unique,
  gems int not null,
  item text,
  at timestamptz not null default now()
);
alter table public.qc_gem_tx enable row level security;
drop policy if exists "qc own gem history" on public.qc_gem_tx;
create policy "qc own gem history" on public.qc_gem_tx for select to authenticated using (user_id = auth.uid());

-- called only by the webhook Edge Function (service role)
create or replace function public.qc_gem_credit(p_ref text, p_user uuid, p_link text, p_cents int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare k qc_gem_packs%rowtype; first boolean; its jsonb := '{}'::jsonb;
begin
  select * into k from qc_gem_packs where link_id = p_link;
  if not found then return jsonb_build_object('ok', false, 'reason', 'unknown link'); end if;
  if coalesce(p_cents, 0) < k.aud_cents then return jsonb_build_object('ok', false, 'reason', 'amount'); end if;
  if exists (select 1 from qc_gem_tx where ref = p_ref) then return jsonb_build_object('ok', true, 'dup', true); end if;
  first := not exists (select 1 from qc_gem_tx where user_id = p_user and kind = 'buy:' || k.pack);
  if not k.once or first then select coalesce(jsonb_object_agg(x, true), '{}'::jsonb) into its from jsonb_array_elements_text(k.items) x; end if;
  insert into qc_gem_tx (user_id, kind, ref, gems) values (p_user, 'buy:' || k.pack, p_ref, k.gems);
  insert into qc_accounts (user_id, gems, owned) values (p_user, k.gems, its)
    on conflict (user_id) do update set gems = qc_accounts.gems + k.gems, owned = qc_accounts.owned || its, updated_at = now();
  return jsonb_build_object('ok', true, 'gems', k.gems);
end $$;

-- the player spends gems on one item
create or replace function public.qc_gem_spend(p_item text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare price int; a qc_accounts%rowtype;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  select gems into price from qc_gem_items where item = p_item;
  if price is null then return jsonb_build_object('ok', false, 'reason', 'item'); end if;
  insert into qc_accounts (user_id) values (auth.uid()) on conflict do nothing;
  select * into a from qc_accounts where user_id = auth.uid() for update;
  if coalesce((a.owned ->> p_item)::boolean, false) then return jsonb_build_object('ok', true, 'already', true, 'gems', a.gems, 'owned', a.owned); end if;
  if a.gems < price then return jsonb_build_object('ok', false, 'reason', 'gems', 'gems', a.gems, 'price', price); end if;
  update qc_accounts set gems = gems - price, owned = owned || jsonb_build_object(p_item, true), updated_at = now()
    where user_id = auth.uid() returning * into a;
  insert into qc_gem_tx (user_id, kind, gems, item) values (auth.uid(), 'spend', -price, p_item);
  return jsonb_build_object('ok', true, 'gems', a.gems, 'owned', a.owned);
end $$;

-- qc_me now also returns the gem balance
create or replace function public.qc_me()
returns jsonb language plpgsql security definer set search_path = public as $$
declare a qc_accounts%rowtype; s jsonb;
begin
  if auth.uid() is null then return null; end if;
  insert into qc_accounts (user_id) values (auth.uid()) on conflict do nothing;
  select * into a from qc_accounts where user_id = auth.uid();
  select coalesce(jsonb_agg(jsonb_build_object('slot', slot, 'day', day, 'saved_at', saved_at) order by slot), '[]'::jsonb) into s from qc_cloud where user_id = auth.uid();
  return jsonb_build_object('nick', a.nick, 'owned', a.owned, 'saves', s, 'gems', a.gems);
end $$;

revoke execute on function public.qc_gem_credit(text, uuid, text, int) from public, anon, authenticated;
grant execute on function public.qc_gem_credit(text, uuid, text, int) to service_role;
revoke execute on function public.qc_gem_spend(text) from public, anon;
grant execute on function public.qc_gem_spend(text) to authenticated;
revoke execute on function public.qc_me() from public, anon;
grant execute on function public.qc_me() to authenticated;

-- ===== after you make the six Payment Links in Stripe, fill in their ids (Stripe -> Payment links -> open one -> the id starts plink_) =====
-- insert into public.qc_gem_packs (link_id, pack, gems, aud_cents, once, items) values
--   ('plink_REPLACE_1', 'p1', 120,  199, false, '[]'),
--   ('plink_REPLACE_2', 'p2', 330,  499, false, '[]'),
--   ('plink_REPLACE_3', 'p3', 650,  999, false, '[]'),
--   ('plink_REPLACE_4', 'p4', 1400, 1999, false, '[]'),
--   ('plink_REPLACE_5', 'p5', 3000, 3999, false, '[]'),
--   ('plink_REPLACE_W', 'pw', 350,  499, true,  '["style_tee_stripe","style_shades"]')
-- on conflict (link_id) do update set pack = excluded.pack, gems = excluded.gems, aud_cents = excluded.aud_cents, once = excluded.once, items = excluded.items;
