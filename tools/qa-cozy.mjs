// Cinematic mode / Cozy look lab: Q='' NIGHT=1 node tools/qa-cozy.mjs (live profiles; default Q=cozy = the lab panel on every map): <out> [maps island,farm,srp,brk,timber,cer2]   one off/on pair of shots per map
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/cozy', MAPS = (process.argv[3] || 'island,farm,srp,brk,timber,cer2').split(','); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 450, height: 800 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'high'); localStorage.setItem('qc-radio-tip', '1'); localStorage.removeItem('qc-cozy-s2'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?${process.env.Q===undefined?'cozy':process.env.Q}&noprologue&nowelcome`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(8000);
const ev = c => pg.evaluate(c => window.__t.ev(c), c);
const clean = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;if(overlay&&overlay!=='title')overlay=null;document.querySelectorAll('.toast,#toast,#rtipOv,#scnCard').forEach(e=>e.style.display='none');document.body.classList.add('studio');S.time=780;S.wx=0;";
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(path.join(out, n + '.jpg'), Buffer.from(data, 'base64')); };
const GO = { island: "1", farm: "__FARM.went=1;__FARM.enter()", srp: "__POSTIE.go('srp')", brk: "__BRICK.enter()", timber: "S.edgeOpen=S.edgeOpen||{};__POSTIE.go('timber')", cer2: "__POSTIE.go('cer2')" };
const res = {};
for (const m of MAPS) { try {
  await ev(clean); if (m !== 'island') await ev(GO[m]);
  for (let i = 0; i < 12; i++) { await pg.waitForTimeout(5000); await ev(clean); if (await ev(`zoneOf(player.x)==='${m}'&&zoneOf(camTarget.x)==='${m}'&&!transit`)) break; }
  await pg.waitForTimeout(7000); await ev(clean);
  await ev("__COZY.hold=true"); await pg.waitForTimeout(3500); await shot(m + '-off');
  await ev("__COZY.hold=false"); await pg.waitForTimeout(3500); await shot(m + '-on');
  if (process.env.NIGHT) { await ev("S.time=1290"); await pg.waitForTimeout(5000); await shot(m + '-night'); await ev("S.time=780"); }
  res[m] = await ev("zoneOf(player.x)+' cine='+__COZY.cine+' btn='+!!document.getElementById('cineBtn')+' panel='+!!document.getElementById('cozyBtn')+' prof='+Object.keys(__COZY.prof()).join(',')");
} catch (e) { res[m] = 'ERR ' + e.message.slice(0, 120); } }
if (process.env.CLICK) res.click = await ev("(function(){const b=document.getElementById('cineBtn');b.click();const a=__COZY.cine+'|'+b.className+'|'+localStorage.getItem('qc-cine')+'|'+b.textContent;b.click();return a+' -> '+__COZY.cine+'|'+b.parentNode.id+'|prev='+(b.previousElementSibling&&b.previousElementSibling.id);})()");
console.log(JSON.stringify({ res, errs: [...new Set(errs)].slice(0, 8) })); await b.close(); srv.close();
