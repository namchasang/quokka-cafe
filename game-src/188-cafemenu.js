// ---------- Kip's café sells food and drinks to Kip (Paul, 13 Dec 2026: 'ให้ cafe ขายเครื่องดื่มและอาหารที่ kip ซื้อได้เพื่อเติมพลัง') ----------
// '🍰 Café menu · eat & drink' by the café front on Rottnest opens a menu like the Brick Town shops: coins for stamina (eat()).
// ?nocafemenu = off. window.__CAFEMENU.open() for QA.
(()=>{if(/[?&#]nocafemenu\b/.test(location.search+location.hash))return;
  const item=(n,p,st,ic)=>({n:ic+' '+n,p,st});
  const MENU=[item('Flat white',5,8,'☕'),item('Iced latte',7,14,'🧋'),item('Mango smoothie',8,18,'🥭'),item('Banana bread',6,15,'🍞'),
    item('Lamington',5,12,'🍰'),item('Smashed avo toast',12,28,'🥑'),item('Fish and chips',16,36,'🐟'),item('Big island breakfast',22,48,'🍳')];
  function open(){if(!running||overlay)return;const full=(S.stamina==null?STAM_MAX:S.stamina)>=STAM_MAX;
    const opts=MENU.map((it,i)=>({id:'cm'+i,name:it.n,note:'+'+it.st+' stamina',lock:null,fare:it.p,btn:'Buy',ride:()=>{try{eat(it.st,it.n.replace(/^\S+ /,''));}catch(e){S.stamina=Math.min(100,(S.stamina||0)+it.st);}try{save();}catch(e){}}}));
    openTravel('☕ Quokka Cafe · menu','Staff price · coins only',opts,full?'Kip is full of beans already. Treat yourself anyway?':'Mum makes it fresh · eat or drink to get stamina back');
    opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});}
  window.__CAFEMENU={open,MENU};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!VISIT&&zoneOf(player.x)==='island'){const p=IW(-2.4,1.4);T.push({x:p.x,z:p.z,r:1.6,label:'🍰 Café menu · eat & drink',act:open});}}catch(e){}return T;};
})();
