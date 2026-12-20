import { start, mount, sleep } from './fight-lib.mjs';
const H=await start();const {pg,errs}=await H.page();const m=await mount(pg,'tgorge',{lv:5});console.log('mount',m.ok);
await pg.evaluate(()=>{window.__cnt.real=true});await sleep(4000);
console.log(await pg.evaluate(()=>{const r=document.getElementById('fieldBattle').shadowRoot,hb=r.getElementById('hotbar');if(!hb)return 'nohb';const b=hb.getBoundingClientRect();return JSON.stringify({hidden:hb.hidden,disp:getComputedStyle(hb).display,b:[b.x,b.y,b.width,b.height],job:'?'})}));
await pg.setViewportSize({width:1280,height:720});await sleep(1500);await pg.screenshot({path:'/tmp/hbq.png'});console.log(errs.slice(0,3));await H.close();
