import fs from 'node:fs';
const read=f=>fs.readFileSync(f,'utf8'),src='game-src/',b=src+'brewmaster/';
const pack=f=>read(f).replace(/^export /gm,'');
const art=f=>'data:image/png;base64,'+fs.readFileSync(b+f+'.png').toString('base64');
const code=read(src+'188-raidboard-look-lab.js').replace('‹ Quest board','‹ Guild Treasury').split('/* the board tap:')[0]+'return R;})();';
const allies=read(src+'188-raid-look-lab.js').split('const JOBKEY=')[1].split('const open=')[0];
const lab=read('tools/sylvara-view.html');
const js=`
const running=true,S={fernRun:{lv:30}},isGM=()=>true,updateActButton=()=>{},toast=console.log;
let overlay=null;
${code}
const JOBKEY=${allies}
const api=window.__RAID;
api.canEnter=id=>({ok:id==='silkarena'});
api.allies=()=>ALLY;
api.enter=(id,o)=>startRun(o);
RAIDB.oldBoard=()=>treasury();
const data=${read(b+'data/raid-weaver.json')};
${pack(b+'sylvara.js')}
${pack(b+'silk-rules.js')}
${pack(b+'raid-core.js')}
${pack('tools/sylvara-session.js').replace(/^import .*$/gm,'')}
`;
fs.writeFileSync('../Sylvara-LookLab.html',lab.replace('/*THREE*/',()=>read('three.min.js')).replace('/*ENGINE*/',()=>js).replaceAll(b+'sylvara.png',()=>art('sylvara')).replaceAll(b+'raid-rivals.png',()=>art('raid-rivals')));
