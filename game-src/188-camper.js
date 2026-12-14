// ---------- Kip's own camper van: park at Fremantle Station, drive to Serpentine Falls (Paul, 13 Dec 2026) ----------
// 'ทำระบบรองรับกรณีผู้เล่นซื้อ campervan แล้วขับมาจอดใน serpentine' + his picks: bought in the Garage for 5,000 coins, it waits in the
// Fremantle Station street (Rottnest has no private cars: Kip takes the ferry to the station, then drives), and no driving map: a fade
// 'Driving to Serpentine Falls…' like Marlo's ride (a ride scene like the train's can come later).
// The van is the Garage's own Blender model (GAR.inst('van') + 'vanshell'), so it looks like the one bought. State S.camper {at:'fre'|'srp'}.
//   Fremantle Station: the van in the kerb lane just past the footpath (local x 11, z 9.8; tap spot 4.6, 5.8); '🚐 Your campervan · drive to
//   Serpentine Falls' on the forecourt in front of it.
//   Serpentine Falls camp: parked on the open north side of the clearing (spot searched round the fire, clear of the camp kit, the camp
//   people and the arrival spot), solid to walk into; '🚐 Drive back to Fremantle Station' and '🛏️ Rest in your campervan' (full stamina, 90 min).
// Look Lab ?camper: shows the van as owned without buying. live 14 Dec 2026 (Paul: 'ทำเลยลองดู'). ?nocamper = off. QA: __CAMPER.
var CAMPER_LIVE=true;
const CAMPER={lab:/[?&#]camper\b/.test(location.search+location.hash)};
CAMPER.on=(CAMPER_LIVE||CAMPER.lab)&&!/[?&#]nocamper\b/.test(location.search+location.hash)&&typeof TRIPS!=='undefined'&&typeof CAMPPARK!=='undefined'&&CAMPPARK.on;
window.__CAMPER=CAMPER;
if(CAMPER.on)(()=>{try{
  const owns=()=>CAMPER.lab||!!(window.__GARAGE&&__GARAGE.ownsVan&&__GARAGE.ownsVan());
  const st=()=>S.camper||(S.camper={at:'fre'});
  const zone=()=>{try{return zoneOf(camTarget.x);}catch(e){return null;}};
  const FRE=()=>{try{return RAIL2.STATIONS.fre.x;}catch(e){return 2125;}};
  const FRE_VAN=[11,9.8],FRE_TAP=[4.6,5.8];/* the kerb lane nearest the forecourt, beside (not below) the tap spot so its roof never hides Kip; clear of the bus stop, bike rack and bench */
  const LEN=5.0;/* the van's length in game units (Kip stands ~1.9) */
  /* ---------- the model: Garage GLB, sized and turned so its length runs along local x ---------- */
  function model(){const g=new THREE.Group();g.__islKeep=1;g.__pxSkip=1;g.visible=false;scene.add(g);
    if(!window.__GARAGE||!__GARAGE.inst){const b=new THREE.Mesh(new THREE.BoxGeometry(LEN,2.2,2),new THREE.MeshLambertMaterial({color:'#e3c27e'}));b.position.y=1.1;g.add(b);return g;}
    Promise.all([__GARAGE.inst('van','#e3c27e'),__GARAGE.inst('vanshell','#e3c27e')]).then(([v,sh])=>{const p=new THREE.Group();p.add(v,sh);
      let bb=new THREE.Box3().setFromObject(p);const sz=bb.getSize(new THREE.Vector3());if(sz.z>sz.x)p.rotation.y=Math.PI/2;p.scale.setScalar(LEN/Math.max(sz.x,sz.z));
      p.updateMatrixWorld(true);bb=new THREE.Box3().setFromObject(p);const c=bb.getCenter(new THREE.Vector3());p.position.set(-c.x,-bb.min.y,-c.z);CAMPER.w=Math.min(sz.x,sz.z)*LEN/Math.max(sz.x,sz.z);
      p.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});g.add(p);}).catch(e=>console.warn('camper model',e));return g;}
  const VAN={fre:null,srp:null};CAMPER.VAN=VAN;
  /* ---------- the camp spot: open ground on the clearing's far (north) side, clear of everything ---------- */
  let SPOT=null;CAMPER.spot=()=>SPOT;
  function campSpot(){if(SPOT)return SPOT;if(!CAMPPARK.CK)return null;const f=CAMPPARK.CK.root.position,K=TRIPS.srp.K;const W=K.walk;
    const npc=()=>{try{return Object.values(window.__SERPQ&&__SERPQ.NPC||{}).filter(n=>n.x!=null&&n.k==='srp').map(n=>[n.x,n.z]);}catch(e){return[];}};
    const C=[[7,-7.5],[7.5,-5.5],[-8,-7.5],[5,-9.5],[9,-3],[-9,-4.5],[0,-10],[10,-8]];
    for(const r of [0,1,2])for(const [dx,dz] of C)for(const rot of [.15,-.15,.6,-.6]){const x=f.x+dx+(r?Math.cos(r*2)*r:0),z=f.z+dz+(r?Math.sin(r*2)*r:0);let ok=true;
      const cs=Math.cos(rot),sn=Math.sin(rot);for(let a=-3;a<=3&&ok;a+=.75)for(let b=-1.6;b<=1.6&&ok;b+=.8){const X=x+a*cs+b*sn,Z=z-a*sn+b*cs;if(!W(X,Z))ok=false;}
      if(!ok)continue;if(Math.hypot(K.arrive[0]-x,K.arrive[1]-z)<4.5||Math.hypot(K.van[0]-x,K.van[1]-z)<5)continue;if(npc().some(p=>Math.hypot(p[0]-x,p[1]-z)<4))continue;
      /* Kip steps out on the side towards the fire */const sx=x+(f.x-x)/Math.max(1,Math.hypot(f.x-x,f.z-z))*2.6,sz=z+(f.z-z)/Math.max(1,Math.hypot(f.x-x,f.z-z))*2.6;
      return SPOT={x,z,rot,out:W(sx,sz)?[sx,sz]:[x,z+2.6]};}
    return null;}
  /* the van at the camp is solid */
  let walkWrapped=false;function wrapWalk(){if(walkWrapped||!TRIPS.srp||!TRIPS.srp.K)return;walkWrapped=true;const K=TRIPS.srp.K,w0=K.walk;
    K.walk=function(x,z){if(SPOT&&st().at==='srp'&&owns()){const dx=x-SPOT.x,dz=z-SPOT.z,cs=Math.cos(SPOT.rot),sn=Math.sin(SPOT.rot);const a=dx*cs-dz*sn,b=dx*sn+dz*cs;if(Math.abs(a)<LEN/2+.2&&Math.abs(b)<1.25)return false;}return w0.apply(this,arguments);};}
  /* ---------- show the right van where Kip is ---------- */
  function tick(){const z=zone(),o=owns(),at=st().at;
    if(z==='r2fre'&&o&&at==='fre'){if(!VAN.fre){VAN.fre=model();const X=FRE()+FRE_VAN[0];VAN.fre.position.set(X,0,FRE_VAN[1]);VAN.fre.rotation.y=Math.PI;}VAN.fre.visible=true;}else if(VAN.fre)VAN.fre.visible=false;
    if(z==='srp'&&o&&at==='srp'&&CAMPPARK.CK){wrapWalk();const P=campSpot();if(P){if(!VAN.srp){VAN.srp=model();}VAN.srp.position.set(P.x,groundY(P.x,P.z),P.z);VAN.srp.rotation.y=P.rot;VAN.srp.visible=true;}}else if(VAN.srp)VAN.srp.visible=false;}
  setInterval(()=>{try{if(running)tick();}catch(e){}},300);
  /* ---------- driving: a fade, like Marlo's ride ---------- */
  function hop(x,z,msg,mins,after){transit=true;fadeTarget=.95;toast(msg,1.8);
    setTimeout(()=>{try{after&&after();}catch(e){}player.bike=false;player.carry=null;player.lying=false;player.x=x();player.z=z();try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}
      S.time+=mins;S.seenZ=S.seenZ||{};S.seenZ[zoneOf(player.x)]=1;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;try{save();}catch(e){}tick();},900);}
  function driveOut(){if(transit||VISIT)return;st().at='srp';try{tripEnsure('srp');}catch(e){}
    hop(()=>{const P=campSpot();return P?P.out[0]:TRIPS.srp.K.arrive[0];},()=>{const P=campSpot();return P?P.out[1]:TRIPS.srp.K.arrive[1];},'🚐 Driving to Serpentine Falls…',55,()=>{try{tripEnsure('srp');}catch(e){}});
    setTimeout(()=>{if(!S.camper.toldCamp){S.camper.toldCamp=1;say([{who:'Kip',text:'My own van, parked at the falls. Bed in the back, kettle in the cupboard. This is the life.'},{who:'Kip',text:'When I’m done here I can drive back to Fremantle Station, or rest in the van first.'}]);}},1900);}
  function driveBack(){if(transit||VISIT)return;st().at='fre';try{tripEnsure('r2fre');}catch(e){}
    hop(()=>FRE()+FRE_TAP[0],()=>5.2,'🚐 Driving back to Fremantle Station…',55,()=>{try{tripEnsure('r2fre');}catch(e){}});}
  function rest(){if(transit)return;transit=true;fadeTarget=.97;setTimeout(()=>{const MX=typeof STAM_MAX!=='undefined'?STAM_MAX:100;S.stamina=MX;S.time+=90;fadeTarget=0;transit=false;try{save();}catch(e){}
      say([{who:'Kip',text:(typeof NIGHT!=='undefined'&&NIGHT>.5)?'A little nap to the sound of the falls and the frogs. Ready to go again.':'A cuppa and a nap in the van. Full of beans again.'}]);},1300);}
  CAMPER.driveOut=driveOut;CAMPER.driveBack=driveBack;CAMPER.rest=rest;
  /* ---------- tap points ---------- */
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(!owns())return TT;const z=zoneOf(player.x),at=st().at;
      if(z==='r2fre'&&at==='fre')TT.push({x:FRE()+FRE_TAP[0],z:FRE_TAP[1],r:2.2,label:'🚐 Your campervan · drive to Serpentine Falls',act:driveOut});
      if(z==='srp'&&at==='srp'){const P=campSpot();if(P){TT.push({x:P.out[0],z:P.out[1],r:2,label:'🚐 Drive your campervan back to Fremantle Station',act:driveBack});
        TT.push({x:P.out[0]+(P.x-P.out[0])*.2+1.4,z:P.out[1]+(P.z-P.out[1])*.2,r:1.6,label:'🛏️ Rest in your campervan',act:rest});}}}catch(e){}return TT;};
  CAMPER.tick=tick;CAMPER.owns=owns;
}catch(e){console.error('camper',e);}})();
