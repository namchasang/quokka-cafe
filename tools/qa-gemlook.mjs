// Gem-look items check on a phone-sized screen (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-gemlook.mjs <outdir> [thumbs 1|0]
// The gem server is MOCKED here (the sandbox cannot reach Supabase): AUTH.me, acRpc and authRefreshMe are stubbed in the QA build only.
// Shots: every item on the stand, buy (mock) + ride the basket bike and the e-scooter (day and night), sail both boats, place the beach set
// in the Café Builder, a paid skin preview and purchase. With thumbs=1 it also writes thumb-<id>.png for lib/models/shop/thumbs.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/gemlook', TH = process.argv[3] === '1'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = [], glb = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('request', q => { if (/\.glb/.test(q.url())) glb.push(q.url().split('/').pop()); });
pg.on('console', m => { const t = m.text(); if (/garage|gemlook/i.test(t) || (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t))) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const quiet = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;";
await pg.evaluate(q => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev(q);
  // mock gem server: 5,000 gems, nothing owned
  T.ev("window.__PR={ride_cruiser:350,ride_scooter:450,boat_sail:600,boat_coffeeboat:750,set_ds:350,skin_coral:120};AUTH.me={gems:5000,owned:{}};AUTH.s={};AUTH.user={id:'qa'};authRefreshMe=async()=>AUTH.me;acRpc=async(fn,a)=>{if(fn!=='qc_gem_spend')return{ok:false};const p=window.__PR[a.p_item];if(p==null)return{ok:false,reason:'item'};if(AUTH.me.owned[a.p_item])return{ok:true,already:true,gems:AUTH.me.gems,owned:AUTH.me.owned};if(AUTH.me.gems<p)return{ok:false,reason:'gems'};AUTH.me.gems-=p;AUTH.me.owned=Object.assign({},AUTH.me.owned,{[a.p_item]:1});return{ok:true,gems:AUTH.me.gems,owned:AUTH.me.owned};};"); }, quiet);
