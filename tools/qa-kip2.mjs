// Kip 2 check on a phone-sized screen (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-kip2.mjs <outdir> [query e.g. kipold]
// Shots: normal and close zoom, morning and evening; the four faces; every hat, apron and accessory the game has; hi-vis + hard hat; on the bike.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/kip2', Q = process.argv[3] || ''; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?nofixcam${Q ? '&' + Q : ''}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const quiet = "dlgQ=[];dlgDone=null;ui.dlg.hidden=true;";
await pg.evaluate(q => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev(q); window.__q = setInterval(() => { try { if (!window.__talk) T.ev(q + "try{ui.toast.hidden=true}catch(e){}"); } catch (e) { } }, 300); document.body.classList.add('studio', 'hudOff'); }, quiet);
await pg.waitForTimeout(7000);
const ev = c => pg.evaluate(c2 => window.__t.ev(c2), c), log = (k, v) => console.log(k, typeof v === 'string' ? v : JSON.stringify(v));
const shot = async (n, code, w = 2500) => { if (code) await ev(code); await pg.waitForTimeout(w); await pg.screenshot({ path: `${out}/${n}.png` }); };
await ev("(()=>{const q=IW(0,7);player.x=q.x;player.z=q.z;player.bike=false;S.time=540;zm=1;window.__f=setInterval(()=>{try{const e=player.mesh.__toon;if(!window.__w&&e){e.yaw=e.yawT=window.__fy||0;}}catch(x){}},30);})()");
await shot('1-normal-morning', null, 5000);
log('kip', await ev("(()=>{const a=ANIME.list.find(a=>a.id==='kip');let n=0,tri=0;a.C.root.traverse(o=>{if(o.isMesh&&o.visible){n++;tri+=o.geometry.attributes.position.count/3;}});return JSON.stringify({kip2:!!a.C.kip2,meshes:n,tris:Math.round(tri),calls:renderer.info.render.calls})})()"));
await shot('2-close-morning', "zm=.3");
await shot('3-close-evening', "S.time=1085", 5000);
await shot('4-normal-evening', "zm=1", 3000);
await ev("S.time=600;zm=.3"); await shot('4b-close-side', "window.__fy=1.1", 1500); await shot('4c-close-back', "window.__fy=3.14", 1500); await ev("window.__fy=.35");
for (const e of ['happy', 'curious', 'shy']) await shot('5-face-' + e, `ANIME.exp='${e}'`, 2200);
await ev("ANIME.exp=null");
// a line of Kip's own drives the face
await pg.evaluate(() => { window.__talk = 1; window.__t.ev("say([{who:'Kip',text:'Hmm, what is that over there?'}])"); }); await shot('5-face-from-dialogue', null, 1500);
log('face from dialogue', await ev("(()=>{const a=ANIME.list.find(a=>a.id==='kip');let v=[];a.C.head.children.forEach(c=>v.push(c.visible?1:0));return ui.dlgWho.textContent+' '+v.join('')})()"));
await pg.evaluate(() => { window.__talk = 0; });
const fits = [['sup-captain', "S.outfit={apron:'sup',hat:'captain',acc:null}"], ['red-sun', "S.outfit={apron:'red',hat:'sun',acc:'shades'}"], ['navy-bush', "S.outfit={apron:'navy',hat:'bush',acc:null}"], ['pink-beanie', "S.outfit={apron:'pink',hat:'beanie',acc:null}"], ['gold-cap', "S.outfit={apron:'gold',hat:'cap',acc:null}"], ['green-flowers', "S.outfit={apron:'green',hat:null,acc:'flowers'}"]];
for (const [n, c] of fits) await shot('6-fit-' + n, c, 1800);
await shot('7-hivis-hardhat', "(()=>{S.outfit={apron:'green',hat:null,acc:null};const a=ANIME.list.find(a=>a.id==='kip');ANIME.qa={hivis:1,hard:1};})()", 1800);
await shot('7-hivis-hardhat-back', "yaw=yawT=Math.PI", 2500);
await ev("(()=>{const a=ANIME.list.find(a=>a.id==='kip');ANIME.qa=null;yaw=yawT=0;})()");
// walking (hop) and the bike
await shot('8-walk', "(()=>{const e=player.mesh.__toon;window.__w=setInterval(()=>{e.amp=1;e.yaw=e.yawT=1.2;},16);})()", 1500); await shot('8-walk-b', null, 180);
await pg.evaluate(() => { clearInterval(window.__w); window.__w = 0; });
await shot('9-bike', "S.ownBike=S.ownBike||'cruiser';player.bike=true;zm=.35;yaw=yawT=1.2", 6000);
await shot('9-bike-normal', "zm=1", 2500);
log('rider', await ev("(()=>{const e=CRIT3.list.find(x=>x.src===player.bikeMesh);return String(!!(e&&e.__kip&&e.__kip.__k2))})()"));
console.log(errs.slice(0, 20).join('\n')); await b.close(); srv.close();
