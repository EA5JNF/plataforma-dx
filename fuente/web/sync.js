/* ---- ACRACB 2.11.227: los mismos ajustes en todos tus aparatos y avisos con la plataforma cerrada ----
   Ajustes: con «Crear código», este aparato guarda sus ajustes en el servidor de la plataforma con un código de 12 letras
   y números que solo tú ves (allí solo queda su huella). En otro aparato, «Usar un código» los recupera. Desde entonces,
   cada cambio se guarda solo y los demás aparatos con el mismo código lo reciben al abrir la plataforma.
   No se guarda nunca el log ADIF, lo que oyes, tus spots ni tus calibraciones: eso se queda en cada aparato.
   Avisos: con las notificaciones activadas, «Avisarme también con la plataforma cerrada» da de alta este aparato para
   recibir avisos del sistema (Web Push) de DXpediciones y de entidades que te faltan, en tus bandas y tu modo. */
(function(){
"use strict";
const T=(a,b)=>window.ACRACB_LANG==="en"?b:a,$=id=>document.getElementById(id);
const API="https://acracb-dx.ea5jnf.workers.dev";
const KS="acracb_sync",KST="acracb_sync_ts",KSH="acracb_sync_h",KP="acracb_push",KPH="acracb_push_h",KPT="acracb_push_t";
const get=k=>{try{return localStorage.getItem(k)||""}catch(_){return ""}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}},del=k=>{try{localStorage.removeItem(k)}catch(_){}};
/* lo que nunca sale del aparato */
const NOSYNC=/^(adif|adifst|acracb_logpart|acracb_spothist|acracb_myspots2|acracb_verif|acracb_sociocod|acracb_sync|acracb_push|acracb_calib|calf|obs)|acracb_live|acracb_tle|acracb_tropo|acracb_glotec|acracb_nseen|acracb_nlast|acracb_errs|acracb_news|acracb_spotlast|acracb_vuhfseen|acracb_ctnotif|cache|^fold:|^page$/i;
function dump(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||NOSYNC.test(k))continue;const v=localStorage.getItem(k);if(v!=null&&v.length<20000)o[k]=v}}catch(_){}return o}
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)};
const fmt=c=>c.replace(/(.{4})(?=.)/g,"$1-");
async function api(path,body,ms){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms||12000);
  try{const r=await fetch(API+path,body==null?{cache:"no-store",credentials:"omit",signal:ac.signal}:{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(body),cache:"no-store",credentials:"omit",signal:ac.signal});
    let j=null;try{j=await r.json()}catch(_){}return {ok:r.ok,status:r.status,j}}finally{clearTimeout(tm)}}
/* ===================== ajustes ===================== */
function newCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",b=crypto.getRandomValues(new Uint8Array(12));let s="";for(const x of b)s+=A[x%A.length];return s}
async function pushSettings(force){const c=get(KS);if(!c)return false;const d=JSON.stringify(dump()),h=hash(d);if(!force&&h===get(KSH))return true;
  try{const r=await api("/ajustes",{c,d});if(r.ok&&r.j){put(KSH,h);put(KST,String(r.j.ts||Date.now()));return true}}catch(_){}return false}
async function pullSettings(c,reload){try{const r=await api("/ajustes?c="+encodeURIComponent(c));if(!r.ok||!r.j||!r.j.d)return r.status===404?"none":"err";
    if(!reload&&+r.j.ts<=+(get(KST)||0))return "same";let o={};try{o=JSON.parse(r.j.d)}catch(_){return "err"}let n=0;
    for(const [k,v] of Object.entries(o)){if(typeof k!=="string"||typeof v!=="string"||k.length>80||NOSYNC.test(k))continue;if(get(k)!==v){put(k,v);n++}}
    put(KST,String(r.j.ts));put(KSH,hash(JSON.stringify(dump())));return n?"changed":"same"}catch(_){return "err"}}
