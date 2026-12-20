// Parses supabase/qc_battle.sql (maps + species rows) so the page can answer qc_battle_kill like the SQL would (validation part only).
import fs from 'node:fs';
export function sqlTables() {
  const t = fs.readFileSync(new URL('../../supabase/qc_battle.sql', import.meta.url).pathname, 'utf8');
  const maps = {}, species = {};
  const mi = t.slice(t.indexOf('insert into public.qc_battle_maps'), t.indexOf('update public.qc_battle_maps'));
  for (const m of mi.matchAll(/\('(\w+)',\s*(\d+),\s*(\d+),\s*(\d+)\)/g)) maps[m[1]] = { lv_min: +m[2], lv_max: +m[3], elite_max: +m[4], released: m[1] === 'tgorge' };
  const bi = t.slice(t.indexOf("-- the four bosses"), t.indexOf('-- Ordinary and elite monsters'));
  for (const m of bi.matchAll(/\('(\w+)',\s*'(\w+)',\s*'boss',\s*'boss',\s*'(\w+)',\s*(\d+),\s*(\d+)\)/g)) species[m[1] + '@' + m[2]] = { kind: 'boss', boss_level: +m[4], min_fight_ms: +m[5], xp_mult: 1, drop: m[3] };
  const si = t.slice(t.indexOf('-- Ordinary and elite monsters'), t.indexOf('-- ===== the player'));
  for (const m of si.matchAll(/\('(\w+)','(\w+)','(normal|elite)',([\d.]+),'(\w+)','([^']+)'\)/g)) species[m[1] + '@' + m[2]] = { kind: m[3], xp_mult: +m[4], min_fight_ms: +(t.match(/min_fight_ms int not null default (\d+)/)||[0,1500])[1], drop: m[6] };
  return { maps, species };
}
// page-side function text: window.__sqlKill(tables, args, state) -> reply like the SQL (validation, xp/coins, level-up; no cards)
export const sqlKillSrc = `
window.__sqlState={lv:1,xp:0,coins:0,last:null,hour:0,boss:{},gm:true};
window.__sqlKill=function(T,a,nowMs){const st=window.__sqlState,m=T.maps[a.p_map];
  if(!m)return{ok:false,reason:'map'};if(!m.released&&!st.gm)return{ok:false,reason:'not released'};
  const sp=T.species[a.p_species+'@'+a.p_map];if(!sp)return{ok:false,reason:'species'};
  if(!Number.isInteger(a.p_level))return{ok:false,reason:'HTTP 400 (p_level not an int)'};
  if(sp.kind==='boss'){if(a.p_level!==sp.boss_level)return{ok:false,reason:'level'}}
  else if(sp.kind==='elite'){if(a.p_level<m.lv_min||a.p_level>m.elite_max)return{ok:false,reason:'level'}}
  else if(a.p_level<m.lv_min||a.p_level>m.lv_max)return{ok:false,reason:'level'};
  if((a.p_fight_ms||0)<sp.min_fight_ms)return{ok:false,reason:'too fast'};
  if(st.last!=null&&nowMs-st.last<1500)return{ok:false,reason:'pace'};
  if(st.hour>=600)return{ok:false,reason:'hour cap'};
  if(sp.kind==='boss'){if((st.boss[a.p_species]||0)>=10)return{ok:false,reason:'boss daily cap'};st.boss[a.p_species]=(st.boss[a.p_species]||0)+1}
  const mult=sp.kind==='boss'?4:sp.kind==='elite'?3:1,cm=sp.kind==='boss'?10:sp.kind==='elite'?3:1;
  let gx=Math.floor((8+2*a.p_level)*sp.xp_mult*mult),gc=Math.max(3,1+Math.trunc(a.p_level/3))*cm;
  if(st.lv>=a.p_level+8){gx=Math.floor(gx*.25);gc=1}
  st.xp+=gx;let up=false;const need=l=>Math.round(60+10*l+.4*l*l);while(st.lv<50&&st.xp>=need(st.lv)){st.xp-=need(st.lv);st.lv++;up=true}if(st.lv>=50)st.xp=0;
  st.coins+=gc;st.last=nowMs;st.hour++;return{ok:true,xp:gx,coins:gc,lv:st.lv,levelup:up,card:false,drop:sp.drop}};
`;
