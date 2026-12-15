import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: process.env.WIDE ? { width: 1280, height: 720 } : { width: 390, height: 844 }, deviceScaleFactor: process.env.WIDE ? 1 : 2 });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam&gfx=high&housesets`, { waitUntil: 'commit' });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const q="dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{ui.toast.hidden=true}catch(e){}";
await pg.evaluate(() => { window.__t.startGame({}); });
await pg.waitForTimeout(5000);
const ev = c => pg.evaluate(c2 => window.__t.ev(c2), c);
await pg.waitForTimeout(5000);
/* Kip's home styles QA: node tools/qa-housesets.mjs <out> [thumbs 1] */
const out = process.argv[2] || '/tmp/hs'; fs.mkdirSync(out, { recursive: true });
const M = "window.__mock={gems:0,owned:{set_hs_riviera:1,set_hs_cottage:1,set_hs_queenslander:1,set_hs_townhouse:1}};AUTH.me=window.__mock;AUTH.s={};AUTH.user={id:'qa'};";
const E2 = c => ev(M + c);
await E2("S.time=600;dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__GARAGE.open_('deco')"); await pg.waitForTimeout(2500);
for (const id of (process.argv[4]==='home'?[]:['hs_riviera','hs_cottage','hs_queenslander','hs_townhouse'])) {
  await E2(`(()=>{const e=[...document.querySelectorAll('#garOv [data-id]')].find(e=>e.dataset.id==='${id}');e&&e.click()})()`); await pg.waitForTimeout(5000);
  await pg.screenshot({ path: `${out}/gar-${id}.png` });
  if (process.argv[3]) { const d = await pg.evaluate(() => __GARAGE.qaThumb()); fs.writeFileSync(`${out}/thumb-${id}.png`, Buffer.from(d.split(',')[1], 'base64')); }
}
console.log('card', await E2("(document.querySelector('#garOv .card')||document.querySelector('#garOv')).innerText.slice(0,400).replace(/\\n/g,' | ')"));
await E2("__GARAGE.close_()");
// the island home in each style
for (const id of ['hs_riviera','hs_cottage','hs_queenslander','hs_townhouse']) {
  await E2(`S.garage=S.garage||{};S.garage.house='${id}';__HOUSES.rebuild();`);
  await pg.waitForTimeout(3000);
  await E2("(()=>{const H=__KIPHOME,d=H.door();player.x=d.x;player.z=d.z+1.6;zm=.6;overlay=null;dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{ui.toast.hidden=true}catch(e){}document.body.classList.add('studio','hudOff');updateCamera(0,true);})()"); await pg.waitForTimeout(4500);
  console.log(id, await E2("JSON.stringify({house:__HOUSES.cur(),built:__HOUSES.built,g:!!__KIPHOME.g})"));
  await pg.screenshot({ path: `${out}/home-${id}.png` });
}
await b.close(); srv.close();
