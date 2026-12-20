// ---------- NPC name tags (Paul, 17 Dec 2026: 'เพิ่มชื่อ npc อยู่ใต้ตัว npc', `?nonpcnames` = off, `window.__NPCNAMES`) ----------
// A small name under every named Anime Character Engine NPC near Kip. ANIME_CHARS.create is wrapped to remember each model with its
// spec name; models made from a shared cast entry (Digger Dan is a recoloured Bob...) take the real name from the nearest
// 'Talk to <name>' tap point instead. Kip, the unnamed island folk and models that are hidden or far away get no tag.
// A DOM layer projected from the model's feet, hidden while a panel or dialog is open or the HUD is hidden.
const NPCNAMES_LIVE=true;
const NPCNAMES={on:NPCNAMES_LIVE&&!/[?&#]nonpcnames\b/.test(location.search+location.hash),reg:[],MAXD:16,FULLD:9};
window.__NPCNAMES=NPCNAMES;
if(NPCNAMES.on)(()=>{
  const AC=window.ANIME_CHARS;if(!AC||AC.__named)return;AC.__named=1;
  const _c=AC.create;AC.create=function(sp,o){const C=_c.apply(this,arguments);try{if(C&&C.root&&sp)NPCNAMES.reg.push({C,sp:{name:sp.name,kip:sp.look==='kip2'&&sp.name==='Kip'},tag:null});}catch(e){}return C;};
  const css=document.createElement('style');css.textContent='#npcNames{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:6;overflow:hidden}#npcNames .nn{position:absolute;left:0;top:0;white-space:nowrap;font:700 12px/1 system-ui,sans-serif;color:#fff8e6;letter-spacing:.2px;text-shadow:0 0 3px #3a2a1a,0 0 3px #3a2a1a,0 1px 2px #3a2a1a,1px 0 2px #3a2a1a,-1px 0 2px #3a2a1a;will-change:transform}body.studio #npcNames,body.hudOff #npcNames,body.garOn #npcNames,body.styOn #npcNames{display:none}';document.head.appendChild(css);
  const box=document.createElement('div');box.id='npcNames';document.body.appendChild(box);
  const pool=[];const el=i=>pool[i]||(pool[i]=box.appendChild(Object.assign(document.createElement('div'),{className:'nn'})));
  const V=new THREE.Vector3(),W=new THREE.Vector3();
  const nameOf=l=>{const m=/(?:Talk to|Chat with|Ask|Visit|Meet)\s+(?:the\s+)?([A-Z][^·(–—-]*?)\s*(?:·|\(|$|–|—)/.exec(String(l||'').replace(/^[^A-Za-z]+/,''));return m?m[1].trim():null;};
  let mapT=0;const spots=[];
  function remap(){spots.length=0;try{for(const t of buildTargets()){const n=nameOf(t.label);if(n&&n.length<28)spots.push([t.x,t.z,n]);}}catch(e){}}
  const shown=r=>{for(let o=r;o;o=o.parent)if(o.visible===false)return false;return true;};
  function tick(){requestAnimationFrame(tick);
    const hide=()=>{for(const e of pool)e.style.display='none';};
    try{if(!running||transit){hide();return;}}catch(e){}
    if((typeof overlay!=='undefined'&&overlay)||(ui.dlg&&!ui.dlg.hidden)||document.body.classList.contains('studio')){hide();return;}
    const now=performance.now();if(now>mapT){mapT=now+1000;remap();}
    const w=renderer.domElement.clientWidth,h=renderer.domElement.clientHeight,L=[];
    NPCNAMES.reg=NPCNAMES.reg.filter(r=>r.C.root.parent||r.keep);
    for(const r of NPCNAMES.reg){const R=r.C.root;if(r.sp.kip||r.sp.name==='folk'||!R.parent||!shown(R))continue;
      R.getWorldPosition(W);V.copy(W);scene.worldToLocal(V);const dx=V.x-player.x,dz=V.z-player.z,d=Math.hypot(dx,dz);if(d>NPCNAMES.MAXD||R===player.mesh)continue;
      let nm=null,bd=3.2;for(const s of spots){const q=Math.hypot(s[0]-V.x,s[1]-V.z);if(q<bd){bd=q;nm=s[2];}}
      /* own spec names that are role ids ('guardian', 'brewmaster') are not names: only capitalised ones count (Paul, 20 Dec 2026) */
      const own=r.sp.name&&r.sp.name!=='folk'&&/^[A-Z]/.test(r.sp.name)?r.sp.name:null;
      if(nm&&own&&own.toLowerCase().includes(nm.toLowerCase()))nm=own;/* 'Gus' -> 'Captain Gus' */
      L.push({d,P:W.clone(),nm,bd:nm?bd:99,own});}
    /* a tap point's name goes to the ONE model nearest that tap point; others near it keep their own name or none
       (Paul, 20 Dec 2026: 'moss กับ npc มีบาร์ชื่อเดียวกัน') */
    const best=new Map();for(const e of L)if(e.nm){const b=best.get(e.nm);if(!b||e.bd<b.bd)best.set(e.nm,e);}
    const L2=[];for(const e of L){let name=e.nm&&best.get(e.nm)===e?e.nm:(e.own&&e.own!==e.nm&&!best.has(e.own)?e.own:null);if(name)L2.push([e.d,e.P,name]);}
    L2.sort((a,b)=>a[0]-b[0]);const used=new Set();let i=0;
    for(const [d,P,name] of L2){if(used.has(name))continue;used.add(name);if(i>=14)break;
      P.project(camera);if(P.z>1||P.z<-1)continue;const x=(P.x*.5+.5)*w,y=(-P.y*.5+.5)*h;if(x<-60||x>w+60||y<-20||y>h+20)continue;
      const e=el(i++);e.style.display='block';if(e.textContent!==name)e.textContent=name;
      e.style.opacity=d<=NPCNAMES.FULLD?1:Math.max(0,1-(d-NPCNAMES.FULLD)/(NPCNAMES.MAXD-NPCNAMES.FULLD));
      e.style.transform='translate('+Math.round(x)+'px,'+Math.round(y+5)+'px) translateX(-50%)';}
    for(;i<pool.length;i++)pool[i].style.display='none';}
  tick();NPCNAMES.remap=remap;
})();
