import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/home/claude/fern'; const hours = (process.argv[3] || '600').split(',').map(Number); const q = process.argv[4] || ''; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((rq, r) => { let p = path.join(root, decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges&edge=fern${q}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
await ev("AUTH.user={email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={};FERN.authorize(AUTH.user,true);"); await pg.waitForTimeout(4000);
console.log('fern on', await ev("FERN.on+' '+!!TRIPS.fern")); await ev("tripEnsure('fern')"); await pg.waitForTimeout(30000);
const [ax, az] = JSON.parse(await ev("JSON.stringify(TRIPS.fern.K.arrive)"));
const cx = await ev("TRIPS.fern.x1+(TRIPS.fern.x2-TRIPS.fern.x1)/2");
const spots = [[0, 0, 'arrive', ax, az]];
for (const h of hours) for (const [dx, dz, n] of [[0, 0, 'arrive'], [-14, 8, 'west']]) {
  const x = dx ? cx + dx : ax, z = dx ? az + dz : az;
  await ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);S.time=${h};try{updateLight&&updateLight()}catch(e){}zm=1;updateCamera(0,true);dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{SCENES.hide(0)}catch(e){}document.querySelectorAll('#sceneCard,.sceneCard,.toast,#toast,#scOv,#rtipOv,#welcomeOv').forEach(e=>e.style.display='none');})()`);
  await pg.waitForTimeout(12000);
  const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${out}/${n}_${h}.png`, Buffer.from(data, 'base64'));
}
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'OK no errors'); await b.close(); srv.close();
