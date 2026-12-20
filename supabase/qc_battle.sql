-- Quokka Cafe battle rewards on the server (WO-0 blocker 4, lead chat, 19 Dec 2026). NOT run yet, NOT wired into the game yet.
-- Run once in Supabase -> SQL Editor AFTER qc_accounts_rank_shop.sql and qc_gm.sql. Safe to run again.
-- Numbers come from game-src/brewmaster/data/combat-data.json (monster_formulas, kip_curve, cards, bosses, maps).
-- Rule (contract section 9): XP, coins, drops and cards are decided HERE after a kill is reported, never trusted from the local save.
-- What the server can and cannot know: the browser still runs the fight, so the server checks plausibility, not the fight itself:
--   the map and level must fit the table, kills cannot come faster than min_gap_ms, a boss fight must last at least min_fight_ms,
--   caps per hour and per boss per day apply, and every grant is logged. A modified client can still report kills at the allowed pace.
-- Gems are never granted here.

-- ===== data tables (public to read, no write policies: only this file changes them) =====
create table if not exists public.qc_battle_maps (
  map text primary key,
  lv_min int not null,
  lv_max int not null,
  elite_max int not null           -- highest level an elite there may report
);
-- limited opening (Paul, 19 Dec 2026): only released maps count for ordinary accounts; GM accounts (qc_is_gm) may report any map
alter table public.qc_battle_maps add column if not exists released boolean not null default false;
alter table public.qc_battle_maps enable row level security;
drop policy if exists "qc battle maps are public" on public.qc_battle_maps;
create policy "qc battle maps are public" on public.qc_battle_maps for select using (true);

insert into public.qc_battle_maps (map, lv_min, lv_max, elite_max) values
  ('tgorge', 18, 26, 30), ('tlow', 1, 5, 7), ('sjar', 12, 18, 22), ('bsalt', 3, 8, 10),
  ('outpost', 8, 13, 16), ('bflow', 25, 34, 38), ('bdig', 33, 48, 48)
on conflict (map) do update set lv_min = excluded.lv_min, lv_max = excluded.lv_max, elite_max = excluded.elite_max;
update public.qc_battle_maps set released = true where map in ('tgorge','tlow','sjar','outpost','bsalt','bflow','bdig');   -- Paul 20 Dec 2026: Brick Town battle maps open

-- one row per monster species the server accepts. kind: normal | elite | boss.
-- card_rarity: common | medium | rare (normal species with a card) or 'boss' (flat 0.5%, no pity).
create table if not exists public.qc_battle_species (
  species text not null,
  map text not null references public.qc_battle_maps(map),
  kind text not null check (kind in ('normal','elite','boss')),
  xp_mult numeric not null default 1,
  card_rarity text check (card_rarity in ('common','medium','rare','boss')),
  drop_item text,
  boss_level int,                  -- bosses report exactly this level
  min_fight_ms int not null default 0,   -- only bosses have a floor (45 s); a strong Kip one-shots ordinary monsters, and the gap between kills already limits the pace
  primary key (species, map)          -- the same species (scuttler, emu...) lives on several maps
);
-- first version of this file had species alone as the key: move an existing table to (species, map)
do $$ begin
  if exists (select 1 from pg_constraint where conrelid = 'public.qc_battle_species'::regclass and contype = 'p' and array_length(conkey,1) = 1) then
    alter table public.qc_battle_species drop constraint qc_battle_species_pkey;
    alter table public.qc_battle_species add primary key (species, map);
  end if;
end $$;
alter table public.qc_battle_species enable row level security;
drop policy if exists "qc battle species are public" on public.qc_battle_species;
create policy "qc battle species are public" on public.qc_battle_species for select using (true);

-- the four bosses (combat-data.json "bosses"; target fight 90-110 s, so 45 s is the plausibility floor)
insert into public.qc_battle_species (species, map, kind, card_rarity, drop_item, boss_level, min_fight_ms) values
  ('platycrab',     'bsalt',  'boss', 'boss', 'salt_crystal',    8, 45000),
  ('weaver_spider', 'tgorge', 'boss', 'boss', 'queens_thread',  26, 45000),
  ('thorny_strider','bflow',  'boss', 'boss', 'spinifex_thorn', 34, 45000),
  ('goanna_fiend',  'bdig',   'boss', 'boss', 'ironbark_plate', 44, 45000)
