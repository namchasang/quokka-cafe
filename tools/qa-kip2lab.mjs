// Kip 2 look preview (19 Dec 2026): node tools/qa-kip2lab.mjs <outdir> ['name:query' ...]   e.g. 'front:yaw=0.3' 'happy:exp=happy&dist=1.6&y=.75'
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'); const out = process.argv[2] || '/tmp/kip'; fs.mkdirSync(out, { recursive: true });
const L='look=kip3&';const shots = process.argv.slice(3).length ? process.argv.slice(3) : ['front:yaw=0.25', 'three:yaw=0.7', 'side:yaw=1.4', 'back:yaw=3.1', 'close:yaw=0.25&dist=2.2&y=.95&fov=24', 'happy:exp=happy&yaw=.25&dist=2.2&y=.95&fov=24', 'curious:exp=curious&yaw=.25&dist=2.2&y=.95&fov=24', 'shy:exp=shy&yaw=.25&dist=2.2&y=.95&fov=24', 'barista:outfit=barista&yaw=.3'];
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
for (const s of shots) { const [n, q] = s.split(':'); const pg = await b.newPage({ viewport: { width: 900, height: 900 } }); pg.on('pageerror', e => errs.push(n + ': ' + e.message));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/tools/kip2lab.html?${q || ''}`); await pg.waitForFunction(() => window.__ready, null, { timeout: 60000 }); await pg.screenshot({ path: `${out}/${n}.png` }); await pg.close(); }
console.log(errs.join('\n') || 'no errors'); await b.close(); srv.close();
