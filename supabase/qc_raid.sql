-- Raid Boss rewards into the player's account (Paul, 23 Dec 2026: 'ทำเลย'; WO-9 step 2). Run once in the Supabase SQL editor,
-- after qc_battle.sql, qc_gear.sql, qc_gear2.sql and qc_gm.sql. Safe to run again.
-- The server keeps the clock: qc_raid_start when Kip enters the arena, qc_raid_finish on the result. The browser still runs the fight, so the
-- server checks what it can: signed in, Kip Lv 30+, Queen Weaver beaten once, at least 60 s since the start, one reward per run,
-- three rewarded wins a day (Perth). GM accounts skip the level and boss checks only.
-- Win = Moon silk 1, Raid tokens 1/2/3 (Normal/Hard/Mythic), coins 110/165/220, 5% signature weapon (an ordinary Lv 30 Rare roll in the cup
-- slot, named after the job), 3% Queen Weaver card. No cape, pet or aura: they do not exist in the game yet.

create table if not exists public.qc_raid_runs (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  raid text not null, mode text not null, job int not null default 3, party int not null default 1,
  started_at timestamptz not null default now(), finished_at timestamptz,
  win boolean, seconds int, downs int, rewarded boolean not null default false, loot jsonb
);
create index if not exists qc_raid_runs_user on public.qc_raid_runs (user_id, started_at desc);
alter table public.qc_raid_runs enable row level security;
drop policy if exists "qc own raid runs" on public.qc_raid_runs;
create policy "qc own raid runs" on public.qc_raid_runs for select to authenticated using (user_id = auth.uid());

create or replace function public.qc_raid_today(p_user uuid) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from qc_raid_runs where user_id = p_user and rewarded
    and (finished_at at time zone 'Australia/Perth')::date = (now() at time zone 'Australia/Perth')::date
$$;
revoke execute on function public.qc_raid_today(uuid) from public, anon, authenticated;

create or replace function public.qc_raid_me() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then return null; end if;
  return jsonb_build_object(
    'silk', coalesce((select n from qc_battle_mats where user_id = me and kind = 'silk'), 0),
    'token', coalesce((select n from qc_battle_mats where user_id = me and kind = 'token'), 0),
    'today', qc_raid_today(me), 'cap', 3,
    'clears', (select count(*) from qc_raid_runs where user_id = me and win),
    'best', (select coalesce(jsonb_object_agg(mode, s), '{}'::jsonb) from (select mode, min(seconds) s from qc_raid_runs where user_id = me and win group by mode) q));
end $$;

create or replace function public.qc_raid_start(p_run uuid, p_raid text, p_mode text, p_job int default 3, p_party int default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); b qc_battle%rowtype; why text;
begin
  if me is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  if p_run is null or p_raid is distinct from 'silkarena' or p_mode is null or p_mode not in ('Normal', 'Hard', 'Mythic') then
    return jsonb_build_object('ok', false, 'reason', 'raid'); end if;
  insert into qc_battle (user_id) values (me) on conflict do nothing;
  select * into b from qc_battle where user_id = me for update;
  if not coalesce(qc_is_gm(), false) then
    if b.lv < 30 then why := 'level';
    elsif coalesce((b.boss_kills ->> 'weaver_spider')::int, 0) < 1 then why := 'boss'; end if;
    if why is not null then return jsonb_build_object('ok', false, 'reason', why, 'lv', b.lv); end if;
  end if;
  if (select count(*) from qc_raid_runs where user_id = me and started_at > now() - interval '1 day') >= 100 then
    return jsonb_build_object('ok', false, 'reason', 'pace'); end if;
  insert into qc_raid_runs (id, user_id, raid, mode, job, party)
    values (p_run, me, p_raid, p_mode, least(3, greatest(0, coalesce(p_job, 3))), least(4, greatest(1, coalesce(p_party, 1)))) on conflict (id) do nothing;
  if not exists (select 1 from qc_raid_runs where id = p_run and user_id = me) then return jsonb_build_object('ok', false, 'reason', 'run'); end if;
  return jsonb_build_object('ok', true, 'today', qc_raid_today(me), 'cap', 3);
end $$;

