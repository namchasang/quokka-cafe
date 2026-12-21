// ---------- Take me there (Paul, 7 Dec 2026: 'เวลาทำ quest เพิ่มปุ่ม take me there พาเดินไปเลย') ----------
// A button under the round minimap's quest line walks Kip to the tracked quest point by himself (bike speed when he rides). The way is
// found once on a 0.6-unit grid with the game's own blocked() test (A*), then followed; a stuck Kip plans again once. Any key, the
// joystick, a menu or arriving stops it. Only inside the zone Kip is in (questTarget() is per zone). ?notakeme = off.
const TAKEME={cap:400000,nextCombat:0,on:!/[?&#]notakeme\b/.test(location.search+location.hash),path:null,i:0,goal:null,stuck:0,last:null,replan:0};
if(TAKEME.on){
  const C=.6;
  function plan(gx,gz){const x0=Math.min(player.x,gx)-30,z0=Math.min(player.z,gz)-30,W=Math.ceil((Math.max(player.x,gx)+30-x0)/C),H=Math.ceil((Math.max(player.z,gz)+30-z0)/C);
    if(W*H>900000)return null;const N=W*H,g=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),st=new Uint8Array(N);/* 0 unknown 1 free 2 blocked; closed in bit 4 */
    const free=k=>{let s=st[k]&3;if(!s){const i=k%W,j=(k-i)/W;s=blocked(x0+i*C,z0+j*C)?2:1;st[k]=(st[k]&~3)|s;}return s===1;};
    const ci=v=>Math.max(0,Math.min(W-1,Math.round((v-x0)/C))),cj=v=>Math.max(0,Math.min(H-1,Math.round((v-z0)/C)));
    const s=cj(player.z)*W+ci(player.x);let t=cj(gz)*W+ci(gx);
    /* the goal itself may stand inside something (an NPC, a counter): aim at the nearest free cell round it */
    if(!free(t)){let best=-1,bd=1e9;for(let dj=-20;dj<=20;dj++)for(let di=-20;di<=20;di++){const i=ci(gx)+di,j=cj(gz)+dj;if(i<0||j<0||i>=W||j>=H)continue;const k=j*W+i;if(free(k)){const d=di*di+dj*dj;if(d<bd){bd=d;best=k;}}}if(best<0)return null;t=best;}
    const ti=t%W,tj=(t-ti)/W,hh=k=>{const i=k%W,j=(k-i)/W;return Math.hypot(i-ti,j-tj);};
    const heap=[],push=(k,f)=>{heap.push([f,k]);let n=heap.length-1;while(n>0){const p=(n-1)>>1;if(heap[p][0]<=heap[n][0])break;[heap[p],heap[n]]=[heap[n],heap[p]];n=p;}},
      pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let n=0;for(;;){const l=2*n+1,r=l+1;let m=n;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===n)break;[heap[m],heap[n]]=[heap[n],heap[m]];n=m;}}return top;};
    g[s]=0;push(s,hh(s));let it=0;const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
    while(heap.length&&it++<TAKEME.cap){const [,k]=pop();if(st[k]&4)continue;st[k]|=4;if(k===t)break;const i=k%W,j=(k-i)/W;
      for(const [di,dj,c] of D){const a=i+di,b=j+dj;if(a<0||b<0||a>=W||b>=H)continue;const n=b*W+a;if(st[n]&4||!free(n))continue;if(di&&dj&&(!free(j*W+a)||!free(b*W+i)))continue;const ng=g[k]+c;if(ng<g[n]){g[n]=ng;from[n]=k;push(n,ng+hh(n));}}}
    if(from[t]<0&&t!==s)return null;const pts=[];for(let k=t;k>=0&&k!==s;k=from[k]){const i=k%W,j=(k-i)/W;pts.push([x0+i*C,z0+j*C]);}pts.reverse();
    /* fewer corners: skip points while the straight line stays free */
    const clear=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.3);for(let q=1;q<n;q++){const u=q/n;if(blocked(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u))return false;}return true;};
    const out=[];let a=[player.x,player.z],q=0;while(q<pts.length){let r=q;while(r+1<pts.length&&r-q<40&&clear(a,pts[r+1]))r++;out.push(pts[r]);a=pts[r];q=r+1;}return out;}
  /* Paul, 12 Dec 2026: café work (make a drink, serve a lamington, go to the counter) is never walked to; use the tracked quest instead */
  const CAFEJOB=/^(Make |Serve |Café counter)/;
  function target(){let q=null;try{q=questTarget();}catch(e){}
    if(q&&CAFEJOB.test(q.label||'')){q=null;try{if(S.track){const t=trackTarget(S.track);if(t&&!CAFEJOB.test(t.label||''))q=t;}}catch(e){}}
    return q&&isFinite(q.x)?q:null;}
  TAKEME.target=target;
  function stop(msg){TAKEME.path=null;TAKEME.goal=null;sync();if(msg)toast(msg,2.2);}
  TAKEME.stop=stop;TAKEME.start=function(q0){const q=(q0&&q0.x!=null)?q0:target();
    if(!(q0&&q0.combat)){try{window.__autoAtkOff&&window.__autoAtkOff()}catch(e){}}/* Take me there ends Auto Attack (Paul, 21 Dec 2026) */
    if(q?.bw&&q.zone!==zoneOf(player.x)){
      /* the Adventurer quest (Paul, 19 Dec 2026): from the HUD button the goal in another map is reached by the quest's own travel (station, gate, pub), then Take me there walks the last bit */
      try{if(typeof brewTravel==='function'&&brewAllowed()){brewTravel(q);return;}}catch(e){}
      toast('No walking route to '+q.label+'. Travel there with Postie Ken (100 coins) in any town.',3.4);
      return;
    }
    if(!q||!isFinite(q.x)){toast('Nothing to walk to here. Track a quest first.',2.4);return;}
    if(q.combat){/* auto attack asks again every second: a failed or heavy plan must not freeze the game (Paul, 19 Dec 2026) */
      const now=performance.now();if(now<TAKEME.nextCombat)return;TAKEME.cap=60000;}
    const p=plan(q.x,q.z);TAKEME.cap=400000;
    if(q.combat&&(!p||!p.length))TAKEME.nextCombat=performance.now()+4000;
    if(!p||!p.length){
      if(!q.combat)toast('No walking route here. Travel with Postie Ken (100 coins) in any town.',3);return;}TAKEME.path=p;TAKEME.zone=zoneOf(player.x);TAKEME.i=0;TAKEME.goal=q;TAKEME.stuck=0;TAKEME.replan=0;TAKEME.last=[player.x,player.z];sync();};
  const btn=document.createElement('button');btn.type='button';btn.id='takeMeBtn';btn.className='btn';btn.hidden=true;
  btn.style.cssText='display:block;margin:4px auto 0;padding:5px 12px;font-size:13px;pointer-events:auto';
  btn.onclick=e=>{e.stopPropagation();if(TAKEME.path)stop();else TAKEME.start();};
  function sync(){btn.textContent=TAKEME.path?'■ Stop':'🧭 Take me there';}
  (function mount(){const t=document.getElementById('mmT');if(!t){setTimeout(mount,800);return;}t.parentElement.insertBefore(btn,t.nextSibling);sync();})();
  setInterval(()=>{let show=false;try{const t=document.getElementById('mmT');show=running&&!overlay&&!VISIT&&t&&t.textContent&&!/^All quests done/.test(t.textContent)&&!!target();}catch(e){}if(TAKEME.path||running&&!overlay&&S.track==='story_adventurer'&&brewGoal())show=true;if(btn.hidden===show)btn.hidden=!show;},600);
  const _up=updatePlayer;updatePlayer=function(dt){
    if(TAKEME.path){const user=joyId!==null||['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].some(k=>keys.has(k));
      if(user||overlay||!running){stop();return _up(dt);}
      /* Paul, 20 Dec 2026: after a gate or ride the old map's path pulled Kip along the new map's edge; a new map = a new plan (the Adventurer chain asks again) */
      if(transit||zoneOf(player.x)!==TAKEME.zone){stop();return _up(dt);}
      const P=TAKEME.path;let w=P[TAKEME.i];while(w&&Math.hypot(w[0]-player.x,w[1]-player.z)<.45){TAKEME.i++;w=P[TAKEME.i];}
      if(!w){stop();popText('Here!',{x:player.x,y:2,z:player.z});return _up(dt);}
      let dx=w[0]-player.x,dz=w[1]-player.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
      const cy=Math.cos(yaw),sy=Math.sin(yaw);let mx=dx*cy-dz*sy;const mz=dx*sy+dz*cy;if(MIR)mx=-mx;
      joyId='takeme';joyV={x:mx,y:mz};try{_up(dt);}finally{joyId=null;joyV={x:0,y:0};}
      /* stuck: no progress for 2 s, plan again once */
      TAKEME.stuck+=dt;if(TAKEME.stuck>2){const moved=Math.hypot(player.x-TAKEME.last[0],player.z-TAKEME.last[1]);TAKEME.last=[player.x,player.z];TAKEME.stuck=0;
        if(moved<.5){if(TAKEME.replan++<1){const q=TAKEME.goal;if(q.combat)TAKEME.cap=60000;const p=plan(q.x,q.z);TAKEME.cap=400000;if(p&&p.length){TAKEME.path=p;TAKEME.i=0;}else stop('Kip is stuck. Walk him a bit and try again.');}else stop('Kip is stuck. Walk him a bit and try again.');}}
      return;}
    return _up(dt);};
  window.__TAKEME=TAKEME;
}
