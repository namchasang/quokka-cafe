import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const out = process.argv[2] || '/home/claude/bike'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((rq, r) => { let p = path.join(root, decodeURIComponent(rq.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;S.ownBike='cruiser';"); });
await pg.waitForTimeout(8000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
await ev("toggleRide();zm=.7;dlgQ=[];ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,#rtipOv,#welcomeOv').forEach(e=>e.style.display='none')"); await pg.waitForTimeout(9000);
console.log(await ev(`JSON.stringify({bike:player.bike,crit:!!window.__CRIT3,ent:CRIT3.list.filter(x=>x.src===player.bikeMesh).map(x=>({kip:!!x.__kip,k2:!!(x.__kip&&x.__kip.__k2),model:x.model&&x.model.visible})),anime:ANIME.list.filter(a=>a.id==='kip').map(a=>a.C.root.visible)})`));
const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${out}/bike.png`, Buffer.from(data, 'base64'));
console.log(errs.length ? errs.slice(0, 5).join('\n') : 'OK'); await b.close(); srv.close();
