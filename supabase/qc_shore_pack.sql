insert into public.qc_battle_species(species,map,kind,xp_mult,card_rarity,drop_item) values
('cococrab','fleigh','normal',1,'common','Coconut Shard'),
('kitewing','fleigh','normal',1,'common','Kite Plume'),
('bubblebell','fsouth','normal',1,'common','Bubble Jelly'),
('shell_otter','fsouth','normal',1,'common','Rose Shell')
on conflict(species,map) do update set kind=excluded.kind,xp_mult=excluded.xp_mult,card_rarity=excluded.card_rarity,drop_item=excluded.drop_item;
