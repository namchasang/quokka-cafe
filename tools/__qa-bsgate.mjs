import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/home/claude/bs'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?brick&brickstation&startisland`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(6000);
const shot = async n => { await pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,#rtipOv,#welcomeOv').forEach(e=>e.style.display='none');")); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${out}/${n}.png`, Buffer.from(data, 'base64')); };
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
console.log('zone0', await ev("zoneOf(player.x)"));
const hide = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('#dlg,.toast,#toast,#rtipOv,#welcomeOv,#scOv').forEach(e=>e.style.display='none');");
const snap = async n => { await hide(); await pg.waitForTimeout(2500); await pg.screenshot({ path: `${out}/${n}.png` }); };
await ev("tripEnsure('brk')");await pg.waitForTimeout(20000);await ev("__BRICK.enter()");await pg.waitForTimeout(8000);
await ev("player.x=1944;player.z=-25.5;zm=.7");await pg.waitForTimeout(3000);await hide();await snap('front');
console.log('dbg', await ev("[!!TRIPS.brk.K.__brkstW, typeof __BRICK2.CX, __BRICK2.CX]"));console.log('tgt', await ev("buildTargets().filter(t=>/Gate/.test(t.label||'')).map(t=>t.label).join('|')"));
// try walking into the fence (should refuse)
console.log('walk over line', await ev("TRIPS.brk.K.walk(1944,-28.2)"), 'inside', await ev("TRIPS.brk.K.walk(1944,-31)"), 'end', await ev("TRIPS.brk.K.walk(1932,-31)"));
console.log('t1', await ev("[player.x,player.z,zoneOf(player.x)]"));await ev("buildTargets().find(t=>/tap on to the platform/.test(t.label)).act()");await pg.waitForTimeout(700);console.log('t2', await ev("[player.x,player.z,transit]"));await snap('mid');await pg.waitForTimeout(2500);
console.log('after in', await ev("[player.x|0,player.z|0,transit]"));await snap('inside');
await ev("buildTargets().find(t=>/out to Brick Town/.test(t.label)).act()");await pg.waitForTimeout(3500);console.log('after out', await ev("[player.x|0,player.z|0,transit]"));
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'OK no errors'); await b.close(); srv.close();
