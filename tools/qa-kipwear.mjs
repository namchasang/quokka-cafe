// Style Studio single pieces on Kip 2 (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-kipwear.mjs <outdir>
// Optional 2nd argument: a regex of item ids to shoot. One podium shot per item (38), then three mixed looks worn in the game.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/kipwear'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const exe = fs.existsSync('/opt/pw-browsers/chromium/chrome') ? '/opt/pw-browsers/chromium/chrome' : '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const b = await chromium.launch({ executablePath: process.env.CHROME || exe, args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1180, height: 660 } }); const errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam&style`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const quiet = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;";
await pg.evaluate(q => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev(q); window.__q = setInterval(() => { try { T.ev(q + "try{ui.toast.hidden=true}catch(e){}"); } catch (e) { } }, 300); }, quiet);
await pg.waitForTimeout(7000);
const ev = c => pg.evaluate(c2 => window.__t.ev(c2), c);
let n = 0; const ids = JSON.parse(await ev("JSON.stringify(__STYLE.CAT.map(i=>i.id))")), clip = { x: 320, y: 110, width: 300, height: 440 }, only = process.argv[3] ? new RegExp(process.argv[3]) : null;
await ev("__STYLE.open_()"); await pg.waitForTimeout(1500);
for (const id of ids) { if (only && !only.test(id)) continue; const back = /hoodie_pink|jacket_denim|bandana|satchel$|sweater|pants_cargo|helmet/.test(id);
  await ev(`__STYLE.wearOnly({});__STYLE.tryOn('${id}');__STYLE.yaw(${/satchel/.test(id) ? .6 : -.35})`); await pg.waitForTimeout(n++ < 3 ? 3500 : 1000);
  await pg.screenshot({ path: `${out}/i-${id}.png`, clip });
  if (back) { await ev("__STYLE.yaw(2.6)"); await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/i-${id}-back.png`, clip }); } }
const LOOKS = [{ top: 'sweater_knit', bottom: 'pants_denim', neck: 'scarf_blue', bag: 'satchel' }, { top: 'tee_sun', bottom: 'shorts_navy' }, { top: 'hoodie_purple', bottom: 'pants_cargo' }, { top: 'tank_red', bottom: 'board_red' }, { top: 'tee_stripe', bottom: 'shorts_navy', shoes: 'snk_white', hat: 'cap_red', face: 'shades', bag: 'satchel' }, { top: 'jacket_denim', bottom: 'pants_denim', shoes: 'snk_red', hat: 'straw_gold', face: 'shades_pink', neck: 'scarf_blue' }, { top: 'hoodie_pink', bottom: 'shorts_gold', shoes: 'boots_brown', hat: 'beanie' }];
for (let i = 0; i < LOOKS.length; i++) { await ev(`__STYLE.wearOnly(${JSON.stringify(LOOKS[i])});__STYLE.yaw(-.35)`); await pg.waitForTimeout(2200); await pg.screenshot({ path: `${out}/L${i}-studio.png`, clip }); await ev('__STYLE.yaw(2.4)'); await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/L${i}-studio-back.png`, clip }); }
await ev("__STYLE.close();document.body.classList.add('studio','hudOff')");
await ev("(()=>{const q=IW(0,7);player.x=q.x;player.z=q.z;player.bike=false;S.time=600;zm=.3;setInterval(()=>{try{const e=player.mesh.__toon;e.yaw=e.yawT=window.__fy||.35;}catch(x){}},30);})()");
for (let i = LOOKS.length - 1; i >= 0; i--) { await ev(`__KIPSETS.id=__KIPSETS.wearKey(${JSON.stringify(LOOKS[i])})`); await pg.waitForTimeout(i === LOOKS.length - 1 ? 4000 : 1800); await pg.screenshot({ path: `${out}/L${i}-game.png`, clip: { x: 340, y: 130, width: 500, height: 400 } }); }
console.log(await ev("JSON.stringify({id:__KIPSETS.id,ready:__KIPSETS.ready(ANIME.list.find(a=>a.id==='kip').C)})"));
console.log(errs.slice(0, 20).join('\n') || 'no errors'); await b.close(); srv.close();
