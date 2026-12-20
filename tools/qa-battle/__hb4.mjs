import { start, mount, sleep } from './fight-lib.mjs';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../game-src/188-hud2-look-lab.js',import.meta.url),'utf8');const seg=src.slice(src.indexOf('(function battleSkin'));
const H=await start();const {pg}=await H.page();await pg.setViewportSize({width:1280,height:720});await mount(pg,'tgorge',{lv:5});
await pg.evaluate(()=>{window.__cnt.real=true});await pg.evaluate(seg);await sleep(2500);
await pg.screenshot({path:'/tmp/skin1.png',clip:{x:420,y:520,width:860,height:200}});
await pg.evaluate(()=>{const r=document.getElementById('fieldBattle').shadowRoot;r.querySelector('#keys button[aria-label^="Attack"]').click();r.getElementById('routine').click()});await sleep(800);
await pg.screenshot({path:'/tmp/skin2.png',clip:{x:420,y:520,width:860,height:200}});await H.close();
