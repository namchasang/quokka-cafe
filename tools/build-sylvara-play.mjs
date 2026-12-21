// Package the game scene with its local assets. No live RPC or account.
import fs from 'node:fs';
const src='game-src/',b=src+'brewmaster/',read=f=>fs.readFileSync(f,'utf8');
const data=f=>'data:'+(f.endsWith('.png')?'image/png':'application/octet-stream')+';base64,'+fs.readFileSync(f).toString('base64');
const modules={},assets={};
function collect(name){
 if(modules[name])return;
 let s=read(b+name);
 modules[name]=true;
 s=s.replace(/from (['"])\.\/([\w-]+\.js)(?:\?[^'"]*)?\1/g,(_,q,dep)=>{collect(dep);return 'from "local:'+dep+'"'})
 .replace("new URL('./gear/'+file+'.glb?v=couture1',import.meta.url)","globalThis.files[file+'.glb']")
 .replace("new URL(skillIconFiles[n]+'.png',import.meta.url).href","globalThis.files[skillIconFiles[n]+'.png']")
 .replace("new URL('combat-hud.png',import.meta.url).href","globalThis.files['combat-hud.png']")
 .replace("new URL('./data/' + FILES[id] + '?syl2', import.meta.url)","globalThis.files[FILES[id]]")
 .replace('const ANIME_CHARS=window.ANIME_CHARS;', 'const ANIME_CHARS=globalThis.ANIME_CHARS=window.ANIME_CHARS;')
 .replace('new URL("./journal-items.png",import.meta.url).href','globalThis.files["journal-items.png"]')
 .replace('e.royal=true;loadBrick(e)','e.royal=true; /* Sylvara has a dedicated mesh */')
 .replace('🍺 Back to the pub','‹ Raid board')
 .replace('evade.onpointerdown=roll;', 'api.roll=roll;api.focusBoss=()=>select(foes.find(f=>f.raid&&f.k===3&&f.hp>0));evade.onpointerdown=roll;');
 modules[name]=s.replaceAll('fonts/kanit-latin-700-normal.woff2',()=>data('fonts/kanit-latin-700-normal.woff2').replace('application/octet-stream','font/woff2')).replaceAll('img/item-icons.webp',()=>data('img/item-icons.webp').replace('application/octet-stream','image/webp'))
}
collect('scene.js');
for(const f of fs.readdirSync(b+'gear'))if(/^(01|26)-/.test(f))assets[f]=data(b+'gear/'+f);
for(const f of fs.readdirSync(b))if(f.endsWith('.png')&&!['sylvara.png','raid-rivals.png'].includes(f))assets[f]=data(b+f);
assets['raid-weaver.json']=data(b+'data/raid-weaver.json');
const board=read(src+'188-raidboard-look-lab.js').split('/* the board tap:')[0].replace('‹ Quest board','‹ Trial loot')+'return R;})();';
const allies=read(src+'188-raid-look-lab.js').split('const JOBKEY=')[1].split('const open=')[0];
const js=board.replaceAll(b+'sylvara.png','sylvara.png').replaceAll(b+'raid-rivals.png','raid-rivals.png')+'\nconst JOBKEY='+allies;
const page=read('tools/sylvara-play.html').replace('/*THREE*/',()=>read('three.min.js')).replace('/*BOARD*/',()=>js).replace('/*PACK*/',()=>('window.files='+JSON.stringify(assets)+';const modules='+JSON.stringify(modules).replaceAll('<','\\u003c')+';')).replaceAll('sylvara.png',()=>data(b+'sylvara.png')).replaceAll('raid-rivals.png',()=>data(b+'raid-rivals.png'));
fs.writeFileSync('../Sylvara-Play.html',page);