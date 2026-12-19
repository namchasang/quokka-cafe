/* Brick Town Station inside the Brick Town map (Paul, 19 Dec 2026: 'รวมสถานีรถไฟ brick town กับ map bricktown เป็น map เดียว ... ออกจากสถานีผ่านประตูเดินเข้า map bricktown ได้เลย';
   Look Lab ?brickstation, BRICKSTATION_LIVE=false, window.__BRKST). The railway platform behind Brick Town's station building (part 188-bricktown2 RAIL)
   becomes the real station: a ticket gate hops Kip onto it, '🚃 Board' there rides the Brick Town line to Fremantle (RAIL2.ride), and a train from
   Fremantle lands Kip on this platform with the train standing in (no more separate r2brk map). The old r2brk map stays for the ride scene only. */
var BRICKSTATION_LIVE=false;
(function(){
const BRKST={on:BRICKSTATION_LIVE||/[?&#]brickstation\b/.test(location.search+location.hash),CX:1975};window.__BRKST=BRKST;
if(!BRKST.on||/[?&#]nobrickstation\b/.test(location.search+location.hash))return;
const T=(f,d)=>{try{return f();}catch(e){return d;}};
const PLAT=()=>({x:CXo()-30,z:-31.6});const CXo=()=>T(()=>__BRICK2.CX,BRKST.CX);
/* put the standing train at the platform: shift the clock so it is 1 s into its stop */
function trainIn(){try{const CYC=120,TIN=9,now=performance.now()/1000;window.__BRK_TOFF=(TIN+1)-(((now%CYC)+CYC)%CYC);}catch(e){}}
function hop(x,z,msg,after){transit=true;fadeTarget=.95;setTimeout(()=>{try{player.carry=null;player.bike=false;player.x=x;player.z=z;try{player.mesh.position.set(x,groundY(x,z),z);}catch(e){}updateCamera(0,true);if(after)after();}catch(e){console.warn('brkst',e);}fadeTarget=0;transit=false;if(msg)toast(msg,2.4);},700);}
BRKST.toPlatform=()=>{hop(PLAT().x+(Math.random()-.5)*3,PLAT().z,'🎫 Tapped on · Brick Town platform');};
BRKST.toTown=()=>{try{const a=TRIPS.brk.K.arrive;hop(a[0],a[1],'Out through the gate · Brick Town');}catch(e){}};
BRKST.arrive=()=>{try{tripEnsure('brk');}catch(e){}trainIn();hop(PLAT().x-1+Math.random()*2,PLAT().z,'🚃 Brick Town · mind the gap!',()=>{S.seenZ=S.seenZ||{};S.seenZ.brk=1;});};
/* the old station front tap point goes to the platform gate instead of the r2brk map */
const _en=RAIL2.enter;RAIL2.enter=function(k){if(k==='brk'&&T(()=>zoneOf(player.x)==='brk',false))return BRKST.toPlatform();return _en.apply(this,arguments);};
/* a train that lands in the old r2brk map brings Kip here instead */
setInterval(()=>{try{if(running&&!transit&&!overlay&&zoneOf(player.x)==='r2brk'&&!BRKST.busy){BRKST.busy=1;BRKST.arrive();setTimeout(()=>{BRKST.busy=0;},3000);}}catch(e){}},700);
{const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(zoneOf(player.x)==='brk'){const p=PLAT(),cx=CXo();
    TT.push({x:p.x,z:p.z-.9,r:2.6,label:'🚃 Platform 1 · train to Fremantle',act:()=>{const r=T(()=>__BRICK2.RAIL&&__BRICK2.RAIL.at(performance.now()/1000+(window.__BRK_TOFF||0)),null);
      if(!r||r.ph!=='dwell'){toast('The Fremantle train is not in yet. Wait on the platform.',2.4);return;}
      const H=HUBS.train;openTravel('Where to?','Brick Town Station · Brick Town line',[{id:'r2fre',name:'Fremantle Station',note:'About '+RAIL2.BR.mins+' min',fare:H.fare,lock:null,ride:()=>RAIL2.ride('brk','fre','BR',RAIL2.BR.mins)}],'The Brick Town line runs between Fremantle and Brick Town.');}});
    TT.push({x:p.x+7,z:p.z+1.9,r:2.2,label:'🎫 Gate · out to Brick Town',act:BRKST.toTown});}}catch(e){}return TT;};}
/* ticket gate at the station building: replaces '🎫 Enter Brick Town Station' */
{const _bt2=buildTargets;buildTargets=function(){const TT=_bt2.apply(this,arguments);try{if(zoneOf(player.x)==='brk')for(const t of TT)if(/Enter Brick Town Station/.test(t.label||''))t.label='🎫 Gate · tap on to the platform (trains)';}catch(e){}return TT;};}
/* the station building stands between the camera and the platform: while Kip is behind it the whole building turns see-through (own cloned materials, so other buildings keep theirs) */
{let grp=null,fade=0;const find=()=>{try{const B=window.__BRICK2;if(!B||!B.R0)return null;let f=null;B.R0.traverse(g=>{if(!f&&g.isGroup&&Math.abs(g.position.x+31)<1.5&&Math.abs(g.position.z+27.4)<1.5&&g.children.length>20)f=g;});
    if(f){f.traverse(m=>{if(m.isMesh&&m.material){const mm=Array.isArray(m.material)?m.material.map(q=>q.clone()):m.material.clone();m.material=mm;}});}return f;}catch(e){return null;}};
  setInterval(()=>{try{if(!running||zoneOf(player.x)!=='brk'){return;}const cx=CXo(),lx=player.x-cx,lz=player.z;const behind=lz<-29&&lx>-44&&lx<-16;
    if(!grp)grp=find();if(!grp)return;const goal=behind?1:0;if(Math.abs(goal-fade)<.01)return;fade+=(goal-fade)*.35;const op=1-.78*fade;
    grp.traverse(m=>{if(m.isMesh&&m.material){(Array.isArray(m.material)?m.material:[m.material]).forEach(q=>{q.transparent=fade>.02;q.opacity=op;q.depthWrite=fade<.02;});}});}catch(e){}},60);}
console.log('BRKST: lab on');
})();
