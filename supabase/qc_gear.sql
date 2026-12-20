-- Battle gear drops, round 1 (Paul, 20 Dec 2026: 'เริ่มรอบแรก (มอนสเตอร์ดรอปอุปกรณ์ Common และบอสดรอป Rare) เป็น Look Lab สำหรับ GM').
-- Contract section 10 + combat-data.json equipment slots. Rolled ONLY on the server, inside qc_battle_kill; live for everyone since 20 Dec 2026
-- (qc_gear_open() = true). Party kills roll nothing yet. Items are never sold for gems (contract).
-- Slots = the six in the Battle Journal: cup (Brewmaster weapon, attack), hat (max HP), apron (damage taken), boots (speed), charm (stamina regen + heal), ring (attack).
-- Item level = the monster's level; stat = per-level rate x level x rarity (Common 1.0, Rare 1.55) x 0.9-1.1; Rare gets 2 bonus stats at a third strength.
-- Chances: ordinary 3%, elite 10% (Common); boss 35% (Rare). No drop when Kip is more than 5 levels above the monster. Up to 300 items per account.

create table if not exists public.qc_battle_gear (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  slot text not null, rarity text not null, lv int not null, name text not null,
  stats jsonb not null default '{}'::jsonb, src text, created_at timestamptz not null default now()
);
create index if not exists qc_battle_gear_user on public.qc_battle_gear(user_id);
alter table public.qc_battle_gear enable row level security;
drop policy if exists "qc own gear" on public.qc_battle_gear;
create policy "qc own gear" on public.qc_battle_gear for select using (auth.uid() = user_id);

create or replace function public.qc_gear_open() returns boolean language sql stable security definer set search_path = public as $$
  select true   -- live for every signed-in player (Paul, 20 Dec 2026: 'ขึ้นเกมได้: gear'); was coalesce(qc_is_gm(), false) in the Look Lab
$$;

create or replace function public.qc_gear_rate(k text) returns numeric language sql immutable as $$
  select case k when 'atk' then 0.003 when 'hp' then 0.0025 when 'taken' then 0.0015 when 'speed' then 0.0012
    when 'regen' then 0.003 when 'heal' then 0.0015 when 'cdr' then 0.001 else 0 end
$$;

-- internal: called by qc_battle_kill only (not granted to clients)
create or replace function public.qc_gear_roll(p_user uuid, p_lv int, p_kind text, p_species text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  ch numeric; rar text; sl text; mult numeric; st jsonb := '{}'::jsonb; main text[]; k text; extra text[]; band text; nm text; g qc_battle_gear%rowtype;
  slots text[] := array['cup','hat','apron','boots','charm','ring'];
begin
  if not qc_gear_open() then return null; end if;
  if p_kind = 'boss' then ch := 0.35; rar := 'rare'; mult := 1.55;
  elsif p_kind = 'elite' then ch := 0.10; rar := 'common'; mult := 1;
  else ch := 0.03; rar := 'common'; mult := 1; end if;
  if random() >= ch then return null; end if;
  if (select count(*) from qc_battle_gear where user_id = p_user) >= 300 then return jsonb_build_object('full', true); end if;
  sl := slots[1 + floor(random() * 6)::int];
  main := case sl when 'cup' then array['atk'] when 'hat' then array['hp'] when 'apron' then array['taken']
    when 'boots' then array['speed'] when 'charm' then array['regen','heal'] else array['atk'] end;
  foreach k in array main loop
    st := st || jsonb_build_object(k, round(qc_gear_rate(k) * p_lv * mult * (0.9 + random()::numeric * 0.2), 4));
  end loop;
  if sl = 'boots' then st := jsonb_set(st, '{speed}', to_jsonb(least(0.12, (st->>'speed')::numeric))); end if;
  if sl = 'ring' then st := jsonb_set(st, '{atk}', to_jsonb(least(0.10, (st->>'atk')::numeric * 0.4))); end if;   -- ring: smaller attack, cap 10%
  if rar = 'rare' then
    select array_agg(x) into extra from (select x from unnest(array['atk','hp','taken','speed','regen','cdr']) x
      where not (x = any(main)) order by random() limit 2) q;
    foreach k in array extra loop
      st := st || jsonb_build_object(k, round(coalesce((st->>k)::numeric, 0) + qc_gear_rate(k) * p_lv * mult / 3, 4));
    end loop;
  end if;
  band := case when p_lv < 10 then 'Fern' when p_lv < 20 then 'Jarrah' when p_lv < 30 then 'Ironbark' when p_lv < 40 then 'Spinifex' else 'Red-Ridge' end;
  nm := (case when rar = 'rare' then 'Golden ' else '' end) || band || ' ' ||
    case sl when 'cup' then 'Brew Cup' when 'hat' then 'Brew Cap' when 'apron' then 'Work Apron' when 'boots' then 'Trail Boots' when 'charm' then 'Honey Charm' else 'Roast Ring' end;
  insert into qc_battle_gear (user_id, slot, rarity, lv, name, stats, src) values (p_user, sl, rar, p_lv, nm, st, p_species) returning * into g;
  return jsonb_build_object('id', g.id, 'slot', g.slot, 'rarity', g.rarity, 'lv', g.lv, 'name', g.name, 'stats', g.stats, 'src', g.src);
end $$;
revoke execute on function public.qc_gear_roll(uuid, int, text, text) from public, anon, authenticated;

create or replace function public.qc_gear_list() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'slot', slot, 'rarity', rarity, 'lv', lv, 'name', name, 'stats', stats, 'src', src) order by id desc), '[]'::jsonb)
  from (select * from qc_battle_gear where user_id = auth.uid() order by id desc limit 300) t
$$;
revoke execute on function public.qc_gear_list() from public, anon;
grant execute on function public.qc_gear_list() to authenticated;

create or replace function public.qc_gear_discard(p_id bigint) returns jsonb language plpgsql security definer set search_path = public as $$
begin
  delete from qc_battle_gear where id = p_id and user_id = auth.uid();
  return jsonb_build_object('ok', found);
end $$;
revoke execute on function public.qc_gear_discard(bigint) from public, anon;
grant execute on function public.qc_gear_discard(bigint) to authenticated;
