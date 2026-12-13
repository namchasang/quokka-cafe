// Kip's Garage & Shop check (13-14 Dec 2026; writes thumb-<id>.png for new vehicles): python3 tools/qa-hooks.py && node tools/qa-garage.mjs <outdir>
// Starts a fresh game in __t.html?garage, opens every shop tab (screenshots), then rides the cruiser look on Rottnest.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/garage'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (/garage/i.test(t) || (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t))) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(6000);
console.log('state', JSON.stringify(await pg.evaluate(() => __GARAGE.qa())));
const shot = async (n, f, w = 4500) => { await pg.evaluate(f); await pg.waitForTimeout(w); await pg.screenshot({ path: `${out}/${n}.png` }); };
await shot('1-vehicles', () => { __GARAGE.qaFree(); __GARAGE.open_('veh'); });
for (const id of ['bigbike', 'chopper', 'hatch', 'camperute', 'utetrailer']) {
  await pg.evaluate(i => __GARAGE.sel(i), id); await pg.waitForTimeout(3500);
  const d = await pg.evaluate(() => __GARAGE.qaThumb()); fs.writeFileSync(`${out}/thumb-${id}.png`, Buffer.from(d.split(',')[1], 'base64'));
  await pg.screenshot({ path: `${out}/2-${id}.png` });
}
await shot('3-colour', () => { document.querySelector('#garOv .chips.sw button[data-col="#76b6e6"]').click(); }, 3500);
await shot('4-van', () => __GARAGE.sel('van'));
await shot('5-boats', () => { __GARAGE.close(); __GARAGE.open_('boat'); __GARAGE.sel('coffeeboat'); });
await shot('6-decor', () => { __GARAGE.close(); __GARAGE.open_('deco'); });
await shot('7-decor-scroll', () => { const g = document.querySelector('#garOv .grid'); g.scrollTop = 900; __GARAGE.sel('dk_kfridge'); });
await shot('8-gems', () => { __GARAGE.close(); __GARAGE.open_('gem'); __GARAGE.sel('p5'); });
await pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"));
await shot('9-ride-bike', () => { __GARAGE.close(); __GARAGE.qaRide('bike'); window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;zm=.4"); }, 7000);
console.log('dy bike', await pg.evaluate(() => __GARAGE.rideDy));
await shot('10-ride-cruiser', () => { __GARAGE.qaRide('cruiser'); }, 5000);
console.log('dy cruiser', await pg.evaluate(() => __GARAGE.rideDy));
console.log('state', JSON.stringify(await pg.evaluate(() => __GARAGE.qa())));
console.log(errs.slice(0, 20).join('\n')); await b.close(); srv.close();
