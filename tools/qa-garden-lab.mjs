// Opens the Garden Engine lab and screenshots its views: every crop x 3 stages, the props, the farm corner, and close-ups.
//   node tools/qa-garden-lab.mjs <outdir=/tmp/glab> [q=high]
// three.js r128 comes from .qa-cache/ because the container cannot reach the CDN.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [out = '/tmp/glab', q = 'high'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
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
await pg.goto(`http://127.0.0.1:${srv.address().port}/lib/engines/garden/lab.html?q=${q}`, { waitUntil: 'load', timeout: 120000 });
await pg.waitForTimeout(4000);
const shot = async n => { await pg.waitForTimeout(2500); await pg.screenshot({ path: path.join(out, n + '.png') }); };
await pg.evaluate(() => document.getElementById('ui').style.display = 'none');
const K = await pg.evaluate(() => Object.keys(GARDEN_ENGINE.KINDS));
for (let i = 0; i < K.length; i += 3) { await pg.evaluate(([i, n]) => { const SZ = 2.3; __GLAB.look(0, 0, (i + 1 - n / 2) * SZ, 9.5); }, [i, K.length]); await shot('crops_' + K.slice(i, i + 3).join('-')); }
await pg.evaluate(() => __GLAB.set('props')); await shot('props');
await pg.evaluate(() => __GLAB.look(-5, 0, -2, 12)); await shot('props_a');
await pg.evaluate(() => __GLAB.look(5, 0, 3, 12)); await shot('props_b');
await pg.evaluate(() => __GLAB.set('farm')); await shot('farm');
for (const [i, L] of JSON.parse(process.env.LOOKS || '[]').entries()) { await pg.evaluate(l => __GLAB.look(...l), L); await shot('look' + i); }
console.log(JSON.stringify({ kinds: K.length, errs })); await b.close(); srv.close();
