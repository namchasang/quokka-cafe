// Gear round 2 QA (scratch): python3 tools/qa-hooks.py && node tools/__qa-gear2.mjs  -> /tmp/gear2-*.png
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const srv = http.createServer((rq, r) => { let p = path.join(root, decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?startisland&edges&edge=fern&lang=th`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync('/tmp/gear2-' + n + '.png', Buffer.from(data, 'base64')); };
/* mock server */
await ev(`(()=>{window.__G2={list:[{id:1,slot:'cup',rarity:'common',lv:20,name:'Ironbark Brew Cup',stats:{atk:.058},locked:false,up:0,price:48},{id:2,slot:'cup',rarity:'rare',lv:26,name:'Golden Ironbark Brew Cup',stats:{atk:.127,hp:.034},locked:false,up:0,price:240},{id:3,slot:'hat',rarity:'common',lv:20,name:'Ironbark Brew Cap',stats:{hp:.05},locked:false,up:0,price:48},{id:4,slot:'cup',rarity:'common',lv:12,name:'Jarrah Brew Cup',stats:{atk:.034},locked:false,up:0,price:32}],mats:{scrap:9,shard:1},calls:[]};
  const _r=acRpc;acRpc=async function(fn,a){const M=window.__G2;M.calls.push(fn+' '+JSON.stringify(a||{}));
    if(fn==='qc_gear_list')return JSON.parse(JSON.stringify(M.list));if(fn==='qc_gear_mats')return M.mats;
    if(fn==='qc_gear_sell'){const s=M.list.filter(g=>a.p_ids.includes(g.id)&&!g.locked);M.list=M.list.filter(g=>!s.includes(g));return {ok:s.length>0,sold:s.length,coins:s.reduce((x,g)=>x+g.price,0)};}
    if(fn==='qc_gear_salvage'){const s=M.list.filter(g=>a.p_ids.includes(g.id)&&!g.locked);M.list=M.list.filter(g=>!s.includes(g));M.mats.scrap+=s.length*3;return {ok:true,salvaged:s.length,scrap:s.length*3,shard:0,mats:M.mats};}
    if(fn==='qc_gear_upgrade'){const g=M.list.find(x=>x.id===a.p_id);g.up++;g.stats={atk:+(g.stats.atk*1.03).toFixed(4)};M.mats.scrap-=2*g.up;return {ok:true,item:g,mats:M.mats};}
    if(fn==='qc_gear_lock'){const g=M.list.find(x=>x.id===a.p_id);g.locked=a.p_on;return {ok:true};}
    return _r.apply(this,arguments);};
  AUTH.user={id:'x',email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={};S.coins=100;S.gearEq={cup:2,hat:3};S.fernRun={lv:30};
  __GEAR.t=0;return 1;})()`);
await ev("Promise.all([__GEAR.refresh(),__GEAR.refreshMats()])"); await pg.waitForTimeout(500);
const jr = async (f, a) => pg.evaluate(f, a);
const root2 = () => `(()=>{for(const e of document.querySelectorAll('*')){if(e.shadowRoot&&e.shadowRoot.querySelector('#gear'))return e.shadowRoot;}})()`;
await ev("openBag()");
for (let i = 0; i < 30; i++) { await pg.waitForTimeout(1500); if (await jr(() => [...document.querySelectorAll('*')].some(e => e.shadowRoot && e.shadowRoot.querySelector('#book[open]')))) break; }
await jr(() => { for (const e of document.querySelectorAll('*')) { const r = e.shadowRoot; if (r) { const p = r.querySelector('#pages'); if (p) { const c = [...p.children].find(x => x.textContent === 'Job Gear'); if (c) c.click(); } } } });
await pg.waitForTimeout(1500);
const clickIn = sel => jr(s => { for (const e of document.querySelectorAll('*')) { const r = e.shadowRoot; if (r && r.querySelector('.gearFound')) { const n = r.querySelector(s); if (n) { n.click(); return true; } } } return false; }, sel);
const txt = () => jr(() => { for (const e of document.querySelectorAll('*')) { const r = e.shadowRoot; if (r && r.querySelector('.gearFound')) return r.querySelector('.gearFound').innerText.replace(/\n+/g, ' / '); } return 'no panel'; });
console.log('panel:', await txt());
console.log('pick 1', await clickIn('[data-gearid="1"]')); await pg.waitForTimeout(400);
await jr(() => { for (const e of document.querySelectorAll('*')) { const r = e.shadowRoot; if (r && r.querySelector('.gearAct')) r.querySelector('.gearAct').scrollIntoView(); } }); await pg.waitForTimeout(300); await shot('bar');
console.log('bar:', await txt());
await clickIn('[data-gact="up"]'); await pg.waitForTimeout(500); console.log('after up:', await txt());
await clickIn('[data-gact="sell"]'); await pg.waitForTimeout(300); console.log('armed:', (await txt()).match(/Tap again[^/]*/));
await clickIn('[data-gact="sell"]'); await pg.waitForTimeout(600); console.log('coins after sell', await ev('S.coins'), 'list', await ev('__GEAR.list.map(g=>g.id).join(",")'));
await clickIn('[data-gearid="2"]'); await pg.waitForTimeout(300); console.log('worn bar:', (await txt()).match(/Take off.*?(first|sell)[^/]*/));
await clickIn('[data-gact="allsalv"]'); await clickIn('[data-gact="allsalv"]'); await pg.waitForTimeout(600);
console.log('after salvage all: list', await ev('__GEAR.list.map(g=>g.id).join(",")'), 'mats', await ev('JSON.stringify(__GEAR.mats)'));
await shot('journal');
/* Flint's window */
await ev("(()=>{for(const e of document.querySelectorAll('*')){const r=e.shadowRoot;if(r){const d=r.querySelector('#book[open]');if(d)d.close();}}overlay=null;window.__G2.list.push({id:7,slot:'ring',rarity:'common',lv:30,name:'Ironbark Roast Ring',stats:{atk:.036},locked:false,up:0,price:68});return 1})()");
await ev("__GEAR.shop()"); await pg.waitForTimeout(1200); await shot('flint-window');
console.log('flint:', await ev("document.getElementById('flintOv')?document.getElementById('flintOv').innerText.replace(/\\n+/g,' / '):'none'"));
await ev("(()=>{const o=document.getElementById('flintOv');if(o)o.remove();overlay=null;return 1})()");
/* Flint in the pub */
await ev("FERN.authorize(AUTH.user,true)"); await pg.waitForTimeout(3000);
await ev("tripEnsure('fernpub')"); await pg.waitForTimeout(15000);
const [px] = JSON.parse(await ev("JSON.stringify([TRIPS.fernpub.x1+(TRIPS.fernpub.x2-TRIPS.fernpub.x1)/2])"));
await ev(`(()=>{player.x=7140+4.2;player.z=9.9;player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);zm=1;updateCamera(0,true);dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{SCENES.hide(0)}catch(e){}return 1})()`);
await pg.waitForTimeout(8000); await shot('pub');
console.log('pub zone', await ev('zoneOf(player.x)'), 'target', await ev("(buildTargets().find(t=>/Flint/.test(t.label))||{}).label"));
console.log('calls', await ev('window.__G2.calls.join(" | ")'));
console.log(errs.length ? errs.slice(0, 8).join('\n') : 'OK no errors'); await b.close(); srv.close();
