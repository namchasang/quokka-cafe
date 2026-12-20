// Screenshots the Tree Engine lab's local natives: node tools/qa-trees-natives.mjs <outdir=/tmp/nat> ; LOOKS env = JSON [[x,y,z,tx,ty,tz],...]
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [out = '/tmp/nat'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((qq, r) => { let p = path.join(root, decodeURIComponent(qq.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const exe = ['/opt/pw-browsers/chromium', process.env.CHROME].find(x => x && fs.existsSync(x) && fs.statSync(x).isFile());
const b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
const C = path.join(root, '.qa-cache');
await pg.route(/three\.min\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(C, 'three.min.js')) }));
await pg.route(/OrbitControls\.js$/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(C, 'OrbitControls.js')) }));
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1' && !/three|OrbitControls/.test(u.pathname), r => r.abort());
const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|favicon/.test(m.text())) errs.push(m.text().slice(0, 200)); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/lib/engines/trees/lab.html?natives`, { waitUntil: 'load', timeout: 180000 });
await pg.waitForTimeout(6000);
const LOOKS = JSON.parse(process.env.LOOKS || '[[0,12,30,0,3.5,0],[-14,6,14,-14,4,-7],[14,6,14,14,4,-7],[-8,3,16,-8,1,7]]');
for (const [i, L] of LOOKS.entries()) { await pg.evaluate(l => __TL.look(...l), L); await pg.waitForTimeout(2500); await pg.screenshot({ path: path.join(out, 'look' + i + '.png') }); }
console.log(JSON.stringify({ errs })); await b.close(); srv.close();
