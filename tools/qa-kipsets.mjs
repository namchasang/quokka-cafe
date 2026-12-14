// Kip 2 outfit sets in the Style Studio Look Lab (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-kipsets.mjs <outdir> [wide]
// Shots: every set on the studio podium (front; Island also side and back), then Island and the others worn in the game, walking and on the bike.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/kipsets', wide = process.argv[3] === 'wide'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const exe = fs.existsSync('/opt/pw-browsers/chromium/chrome') ? '/opt/pw-browsers/chromium/chrome' : '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const b = await chromium.launch({ executablePath: process.env.CHROME || exe, args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(wide ? { viewport: { width: 1180, height: 660 } } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam&style`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const quiet = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;";
await pg.evaluate(q => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev(q); window.__q = setInterval(() => { try { T.ev(q + "try{ui.toast.hidden=true}catch(e){}"); } catch (e) { } }, 300); }, quiet);
await pg.waitForTimeout(7000);
const ev = c => pg.evaluate(c2 => window.__t.ev(c2), c), log = (k, v) => console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
const shot = async (n, code, w = 1800) => { if (code) await ev(code); await pg.waitForTimeout(w); await pg.screenshot({ path: `${out}/${n}.png` }); };
log('sets', await ev("JSON.stringify({ks:!!window.__KIPSETS,id:window.__KIPSETS&&__KIPSETS.id,arms:!!ANIME.list.find(a=>a.id==='kip').C.arms})"));
await ev("__STYLE.open_();__STYLE.yaw(-.35)"); await shot('1-studio-open', null, 2500);
for (const s of ['island', 'barista', 'daytrip', 'camp', 'brick']) await shot('2-studio-' + s, `__STYLE.trySet('${s}');__STYLE.yaw(-.35)`, s === 'island' ? 3500 : 1800);
await shot('3-studio-island-side', "__STYLE.trySet('island');__STYLE.yaw(1.3)", 1800); await shot('3-studio-island-back', "__STYLE.yaw(3.3)", 1200);
// an older item still shows the older body
await shot('4-studio-old-item', "__STYLE.yaw(-.35);document.querySelectorAll('#styOv .cat')[1].click();document.querySelector('#styOv .it').click()", 1800);
// wear in the game
await ev("__STYLE.wearSet('island');__STYLE.close();document.body.classList.add('studio','hudOff')");
await ev("(()=>{const q=IW(0,7);player.x=q.x;player.z=q.z;player.bike=false;S.time=600;zm=.3;window.__f=setInterval(()=>{try{const e=player.mesh.__toon;if(!window.__w&&e){e.yaw=e.yawT=window.__fy||.35;}}catch(x){}},30);})()");
await shot('5-game-island-close', null, 4000);
log('game kip', await ev("(()=>{const a=ANIME.list.find(a=>a.id==='kip');let n=0;a.C.root.traverse(o=>{if(o.isMesh&&o.visible)n++;});return JSON.stringify({kip2:!!a.C.kip2,set:a.C.__ks&&a.C.__ks.id,ready:a.C.__ks&&a.C.__ks.ready,meshes:n,scale:+a.C.root.scale.x.toFixed(3)})})()"));
await shot('5-game-island-back', "window.__fy=3.14", 1500); await shot('5-game-island-normal', "window.__fy=.35;zm=1", 2500);
await shot('6-game-island-walk', "(()=>{zm=.3;const e=player.mesh.__toon;window.__w=setInterval(()=>{e.amp=1;e.yaw=e.yawT=1.2;},16);})()", 1500);
await pg.evaluate(() => { clearInterval(window.__w); window.__w = 0; });
for (const s of ['barista', 'daytrip', 'camp', 'brick']) await shot('7-game-' + s, `__KIPSETS.id='${s}'`, 1600);
await shot('8-game-island-bike', "__KIPSETS.id='island';S.ownBike=S.ownBike||'cruiser';player.bike=true;zm=.35;yaw=yawT=1.2", 6000);
await shot('9-game-everyday', "player.bike=false;yaw=yawT=0;__KIPSETS.id='everyday'", 4000);
console.log(errs.slice(0, 20).join('\n') || 'no errors'); await b.close(); srv.close();
