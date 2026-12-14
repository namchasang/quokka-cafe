-- Kip's home styles (Paul, 14 Dec 2026): four gem house sets, each a house for Kip's Home / the Quokka Shed plus its furniture.
-- Run once in the Supabase SQL editor when Paul says the house sets go live (HOUSES_LIVE in part 188-garage).
-- The game buys them with qc_gem_spend('set_hs_<style>'); the price here is the only one that counts.
insert into public.qc_gem_items (item, gems, kind) values
  ('set_hs_riviera',1200,'set'),('set_hs_cottage',1000,'set'),('set_hs_queenslander',1200,'set'),('set_hs_townhouse',1100,'set')
on conflict (item) do update set gems = excluded.gems, kind = excluded.kind;
