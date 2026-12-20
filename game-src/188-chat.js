// ---------- In-game chat (Paul, 20 Dec 2026: 'แชท 1-3 เพิ่มระบบตรวจอัตโนมัติ') ----------
// 1) Quick chat: phrase / emote keys (each player reads them in their own language), on World and with friends
// 2) Free text with friends (friend code, both sides agree), 3) free text on World.
// Server: supabase/qc_chat.sql. Every message goes through qc_chat_send, which does all the checking (contact details,
// word list with look-alike spelling, rate limit, strikes -> mute, reports -> hide). The game only shows the result.
// Look Lab: ?chat (remembered qc-chat, ?nochat clears) or a GM account. CHAT_LIVE=true opens it for every signed-in player.
var CHAT_LIVE=false;
const CHAT=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nochat\b/.test(q))localStorage.removeItem('qc-chat');else if(/[?&#]chat\b/.test(q))localStorage.setItem('qc-chat','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-chat')==='1';}catch(e){}
  const C={live:CHAT_LIVE,lab,ch:'world',msgs:{},last:{},seen:{},me:null,open:false,busy:false,quick:false};
  const T=x=>typeof trS==='function'?trS(x):x;
  C.allowed=()=>{try{return C.live||C.lab||(typeof isGM==='function'&&isGM());}catch(e){return C.live||C.lab;}};
  const signed=()=>{try{return !!(typeof AUTH!=='undefined'&&AUTH.user);}catch(e){return false;}};
  /* quick phrases and emotes: the key goes to the server, every reader sees their own language */
  C.QUICK={hello:'👋 Hello!',hi_all:'👋 Hi everyone!',thanks:'🙏 Thank you!',gg:'🎉 Well done!',help:'🆘 Can someone help me?',wait:'⏳ Wait for me!',
    follow:'👣 Follow me!',yes:'👍 Yes!',no:'🙅 No, thanks.',bye:'👋 See you later!',nice_cafe:'☕ Lovely café!',where:'🗺️ Where is it?',
    lets_fight:'⚔️ Let’s hunt monsters!',lets_fish:'🎣 Let’s go fishing!',lol:'😂 Haha!',sorry:'😅 Sorry!',good_morning:'🌅 Good morning!',
    good_night:'🌙 Good night!',add_me:'🤝 Want to be friends?',brb:'⏱️ Back soon!',
    e_smile:'😊',e_love:'😍',e_cool:'😎',e_wow:'😮',e_sad:'😢',e_quokka:'🐾',e_coffee:'☕',e_star:'⭐'};
  const WHY={slow:'Slow down a little, then try again.',dup:'You just sent that.',muted:'Chat is paused for your account until',contact:'Links, phone numbers, e-mail and social app names can’t be shared in chat. Stay safe!',
    words:'That message has words that aren’t allowed here.',long:'That message is too long (140 letters max).',empty:'Type a message first.',friends:'You can only chat here with friends.',
    blocked:'You can’t chat with this player.',nick:'Pick a chat name first.',nick_len:'Names are 3 to 16 letters.',nick_bad:'That name can’t be used. Try another one.',nick_taken:'Someone already has that name.',nick_day:'You can change your chat name once a day.',signin:'Sign in with Google to chat.',channel:'That chat is not available.',quick:'That phrase is not available.',kind:'That message is not available.',code:'No player has that friend code.',self:'That is your own friend code.'};
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const rpc=async(fn,a)=>{try{return await acRpc(fn,a||{});}catch(e){return {ok:false,why:'net',err:String(e&&e.message||e)};}};
  const css=`#chatBtn{position:fixed;z-index:58;left:calc(env(safe-area-inset-left,0px) + 12px);bottom:calc(env(safe-area-inset-bottom,0px) + 232px);width:50px;height:50px;border-radius:50%;
   border:3px solid #e0903a;background:radial-gradient(circle at 40% 35%,#fffdf4,#ffe9b8);box-shadow:0 4px 0 #b8641f,0 6px 12px rgba(0,0,0,.28);font-size:24px;line-height:44px;text-align:center;cursor:pointer;padding:0;display:none}
   #chatBtn.on{display:block}#chatBtn i{position:absolute;right:-3px;top:-3px;min-width:18px;height:18px;border-radius:9px;background:#c8553d;color:#fff;font:700 11px/18px system-ui;font-style:normal;padding:0 4px;display:none}
   #chatBtn i.on{display:block}
   body.studio #chatBtn,body.hudOff #chatBtn,body.garOn #chatBtn,body.styOn #chatBtn{display:none!important}
   #chatBox{position:fixed;z-index:86;left:calc(env(safe-area-inset-left,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:min(380px,calc(100vw - 20px));height:min(460px,calc(100vh - 20px));
   display:none;flex-direction:column;background:#fbf3df;color:#4a2f1d;border:3px solid #8a5a34;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.35);font:14px/1.35 system-ui,sans-serif;overflow:hidden}
   #chatBox.on{display:flex}#chatBox header{display:flex;align-items:center;gap:6px;padding:6px 8px;background:linear-gradient(#b7814b,#8e5a2c);color:#fff7e0}
   #chatBox header b{flex:1;font:700 15px Georgia,serif}#chatBox header button{border:0;background:#fff7e0;color:#5a3414;border-radius:8px;padding:4px 8px;font:600 12px system-ui;cursor:pointer}
   #chatBox nav{display:flex;gap:4px;padding:6px 8px 0;flex-wrap:wrap}#chatBox nav button{border:2px solid #d9bf8e;background:#fff8e6;border-radius:10px 10px 0 0;padding:4px 10px;font:600 12px system-ui;color:#5a3d2b;cursor:pointer;position:relative}
   #chatBox nav button.sel{background:#ffe9b8;border-color:#e0903a}#chatBox nav button i{display:none;position:absolute;right:-4px;top:-4px;width:9px;height:9px;border-radius:50%;background:#c8553d}#chatBox nav button i.on{display:block}
   #chatLog{flex:1;overflow:auto;padding:8px;background:#fffaf0;border-top:2px solid #e8d4ac;scrollbar-width:thin}
   #chatLog .m{margin:0 0 6px;padding:5px 8px;border-radius:10px;background:#fff;border:1px solid #ecdcbc;word-wrap:break-word;cursor:pointer}#chatLog .m.mine{background:#fff1d0;border-color:#e6c27f}
   #chatLog .m b{color:#8a4a1c;font-size:12px}#chatLog .m small{opacity:.55;font-size:10.5px;margin-left:6px}#chatLog .m.q{font-size:15px}
   #chatLog .sys{font-size:12px;opacity:.75;text-align:center;margin:4px 0 8px}
   #chatIn{display:flex;gap:6px;padding:8px;border-top:2px solid #e8d4ac;background:#f6e9c6}#chatIn input{color:#4a2f1d!important;background:#fff!important;flex:1;min-width:0;border:2px solid #d9bf8e;border-radius:10px;padding:7px 9px;font:14px system-ui;background:#fff}
   #chatIn button{border:0;border-radius:10px;padding:0 12px;font:700 13px system-ui;cursor:pointer;background:#e0903a;color:#fff}#chatIn button.q{background:#fff;color:#5a3414;border:2px solid #d9bf8e;font-size:16px;padding:0 9px}
   #chatQuick{display:none;flex-wrap:wrap;gap:5px;padding:8px;max-height:150px;overflow:auto;background:#fff8e6;border-top:2px solid #e8d4ac}#chatQuick.on{display:flex}
   #chatQuick button{border:1.5px solid #d9bf8e;background:#fff;border-radius:14px;padding:4px 9px;font:13px system-ui;cursor:pointer;color:#4a2f1d}
   #chatFr{flex:1;overflow:auto;padding:10px;background:#fffaf0;border-top:2px solid #e8d4ac;display:none}#chatFr.on{display:block}
   #chatFr .code{font:700 22px/1 ui-monospace,monospace;letter-spacing:.15em;color:#8a4a1c}#chatFr .row{display:flex;align-items:center;gap:6px;margin:5px 0;padding:6px 8px;border-radius:10px;background:#fff;border:1px solid #ecdcbc}
   #chatFr .row span{flex:1}#chatFr button{border:0;border-radius:8px;padding:5px 9px;font:600 12px system-ui;cursor:pointer;background:#e0903a;color:#fff}#chatFr button.g{background:#fff;color:#5a3414;border:1.5px solid #d9bf8e}
   #chatFr input{background:#fff!important;color:#4a2f1d!important;border:2px solid #d9bf8e;border-radius:8px;padding:6px 8px;font:15px ui-monospace,monospace;width:110px;text-transform:uppercase}
   #chatMenu{position:fixed;z-index:90;background:#fffaf0;border:2px solid #8a5a34;border-radius:10px;box-shadow:0 6px 16px rgba(0,0,0,.3);padding:4px;display:flex;flex-direction:column;min-width:150px}
   #chatMenu button{border:0;background:none;text-align:left;padding:7px 10px;font:13px system-ui;cursor:pointer;border-radius:6px;color:#4a2f1d}#chatMenu button:hover{background:#ffe9b8}
   #chatNote{padding:6px 10px;font-size:11.5px;opacity:.8;background:#f6e9c6}`;
  function ui(){if(document.getElementById('chatBox'))return;
    const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    const b=document.createElement('button');b.id='chatBtn';b.type='button';b.setAttribute('aria-label','Chat');b.innerHTML='💬<i></i>';b.onclick=e=>{e.stopPropagation();C.toggle();};document.body.appendChild(b);
    const x=document.createElement('div');x.id='chatBox';x.innerHTML='<header><b>💬 '+T('Chat')+'</b><button id="chatX">'+T('Close')+'</button></header><nav id="chatTabs"></nav>'+
      '<div id="chatLog"></div><div id="chatFr"></div><div id="chatQuick"></div>'+
      '<div id="chatIn"><button class="q" id="chatQ" title="Quick chat">😊</button><input id="chatTxt" maxlength="140" autocomplete="off" placeholder="'+esc(T('Say something nice…'))+'"><button id="chatSend">'+T('Send')+'</button></div>'+
      '<div id="chatNote">'+T('Be kind. Never share your real name, address, phone, school or social apps.')+'</div>';
    document.body.appendChild(x);
    ['keydown','keyup','keypress'].forEach(k=>x.addEventListener(k,e=>{e.stopPropagation();if(k==='keydown'&&e.key==='Enter'&&e.target.id==='chatTxt')C.sendText();if(k==='keydown'&&e.key==='Escape')C.close();}));
    ['pointerdown','touchstart','wheel','click'].forEach(k=>x.addEventListener(k,e=>e.stopPropagation(),{passive:true}));
    x.querySelector('#chatX').onclick=()=>C.close();x.querySelector('#chatSend').onclick=()=>C.sendText();
    x.querySelector('#chatQ').onclick=()=>{C.quick=!C.quick;drawQuick();};
    drawQuick();
  }
  function drawQuick(){const q=document.getElementById('chatQuick');if(!q)return;q.classList.toggle('on',C.quick);
    q.innerHTML=Object.keys(C.QUICK).map(k=>'<button data-q="'+k+'">'+esc(T(C.QUICK[k]))+'</button>').join('');
    q.querySelectorAll('button').forEach(b=>b.onclick=()=>C.send(b.dataset.q,'quick'));}
  const fr=()=>(C.me&&C.me.friends)||[];
  const chName=ch=>ch==='world'?'🌏 '+T('World'):'🤝 '+((fr().find(f=>f.ch===ch)||{}).nick||T('Friend'));
  function tabs(){const n=document.getElementById('chatTabs');if(!n)return;
    const list=['world',...fr().filter(f=>f.ok).map(f=>f.ch)],req=fr().filter(f=>!f.ok&&!f.mine).length;
    n.innerHTML=list.map(ch=>'<button data-ch="'+ch+'" class="'+(C.ch===ch?'sel':'')+'">'+esc(chName(ch))+'<i class="'+(unread(ch)?'on':'')+'"></i></button>').join('')+
      '<button data-ch="friends" class="'+(C.ch==='friends'?'sel':'')+'">👥 '+T('Friends')+'<i class="'+(req?'on':'')+'"></i></button>';
    n.querySelectorAll('button').forEach(b=>b.onclick=()=>C.go(b.dataset.ch));}
  const unread=ch=>(C.heads&&C.heads[ch]||0)>(C.seen[ch]||0);
  function badge(){const b=document.getElementById('chatBtn');if(!b)return;const n=Object.keys(C.heads||{}).filter(ch=>ch!=='world'&&unread(ch)).length+(C.req||0);
    const i=b.querySelector('i');i.textContent=n||'';i.classList.toggle('on',n>0||(!C.open&&unread('world')&&false));}
  function line(m){const t=new Date(m.at),hh=t.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    const body=m.kind==='quick'?T(C.QUICK[m.body]||m.body):m.body;
    return '<div class="m'+(m.mine?' mine':'')+(m.kind==='quick'?' q':'')+'" data-id="'+m.id+'" data-uid="'+m.uid+'" data-nick="'+esc(m.nick)+'"><b>'+esc(m.nick)+'</b><small>'+hh+'</small><br>'+esc(body)+'</div>';}
  function draw(){const log=document.getElementById('chatLog'),frd=document.getElementById('chatFr'),inp=document.getElementById('chatIn');if(!log)return;tabs();
    const f=C.ch==='friends';log.style.display=f?'none':'block';frd.classList.toggle('on',f);inp.style.display=f?'none':'flex';document.getElementById('chatQuick').style.display=f?'none':'';
    if(f)return drawFriends();
    if(!signed()){log.innerHTML='<div class="sys">'+T('Sign in with Google to chat.')+'</div><div style="text-align:center"><button id="chatSign" style="border:0;border-radius:10px;padding:8px 14px;background:#e0903a;color:#fff;font:700 13px system-ui;cursor:pointer">'+T('Sign in')+'</button></div>';
      const s=document.getElementById('chatSign');if(s)s.onclick=()=>{C.close();try{openAcct();}catch(e){}};inp.style.display='none';return;}
    if(C.me&&(!C.me.nick||C.naming)){inp.style.display='none';document.getElementById('chatQuick').style.display='none';return nameForm(log,!C.me.nick);}
    const L=C.msgs[C.ch]||[],hidden=C.hide||{};
    log.innerHTML=(L.length?'':'<div class="sys">'+T(C.ch==='world'?'Say hello to everyone on the island!':'Say hello to your friend!')+'</div>')+L.filter(m=>!hidden[m.id]).map(line).join('');
    if(C.me&&C.me.muted_until)log.innerHTML+='<div class="sys">'+T(WHY.muted)+' '+new Date(C.me.muted_until).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'</div>';
    log.scrollTop=log.scrollHeight;log.querySelectorAll('.m').forEach(d=>d.onclick=e=>menu(e,d));
    if(L.length)C.seen[C.ch]=L[L.length-1].id;badge();}
  /* a chat name the player picks (never their Google name): asked before the first message */
  function nameForm(el,first){const cur=(C.me&&C.me.nick)||'';
    el.innerHTML='<div class="sys" style="opacity:1;font-size:13.5px">'+T(first?'Pick a name for chat. Everyone on World chat will see it.':'Change your chat name')+'</div>'+
      '<div style="font-size:12px;opacity:.75;text-align:center;margin:0 0 8px">'+T('Don’t use your real name. 3 to 16 letters.')+'</div>'+
      '<div style="display:flex;gap:6px;justify-content:center"><input id="chatNick" maxlength="16" value="'+esc(cur)+'" placeholder="'+esc(T('e.g. Sunny Quokka'))+'" style="background:#fff!important;color:#4a2f1d!important;border:2px solid #d9bf8e;border-radius:8px;padding:6px 8px;font:15px system-ui;width:170px">'+
      '<button id="chatNickOk" style="border:0;border-radius:8px;padding:6px 12px;background:#e0903a;color:#fff;font:700 13px system-ui;cursor:pointer">'+T('Save')+'</button></div>';
    const i=el.querySelector('#chatNick'),ok=el.querySelector('#chatNickOk');
    const go=async()=>{const v=(i.value||'').trim();if(!v)return;ok.disabled=true;const j=await rpc('qc_chat_set_nick',{p_nick:v});ok.disabled=false;
      if(j&&j.ok){C.naming=false;await C.loadMe();toast(T('Chat name saved.'),2);draw();}else toast(T(WHY[j&&j.why]||'Could not reach the server. Try again soon.'),4);};
    ok.onclick=go;i.addEventListener('keydown',e=>{if(e.key==='Enter')go();});setTimeout(()=>{try{i.focus();}catch(e){}},50);}
  function drawFriends(){const d=document.getElementById('chatFr');if(!signed()){d.innerHTML='<div class="sys">'+T('Sign in with Google to chat.')+'</div>';return;}
    const me=C.me||{},F=fr();
    d.innerHTML=(me.nick?'<div class="row"><span>🏷️ '+T('Chat name')+': <b>'+esc(me.nick)+'</b></span><button class="g" id="chatRen">'+T('Change')+'</button></div>':'')+'<div>'+T('Your friend code')+'</div><div class="code">'+esc(me.fcode||'……')+'</div><div style="font-size:12px;opacity:.75;margin:2px 0 10px">'+T('Give it only to people you know. They type it here to send you a friend request.')+'</div>'+
      '<div style="display:flex;gap:6px;align-items:center;margin-bottom:10px"><input id="chatCode" maxlength="6" placeholder="ABC123"><button id="chatAdd">'+T('Add friend')+'</button></div>'+
      F.filter(f=>!f.ok&&!f.mine).map(f=>'<div class="row"><span>📨 '+esc(f.nick)+'</span><button data-ok="'+f.id+'">'+T('Accept')+'</button><button class="g" data-no="'+f.id+'">'+T('Decline')+'</button></div>').join('')+
      F.filter(f=>!f.ok&&f.mine).map(f=>'<div class="row"><span>⏳ '+esc(f.nick)+' · '+T('waiting')+'</span><button class="g" data-no="'+f.id+'">'+T('Cancel')+'</button></div>').join('')+
      F.filter(f=>f.ok).map(f=>'<div class="row"><span>🤝 '+esc(f.nick)+'</span><button data-ch="'+f.ch+'">'+T('Chat')+'</button><button class="g" data-no="'+f.id+'">'+T('Remove')+'</button></div>').join('')+
      ((me.blocked||[]).length?'<div style="margin-top:10px;font-size:12px;opacity:.75">'+T('Blocked')+'</div>'+(me.blocked||[]).map(b=>'<div class="row"><span>🚫 '+esc(b.nick)+'</span><button class="g" data-unblock="'+b.id+'">'+T('Unblock')+'</button></div>').join(''):'');
    const rn=d.querySelector('#chatRen');if(rn)rn.onclick=()=>{C.naming=true;C.go('world');};
    d.querySelector('#chatAdd').onclick=async()=>{const v=(d.querySelector('#chatCode').value||'').trim().toUpperCase();if(!v)return;const j=await rpc('qc_chat_friend',{p_code:v});
      toast(j&&j.ok?(j.friends?T('You are friends now!'):T('Friend request sent.')):T(WHY[j&&j.why]||'Could not reach the server. Try again soon.'),3);await C.loadMe();draw();};
    d.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{await rpc('qc_chat_friend_answer',{p_user:b.dataset.ok,p_ok:true});await C.loadMe();draw();});
    d.querySelectorAll('[data-no]').forEach(b=>b.onclick=async()=>{await rpc('qc_chat_friend_answer',{p_user:b.dataset.no,p_ok:false});await C.loadMe();draw();});
    d.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>C.go(b.dataset.ch));
    d.querySelectorAll('[data-unblock]').forEach(b=>b.onclick=async()=>{await rpc('qc_chat_block',{p_user:b.dataset.unblock,p_on:false});await C.loadMe();draw();});}
  function menu(e,d){e.stopPropagation();closeMenu();if(d.classList.contains('mine'))return;
    const m=document.createElement('div');m.id='chatMenu';const r=d.getBoundingClientRect();m.style.left=Math.min(innerWidth-170,r.left+20)+'px';m.style.top=Math.min(innerHeight-150,r.top+20)+'px';
    const isF=fr().some(f=>f.id===d.dataset.uid);
    m.innerHTML='<button data-a="report">🚩 '+T('Report message')+'</button><button data-a="block">🚫 '+T('Block player')+'</button>'+(isF?'':'<button data-a="friend">🤝 '+T('How to add as friend')+'</button>')+'<button data-a="x">'+T('Close')+'</button>';
    document.body.appendChild(m);['pointerdown','click'].forEach(k=>m.addEventListener(k,ev=>ev.stopPropagation()));
    m.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;closeMenu();
      if(a==='report'){const j=await rpc('qc_chat_report',{p_id:+d.dataset.id,p_reason:'player'});(C.hide=C.hide||{})[d.dataset.id]=1;toast(j&&j.ok?T('Thanks. We hid it for you and our team will look.'):T('Could not reach the server. Try again soon.'),3);draw();}
      else if(a==='block'){const j=await rpc('qc_chat_block',{p_user:d.dataset.uid,p_on:true});toast(j&&j.ok?T('Blocked. You won’t see their messages.'):T('Could not reach the server. Try again soon.'),3);
        (C.msgs[C.ch]||[]).forEach(x=>{if(x.uid===d.dataset.uid)(C.hide=C.hide||{})[x.id]=1;});await C.loadMe();draw();}
      else if(a==='friend')toast(T('Friends add each other with a friend code (👥 Friends tab). Only share codes with people you know.'),5);});}
  function closeMenu(){const m=document.getElementById('chatMenu');if(m)m.remove();}
  addEventListener('pointerdown',closeMenu);
  C.loadMe=async()=>{if(!signed())return;const j=await rpc('qc_chat_me');if(j&&j.ok)C.me=j;};
  C.pull=async(ch)=>{if(!signed()||!ch||ch==='friends')return;const L=C.msgs[ch]||(C.msgs[ch]=[]),after=L.length?L[L.length-1].id:0;
    const j=await rpc('qc_chat_since',{p_ch:ch,p_after:after});if(j&&j.ok&&j.msgs&&j.msgs.length){j.msgs.forEach(m=>{if(!L.some(x=>x.id===m.id))L.push(m);});while(L.length>120)L.shift();return true;}return false;};
  C.heads=null;C.req=0;
  C.poll=async()=>{if(C.busy||!C.allowed()||!signed()||document.hidden)return;C.busy=true;try{
      const h=await rpc('qc_chat_heads');if(h&&h.ok){C.heads=h.heads||{};C.req=h.requests||0;if(C.req&&!C.me)await C.loadMe();}
      if(C.open&&C.ch!=='friends'){if(await C.pull(C.ch))draw();else tabs();}else badge();}finally{C.busy=false;}};
  C.go=async ch=>{C.ch=ch;C.quick=false;drawQuick();draw();if(ch!=='friends'){await C.pull(ch);draw();}else{await C.loadMe();draw();}};
  C.send=async(body,kind)=>{if(!signed())return toast(T(WHY.signin),3);const j=await rpc('qc_chat_send',{p_ch:C.ch,p_kind:kind,p_body:body});
    if(j&&j.ok){C.quick=false;drawQuick();await C.pull(C.ch);draw();return true;}
    let msg=T(WHY[j&&j.why]||'Could not reach the server. Try again soon.');if(j&&j.until)msg+=(j.why==='muted'?' ':' '+T('Chat paused until')+' ')+new Date(j.until).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    if(j&&j.why==='nick'){await C.loadMe();if(C.me)C.me.nick=null;draw();}
    toast(msg,4);if(j&&j.until){await C.loadMe();draw();}return false;};
  C.sendText=async()=>{const i=document.getElementById('chatTxt');if(!i)return;const v=i.value.trim();if(!v)return;
    /* the same contact check the server does, so nobody waits for a refusal (the server still decides) */
    if(/(https?:\/\/|www\.|@[a-z0-9.-]+\.[a-z]|\d[\d\s().-]{6,}\d)/i.test(v))return toast(T(WHY.contact),4);
    i.disabled=true;const ok=await C.send(v,'text');i.disabled=false;if(ok)i.value='';i.focus();};
  C.toggle=()=>C.open?C.close():C.show();
  C.show=async()=>{if(!C.allowed())return;ui();C.open=true;document.getElementById('chatBox').classList.add('on');draw();if(signed()){await C.loadMe();await C.pull(C.ch);draw();}};
  C.close=()=>{C.open=false;closeMenu();const x=document.getElementById('chatBox');if(x)x.classList.remove('on');try{document.activeElement&&document.activeElement.blur();}catch(e){}};
  /* the button shows while playing with no panel open; the box closes when a game panel opens */
  setInterval(()=>{if(!C.allowed())return;ui();const b=document.getElementById('chatBtn');let run=false;try{run=typeof running!=='undefined'&&running;}catch(e){}
    const ov=(()=>{try{return !!overlay;}catch(e){return false;}})();b.classList.toggle('on',run&&!ov);if(ov&&C.open)C.close();},700);
  setInterval(()=>C.poll(),C.open?3500:20000);
  let fast=null;setInterval(()=>{if(C.open&&!fast){fast=setInterval(()=>{if(C.open)C.poll();else{clearInterval(fast);fast=null;}},3500);}},1000);
  return C;})();
window.__CHAT=CHAT;