on conflict (species, map) do update set kind = excluded.kind, card_rarity = excluded.card_rarity,
  drop_item = excluded.drop_item, boss_level = excluded.boss_level, min_fight_ms = excluded.min_fight_ms;

insert into public.qc_battle_maps(map,lv_min,lv_max,elite_max,released) values
('fleigh',38,44,44,true),('fsouth',44,50,50,true)  -- Paul 20 Dec 2026: ordinary monsters for Lv 35-50 (bosses keep boss_level)
on conflict(map) do update set lv_min=excluded.lv_min,lv_max=excluded.lv_max,elite_max=excluded.elite_max,released=true;
insert into public.qc_battle_species(species,map,kind,card_rarity,drop_item,boss_level,min_fight_ms) values
('galecrest','fleigh','boss','boss','gale_pearl',44,45000),
('regent','fsouth','boss','boss','coral_crown',50,45000)
on conflict(species,map) do update set kind=excluded.kind,card_rarity=excluded.card_rarity,drop_item=excluded.drop_item,boss_level=excluded.boss_level,min_fight_ms=excluded.min_fight_ms;

insert into public.qc_battle_species(species,map,kind,xp_mult,card_rarity,drop_item) values
('cococrab','fleigh','normal',1,'common','Coconut Shard'),
('kitewing','fleigh','normal',1,'common','Kite Plume'),
('bubblebell','fsouth','normal',1,'common','Bubble Jelly'),
('shell_otter','fsouth','normal',1,'common','Rose Shell')
on conflict(species,map) do update set kind=excluded.kind,xp_mult=excluded.xp_mult,card_rarity=excluded.card_rarity,drop_item=excluded.drop_item;

-- Ordinary and elite monsters: generated from game-src/brewmaster/data/server-rules.json species_rows (battle chat, 19 Dec 2026).
-- Card rarity and the material drop (every kill) come from that file.
insert into public.qc_battle_species (species, map, kind, xp_mult, card_rarity, drop_item) values
  ('capy_mushroom','tgorge','normal',0.9,'common','Caps'),
  ('leaf_boar','tgorge','normal',1.2,'common','Leaves'),
  ('honeybee','tgorge','normal',1,'common','Honey'),
  ('scuttler','bsalt','normal',0.733,'common','Horned Scale'),
  ('emu','bsalt','normal',1.067,'common','Red Plume'),
  ('wombat','bsalt','normal',0.933,'common','Spiny Quill'),
  ('scuttler','bflow','normal',0.733,'common','Horned Scale'),
  ('wombat','bflow','normal',0.933,'common','Spiny Quill'),
  ('emu','bflow','normal',1.067,'common','Red Plume'),
  ('scuttler','outpost','normal',0.733,'common','Horned Scale'),
  ('wombat','outpost','normal',0.933,'common','Spiny Quill'),
  ('wombat','bdig','normal',0.933,'common','Spiny Quill'),
  ('emu','bdig','normal',1.067,'common','Red Plume'),
  ('scuttler','bdig','normal',0.733,'common','Horned Scale'),
  ('goanna','bdig','elite',3,'medium','Ironbark Plate'),
  ('capy_mushroom','tlow','normal',0.9,'common','Caps'),
  ('leaf_boar','tlow','normal',1.2,'common','Leaves'),
  ('honeybee','tlow','normal',1,'common','Honey'),
  ('capy_mushroom','sjar','normal',0.9,'common','Caps'),
  ('leaf_boar','sjar','normal',1.2,'common','Leaves'),
  ('honeybee','sjar','normal',1,'common','Honey'),
  ('scuttler','fleigh','normal',0.733,'common','Horned Scale'),
  ('emu','fleigh','normal',1.067,'common','Red Plume'),
  ('scuttler','fsouth','normal',0.733,'common','Horned Scale'),
  ('emu','fsouth','normal',1.067,'common','Red Plume'),
  ('wombat','fsouth','normal',0.933,'common','Spiny Quill')
