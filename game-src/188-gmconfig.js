/* GM game-wide config (Paul, 20 Dec 2026: GM Console for running the game). Server: supabase/qc_gm2.sql. The GM Console (gm.html) sets flags and
   announcements; this part reads RPC qc_public_config (no sign-in needed) at start and every 5 minutes.
   window.__CFG.flags = {key: value} for any part to read (e.g. __CFG.flag('maintenance')); announcements show once per device as a toast
   (localStorage qc-ann-seen), in Thai when the game language is Thai. ?nocfg = off. Flags are PUBLIC: never put secrets in them. */
(function(){
  if(/[?&#]nocfg\b/.test(location.search+location.hash))return;
  const CFG=window.__CFG={flags:{},announce:[],ok:false,flag:(k,d)=>(k in CFG.flags?CFG.flags[k]:d)};
  let seen={};try{seen=JSON.parse(localStorage.getItem('qc-ann-seen')||'{}')||{};}catch(e){}
  async function pull(){
    try{
      const r=await fetch(QC_URL+'/rest/v1/rpc/qc_public_config',{method:'POST',headers:{apikey:QC_KEY,'Content-Type':'application/json'},body:'{}'});
      if(!r.ok)return;const j=await r.json();CFG.flags=j.flags||{};CFG.announce=j.announce||[];CFG.ok=true;
    }catch(e){}}
  function show(){
    if(!running||overlay||dlgOpen())return;
    const a=(CFG.announce||[]).find(x=>!seen[x.id]);if(!a)return;
    seen[a.id]=1;try{localStorage.setItem('qc-ann-seen',JSON.stringify(seen));}catch(e){}
    const t=(LANG==='th'&&a.th)?a.th:a.en;try{toast((a.level==='warn'?'\u26A0\uFE0F ':'\uD83D\uDCE2 ')+t,9);}catch(e){}}
  pull();setInterval(pull,300000);setInterval(()=>{try{show();}catch(e){}},4000);
})();