let SMSG="",SOPEN=false;
let SSIG="";
function syncUI(force){const host=$("ajf");if(!host)return;let w=$("syncw");const sig=get(KS)+"|"+SMSG+"|"+window.ACRACB_LANG;if(w&&!force&&sig===SSIG&&w.previousElementSibling===host)return;SSIG=sig;if(!w){w=document.createElement("details");w.id="syncw";w.className="syncw";host.insertAdjacentElement("afterend",w);w.addEventListener("toggle",()=>{SOPEN=w.open})}
  w.open=SOPEN;const c=get(KS);
  const sum=`<summary>${T("Los mismos ajustes en todos tus aparatos","The same settings on all your devices")}${c?` <span class="syok">${T("activado","on")}</span>`:""}</summary>`;
  const priv=`<p class="note">${T("Si creas un código, tus ajustes (indicativo, locator, estación, bandas, avisos y cómo ves la plataforma) se guardan en el servidor del club en Cloudflare, sin tu nombre ni correo; el código no se guarda, solo su huella. Tu log ADIF, lo que oyes, tus spots y tus calibraciones no salen nunca del aparato. Se borran cuando pulses «Dejar de compartir y borrar del servidor», o solos tras 400 días sin usarlos.","If you create a code, your settings (callsign, locator, station, bands, alerts and view) are saved on the club’s server at Cloudflare, without your name or email; the code itself is not stored, only its hash. Your ADIF log, what you hear, your spots and your calibrations never leave the device. They are erased when you tap “Stop sharing and erase from the server”, or automatically after 400 days unused.")}</p>`;
  const m=SMSG?`<p class="note symsg">${SMSG}</p>`:"";
  if(c){w.innerHTML=sum+`<div class="syb"><p>${T("Tu código:","Your code:")} <b class="sycode">${fmt(c)}</b> <button type="button" class="btn" id="sycopy">${T("Copiar","Copy")}</button></p><p class="note">${T("En tu otro aparato: abre la plataforma, ve aquí abajo, «Usar un código» y escríbelo. Los cambios se guardan solos.","On your other device: open the platform, come down here, “Use a code” and type it. Changes are saved automatically.")}</p>${priv}<button type="button" class="lnk" id="syoff">${T("Dejar de compartir y borrar del servidor","Stop sharing and erase from the server")}</button>${m}</div>`;
    $("sycopy").onclick=async()=>{try{await navigator.clipboard.writeText(fmt(c));SMSG=T("Código copiado.","Code copied.")}catch(_){SMSG=T("Cópialo a mano: ","Copy it by hand: ")+fmt(c)}syncUI()};
    $("syoff").onclick=async()=>{SMSG=T("Borrando…","Erasing…");syncUI();let ok=false;try{const r=await api("/ajustes",{c,borrar:1});ok=r.ok}catch(_){}
      if(!ok){SMSG=T("No se ha podido borrar del servidor. Comprueba la conexión y vuelve a intentarlo.","It could not be erased from the server. Check the connection and try again.");syncUI();return}
      del(KS);del(KST);del(KSH);SMSG=T("Hecho: tus ajustes se han borrado del servidor. En este aparato siguen como estaban.","Done: your settings have been erased from the server. On this device they stay as they were.");syncUI()};return}
  w.innerHTML=sum+`<div class="syb"><p><button type="button" class="btn" id="synew">${T("Crear código","Create code")}</button> <span class="note">${T("en el aparato que ya tiene tus ajustes bien puestos","on the device that already has your settings right")}</span></p>
<p><label>${T("Usar un código","Use a code")} <input id="sycin" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"></label> <button type="button" class="btn" id="syuse">${T("Usar","Use")}</button></p>${priv}${m}</div>`;
  $("synew").onclick=async()=>{const k=newCode();put(KS,k);SMSG=T("Guardando…","Saving…");syncUI();const ok=await pushSettings(true);
    if(!ok){del(KS);SMSG=T("No se ha podido guardar. Comprueba la conexión y vuelve a intentarlo.","It could not be saved. Check the connection and try again.")}else SMSG="";syncUI()};
  $("syuse").onclick=async()=>{const k=String($("sycin").value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");if(!/^[A-Z2-9]{12}$/.test(k)){SMSG=T("El código tiene 12 letras y números.","The code has 12 letters and digits.");syncUI();return}
    SMSG=T("Buscando…","Looking…");syncUI();const r=await pullSettings(k,true);
    if(r==="none"){SMSG=T("Ese código no existe. Revísalo.","That code does not exist. Check it.");syncUI();return}
    if(r==="err"){SMSG=T("No se ha podido conectar. Vuelve a intentarlo.","Could not connect. Try again.");syncUI();return}
    put(KS,k);SMSG=T("Ajustes recibidos. Recargando…","Settings received. Reloading…");syncUI();setTimeout(()=>location.reload(),900)}}
/* ===================== avisos con la plataforma cerrada ===================== */
const canPush=()=>"serviceWorker" in navigator&&"PushManager" in window&&location.protocol==="https:";
const b2u=s=>{const p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/"));const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function reglas(){const R={lang:window.ACRACB_LANG==="en"?"en":"es",b:[],m:[],d:[],p:{},x:{}};
  try{if(typeof BSEL!=="undefined"&&BSEL.size)R.b=[...BSEL].map(b=>String(BANDS[b]||"").replace(/\s+/g,""))}catch(_){}
  try{const s=String((MD()||{}).s||"").toUpperCase();R.m=/SSB|AM|FM/.test(s)?["PH"]:/CW/.test(s)?["CW"]:s?["DG"]:[]}catch(_){}
  try{const tk=new Set();for(const d of (L.dx||[])){if(d.end&&Date.parse(d.end)<Date.now()-864e5)continue;for(const t of String(d.call||"").toUpperCase().split(/[\s,;]+/))if(/\d/.test(t)&&/[A-Z]/.test(t)&&t.length<=12)tk.add(t.replace(/[^A-Z0-9/]/g,""))}R.d=[...tk].slice(0,300)}catch(_){}
  try{if(typeof LOG!=="undefined"&&LOG&&LOG.e){const g=DXDg(),need=x=>{const E=LOG.e[x];return !E||!Object.values(E).includes("C")};
      for(const [p,v] of Object.entries(g.p))R.p[p]=need(v)?1:0;
      const pl=c=>{for(let n=Math.min(8,c.length);n>=1;n--){const v=g.p[c.slice(0,n)];if(v!=null)return v}return null};
      for(const [c,v] of Object.entries(g.x)){const pv=pl(c);if(pv==null||need(pv)!==need(v))R.x[c]=need(v)?1:0}}}catch(_){}
  try{const v=get("acracb_almute");if(v)R.mute=v==="inf"?9e15:+v||0}catch(_){}
  return R}
async function swr(){try{return await Promise.race([navigator.serviceWorker.ready,new Promise(ok=>setTimeout(()=>ok(null),10000))])}catch(_){return null}}
async function saveId(id){try{const c=await caches.open("acracb-push");await c.put("/__pushid",new Response(id||""));await c.put("/__pushlang",new Response(window.ACRACB_LANG==="en"?"en":"es"))}catch(_){}}
let PMSG="",PBUSY=false;
async function pushOn(){if(PBUSY)return;PBUSY=true;PMSG=T("Activando…","Turning on…");pushUI();
  try{const reg=await swr();if(!reg||!reg.pushManager)throw new Error(T("el service worker no está listo","the service worker is not ready"));
    const v=await api("/vapid");if(!v.ok||!v.j||!v.j.k)throw new Error(T("no se ha podido hablar con el servidor","could not reach the server"));
    let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b2u(v.j.k)});
    const R=reglas(),r=await api("/suscribir",{sub:sub.toJSON(),reglas:R,prueba:1,lang:R.lang},20000);if(!r.ok||!r.j||!r.j.id)throw new Error((r.j&&r.j.status)||("HTTP "+r.status));
    put(KP,r.j.id);put(KPH,hash(JSON.stringify(R)));put(KPT,String(Date.now()));await saveId(r.j.id);PMSG=T("Activado. Te llegará un aviso de prueba en unos segundos.","On. A test notification will arrive in a few seconds.")}
  catch(e){PMSG=T("No se ha podido activar: ","Could not turn it on: ")+String(e&&e.message||e)}PBUSY=false;pushUI()}
