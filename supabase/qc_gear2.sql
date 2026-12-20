-- Battle gear round 2 (Paul, 20 Dec 2026: 'ทำทั้ง 1,2,3 เลย'): lock, sell (journal + Flint the numbat in the Fern Falls pub),
-- salvage into materials, upgrade +1..+5 with materials. Run after qc_gear.sql. Same Look Lab gate (qc_gear_open: GM until go-live).
-- Coins live in the player's save, so sell answers the coin amount and the game adds it; the item row is deleted here first,
-- so the same item can never be paid twice. Materials and upgrade levels live only on the server.
-- Prices: base (8 + 2 x lv) x (Rare 4) x (1 + 0.25 x up). Salvage: Common -> 1 + lv/10 scrap; Rare -> 3 scrap + 1 golden shard (+1 per 2 up levels).
-- Upgrade to +n (n = 1..5): scrap 2n, and from +3 also n-2 golden shards; every stat becomes base x (1 + 0.03 n), caps kept (boots speed .12, ring atk .10).

alter table public.qc_battle_gear add column if not exists locked boolean not null default false;
alter table public.qc_battle_gear add column if not exists up int not null default 0;
alter table public.qc_battle_gear add column if not exists base jsonb;          -- stats at +0, filled on first upgrade

create table if not exists public.qc_battle_mats (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null, n int not null default 0, primary key (user_id, kind)
);
alter table public.qc_battle_mats enable row level security;
drop policy if exists "qc own mats" on public.qc_battle_mats;
create policy "qc own mats" on public.qc_battle_mats for select using (auth.uid() = user_id);

create or replace function public.qc_gear_price(p_lv int, p_rarity text, p_up int) returns int language sql immutable as $$
  select floor((8 + 2 * p_lv) * (case when p_rarity = 'rare' then 4 else 1 end) * (1 + 0.25 * coalesce(p_up, 0)))::int
$$;

create or replace function public.qc_gear_row(g public.qc_battle_gear) returns jsonb language sql immutable as $$
  select jsonb_build_object('id', g.id, 'slot', g.slot, 'rarity', g.rarity, 'lv', g.lv, 'name', g.name, 'stats', g.stats, 'src', g.src,
    'locked', g.locked, 'up', g.up, 'price', public.qc_gear_price(g.lv, g.rarity, g.up))
$$;

create or replace function public.qc_gear_list() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(qc_gear_row(t) order by t.id desc), '[]'::jsonb)
  from (select * from qc_battle_gear where user_id = auth.uid() order by id desc limit 300) t
$$;
revoke execute on function public.qc_gear_list() from public, anon;
grant execute on function public.qc_gear_list() to authenticated;

create or replace function public.qc_gear_mats() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('scrap', coalesce((select n from qc_battle_mats where user_id = auth.uid() and kind = 'scrap'), 0),
                            'shard', coalesce((select n from qc_battle_mats where user_id = auth.uid() and kind = 'shard'), 0))
$$;
revoke execute on function public.qc_gear_mats() from public, anon;
grant execute on function public.qc_gear_mats() to authenticated;

create or replace function public.qc_gear_lock(p_id bigint, p_on boolean) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not qc_gear_open() then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  update qc_battle_gear set locked = coalesce(p_on, false) where id = p_id and user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;
revoke execute on function public.qc_gear_lock(bigint, boolean) from public, anon;
grant execute on function public.qc_gear_lock(bigint, boolean) to authenticated;

-- sell: ids the player picked (the game leaves out worn items); locked ones are skipped here
create or replace function public.qc_gear_sell(p_ids bigint[]) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_coins int := 0; v_n int := 0; r record;
begin
  if not qc_gear_open() then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if p_ids is null or array_length(p_ids, 1) is null or array_length(p_ids, 1) > 300 then return jsonb_build_object('ok', false, 'why', 'ids'); end if;
  for r in delete from qc_battle_gear where user_id = auth.uid() and id = any(p_ids) and not locked returning lv, rarity, up loop
    v_coins := v_coins + qc_gear_price(r.lv, r.rarity, r.up); v_n := v_n + 1;
  end loop;
  return jsonb_build_object('ok', v_n > 0, 'sold', v_n, 'coins', v_coins);