on conflict (species, map) do update set kind = excluded.kind, xp_mult = excluded.xp_mult, card_rarity = excluded.card_rarity, drop_item = excluded.drop_item;
-- QA 19 Dec 2026: the 1.5 s floor refused honest quick kills of ordinary monsters ('too fast'); only bosses keep a floor. Fixes tables made by earlier versions of this file.
alter table public.qc_battle_species alter column min_fight_ms set default 0;
update public.qc_battle_species set min_fight_ms = 0 where kind <> 'boss';
-- ===== the player's battle state =====
create table if not exists public.qc_battle (
  user_id uuid primary key references auth.users on delete cascade,
  lv int not null default 1 check (lv between 1 and 50),
  xp int not null default 0 check (xp >= 0),
  coins int not null default 0 check (coins >= 0),   -- coins earned from fights; the game adds them to its own wallet
  pity jsonb not null default '{}'::jsonb,           -- species -> kills since its last card
  cards jsonb not null default '{}'::jsonb,          -- species -> cards owned
  drops jsonb not null default '{}'::jsonb,          -- drop item -> count
  boss_kills jsonb not null default '{}'::jsonb,     -- species -> total kills
  boss_day jsonb not null default '{}'::jsonb,       -- {"d": "yyyy-mm-dd", species: kills today}
  hour_start timestamptz not null default now(),
  hour_kills int not null default 0,
  last_kill_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.qc_battle add column if not exists dust int not null default 0;   -- Card Dust: copies past Lv 5 (Paul 20 Dec 2026)
-- card level from copies owned: normal cards need 1/2/4/7/11 copies for Lv 1-5 (extra copies 1,2,3,4), boss cards 1/2/3/5/7 (1,1,2,2)
create or replace function public.qc_card_lv(n int, boss boolean) returns int language sql immutable as $f$
  select case when n <= 0 then 0
    when boss then case when n >= 7 then 5 when n >= 5 then 4 when n >= 3 then 3 when n >= 2 then 2 else 1 end
    else case when n >= 11 then 5 when n >= 7 then 4 when n >= 4 then 3 when n >= 2 then 2 else 1 end end $f$;
alter table public.qc_battle enable row level security;
drop policy if exists "qc own battle" on public.qc_battle;
create policy "qc own battle" on public.qc_battle for select to authenticated using (user_id = auth.uid());

create table if not exists public.qc_battle_log (
  id bigserial primary key,
  user_id uuid not null references auth.users on delete cascade,
  map text, species text, kind text, lv int,
  xp int, coins int, card boolean, party boolean,
  at timestamptz not null default now()
);
-- a retried request with the same kill id is answered, not paid twice
alter table public.qc_battle_log add column if not exists kill_id text;
create unique index if not exists qc_battle_log_kill_id on public.qc_battle_log (user_id, kill_id) where kill_id is not null;
alter table public.qc_battle_log enable row level security;
drop policy if exists "qc own battle log" on public.qc_battle_log;
create policy "qc own battle log" on public.qc_battle_log for select to authenticated using (user_id = auth.uid());

-- ===== one reported kill =====
-- p_map, p_species: what died. p_level: the monster's own level. p_fight_ms: how long the fight lasted.
-- p_party: killed in a boss-party room (owner's device ran it): pity does not advance, boss cards are not rolled.
-- Returns {ok, xp, coins, lv, levelup, card, drop, pity} or {ok:false, reason}.
create or replace function public.qc_battle_kill(p_map text, p_species text, p_level int, p_fight_ms int default 0, p_party boolean default false, p_kill_id text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  b qc_battle%rowtype;
  c_old int := 0; c_new int := 0; cmax int; v_dust int;
  v_lv int; v_xp int; v_coins int; v_pity jsonb; v_cards jsonb; v_drops jsonb; v_bk jsonb; v_hs timestamptz; v_hk int;
  m qc_battle_maps%rowtype;
  sp qc_battle_species%rowtype;
  base_xp numeric; mult numeric := 1; cmult numeric := 1; gx int; gc int;
  p int; n int; ch numeric; soft_from int; step numeric; hard int; got boolean := false;
  need int; lvl_up boolean := false; today text := to_char(now() at time zone 'utc', 'YYYY-MM-DD');
  bd jsonb; bkills int; v_gear jsonb;
  min_gap interval := interval '1500 milliseconds';
begin
  if me is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  select * into m from qc_battle_maps where map = p_map;
  if not found then return jsonb_build_object('ok', false, 'reason', 'map'); end if;
  if not m.released and not coalesce(qc_is_gm(), false) then return jsonb_build_object('ok', false, 'reason', 'not released'); end if;
  if p_kill_id is not null and exists (select 1 from qc_battle_log where user_id = me and kill_id = p_kill_id) then
    return jsonb_build_object('ok', true, 'dup', true);
  end if;
  select * into sp from qc_battle_species where species = p_species and map = p_map;
  if not found then return jsonb_build_object('ok', false, 'reason', 'species'); end if;
  -- level must fit the table
  if sp.kind = 'boss' then
    if p_level is distinct from sp.boss_level then return jsonb_build_object('ok', false, 'reason', 'level'); end if;
  elsif sp.kind = 'elite' then
    if p_level < m.lv_min or p_level > m.elite_max then return jsonb_build_object('ok', false, 'reason', 'level'); end if;
  else
    if p_level < m.lv_min or p_level > m.lv_max then return jsonb_build_object('ok', false, 'reason', 'level'); end if;
  end if;
  if coalesce(p_fight_ms, 0) < sp.min_fight_ms then return jsonb_build_object('ok', false, 'reason', 'too fast'); end if;

  insert into qc_battle (user_id) values (me) on conflict do nothing;
  select * into b from qc_battle where user_id = me for update;
  v_dust := b.dust; v_lv := b.lv; v_xp := b.xp; v_coins := b.coins; v_pity := b.pity; v_cards := b.cards; v_drops := b.drops;
  v_bk := b.boss_kills; v_hs := b.hour_start; v_hk := b.hour_kills;

  -- pace: gap between kills, and a cap per hour
  if b.last_kill_at is not null and now() - b.last_kill_at < min_gap then return jsonb_build_object('ok', false, 'reason', 'pace'); end if;
  if now() - v_hs >= interval '1 hour' then v_hs := now(); v_hk := 0; end if;
  if v_hk >= 600 then return jsonb_build_object('ok', false, 'reason', 'hour cap'); end if;

  -- boss: at most 10 kills per boss per day
  bd := case when b.boss_day ->> 'd' = today then b.boss_day else jsonb_build_object('d', today) end;
  if sp.kind = 'boss' then
    bkills := coalesce((bd ->> p_species)::int, 0);
    if bkills >= 10 then return jsonb_build_object('ok', false, 'reason', 'boss daily cap'); end if;
    bd := bd || jsonb_build_object(p_species, bkills + 1);
  end if;

  -- XP and coins (monster_formulas): xp (8+2*lv)*species mult (boss x4, elite x3); coins max(3,1+lv/3) x (elite 3, boss 10)
  mult := case sp.kind when 'boss' then 4 when 'elite' then 3 else 1 end;
  cmult := case sp.kind when 'boss' then 10 when 'elite' then 3 else 1 end;
  gx := floor((8 + 2 * p_level) * sp.xp_mult * mult);
  gc := greatest(3, 1 + p_level / 3) * cmult;
  if v_lv - p_level > 5 then gx := 0; gc := 1; end if;   -- weak_penalty (Paul, 20 Dec 2026): Kip more than 5 levels above = 0 XP, 1 coin

  -- level up (kip_curve): need round(60 + 10*lv + 0.4*lv^2) (steeper top end, Paul 19 Dec 2026), cap 50
  v_xp := v_xp + gx;
  while v_lv < 50 and v_xp >= round((60 + 10 * v_lv + 0.4 * v_lv * v_lv) * (1 + v_lv / 5.0) * (1 + greatest(0, v_lv - 26) / 24.0)) loop
    v_xp := v_xp - round((60 + 10 * v_lv + 0.4 * v_lv * v_lv) * (1 + v_lv / 5.0) * (1 + greatest(0, v_lv - 26) / 24.0))::int; v_lv := v_lv + 1; lvl_up := true;
  end loop;
  if v_lv >= 50 then v_xp := 0; end if;
  v_coins := v_coins + gc;

  -- cards (cards): boss flat 0.5% with no pity (not rolled in party rooms); others 1% / .5% / .1% with soft and hard pity
  if sp.card_rarity = 'boss' then
    if not p_party and random() < 0.005 then got := true; end if;
  elsif sp.card_rarity is not null and not p_party then
    p := coalesce((v_pity ->> p_species)::int, 0) + 1;
    if sp.card_rarity = 'common' then ch := 0.01; soft_from := 75;  step := 0.0013;  hard := 150;
    elsif sp.card_rarity = 'medium' then ch := 0.005; soft_from := 150; step := 0.0007;  hard := 300;
    else ch := 0.001; soft_from := 300; step := 0.00035; hard := 600; end if;
    if p > soft_from then ch := ch + step * (p - soft_from); end if;
    if p >= hard or random() < ch then got := true; end if;
    v_pity := v_pity || jsonb_build_object(p_species, case when got then 0 else p end);
  end if;
  if got then
    n := coalesce((v_cards ->> p_species)::int, 0);
    c_old := qc_card_lv(n, sp.card_rarity = 'boss');
    cmax := case when sp.card_rarity = 'boss' then 7 else 11 end;
    if n >= cmax then v_dust := v_dust + 1; else n := n + 1; end if;   -- a copy past Lv 5 becomes Card Dust
    c_new := qc_card_lv(n, sp.card_rarity = 'boss');
    v_cards := v_cards || jsonb_build_object(p_species, n);
  end if;

  -- material drop: every kill gives the species' drop item when one is set (server-rules.json: material_drop_every_kill)
  if sp.drop_item is not null then
    v_drops := v_drops || jsonb_build_object(sp.drop_item, coalesce((v_drops ->> sp.drop_item)::int, 0) + 1);
  end if;
  if sp.kind = 'boss' then
    v_bk := v_bk || jsonb_build_object(p_species, coalesce((v_bk ->> p_species)::int, 0) + 1);
  end if;

  update qc_battle set lv = v_lv, xp = v_xp, coins = v_coins, pity = v_pity, cards = v_cards, dust = v_dust, drops = v_drops,
    boss_kills = v_bk, boss_day = bd, hour_start = v_hs, hour_kills = v_hk + 1,
    last_kill_at = now(), updated_at = now() where user_id = me;
  insert into qc_battle_log (user_id, map, species, kind, lv, xp, coins, card, party, kill_id)
    values (me, p_map, p_species, sp.kind, p_level, gx, gc, got, p_party, p_kill_id);

  -- battle gear (supabase/qc_gear.sql, Paul 20 Dec 2026): GM-only Look Lab until qc_gear_open() says true; solo kills only; none when Kip is 6+ levels above
  if not p_party and v_lv - p_level <= 5 and to_regprocedure('public.qc_gear_roll(uuid,integer,text,text)') is not null then
    begin execute 'select public.qc_gear_roll($1,$2,$3,$4)' into v_gear using me, p_level, sp.kind, p_species;
    exception when others then v_gear := null; end;   -- a gear error never costs the kill
  end if;

  return jsonb_build_object('ok', true, 'xp', gx, 'coins', gc, 'lv', v_lv, 'levelup', lvl_up, 'card', got,
    'card_lv', c_new, 'card_up', got and c_new > c_old, 'dust', v_dust, 'drop', sp.drop_item, 'gear', v_gear);
end $$;

-- the player's own battle state (level, xp, cards, drops, boss kills)
create or replace function public.qc_battle_me()
returns jsonb language plpgsql security definer set search_path = public as $$
declare b qc_battle%rowtype;
begin
  if auth.uid() is null then return null; end if;
  insert into qc_battle (user_id) values (auth.uid()) on conflict do nothing;
  select * into b from qc_battle where user_id = auth.uid();
  return jsonb_build_object('lv', b.lv, 'xp', b.xp, 'coins', b.coins, 'cards', b.cards, 'card_lv', (select coalesce(jsonb_object_agg(k, qc_card_lv(v::int, coalesce((select card_rarity='boss' from qc_battle_species sp where sp.species=k limit 1), false))), '{}'::jsonb) from jsonb_each_text(b.cards) as t(k,v)), 'dust', b.dust, 'drops', b.drops, 'boss_kills', b.boss_kills);
end $$;

drop function if exists public.qc_battle_kill(text, text, int, int, boolean);
revoke execute on function public.qc_battle_kill(text, text, int, int, boolean, text) from public, anon;
grant execute on function public.qc_battle_kill(text, text, int, int, boolean, text) to authenticated;
revoke execute on function public.qc_battle_me() from public, anon;
grant execute on function public.qc_battle_me() to authenticated;

-- Quest XP (Paul, 20 Dec 2026: a quest gives 30-50% of the XP needed at its level). Once per account per quest.
-- The game asks after the quest's last step (part 188-questxp); the server holds the level and share, the client cannot pick the amount.
create table if not exists public.qc_battle_quest_xp (
  quest text primary key,
  level int not null check (level between 1 and 50),
  pct numeric not null check (pct > 0 and pct <= 0.5)
);
alter table public.qc_battle_quest_xp enable row level security;
insert into public.qc_battle_quest_xp (quest, level, pct) values
  ('bw01', 1, 0.5), ('adv_guardian', 8, 0.4), ('adv_ranger', 15, 0.4), ('adv_tide', 22, 0.4),
  ('st_plains', 34, 0.4), ('st_digs', 43, 0.4), ('st_gale', 41, 0.4), ('st_coral', 47, 0.4), ('st_hero', 46, 0.5)   -- story Ch 6-10 (Paul 20 Dec 2026)
on conflict (quest) do update set level = excluded.level, pct = excluded.pct;
create table if not exists public.qc_battle_quest_log (
  user_id uuid not null references auth.users on delete cascade,
  quest text not null,
  xp int not null,
  at timestamptz not null default now(),
  primary key (user_id, quest)
);
alter table public.qc_battle_quest_log enable row level security;

create or replace function public.qc_battle_quest(p_quest text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid(); q qc_battle_quest_xp%rowtype; v_lv int; v_xp int; gx int; lvl_up boolean := false;
begin
  if me is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  select * into q from qc_battle_quest_xp where quest = p_quest;
  if not found then return jsonb_build_object('ok', false, 'reason', 'quest'); end if;
  if exists (select 1 from qc_battle_quest_log where user_id = me and quest = p_quest) then
    return jsonb_build_object('ok', true, 'dup', true);
  end if;
  gx := round(round((60 + 10 * q.level + 0.4 * q.level * q.level) * (1 + q.level / 5.0) * (1 + greatest(0, q.level - 26) / 24.0)) * q.pct);
  insert into qc_battle (user_id) values (me) on conflict do nothing;
  select lv, xp into v_lv, v_xp from qc_battle where user_id = me for update;
  if v_lv < 50 then v_xp := v_xp + gx; end if;
  while v_lv < 50 and v_xp >= round((60 + 10 * v_lv + 0.4 * v_lv * v_lv) * (1 + v_lv / 5.0) * (1 + greatest(0, v_lv - 26) / 24.0)) loop
    v_xp := v_xp - round((60 + 10 * v_lv + 0.4 * v_lv * v_lv) * (1 + v_lv / 5.0) * (1 + greatest(0, v_lv - 26) / 24.0))::int; v_lv := v_lv + 1; lvl_up := true;
  end loop;
  if v_lv >= 50 then v_xp := 0; end if;
  update qc_battle set lv = v_lv, xp = v_xp where user_id = me;
  insert into qc_battle_quest_log (user_id, quest, xp) values (me, p_quest, gx);
  return jsonb_build_object('ok', true, 'xp', gx, 'lv', v_lv, 'levelup', lvl_up);
end $$;
revoke execute on function public.qc_battle_quest(text) from public, anon;
grant execute on function public.qc_battle_quest(text) to authenticated;