async function pushOff(){const id=get(KP);del(KP);del(KPH);del(KPT);try{const reg=await swr();const s=reg&&reg.pushManager&&await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(_){}
  try{if(id)await api("/baja",{id})}catch(_){}await saveId("");PMSG=T("Desactivado en este aparato.","Turned off on this device.");pushUI()}
async function pushRefresh(){const id=get(KP);if(!id)return;const R=reglas(),h=hash(JSON.stringify(R));if(h===get(KPH)&&Date.now()-(+get(KPT)||0)<7*864e5)return;
  try{const reg=await swr();const s=reg&&reg.pushManager&&await reg.pushManager.getSubscription();if(!s){del(KP);pushUI();return}
    const r=await api("/suscribir",{sub:s.toJSON(),reglas:R},20000);if(r.ok&&r.j&&r.j.id){put(KP,r.j.id);put(KPH,h);put(KPT,String(Date.now()));saveId(r.j.id)}}catch(_){}}
let PSIG="";
function pushUI(){const nw=$("notifw");let w=$("pushw");if(!nw){if(w)w.remove();return}
  const on=!!(window.ACRACB_notifOn&&ACRACB_notifOn());if(!on||!canPush()){if(w)w.remove();return}
  const act=!!get(KP),sig=act+"|"+PMSG+"|"+PBUSY+"|"+window.ACRACB_LANG;
  if(w&&w.previousElementSibling===nw&&sig===PSIG)return;PSIG=sig;
  if(!w||w.previousElementSibling!==nw){if(w)w.remove();w=document.createElement("div");w.id="pushw";w.className="pushw";nw.insertAdjacentElement("afterend",w)}
  w.innerHTML=`<button type="button" class="btn" id="pushb" aria-pressed="${act}"${PBUSY?" disabled":""}>${act?T("Avisos con la plataforma cerrada: activados","Alerts with the platform closed: on"):T("Avisarme también con la plataforma cerrada","Also alert me with the platform closed")}</button>
<span class="note">${T("De DXpediciones y de entidades que te faltan (con tu log cargado), en tus bandas y tu modo. Llegan como cualquier notificación del sistema. En el iPhone y el iPad, solo desde el icono de la pantalla de inicio. Al activarlo, el servidor del club guarda la dirección de avisos que da tu navegador (de Apple, Google, Mozilla o Microsoft), tus bandas, tu modo y la lista de prefijos que te faltan; nunca tu log ni tu indicativo. Se borra al desactivarlo, o sola tras 60 días sin abrir la plataforma.","DXpeditions and entities you need (with your log loaded), in your bands and mode. They arrive like any system notification. On iPhone and iPad, only from the Home Screen icon. When you turn it on, the club’s server keeps the notification address your browser provides (from Apple, Google, Mozilla or Microsoft), your bands, your mode and the list of prefixes you need; never your log or your callsign. It is erased when you turn it off, or automatically after 60 days without opening the platform.")}</span>${PMSG?`<p class="note">${PMSG}</p>`:""}`;
  $("pushb").onclick=()=>{PMSG="";if(get(KP))pushOff();else pushOn()}}
/* ===================== arranque ===================== */
async function start(){
  const c=get(KS);if(c){const r=await pullSettings(c,false);if(r==="changed"){location.reload();return}
    if(r==="none"){del(KS);del(KST);del(KSH)}else if(Date.now()-(+get(KST)||0)>90*864e5)pushSettings(true)}
  setInterval(()=>{pushSettings(false)},60000);
  setInterval(()=>{try{syncUI()}catch(_){}try{pushUI()}catch(_){}},3000);
  setTimeout(pushRefresh,8000);setInterval(pushRefresh,10*60000);
  try{syncUI()}catch(_){}try{pushUI()}catch(_){}}
window.ACRACB_sync={pushSettings,pullSettings,reglas,pushUI,syncUI};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(start,1500));else setTimeout(start,1500);
})();
