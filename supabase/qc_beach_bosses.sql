begin;
insert into public.qc_battle_maps(map,lv_min,lv_max,elite_max,released) values
('fleigh',38,44,44,true),('fsouth',44,50,50,true)
on conflict(map) do update set lv_min=excluded.lv_min,lv_max=excluded.lv_max,elite_max=excluded.elite_max,released=true;
insert into public.qc_battle_species(species,map,kind,card_rarity,drop_item,boss_level,min_fight_ms) values
('galecrest','fleigh','boss','boss','gale_pearl',44,45000),
('regent','fsouth','boss','boss','coral_crown',50,45000)
on conflict(species,map) do update set kind=excluded.kind,card_rarity=excluded.card_rarity,drop_item=excluded.drop_item,boss_level=excluded.boss_level,min_fight_ms=excluded.min_fight_ms;
commit;
