// Edge gates + edge maps Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-edges.mjs <outdir> [maps=srps,bsalt,bdig] [gfx=high]
// Fresh game in __t.html?startisland&gearinv; for each edge map: drop Kip at its arrival spot, screenshot, then walk onto every gate of that map and
// check Kip lands in the gate's target zone; also walks through the main map's gate to it.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const gfx="medium";const out="/tmp/gi";fs.mkdirSync(out,{recursive:true});
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/EDGEMAP|edges|edgemaps|CBD2|home|shed/i.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?startisland&gearinv`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
//const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none')");
const shot = async n => { await pg.waitForTimeout(1200); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out+'/'+n+'.png', Buffer.from(data, 'base64')); };
await clr(); await pg.waitForTimeout(1500);
await ev(`(()=>{const L=[];const sl=['cup','hat','apron','boots','charm','ring'],st={cup:'atk',hat:'hp',apron:'taken',boots:'speed',charm:'regen',ring:'atk'};
 for(let i=1;i<=16;i++){const s=sl[i%6],r=i%5===0?'rare':'common',lv=8+i*2;const o={};o[st[s]]=+(0.002*lv*(r==='rare'?1.55:1)).toFixed(4);if(r==='rare')o.cdr=.01;
  L.push({id:i,slot:s,rarity:r,lv,name:(r==='rare'?'Golden ':'')+(lv<20?'Jarrah ':'Ironbark ')+{cup:'Brew Cup',hat:'Brew Cap',apron:'Work Apron',boots:'Trail Boots',charm:'Honey Charm',ring:'Roast Ring'}[s],stats:o,locked:i===3,up:i===5?2:0,price:8+2*lv});}
 window.__G2={list:L,mats:{scrap:14,shard:2}};const _r=acRpc;acRpc=async function(fn,a){const M=window.__G2;
  if(fn==='qc_gear_list')return JSON.parse(JSON.stringify(M.list));if(fn==='qc_gear_mats')return M.mats;
  if(fn==='qc_gear_sell'){const s=M.list.filter(g=>a.p_ids.includes(g.id)&&!g.locked);M.list=M.list.filter(g=>!s.includes(g));return {ok:s.length>0,sold:s.length,coins:s.reduce((x,g)=>x+g.price,0)};}
  if(fn==='qc_gear_salvage'){const s=M.list.filter(g=>a.p_ids.includes(g.id)&&!g.locked);M.list=M.list.filter(g=>!s.includes(g));M.mats.scrap+=s.length;return {ok:true,salvaged:s.length,scrap:s.length,shard:0,mats:M.mats};}
  return _r.apply(this,arguments);};
 AUTH.user={id:'x'};S.coins=100;S.gearEq={cup:6};S.gearSeen={base:10};S.fernRun={lv:30};__GEAR.t=0;return 1})()`);
await ev("Promise.all([__GEAR.refresh(),__GEAR.refreshMats()]).then(()=>openBag())");
for (let i=0;i<30;i++){ await pg.waitForTimeout(1500); if(await pg.evaluate(()=>[...document.querySelectorAll('*')].some(e=>e.shadowRoot&&e.shadowRoot.querySelector('#book[open]')))) break; }
const inR=(f,a)=>pg.evaluate(([f,a])=>{for(const e of document.querySelectorAll('*')){const r=e.shadowRoot;if(r&&r.querySelector('#pages'))return (new Function('r','a',f))(r,a);}return 'no root'},[f,a]);
await inR("const c=[...r.querySelector('#pages').children].find(x=>x.textContent==='Inventory');c&&c.click();return 1");
await pg.waitForTimeout(1200);
console.log('filters', await inR("return r.querySelector('#inventory-filters').innerText.replace(/\\n/g,' ')"));
await inR("const b=r.querySelector('[data-inventory-filter=\"Gear\"]');b&&b.click();return !!b");
await pg.waitForTimeout(1200); await clr(); await shot('inv-gear');
console.log('tiles', await inR("return r.querySelectorAll('[data-gid]').length"), 'details', await inR("return r.querySelector('#inventory-details').innerText.replace(/\\n+/g,' / ').slice(0,300)"));
await inR("r.querySelector('[data-gc=\"multi\"]').click();return 1");await pg.waitForTimeout(400);
await inR("r.querySelector('[data-gc=\"pickc\"]').click();return 1");await pg.waitForTimeout(400);await shot('inv-multi');
console.log('multi ctrl', await inR("return r.querySelector('#gear-ctrl').innerText.replace(/\\n+/g,' / ')"));
await inR("r.querySelector('[data-gc=\"msell\"]').click();return 1");await pg.waitForTimeout(300);
await inR("r.querySelector('[data-gc=\"msell\"]').click();return 1");await pg.waitForTimeout(800);
console.log('after sell: coins', await ev('S.coins'), 'list', await ev('__GEAR.list.map(g=>g.id).join(",")'));
await inR("const c=[...r.querySelector('#pages').children].find(x=>x.textContent==='Job Gear');c&&c.click();return 1");await pg.waitForTimeout(1500);
await inR("const g=r.querySelector('.gearFound');g&&g.scrollIntoView();return 1");await clr();await shot('jobgear');
console.log('jobgear', await inR("const g=r.querySelector('.gearFound');return g?g.innerText.replace(/\\n+/g,' / ').slice(0,400):'none'"));
await inR("r.querySelector('[data-g2=\"best\"]').click();return 1");await pg.waitForTimeout(400);console.log('best', await ev('JSON.stringify(S.gearEq)'));
await inR("r.querySelector('[data-g2=\"inv\"]').click();return 1");await pg.waitForTimeout(800);console.log('jump', await inR("return !!r.querySelector('#gear-ctrl')"));
console.log('errs',errs.join('|')||'none'); await b.close(); srv.close();