await pg.waitForTimeout(6000);
await pg.evaluate(q => setInterval(() => { try { window.__t.ev(q + "try{ui.toast.hidden=true}catch(e){}"); } catch (e) { } }, 300), quiet);
const hud = on => pg.evaluate(o => { document.body.classList.toggle('studio', !o); document.body.classList.toggle('hudOff', !o); }, on);
const log = (k, v) => console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
const shot = async (n, f, w = 3500, a) => { if (f) await pg.evaluate(f, a); await pg.waitForTimeout(w); await pg.screenshot({ path: `${out}/${n}.png` }); };
const thumb = async id => { if (!TH) return; const d = await pg.evaluate(() => __GARAGE.qaThumb()); fs.writeFileSync(`${out}/thumb-${id}.png`, Buffer.from(d.split(',')[1], 'base64')); };
const click = sel => pg.evaluate(s => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
// 1. every item on the stand
await pg.evaluate(() => { __GARAGE.qaFree(); __GARAGE.open_('veh'); });
for (const [tab, id] of [['veh', 'cruiser'], ['veh', 'scooter'], ['veh', 'conv'], ['boat', 'sail'], ['boat', 'coffeeboat'], ['deco', 'ds'], ['gem', 'p5']]) {
  await pg.evaluate(([t, i]) => { __GARAGE.close(); __GARAGE.open_(t); __GARAGE.yaw && 0; return __GARAGE.sel(i); }, [tab, id]);
  await pg.waitForTimeout(3200); await thumb(id); await pg.screenshot({ path: `${out}/1-shop-${id}.png` });
}
// 2. paid skin: look first, then buy (mock), on the convertible
await pg.evaluate(() => { __GARAGE.close(); __GARAGE.open_('veh'); return __GARAGE.sel('conv'); });
log('skin chip', await click('#garOv button[data-pskin="coral"]')); await shot('2-skin-preview', null, 2500);
log('skin saved before buying (must be undefined)', await pg.evaluate(() => (__GARAGE.qa().g.skin || {}).conv));
log('skin buy', await click('#garOv button[data-a="skbuy"]')); await shot('2-skin-bought', null, 2500);
log('skin after', await pg.evaluate(() => ({ skin: __GARAGE.qa().g.skin, gems: __GARAGE.qa().gems })));
// 3. buy + ride the basket bike and the scooter
await pg.evaluate(() => __GARAGE.sel('cruiser')); await pg.waitForTimeout(1500);
log('speed before buying cruiser', await pg.evaluate(() => { __GARAGE.qa(); return window.__rideSpeed(); }));
log('buy cruiser', await click('#garOv button[data-a="gbuy"]')); await pg.waitForTimeout(1500);
await pg.evaluate(() => __GARAGE.sel('scooter')); await pg.waitForTimeout(1200); log('buy scooter', await click('#garOv button[data-a="gbuy"]')); await pg.waitForTimeout(1500);
await hud(false);
await shot('3-ride-cruiser', q => { __GARAGE.close(); __GARAGE.qaRide('cruiser'); window.__t.ev(q + "S.time=600;zm=.5;yaw=yawT=1.35"); }, 6000, quiet);
log('cruiser', await pg.evaluate(() => ({ dy: __GARAGE.rideDy, speed: window.__rideSpeed(), ride: __GARAGE.qa().ride })));
await shot('3-ride-cruiser-close', () => window.__t.ev("zm=.3"), 2500);
await shot('3-ride-scooter-day', () => { __GARAGE.qaRide('scooter'); window.__t.ev("zm=.3"); }, 5000);
await shot('3-ride-scooter-night', () => window.__t.ev("S.time=1290"), 6000);
log('scooter', await pg.evaluate(() => ({ dy: __GARAGE.rideDy, speed: window.__rideSpeed(), glow: window.__t.ev("(()=>{const e=CRIT3.list.find(x=>x.src===player.bikeMesh),m=e.model.getObjectByName('__garBike');return m.userData.anim.map(o=>o.name+':'+o.visible).join(',')+' night '+NIGHT.toFixed(2)})()") })));
// server-only ownership: a look written into the local save without the server falls back to the island bike
log('not owned -> ', await pg.evaluate(() => { window.__t.ev("S.garage.look='tandem';S.garage.own={tandem:1};player.bike=true"); return new Promise(r => setTimeout(() => r(__GARAGE.qa().ride), 1500)); }));
// 4. boats
await pg.evaluate(() => window.__t.ev("S.time=660;player.bike=false"));
log('fleet before buying', await pg.evaluate(() => window.__t.ev("Object.keys(BOATS.gem).filter(BOATS.gemOwn).join(',')")));
for (const id of ['sail', 'coffeeboat']) {
  await pg.evaluate(i => { __GARAGE.open_('boat'); return __GARAGE.sel(i); }, id); await pg.waitForTimeout(1500);
  log('use before buying ' + id, await pg.evaluate(i => window.__t.ev("BOATS.use('" + i + "');String(BOAT.kind)"), id));
  log('buy ' + id, await click('#garOv button[data-a="gbuy"]')); await pg.waitForTimeout(1500);
  await pg.evaluate(i => { __GARAGE.close(); window.__t.ev("BOATS.use('" + i + "');BOAT.on=true;BOAT.v=0;zm=.55;" + "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); }, id);
  await pg.waitForTimeout(1500); await pg.evaluate(() => window.__t.ev("(()=>{let d=0;for(let i=0;i<60;i++){const x=BOAT.x+Math.cos(BOAT.h)*.3,z=BOAT.z+Math.sin(BOAT.h)*.3;BOAT.x=x;BOAT.z=z;}})()")).catch(() => { });
  await shot('4-boat-' + id, null, 5000); await shot('4-boat-' + id + '-close', () => window.__t.ev("zm=.33"), 2500);
  log(id, await pg.evaluate(() => window.__t.ev("JSON.stringify({kind:BOAT.kind,on:BOAT.on,vmax:BOAT.vmax,turn:BOAT.turn,deck:BOAT.deckY})")));
  await pg.evaluate(() => window.__t.ev("BOAT.on=false"));
}
// 5. beach set: buy, then place every piece in the Café Builder
await pg.evaluate(() => { window.__t.ev("try{boatPark&&0}catch(e){};BOATS.use(null);BOAT.on=false;const q=IW(0,3);player.x=q.x;player.z=q.z;overlay=null"); __GARAGE.open_('deco'); return __GARAGE.sel('ds'); }); await pg.waitForTimeout(1500);
await hud(true);
log('pack owned before', await pg.evaluate(() => window.__t.ev("!!(S.cafePacks&&S.cafePacks.ds)")));
log('buy ds', await click('#garOv button[data-a="gbuy"]')); await pg.waitForTimeout(1500);
log('pack owned after', await pg.evaluate(() => window.__t.ev("!!(S.cafePacks&&S.cafePacks.ds)")));
await pg.evaluate(q => { __GARAGE.close(); window.__t.ev(q + "overlay=null;S.time=660"); window.__CAFEB.open(); }, quiet); await pg.waitForTimeout(1500);
const spots = { g_ds1: [-6, 4], g_ds2: [-4.6, 4.4], g_ds3: [-3.2, 4], g_ds4: [-7.6, 5.6], g_ds5: [-5.2, 5.8], g_ds6: [-4, 6], g_ds7: [-6.6, 3.2] };
const placed = await pg.evaluate(sp => { const R = {}; for (const k in sp) { let ok = false; for (let dx = 0; dx < 6 && !ok; dx += .5) for (let dz = 0; dz < 5 && !ok; dz += .5) { ok = window.__CAFEB.okAt(k, sp[k][0] - dx, sp[k][1] + dz) && [sp[k][0] - dx, sp[k][1] + dz]; }
  if (ok) { window.__CAFEB.qaDraft(k, ok[0], ok[1]); const b = document.querySelector('[data-a="ok"]'); R[k] = { at: ok, btn: !!b }; if (b) b.click(); } else R[k] = false; } return R; }, spots);
log('placed', placed); await shot('5-cafebuilder', null, 4000);
await pg.evaluate(() => { window.__CAFEB.close(); window.__t.ev("const q=IW(-5.6,7.2);player.x=q.x;player.z=q.z;player.bike=false;zm=.42;yaw=yawT=0"); }); await hud(false); await shot('5-beach-set-placed', null, 4000); await hud(true);
log('deco saved', await pg.evaluate(() => window.__t.ev("JSON.stringify((S.cafeDeco||[]).filter(d=>/^g_ds/.test(d.k)).map(d=>d.k))")));
// 6. Posy's Deco Shop lists the set
await pg.evaluate(() => { try { window.__CAFEB.close && window.__CAFEB.close(); } catch (e) { } window.__t.ev("overlay=null"); window.__CAFEB.shopAlone(); }); await pg.waitForTimeout(1500); await pg.evaluate(() => { const h = [...document.querySelectorAll('h4')].find(e => /beach shack/i.test(e.textContent)); if (h) h.scrollIntoView(); }); await shot('6-decoshop', null, 2000);
log('deco shop mentions Beach shack', await pg.evaluate(() => /beach shack/i.test(document.body.textContent)));
log('glb requested', [...new Set(glb)].join(' '));
log('final', await pg.evaluate(() => ({ gems: __GARAGE.qa().gems, owned: Object.keys(window.__t.ev("AUTH.me.owned")) })));
console.log(errs.slice(0, 25).join('\n')); await b.close(); srv.close();
