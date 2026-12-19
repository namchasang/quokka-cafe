import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/dlg'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 900, height: 480 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?dlgfit&startisland`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); });
await pg.waitForTimeout(8000);
for (const [n, t] of [['short', 'Hello!'], ['mid', 'Welcome to the island, Kip! The café is just up the path, so take your time.'], ['long', 'This is a much longer line of dialogue that keeps going so the box has to grow to several lines tall to show everything the NPC wants to say to Kip today, and then some more words follow here to be sure about it. And a little more on top of that.']]) {
  await pg.evaluate(t => { document.querySelectorAll('.toast,#toast,#rtipOv,#welcomeOv,#scOv').forEach(e => e.style.display = 'none'); const d = document.querySelector('#dlg'); d.hidden = false; d.style.display = ''; document.querySelectorAll('#ibVeil,.veil,#scOv,#sceneCard').forEach(e => e.style.display = 'none'); document.querySelector('#dlgWho').textContent = 'Gus'; document.querySelector('#dlgTxt').textContent = t; }, t);
  await pg.waitForTimeout(400);
  console.log(n, await pg.evaluate(() => { const r = document.querySelector('#dlg').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  await pg.screenshot({ path: `${out}/${n}.png` });
}
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'OK no errors'); await b.close(); srv.close();
