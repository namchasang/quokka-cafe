// New quests check (5 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-newquests.mjs <outdir>
// Starts a fresh game with ?newquests, walks every new quest through its steps (talking, the camp, builder checks, hooks)
// and prints what each step did. Screenshots: island cast, camp lesson, the old-photo panel.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe', out=process.argv[2]||'/tmp/nq';fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':p.endsWith('.json')?'application/json':'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{const t=m.text();if(/newquests|NEWQUESTS/.test(t))errs.push('console: '+t);});
await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?newquests`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:300000,polling:2000});
await pg.evaluate(()=>{const T=window.__t;T.ev("try{localStorage.clear();}catch(e){}");T.startGame({});T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;");});
await pg.waitForTimeout(9000);
const ev=js=>pg.evaluate(j=>{try{return window.__t.ev(j);}catch(e){return 'ERR '+e.message;}},js);
const shot=async n=>{const s=await pg.context().newCDPSession(pg);const {data}=await s.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,n),Buffer.from(data,'base64'));};
const clear="dlgQ=[];dlgDone&&(()=>{const f=dlgDone;dlgDone=null;f();})();ui.dlg.hidden=true;";
const sq=id=>ev(`(S.sq&&S.sq.${id})||0`);
const log=async(l,js)=>{const r=await ev(js);console.log(l.padEnd(34),typeof r==='string'?r:JSON.stringify(r));return r;};
const tgts=()=>ev("JSON.stringify(buildTargets().filter(t=>/Talk to|❗|Pick|Brew|Weekend|Dig|Flying|Wait/.test(t.label)).map(t=>t.label))");
// cast on the island
await log('npcs on island',"JSON.stringify(Object.values(__NQ.NPC).filter(n=>n.C).map(n=>n.id+'@'+n.x.toFixed(1)+','+n.z.toFixed(1)))");
await log('targets',"JSON.stringify(buildTargets().filter(t=>/Talk to/.test(t.label)).map(t=>t.label))");
await ev("const n=__NQ.NPC.mina;player.x=n.x+1.5;player.z=n.z+1.5;updateCamera(0,true);");await pg.waitForTimeout(4000);await shot('1-island-mina.png');
// --- group 1: chicks
await ev("__NQ.talk('mina');"+clear);await log('chicks after talk',"S.sq.nq_chicks");
await ev("CAMPPARK.went=1;CAMPPARK.enter()");await pg.waitForTimeout(9000);await ev(clear);await pg.waitForTimeout(2500);await ev(clear);
await log('chicks at camp',"S.sq.nq_chicks+' zone '+zoneOf(player.x)+' minaCamp '+!!__NQ.NPC.minaCamp.C+' chicks '+['pip','squall','crumb'].filter(k=>__NQ.NPC[k+'Camp'].C).length");
await ev("const n=__NQ.NPC.minaCamp;player.x=n.x+1.6;player.z=n.z+1.8;updateCamera(0,true);");await pg.waitForTimeout(4000);await shot('2-camp-mina.png');
console.log('camp targets'.padEnd(34),await tgts());
await ev("buildTargets().find(t=>/Flying lessons/.test(t.label)).act()");await pg.waitForTimeout(1500);await shot('3-lessons-panel.png');
await log('lesson panel open',"!!document.getElementById('nqOv')");await ev("document.getElementById('nqOv').remove();overlay=null;__NQ.adv('nq_chicks');"+clear);
// --- tea: Bob talks on the island (go back), leaves at camp, brew
await ev("__NQ.talk('bob');"+clear);await log('tea after talk',"S.sq.nq_tea");
await log('tea camp targets',"JSON.stringify(buildTargets().filter(t=>/gum leaf/.test(t.label)).length)");
await ev("for(let i=0;i<3;i++){const t=buildTargets().find(t=>/gum leaf/.test(t.label));if(t)t.act();}"+clear);await log('tea after leaves',"S.sq.nq_tea+' bobCamp '+!!__NQ.NPC.bobCamp.C");
await pg.waitForTimeout(1500);await ev("__NQ.adv('nq_tea');"+clear);
// --- possum: Nonna, Marlo (needs island), loot at camp, burglar
await ev("__NQ.talk('nonna');"+clear+"__NQ.adv('nq_possum');"+clear);await log('possum step',"S.sq.nq_possum");
await ev("for(let i=0;i<3;i++){const t=buildTargets().find(t=>/Pick up (Nonna|Remy|Kip)/.test(t.label));if(t)t.act();}"+clear);await log('possum after loot',"S.sq.nq_possum");
await ev("const t=buildTargets().find(t=>/food box/.test(t.label)&&/❗/.test(t.label));t&&t.act();"+clear);await log('possum after burglar',"S.sq.nq_possum");
// meteor + order at the camp
await log('order',"JSON.stringify(__NQ.st().ord)+' step '+S.sq.nq_order");
await ev("window.__onRoast(true);window.__onRoast(true);");await log('bag after roasts',"JSON.stringify(__NQ.st().bag)");
// back to the island
await ev("const c=IW(0,0);player.x=c.x+2;player.z=c.z+4;updateCamera(0,true);");await pg.waitForTimeout(6000);await ev(clear);
await ev("__NQ.talk('mina');"+clear);await log('chicks done',"S.sq.nq_chicks+' chicksOut '+['pip','squall','crumb'].filter(k=>__NQ.NPC[k].C).length");
await ev("__NQ.talk('bob');"+clear);await log('tea done',"S.sq.nq_tea");
await ev("__NQ.talk('nonna');"+clear);await log('possum done',"S.sq.nq_possum");
const o=await ev("JSON.stringify(__NQ.st().ord)");if(o&&o!=='undefined'){const w=JSON.parse(o).who;await ev(`__NQ.st().bag[__NQ.st().ord.item]=1;S.sq.nq_order=2;__NQ.talk('${w}');`+clear);await log('order delivered',"S.sq.nq_order");}
// --- group 4: builder requests by editing the map document
await ev("__NQ.talk('bob');"+clear+"__NQ.talk('nonna');"+clear+"__NQ.talk('mina');"+clear);await log('builder quests started',"[S.sq.nq_bench,S.sq.nq_flowers,S.sq.nq_picnic].join(',')");
await ev(`(()=>{const D=IBMAP.doc;const c=D.bld.find(b=>b.s==='cafe');let w=null;for(let r=2;r<60&&!w;r+=1)for(let a=0;a<24&&!w;a++){const x=c.x+Math.cos(a/24*6.283)*r,z=c.z+Math.sin(a/24*6.283)*r;if(IBMAP.I.kindAt(x,z)!=='water'&&IBMAP.I.kindAt(x+4,z)==='water')w=[x,z];}
  D.props.push({k:'bench',x:w[0],z:w[1],r:0},{k:'picnic',x:w[0]+.5,z:w[1]+2,r:0},{k:'planter',x:c.x+4,z:c.z+4,r:0},{k:'planter',x:c.x-4,z:c.z+4,r:0},{k:'planter',x:c.x+5,z:c.z-3,r:0});})()`);
await pg.waitForTimeout(3500);await log('after building',"[S.sq.nq_bench,S.sq.nq_flowers,S.sq.nq_picnic].join(',')");
await ev("__NQ.talk('bob');"+clear+"__NQ.talk('nonna');"+clear+"__NQ.talk('mina');"+clear);await log('builder quests done',"[S.sq.nq_bench,S.sq.nq_flowers,S.sq.nq_picnic].join(',')");
await ev("S.day=3;"); await ev("__NQ.talk('hoot');"+clear);await pg.waitForTimeout(800);await shot('4-photo.png');await ev("const d=document.getElementById('nqOv');d&&d.remove();overlay=null;");
await log('photo step / score',"S.sq.nq_photo+' '+JSON.stringify(__NQ.photoScore())");
await ev(`(()=>{const D=IBMAP.doc,L=D.bld.find(b=>b.s==='lighthouse');[['bench',7,2],['bench',-7,2],['lamp',0,9],['lamp',6,7],['lamp',-6,7],['planter',3,-8],['planter',-3,-8],['picnic',10,9]].forEach(([k,dx,dz])=>D.props.push({k,x:L.x+dx,z:L.z+dz,r:0}));[['islandpine',11,-7],['islandpine',-11,-7],['islandpine',0,-13]].forEach(([k,dx,dz])=>D.trees.push({k,x:L.x+dx,z:L.z+dz}));})()`);
await log('photo score built',"JSON.stringify(__NQ.photoScore())");await ev("__NQ.talk('hoot');"+clear);await log('photo done',"S.sq.nq_photo+' best '+__NQ.st().photoBest");
// --- group 3: weekend + meteor
await ev("S.day=6;__NQ.st().dday=0;");await pg.waitForTimeout(2500);await log('weekend step',"S.sq.nq_weekend");
await ev("buildTargets().find(t=>/Weekend trip/.test(t.label)).act()");await pg.waitForTimeout(600);await log('friend picker',"document.querySelectorAll('#nqOv button').length");
await ev("document.querySelector('#nqOv button[data-i]').click();"+clear);await pg.waitForTimeout(9000);await ev(clear);await pg.waitForTimeout(2000);
await log('weekend at camp',"S.sq.nq_weekend+' zone '+zoneOf(player.x)+' friend '+JSON.stringify(__NQ.st().trip)+' model '+Object.values(__NQ.NPC).filter(n=>/Trip$/.test(n.id)&&n.C).map(n=>n.id)");
await ev("const t=buildTargets().find(t=>/Sit by the fire/.test(t.label));t&&t.act();"+clear);await log('weekend done',"S.sq.nq_weekend");
await ev("S.day=8;__NQ.st().dday=0;");await pg.waitForTimeout(2500);await log('meteor step (day 8)',"S.sq.nq_meteor+' mail '+(S.mail[0]&&S.mail[0].from)+' meteor '+window.__METEOR()");
await ev("window.__onStars(4);"+clear);await pg.waitForTimeout(800);await ev(clear);await log('meteor done',"S.sq.nq_meteor");
// --- group 2: fish book, wreck, race
await ev("S.unlocks=S.unlocks||{};");await ev("const c=IW(0,0);player.x=c.x+2;player.z=c.z+4;updateCamera(0,true);");await pg.waitForTimeout(5000);await ev(clear);
await log('gus target',"JSON.stringify(buildTargets().filter(t=>/Gus/.test(t.label)).map(t=>t.label))+' fishing '+unlocked('fishing')");
await ev("S.sq.nq_gusfish=1;__NQ.st().gusF={a:'sea',b:'sea',c:'sea',d:'sea'};");
await ev("fishG={f:{id:'redfin',name:'Redfin'},spot:{creek:true,zone:'srp',name:'x'}};try{endFishing(true);}catch(e){}"+clear);await log('gus after creek fish',"S.sq.nq_gusfish+' bag '+JSON.stringify(__NQ.st().bag)");
await ev("S.day=4;__NQ.talk('hoot');"+clear);await log('wreck started',"S.sq.nq_wreck");
await ev("for(let i=0;i<3;i++)window.__onDive({k:'wreck'});");await pg.waitForTimeout(600);await log('wreck pieces',"S.sq.nq_wreck+' '+__NQ.st().pieces");
await ev("__NQ.talk('hoot');"+clear);await log('treasure spot',"S.sq.nq_wreck+' '+JSON.stringify(__NQ.treasure())");
await ev("const t=__NQ.treasure();player.x=t[0];player.z=t[1];updateCamera(0,true);const g=buildTargets().find(t=>/Dig at the X/.test(t.label));g&&g.act();"+clear);await log('wreck done',"S.sq.nq_wreck");
await ev("__NQ.talk('remy');"+clear+"for(let i=0;i<3;i++)window.__onRaceFinish(1);");await pg.waitForTimeout(700);await ev("__NQ.talk('remy');"+clear);await log('race done / gold ski',"S.sq.nq_race+' '+window.__goldSki()");
await log('quest log entries',"JSON.stringify(sqQuests().filter(q=>/nq_/.test(q.id)).map(q=>q.title+' ['+q.steps.filter(s=>s[1]).length+'/'+q.steps.length+']'))");
console.log('errors',JSON.stringify(errs.slice(0,8)));await b.close();srv.close();
