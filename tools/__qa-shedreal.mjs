// Shed real-materials check (20 Dec 2026): node tools/__qa-shedreal.mjs <outdir>  (page tools/__sr.html: old vs real shed, three angles)
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const out = process.argv[2] || '/tmp/sr'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await (await b.newContext({ serviceWorkers: 'block', viewport: { width: 1280, height: 720 } })).newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 300)); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/tools/__sr.html`);
const V = { front: [4.2, 2.4, 6.6, 0, 1.0, 0.3], close: [2.2, 1.5, 4.4, -.2, 1.0, 1.2], side: [-6.5, 2.6, 3.5, 0, 1.0, 0], back: [3, 3, -6.5, 0, 1.0, 0] };
for (const [real, tile, name] of [[false, false, 'old'], [true, false, 'real'], [true, true, 'realtile']]) {
  await pg.evaluate(a => { clear(); build(a[0], a[1]); }, [real, tile]); console.log(name, 'build ms', await pg.evaluate(() => Math.round(__ms)));
  for (const [v, c] of Object.entries(V)) { const d = await pg.evaluate(c => shot(...c), c); fs.writeFileSync(path.join(out, `${name}_${v}.png`), Buffer.from(d.split(',')[1], 'base64')); } }
console.log(errs.slice(0, 6).join('\n') || 'OK no errors'); await b.close(); srv.close();
