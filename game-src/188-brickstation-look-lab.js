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
}}catch(e){}return TT;};}
/* No station building (Paul, 19 Dec 2026: 'เอาตึกสถานีออก แก้เป็นประตูคนเดินเข้าเหมือน fremantle station'): part 188-bricktown2 skips it. Station Kit ticket gates
   stand across the way to the platform with a fence either side and round the platform ends (K.walk blocks them); tap the gate and Kip walks through the lane while the flaps fold back. */
{const GX=-31,GZ=-28.2,FX1=-43,FX2=-18,FZ0=-39;let GT=null,GW=null,K0=null;
  const lane=()=>{const L0=GT.userData.lanes;let b=0,bd=1e9;L0.forEach((lx,i)=>{const d=Math.abs(lx-(player.x-CXo()));if(d<bd){bd=d;b=i;}});return b;};
  function through(dir){if(GW||!GT)return;const li=lane(),gx=CXo()+GT.userData.lanes[li];
    GW={t:0,t0:performance.now()/1000,T:1.5,li,x0:player.x,z0:player.z,x1:gx,z1:dir>0?-30.4:-26.2,dir};}
  const build=()=>{try{const B=window.__BRICK2;if(!B||!B.RAIL||!B.RAIL.SK||GT)return;const SK=B.RAIL.SK;K0=TRIPS.brk&&TRIPS.brk.K;const y=T(()=>K0.h(CXo()+GX,GZ),0);
    GT=SK.gates(GX,GZ,{n:4,y});
    const f1=SK.fence(FX1,GX-2.75,GZ,{y});const f2=SK.fence(GX+2.2,FX2,GZ,{y});
    const side=(x)=>{const L=GZ-FZ0,f=SK.fence(0,L,0,{y});f.position.set(x,y,FZ0);f.rotation.y=-Math.PI/2;};side(FX1);side(FX2);
    }catch(e){console.warn('brkst gates',e);}};
  setInterval(build,500);
  /* walls: the fence line and the two ends */
  const mk=()=>{try{const K=TRIPS.brk&&TRIPS.brk.K;if(!K||!TRIPS.brk.built||K.__brkstW)return;K.__brkstW=1;const w=K.walk;K.walk=function(x,z){const lx=x-CXo(),lz=z-0;
      if(!GW&&lz<GZ+.45&&lz>FZ0&&lx>FX1-.5&&lx<FX2+.5){/* inside the fenced yard or on its fence line */
        const onLine=lz>GZ-.45&&lz<GZ+.45;if(onLine)return false;if(lx<FX1+.35||lx>FX2-.35)return false;}
      return w.apply(this,arguments);};}catch(e){}};
  setInterval(mk,500);
  /* animate the walk through a lane */
  setInterval(()=>{try{if(!GT)return;if(!GW){GT.userData.open(0);return;}const t=performance.now()/1000-GW.t0,u=Math.min(1,t/GW.T),op=Math.max(0,Math.min(1,t/.25,(GW.T+.35-t)/.25));GT.userData.open(op,GW.li);
      const e=u*u*(3-2*u);transit=true;player.x=GW.x0+(GW.x1-GW.x0)*e;player.z=GW.z0+(GW.z1-GW.z0)*e;if(Math.abs(GW.x1-player.x)>.05)player.face=GW.x1>player.x?1:-1;
      try{player.mesh.position.set(player.x,T(()=>groundY(player.x,player.z),0),player.z);player.mesh.scale.x=player.face;}catch(e2){}
      if(t>=GW.T+.35){const d=GW.dir;GW=null;transit=false;GT.userData.open(0);toast(d>0?'Beep! Tapped on · Brick Town Station':'Out to Brick Town',1.6);}}catch(e){GW=null;transit=false;}},16);
  /* tap points: gate in from the town side, gate out from the platform side */
  const _bt2=buildTargets;buildTargets=function(){const TT=_bt2.apply(this,arguments);try{if(zoneOf(player.x)==='brk'){for(let i=TT.length-1;i>=0;i--)if(/Enter Brick Town Station/.test(TT[i].label||''))TT.splice(i,1);
    const cx=CXo(),gx=cx+GX;if(player.z>GZ)TT.push({x:gx,z:GZ+1.9,r:2.4,label:'🎫 Gate · tap on to the platform (trains)',act:()=>through(1)});
    else TT.push({x:gx,z:GZ-1.9,r:2.4,label:'🎫 Gate · out to Brick Town',act:()=>through(-1)});}}catch(e){}return TT;};}
console.log('BRKST: lab on');
})();