create or replace function public.qc_raid_finish(p_run uuid, p_win boolean, p_seconds int, p_downs int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid(); r qc_raid_runs%rowtype; b qc_battle%rowtype; g qc_battle_gear%rowtype;
  k int; tok int; coins int; n int; c_old int; c_new int; v_dust int; st jsonb; ex text; out jsonb; card jsonb; gear jsonb;
begin
  if me is null then return jsonb_build_object('ok', false, 'reason', 'signin'); end if;
  insert into qc_battle (user_id) values (me) on conflict do nothing;
  select * into b from qc_battle where user_id = me for update;               -- one grant at a time per player
  select * into r from qc_raid_runs where id = p_run and user_id = me for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'run'); end if;
  if r.finished_at is not null then                                            -- a repeated request gets the same answer, nothing twice
    return jsonb_build_object('ok', true, 'dup', true, 'win', r.win, 'rewarded', r.rewarded, 'loot', r.loot, 'me', qc_raid_me()); end if;
  if coalesce(p_win, false) and now() - r.started_at < interval '60 seconds' then return jsonb_build_object('ok', false, 'reason', 'too fast'); end if;
  if now() - r.started_at > interval '2 days' then return jsonb_build_object('ok', false, 'reason', 'old'); end if;

  update qc_raid_runs set finished_at = now(), win = coalesce(p_win, false),
    seconds = least(3600, greatest(1, coalesce(p_seconds, 1))), downs = least(99, greatest(0, coalesce(p_downs, 0))) where id = p_run;
  if not coalesce(p_win, false) then return jsonb_build_object('ok', true, 'win', false, 'rewarded', false, 'me', qc_raid_me()); end if;
  if qc_raid_today(me) >= 3 then return jsonb_build_object('ok', true, 'win', true, 'rewarded', false, 'reason', 'cap', 'me', qc_raid_me()); end if;

  k := case r.mode when 'Hard' then 1 when 'Mythic' then 2 else 0 end;
  tok := 1 + k; coins := 110 + 55 * k;
  insert into qc_battle_mats (user_id, kind, n) values (me, 'silk', 1), (me, 'token', tok)
    on conflict (user_id, kind) do update set n = qc_battle_mats.n + excluded.n;
  out := jsonb_build_object('silk', 1, 'token', tok, 'coins', coins);

  if random() < 0.05 then
    st := jsonb_build_object('atk', round((0.003 * 30 * 1.55 * (0.9 + random() * 0.2))::numeric, 4));
    for ex in select x from unnest(array['hp', 'taken', 'speed', 'regen', 'cdr']) x order by random() limit 2 loop
      st := st || jsonb_build_object(ex, round(qc_gear_rate(ex) * 30 * 1.55 / 3, 4));
    end loop;
    insert into qc_battle_gear (user_id, slot, rarity, lv, name, stats, src)
      values (me, 'cup', 'rare', 30, (array['Silkguard', 'Thornwing', 'Lunar Spindle', 'Dew Kettle'])[r.job + 1], st, 'raid_silkarena') returning * into g;
    gear := qc_gear_row(g); out := out || jsonb_build_object('gear', gear);
  end if;

  if random() < 0.03 then
    n := coalesce((b.cards ->> 'weaver_spider')::int, 0); c_old := qc_card_lv(n, true); v_dust := b.dust;
    if n >= 7 then v_dust := v_dust + 1; else n := n + 1; end if;               -- same rule as qc_battle_kill: a copy past Lv 5 becomes Card Dust
    c_new := qc_card_lv(n, true);
    update qc_battle set cards = cards || jsonb_build_object('weaver_spider', n), dust = v_dust, updated_at = now() where user_id = me;
    card := jsonb_build_object('species', 'weaver_spider', 'card_lv', c_new, 'card_up', c_new > c_old, 'dust', v_dust, 'extra', c_new = c_old and n >= 7);
    out := out || jsonb_build_object('card', card);
  end if;

  update qc_raid_runs set rewarded = true, loot = out where id = p_run;
  return jsonb_build_object('ok', true, 'win', true, 'rewarded', true, 'loot', out, 'me', qc_raid_me());
end $$;

revoke execute on function public.qc_raid_me() from public, anon;
revoke execute on function public.qc_raid_start(uuid, text, text, int, int) from public, anon;
revoke execute on function public.qc_raid_finish(uuid, boolean, int, int) from public, anon;
grant execute on function public.qc_raid_me() to authenticated;
grant execute on function public.qc_raid_start(uuid, text, text, int, int) to authenticated;
grant execute on function public.qc_raid_finish(uuid, boolean, int, int) to authenticated;