end $$;
revoke execute on function public.qc_gear_sell(bigint[]) from public, anon;
grant execute on function public.qc_gear_sell(bigint[]) to authenticated;

create or replace function public.qc_gear_salvage(p_ids bigint[]) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_scrap int := 0; v_shard int := 0; v_n int := 0; r record; me uuid := auth.uid();
begin
  if not qc_gear_open() then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if p_ids is null or array_length(p_ids, 1) is null or array_length(p_ids, 1) > 300 then return jsonb_build_object('ok', false, 'why', 'ids'); end if;
  for r in delete from qc_battle_gear where user_id = me and id = any(p_ids) and not locked returning lv, rarity, up loop
    if r.rarity = 'rare' then v_scrap := v_scrap + 3; v_shard := v_shard + 1 + r.up / 2;
    else v_scrap := v_scrap + 1 + r.lv / 10 + r.up / 2; end if;
    v_n := v_n + 1;
  end loop;
  if v_scrap > 0 then insert into qc_battle_mats (user_id, kind, n) values (me, 'scrap', v_scrap)
    on conflict (user_id, kind) do update set n = qc_battle_mats.n + excluded.n; end if;
  if v_shard > 0 then insert into qc_battle_mats (user_id, kind, n) values (me, 'shard', v_shard)
    on conflict (user_id, kind) do update set n = qc_battle_mats.n + excluded.n; end if;
  return jsonb_build_object('ok', v_n > 0, 'salvaged', v_n, 'scrap', v_scrap, 'shard', v_shard, 'mats', qc_gear_mats());
end $$;
revoke execute on function public.qc_gear_salvage(bigint[]) from public, anon;
grant execute on function public.qc_gear_salvage(bigint[]) to authenticated;

create or replace function public.qc_gear_upgrade(p_id bigint) returns jsonb language plpgsql security definer set search_path = public as $$
declare g qc_battle_gear%rowtype; me uuid := auth.uid(); v_up int; need_scrap int; need_shard int; have_scrap int; have_shard int; b jsonb; st jsonb := '{}'::jsonb; k text; v numeric;
begin
  if not qc_gear_open() then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  select * into g from qc_battle_gear where id = p_id and user_id = me for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'item'); end if;
  if g.up >= 5 then return jsonb_build_object('ok', false, 'why', 'max'); end if;
  v_up := g.up + 1; need_scrap := 2 * v_up; need_shard := greatest(0, v_up - 2);
  select coalesce((select m.n from qc_battle_mats m where m.user_id = me and m.kind = 'scrap' for update), 0) into have_scrap;
  select coalesce((select m.n from qc_battle_mats m where m.user_id = me and m.kind = 'shard' for update), 0) into have_shard;
  if have_scrap < need_scrap or have_shard < need_shard then
    return jsonb_build_object('ok', false, 'why', 'mats', 'scrap', need_scrap, 'shard', need_shard, 'mats', qc_gear_mats()); end if;
  update qc_battle_mats m set n = m.n - need_scrap where user_id = me and kind = 'scrap';
  if need_shard > 0 then update qc_battle_mats m set n = m.n - need_shard where user_id = me and kind = 'shard'; end if;
  b := coalesce(g.base, g.stats);
  for k, v in select key, value::numeric from jsonb_each_text(b) loop
    v := round(v * (1 + 0.03 * v_up), 4);
    if k = 'speed' and g.slot = 'boots' then v := least(v, 0.12); end if;
    if k = 'atk' and g.slot = 'ring' then v := least(v, 0.10); end if;
    st := st || jsonb_build_object(k, v);
  end loop;
  update qc_battle_gear set up = v_up, base = b, stats = st where id = g.id returning * into g;
  return jsonb_build_object('ok', true, 'item', qc_gear_row(g), 'mats', qc_gear_mats());
end $$;
revoke execute on function public.qc_gear_upgrade(bigint) from public, anon;
grant execute on function public.qc_gear_upgrade(bigint) to authenticated;

-- discard: never a locked item
create or replace function public.qc_gear_discard(p_id bigint) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  delete from qc_battle_gear where id = p_id and user_id = auth.uid() and not locked;
  return jsonb_build_object('ok', found);
end $$;
revoke execute on function public.qc_gear_discard(bigint) from public, anon;
grant execute on function public.qc_gear_discard(bigint) to authenticated;
