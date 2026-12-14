// ---------- the hammock lives behind Kip's café (Paul, 14 Dec 2026: 'ลบปุ่ม lie in hammock ออก ให้วาด hammock ไปไว้ข้างหลังร้าน') ----------
// The 'Lie in the hammock' tap point is gone (part 037). A Deco Kit hammock (striped canvas on two posts) stands on free island land
// behind the café: café-local spots behind the building (IW, z < 0), off roads/paths and colliders, on land (IBMAP.landD). Decor only.
// window.__CHAMMOCK, ?nocafehammock = no hammock
(()=>{if(/[?&]nocafehammock\b/.test(location.search))return;const H=window.__CHAMMOCK={g:null,at:null};
  const CAND=[[5.5,-5.2],[-5.5,-5.2],[6.5,-3.6],[-6.5,-3.6],[3.5,-6.6],[-3.5,-6.6],[0,-7],[7.5,-6],[-7.5,-6],[0,-9],[5,-9],[-5,-9]];
  const free=(x,z)=>{try{if(IBMAP.landD(x,z)<2)return false;const m=IBMAP.toMap(x,z);if(IBMAP.onPathMap(m[0],m[1],1.2))return false;}catch(e){return false;}
    for(const c of colliders)if(x>c.x1-1.9&&x<c.x2+1.9&&z>c.z1-.8&&z<c.z2+.8)return false;return true;};
  function build(){try{if(!IBMAP.done)return false;}catch(e){return false;}const o=IW(0,0),u=IW(1,0),ang=Math.atan2(u.z-o.z,u.x-o.x);
    let at=null;for(const[a,b]of CAND){const p=IW(a,b);if(free(p.x,p.z)){at=p;break;}}if(!at)return true;
    const g=DECOKIT.create({gammaOut:true}).build('hammock','#e9d9b8');g.position.set(at.x,groundY(at.x,at.z),at.z);g.rotation.y=-ang;g.traverse(m=>{if(m.isMesh)m.castShadow=true;});g.__islKeep=1;scene.add(g);
    const c=Math.abs(Math.cos(ang)),s=Math.abs(Math.sin(ang)),hx=1.7*c+.3*s,hz=1.7*s+.3*c;colliders.push({x1:at.x-hx,x2:at.x+hx,z1:at.z-hz,z2:at.z+hz,hammock:1});
    try{IBMAP.keepClear&&IBMAP.keepClear(at.x,at.z,2.4);}catch(e){}H.g=g;H.at=at;return true;}
  let n=0;(function wait(){if(typeof running!=='undefined'&&running&&build())return;if(++n<400)setTimeout(wait,1000);})();
  /* the island rebuilds after the Island Builder: find the spot again */
  try{const r0=IBMAP.reload;if(r0)IBMAP.reload=function(){if(H.g){scene.remove(H.g);H.g=null;for(let i=colliders.length-1;i>=0;i--)if(colliders[i].hammock)colliders.splice(i,1);}const r=r0.apply(this,arguments);n=0;setTimeout(function w(){if(build())return;if(++n<200)setTimeout(w,1000);},1500);return r;};}catch(e){}
})();
