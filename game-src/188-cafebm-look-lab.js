// ---------- Kip's café like the Island Builder's (Look Lab ?cafebm, Paul 7 Dec 2026: "แก้ให้ cafe ในหน้าเกมจริงเป็นตึกแบบนี้") ----------
// Paul sent the builder's café (lib/engines/cafe/kipcafe.js): the same kit building as the game, but its floor under the roof
// is plain brown planks and its counter is dark wood with a cream top, whatever the café style. In the game the five styles
// also repaint the floor (tiles, stone, mats) and the counter (mint, blue...), so the riviera café had a pink tiled floor and a
// mint counter. This layer gives the game the builder's floor and counter for every style; walls, roof, valance and posts
// already follow the style the same way in both. Counter items, the sign, tables and seats stay as they are (gameplay).
var CAFEBM_LIVE=true;/* live: Paul, 7 Dec 2026 'พื้นกับเคาน์เตอร์คาเฟ่ ขึ้นเกมได้' */
const CAFEBM={on:(CAFEBM_LIVE||/[?&#]cafebm\b/.test(location.search+location.hash))&&!/[?&#]oldcafe\b/.test(location.search+location.hash)};
if(CAFEBM.on){
  /* the builder's plank canvas (kipcafe.js), 64 px, eight boards, repeat 10 x 4 over the 10.4 x 4 roofed floor */
  const plankC=(()=>{const c=mk(64,64),x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=['#b98552','#a8774a','#c4925e','#b07c4e'][i%4];x.fillRect(0,i*8,64,8);
    x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*8+7,64,1);x.fillRect((i*23)%64,i*8,1,8);}return c;})();
  const plankT=ctex(plankC,{rep:[10,4]});
  let top=null;
  const find=()=>{if(top)return;scene.traverse(o=>{if(top||!o.isMesh||!o.geometry||!o.geometry.parameters)return;const p=o.geometry.parameters;
    if(o.material&&o.material.color&&o.material.color.getHex()===0xd8c4a0&&Math.abs(p.width-5.6)<.01&&Math.abs(p.height-.08)<.01)top=o;});};
  CAFEBM.apply=function(){try{
    deckMat.map=plankT;deckMat.needsUpdate=true;
    /* other look layers re-skin the old counter: hide it and its top and stand the builder's counter in their place */
    find();if(!CAFEBM.ctr){const M=c=>new THREE.MeshLambertMaterial({color:c});const g=new THREE.Group();
      const add=(w,h,d,c,y)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.y=y;m.castShadow=m.receiveShadow=true;g.add(m);};
      add(5.4,.9,.7,'#8a5a36',0);add(5.6,.08,.8,'#e8dcc0',.49);
      g.position.copy(ctr.position);g.rotation.copy(ctr.rotation);g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});ctr.parent.add(g);CAFEBM.ctr=g;}
    ctr.visible=false;if(top)top.visible=false;
  }catch(e){console.error('cafebm',e);}};
  const _ac=applyCafe;applyCafe=function(){_ac.apply(this,arguments);CAFEBM.apply();};
  CAFEBM.apply();
}
