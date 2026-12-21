// Local-only cooperative test room. The host starts; all inputs are bounded.
// node tools/sylvara-room.mjs, open http://127.0.0.1:8754/ in up to four separate tabs.
import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {encounter} from './sylvara-session.js';
import {specimen,modes} from '../game-src/brewmaster/silk-rules.js';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const lab=readFileSync(new URL('../../Sylvara-LookLab.html',import.meta.url));
const data=JSON.parse(readFileSync(new URL('../game-src/brewmaster/data/raid-weaver.json',import.meta.url)));
const db=new DatabaseSync(join(tmpdir(),'sylvara-room-lab.db'));
db.exec('CREATE TABLE IF NOT EXISTS results(run TEXT,slot INTEGER,mode TEXT,job INTEGER,seconds REAL,loot TEXT,PRIMARY KEY(run,slot))');
const insert=db.prepare('INSERT OR IGNORE INTO results VALUES (?,?,?,?,?,?)');
const url='http://127.0.0.1:8754';
let party=[],game,mode,id,paid=false;
const reset=()=>{party=[];game=null;paid=false};
setInterval(()=>{
 const now=Date.now();
 if(!party.length)return;
 if(!game){party=party.filter(p=>now-p.last<15000);return}
 if(party.every(p=>now-p.last>15000)){reset();return}
 if(game.state().result)return;
 game.tick(party.map(p=>{const a=now-p.last<400?p.cmd:{};p.cmd={x:a.x,z:a.z};return a}));
 const r=game.state().result;
 if(r&&!paid){
  paid=true;
  if(r.win&&!r.practice)party.forEach((p,i)=>{
   p.loot=specimen(r,mode,p.job);
   insert.run(id,i,mode,p.job,r.time,p.loot)
  })
 }
},1000/30);
http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.headers.host!=='127.0.0.1:8754'){res.writeHead(403);return res.end()}
 if(req.method==='GET'&&req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(lab)}
 if(req.method!=='POST'||req.url!=='/room'||req.headers.origin!==url){res.writeHead(404);return res.end()}
 let raw='';req.on('data',chunk=>{raw+=chunk;if(raw.length>1024)req.destroy()});
 req.on('end',()=>{
  const send=o=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(o))};
  let a;try{a=JSON.parse(raw)}catch{return send({error:'Input'})}
  if(!a||typeof a!=='object')return send({error:'Input'});
  let p=party.find(q=>q.key===a.key);
  if(!p&&a.join&&!game&&party.length<4&&[0,1,2,3].includes(a.job)){
   p={job:a.job,key:randomUUID(),cmd:{}};party.push(p)
  }
  if(!p)return send({error:'Room full or closed. Reload after the host resets.'});
  p.last=Date.now();
  const index=party.indexOf(p);
  if(index===0&&a.reset){reset();return send({error:'Room reset. Reload to join.'})}
  if(index===0&&!game&&a.start&&modes.includes(a.mode)){
   mode=a.mode;id=randomUUID();game=encounter(data,mode,party.map(p=>p.job))
  }
  p.cmd={x:Number(a.x)||0,z:Number(a.z)||0,roll:!!a.roll,skill:!!a.skill};
  send({key:p.key,index,mode,party:party.length,state:game&&{...game.state(),loot:p.loot||''}})
 })
}).listen(8754,'127.0.0.1',()=>console.log(url));
