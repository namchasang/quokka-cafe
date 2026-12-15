import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam&gfx=high`, { waitUntil: 'commit' });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const q="dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{ui.toast.hidden=true}catch(e){}";
await pg.evaluate(() => { window.__t.startGame({}); document.body.classList.add("studio","hudOff"); });
await pg.waitForTimeout(5000);
const ev = c => pg.evaluate(c2 => window.__t.ev(c2), c);
/* Deco Kit thumbnails for the Garage Decor tab: node tools/qa-dk-thumbs.mjs <out> (then convert the PNGs to lib/models/shop/thumbs/dk/<kind>.webp) */
const out = process.argv[2] || '/tmp/dkthumbs'; fs.mkdirSync(out, { recursive: true });
await ev("S.time=600;__GARAGE.open_('deco')"); await pg.waitForTimeout(2500);
const ONLY = process.env.ONLY || '.';
const ids = await ev(`JSON.stringify([...document.querySelectorAll('#garOv [data-id]')].map(e=>e.dataset.id).filter(i=>/^dk_/.test(i)&&new RegExp(${JSON.stringify(ONLY)}).test(i)))`);
for (const id of JSON.parse(ids)) {
  await ev(`(()=>{const e=[...document.querySelectorAll('#garOv [data-id]')].find(e=>e.dataset.id==='${id}');e&&e.click()})()`);
  await pg.waitForTimeout(1800);
  const d = await pg.evaluate(() => __GARAGE.qaThumb(true));
  fs.writeFileSync(`${out}/${id.slice(3)}.png`, Buffer.from(d.split(',')[1], 'base64'));
}
console.log('done', JSON.parse(ids).length);
await b.close(); srv.close();
