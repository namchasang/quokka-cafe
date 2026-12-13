// ---------- Quest items locked in the Island Builder (Paul, 13 Dec 2026: 'ร้านหรือ object ที่เป็น quest item ห้ามลบได้ใน island builder สามารถย้ายที่และหมุนได้อย่างเดียว') ----------
// Writes localStorage 'qc-qlock' = [{type,k,x,z,n}] (Island Builder map coordinates) for every builder piece a quest uses:
// the Rebuild buildings (Salt Store, Quokka Village huts, Airstrip, Island Links Golf, Bickley Bay cottages), and once their request is
// built, Bob's bench by the sea, Nonna's planters by the café and Mina's picnic table by the beach. The player builder (editor.js qMark)
// marks those pieces: they move and turn, never get removed, sold, bulldozed or copied with the lock. ?noqlock = off.
(()=>{if(/[?&#]noqlock\b/.test(location.search+location.hash))return;
  const step=id=>(S.sq&&S.sq[id])||0;
  const title=id=>{try{const q=SIDEQ.find(q=>q.id===id);return q?q.title:'';}catch(e){return'';}};
  function list(){let D=null,I=null;try{D=IBMAP.doc;I=IBMAP.I;}catch(e){return null;}if(!D)return null;const L=[];
    const add=(type,o,n)=>{if(o&&!L.some(l=>l.o===o))L.push({o,type,k:o.k||o.t,x:o.x,z:o.z,n});};
    try{REBUILD.forEach(r=>{(D.biz||[]).filter(b=>b.t===r.k).slice(0,r.need).forEach(b=>add('biz',b,title(r.q)||r.what));});}catch(e){}
    const near=(x,z,r)=>{try{for(let b=0;b<12;b++){const u=b/12*6.283;for(const rr of[r*.5,r])if(I.kindAt(x+Math.cos(u)*rr,z+Math.sin(u)*rr)==='water')return true;}}catch(e){}return false;};
    const P=k=>(D.props||[]).filter(p=>p.k===k);
    if(step('nq_bench')>=2){const b=P('bench').find(p=>near(p.x,p.z,9));add('props',b,title('nq_bench'));}
    if(step('nq_flowers')>=2){const c=(D.bld||[]).find(b=>b.s==='cafe');if(c)P('planter').filter(p=>Math.hypot(p.x-c.x,p.z-c.z)<26).slice(0,3).forEach(p=>add('props',p,title('nq_flowers')));}
    if(step('nq_picnic')>=2){const b=P('picnic').find(p=>near(p.x,p.z,10));add('props',b,title('nq_picnic'));}
    return L.map(({o,...l})=>l);}
  let last='';function write(){const L=list();if(!L)return;const j=JSON.stringify(L);if(j===last)return;last=j;try{localStorage.setItem('qc-qlock',j);}catch(e){}}
  setInterval(()=>{try{if(running)write();}catch(e){}},4000);
  window.__QLOCK={list,write};
})();
