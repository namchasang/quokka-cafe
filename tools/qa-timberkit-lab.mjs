// Screenshots the Timber Kit lab: node tools/qa-timberkit-lab.mjs <outdir=/tmp/tklab> [q=high]  (LOOKS env: JSON list of [x,y,z,tx,ty,tz,night])
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [out = '/tmp/tklab', q = 'high'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((qq, r) => { let p = path.join(root, decodeURIComponent(qq.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const exe = ['/opt/pw-browsers/chromium', process.env.CHROME].find(x => x && fs.existsSync(x) && fs.statSync(x).isFile());
const b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1100, height: 700 } });
const C = path.join(root, '.qa-cache');
await pg.route(/three\.min\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(C, 'three.min.js')) }));
await pg.route(/OrbitControls\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(C, 'OrbitControls.js')) }));
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1' && !/three|OrbitControls/.test(u.pathname), r => r.abort());
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/lib/engines/timberkit/lab.html?q=${q}`, { waitUntil: 'load', timeout: 180000 });
await pg.waitForTimeout(5000);
await pg.evaluate(() => document.getElementById('ui').style.display = 'none');
const LOOKS = JSON.parse(process.env.LOOKS || '[[-2,30,52,0,4,-6,0],[-2,30,52,0,4,-6,1],[18,12,22,18,3,4,0],[-12,9,16,-10,5,-4,0]]');
for (const [i, L] of LOOKS.entries()) { await pg.evaluate(l => { __TLAB.look(...l.slice(0, 6)); __TLAB.night(l[6] || 0); }, L); await pg.waitForTimeout(3000); await pg.screenshot({ path: path.join(out, 'look' + i + '.png') }); }
const calls = await pg.evaluate(() => __TLAB.calls());
console.log(JSON.stringify({ calls, errs })); await b.close(); srv.close();
