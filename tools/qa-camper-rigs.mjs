// Camper rigs check (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-camper-rigs.mjs <outdir>
// Gem server MOCKED (AUTH.me): the camper ute and the ute + camper trailer owned. For each rig: parked at Fremantle Station and at the camp,
// sleep there (stamina 20 -> full), shots on a phone-sized screen. Also the Garage card of the camper ute.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/rigs'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (/camper/i.test(t) || (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t))) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const quiet = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;";
await pg.evaluate(q => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev(q);
  window.__mock = { gems: 500, owned: { car_camperute: 1, car_utetrailer: 1, boat_sail: 1, boat_coffeeboat: 1 } };
  setInterval(() => { try { T.ev("AUTH.me=window.__mock;AUTH.s={};AUTH.user={id:'qa'};authToken=async()=>'qa';authRefreshMe=async()=>AUTH.me;"); } catch (e) { } }, 200); }, quiet);
await pg.waitForTimeout(6000);
const ev = c => pg.evaluate(c2 => { const T = window.__t; T.ev("AUTH.me=window.__mock"); const r = T.ev(c2); try { T.ev("__CAMPER.tick()"); } catch (e) { } return r; }, c) /* setInterval barely runs on software WebGL: mock + tick by hand */, log = (k, v) => console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
const shot = async (n, code, w = 3000) => { if (code) await ev(code); await pg.waitForTimeout(w); await pg.screenshot({ path: `${out}/${n}.png` }); };
log('owned rigs', await ev("JSON.stringify(__CAMPER.ownedRigs())+' rig '+__CAMPER.rig()"));
// garage card
await pg.evaluate(() => { __GARAGE.qaFree(); __GARAGE.open_('veh'); return __GARAGE.sel('camperute'); }); await shot('0-garage-camperute', null, 3000);
log('card', await pg.evaluate(() => document.querySelector('#garOv .gcard').innerText.replace(/\s+/g, ' ').slice(-160)));
await pg.evaluate(() => { const b = document.querySelector('#garOv button[data-a="rig"]'); if (b) b.click(); __GARAGE.close(); });
log('rig after pick', await ev("__CAMPER.rig()"));
for (const rig of ['camperute', 'utetrailer']) {
  await ev(`S.camper=S.camper||{};S.camper.rig='${rig}';S.camper.at='fre';S.time=600;` + quiet);
  await ev("(()=>{tripEnsure('r2fre');const X=RAIL2.STATIONS.fre.x;player.x=X+5;player.z=6.6;player.bike=false;updateCamera(0,true);zm=.9;})()");
  await shot(`1-${rig}-fremantle`, null, 7000);
  log(rig + ' fre targets', await ev("buildTargets().filter(t=>/camper|ute|trailer|Sleep/.test(t.label)).map(t=>t.label).join(' | ')"));
  await ev("S.stamina=20;__CAMPER.rest()"); await pg.waitForTimeout(2500); await ev(quiet);
  log(rig + ' stamina after sleep at Fremantle', await ev("Math.round(S.stamina)"));
  await ev("__CAMPER.driveOut()"); await pg.waitForTimeout(9000); await ev(quiet + "zm=.9;S.time=600");
  await shot(`2-${rig}-camp`, null, 4000);
  log(rig + ' camp', await ev("JSON.stringify({zone:zoneOf(player.x),spot:!!__CAMPER.spot(),vis:!!(__CAMPER.VAN.srp&&__CAMPER.VAN.srp.visible),labels:buildTargets().filter(t=>/camper|ute|trailer|Sleep|Drive/.test(t.label)).map(t=>t.label)})"));
  await ev("S.stamina=15;__CAMPER.rest()"); await pg.waitForTimeout(2500); await ev(quiet);
  log(rig + ' stamina after sleep at camp', await ev("Math.round(S.stamina)"));
  await ev("__CAMPER.driveBack()"); await pg.waitForTimeout(8000); await ev(quiet);
}
// boats: do they sit on the water? (fishing boat for reference, then the two gem boats) — hull bottom, deck and sea level in world units
for (const k of ['fishing', 'sail', 'coffeeboat']) {
  await ev(quiet + "S.boats=S.boats||{};S.boats.fishing=1;S.time=630;const q=IW(0,3);player.x=q.x;player.z=q.z;BOATS.use(null);");
  await pg.waitForTimeout(800);
  await ev(`BOATS.use('${k}');BOAT.on=true;BOAT.v=0;zm=.45;` + quiet);
  await ev("(()=>{for(let i=0;i<80;i++){BOAT.x+=Math.cos(BOAT.h)*.3;BOAT.z+=Math.sin(BOAT.h)*.3;}})()");
  await pg.waitForTimeout(3500);
  log('boat ' + k, await ev("(()=>{const m=BOATS.cur;if(!m)return 'no model';m.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(m);let sea=null;try{sea=typeof SEA_Y!=='undefined'?SEA_Y:(typeof WATER_Y!=='undefined'?WATER_Y:null);}catch(e){}return JSON.stringify({bottom:+b.min.y.toFixed(2),top:+b.max.y.toFixed(2),groupY:+m.parent.getWorldPosition(new THREE.Vector3()).y.toFixed(2),deck:BOAT.deckY,kipY:+player.mesh.position.y.toFixed(2),sea})})()"));
  await shot('3-boat-' + k, null, 1500); await shot('3-boat-' + k + '-close', "zm=.22", 2000);
  await ev("BOAT.on=false");
}
// not owned on the server any more -> nothing parked, no tap points
await pg.evaluate(() => { window.__mock = { gems: 0, owned: {} }; }); await ev("S.camper.rig='utetrailer';S.cars={};S.garage&&(S.garage.van=0)"); await pg.waitForTimeout(1200);
log('no server ownership -> owns', await ev("String(__CAMPER.owns())+' '+buildTargets().filter(t=>/camper|trailer|Sleep/.test(t.label)).length"));
console.log(errs.slice(0, 15).join('\n')); await b.close(); srv.close();
