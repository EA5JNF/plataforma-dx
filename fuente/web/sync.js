/* ---- ACRACB 2.11.227: los mismos ajustes en todos tus dispositivos y avisos con la plataforma cerrada ----
   Ajustes: con «Crear código», este dispositivo guarda sus ajustes en el servidor de la plataforma con un código de 12 letras
   y números que solo tú ves (allí solo queda su huella). En otro dispositivo, «Usar un código» los recupera. Desde entonces,
   cada cambio se guarda solo y los demás dispositivos con el mismo código lo reciben al abrir la plataforma.
   No se guarda nunca el log ADIF, lo que oyes, tus spots ni tus calibraciones: eso se queda en cada dispositivo.
   Avisos: con las notificaciones activadas, «Avisarme también con la plataforma cerrada» da de alta este dispositivo para
   recibir avisos del sistema (Web Push) de DXpediciones y de entidades que te faltan, en tus bandas y tu modo. */
(function(){
"use strict";
const T=(a,b)=>window.ACRACB_LANG==="en"?b:a,$=id=>document.getElementById(id);
const API="https://acracb-dx.ea5jnf.workers.dev";
const KS="acracb_sync",KST="acracb_sync_ts",KSH="acracb_sync_h",KP="acracb_push",KPH="acracb_push_h",KPT="acracb_push_t";
const get=k=>{try{return localStorage.getItem(k)||""}catch(_){return ""}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}},del=k=>{try{localStorage.removeItem(k)}catch(_){}};
/* lo que nunca sale del dispositivo */
const NOSYNC=/^(acracb_thman|acracb_theme_manual|adif|adifst|acracb_logpart|acracb_spothist|acracb_myspots2|acracb_verif|acracb_sociocod|acracb_sync|acracb_push|acracb_calib|calf|obs)|acracb_live|acracb_tle|acracb_tropo|acracb_glotec|acracb_nseen|acracb_nlast|acracb_errs|acracb_news|acracb_spotlast|acracb_vuhfseen|acracb_ctnotif|acracb_libro|cache|^fold:|^page$/i;
function dump(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||NOSYNC.test(k))continue;const v=localStorage.getItem(k);if(v!=null&&v.length<20000)o[k]=v}}catch(_){}return o}
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)};
const fmt=c=>c.replace(/(.{4})(?=.)/g,"$1-");
/* 2.11.241: si la red bloquea Cloudflare (pasa con algunas operadoras durante el fútbol), se intenta por la reserva de Google */
async function api(path,body,ms){try{return await api0(path,body,ms)}catch(e){if(!window.ACRACB_gas)throw e;const g=await ACRACB_gas(path,body==null?null:body,ms||20000);let j=null;try{j=JSON.parse(g.t)}catch(_){}return {ok:g.ok,status:g.status,j}}}
async function api0(path,body,ms){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms||12000);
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
  /* 2.11.253: un solo bloque para llevar tus ajustes a otro dispositivo: con un código (recomendado, se mantienen al día solos)
     o con un archivo (una vez, sin pasar por el servidor). Antes eran dos sitios distintos en el pie */
  const sum=`<summary>${T("Tus ajustes en otros dispositivos","Your settings on other devices")}${c?` <span class="syok">${T("código activado","code on")}</span>`:""}</summary>`;
  const h1=`<p class="syh"><b>${T("Con un código (recomendado):","With a code (recommended):")}</b> <span class="note">${T("los cambios llegan solos a todos tus dispositivos","changes reach all your devices by themselves")}</span></p>`;
  const fil=`<p class="syh syfile"><b>${T("Con un archivo:","With a file:")}</b> <span class="note">${T("una copia de una vez, sin pasar por el servidor","a one-off copy, without going through the server")}</span> <button type="button" class="lnk" id="ajexp">${T("Exportar","Export")}</button> · <button type="button" class="lnk" id="ajimp">${T("Importar","Import")}</button></p>`;
  const bindF=()=>{const e=$("ajexp"),i=$("ajimp");if(e)e.onclick=()=>{try{window.ACRACB_ajexp()}catch(_){}};if(i)i.onclick=()=>{try{window.ACRACB_ajimp()}catch(_){}}};
  const priv=`<p class="note">${T("Si creas un código, tus ajustes (indicativo, locator, estación, bandas, avisos y cómo ves la plataforma) se guardan en el servidor del club en Cloudflare, sin tu nombre ni correo; el código no se guarda, solo su huella. Tu log ADIF, lo que oyes, tus spots y tus calibraciones no salen nunca del dispositivo. Se borran cuando pulses «Dejar de compartir y borrar del servidor», o solos tras 400 días sin usarlos.","If you create a code, your settings (callsign, locator, station, bands, alerts and view) are saved on the club’s server at Cloudflare, without your name or email; the code itself is not stored, only its hash. Your ADIF log, what you hear, your spots and your calibrations never leave the device. They are erased when you tap “Stop sharing and erase from the server”, or automatically after 400 days unused.")}</p>`;
  const m=SMSG?`<p class="note symsg">${SMSG}</p>`:"";
  if(c){w.innerHTML=sum+`<div class="syb">${h1}<p>${T("Tu código:","Your code:")} <b class="sycode">${fmt(c)}</b> <button type="button" class="btn" id="sycopy">${T("Copiar","Copy")}</button></p><p class="note">${T("En tu otro dispositivo: abre la plataforma, ve aquí abajo, «Usar un código» y escríbelo. Los cambios se guardan solos.","On your other device: open the platform, come down here, “Use a code” and type it. Changes are saved automatically.")}</p>${priv}<button type="button" class="lnk" id="syoff">${T("Dejar de compartir y borrar del servidor","Stop sharing and erase from the server")}</button>${m}${fil}</div>`;bindF();
    $("sycopy").onclick=async()=>{try{await navigator.clipboard.writeText(fmt(c));SMSG=T("Código copiado.","Code copied.")}catch(_){SMSG=T("Cópialo a mano: ","Copy it by hand: ")+fmt(c)}syncUI()};
    $("syoff").onclick=async()=>{SMSG=T("Borrando…","Erasing…");syncUI();let ok=false;try{const r=await api("/ajustes",{c,borrar:1});ok=r.ok}catch(_){}
      if(!ok){SMSG=T("No se ha podido borrar del servidor. Comprueba la conexión y vuelve a intentarlo.","It could not be erased from the server. Check the connection and try again.");syncUI();return}
      del(KS);del(KST);del(KSH);SMSG=T("Hecho: tus ajustes se han borrado del servidor. En este dispositivo siguen como estaban.","Done: your settings have been erased from the server. On this device they stay as they were.");syncUI()};return}
  w.innerHTML=sum+`<div class="syb">${h1}<p><button type="button" class="btn" id="synew">${T("Crear código","Create code")}</button> <span class="note">${T("en el dispositivo que ya tiene tus ajustes bien puestos","on the device that already has your settings right")}</span></p>
<p><label>${T("Usar un código","Use a code")} <input id="sycin" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"></label> <button type="button" class="btn" id="syuse">${T("Usar","Use")}</button></p>${priv}${m}${fil}</div>`;bindF();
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
/* 2.11.243: los avisos con la plataforma cerrada siguen los mismos criterios que con la plataforma abierta: tu modo y tus
   bandas, entidad nueva o sin confirmar, banda o modo nuevo (con tu log), DXpediciones, y los interruptores de
   «Avisar también de» (indicativos curiosos, DX lejano, socios de ACRACB y activaciones). «Ya la tengo» también vale aquí.
   Del log solo sale el estado de cada entidad (nueva, trabajada o confirmada, y en qué bandas y modos); nunca el log */
/* 2.11.284: para comprobar las reglas sin activar los avisos */
window.ACRACB_pushRules=()=>{try{return reglas()}catch(e){return null}};
function reglas(){const R={v:2,lang:window.ACRACB_LANG==="en"?"en":"es",b:[],m:[],d:[],X:{},loc:null,p:{},x:{},E:{},h:[],log:0,lm:0};
  const lab=b=>String(BANDS[b]||"").replace(/\s+/g,"");
  try{const cb=typeof CMBANDS==="function"?CMBANDS():null;for(let b=0;b<=10;b++){if(typeof BSEL!=="undefined"&&BSEL.size&&!BSEL.has(b))continue;if(cb&&!cb.has(b))continue;R.b.push(lab(b))}}catch(_){}
  try{const ms=typeof CMS==="function"?CMS():[];const g=new Set();for(const k of ms){const x=String((MODES[k]||{}).s||k).toUpperCase();if(/SSB|AM|FM|FON|PHONE/.test(x))g.add("PH");else if(/CW/.test(x))g.add("CW");else if(x)g.add("DG")}R.m=g.size&&g.size<3?[...g]:[]}catch(_){}
  try{let o={};try{o=JSON.parse(get("acracb_alx")||"{}")||{}}catch(_){}R.X={cur:o.cur!==0,far:o.far!==0,soc:o.soc!==0,act:o.act===1,vu:o.vu!==0}}catch(_){}
  /* 2.11.284: «V-UHF a tu alcance» también con la plataforma cerrada: el dispositivo calcula hasta dónde llega tu estación en 2 m y 70 cm
     (distancia a la que la probabilidad baja al 10 %, la misma regla que los avisos con la plataforma abierta) y el Worker solo compara distancias */
  try{if(R.X.vu&&typeof vhfProbD==="function"&&typeof vhfEIRPgain==="function"&&typeof TXP!=="undefined"&&TXP){const cb=typeof CMBANDS==="function"?CMBANDS():null,vu={};
    for(const b of [13,11,12,14,15]){if(cb&&!cb.has(b))continue;if(typeof BSEL!=="undefined"&&BSEL.size&&!BSEL.has(b))continue;if(vhfEIRPgain(b)<=-40)continue;
      let lo=1,hi=3000;for(let i=0;i<25;i++){const m=(lo+hi)/2;if(vhfProbD(m,b,false).p>=.1)lo=m;else hi=m}if(lo>5){vu[lab(b)]=Math.round(lo);R.b.push(lab(b))}}
    if(Object.keys(vu).length)R.vu=vu}}catch(_){}
  try{if(typeof TXP!=="undefined"&&TXP&&isFinite(TXP[0])&&isFinite(TXP[1]))R.loc=[Math.round(TXP[1]),Math.round(TXP[0])]}catch(_){}
  /* 2.13.62: los avisos, solo de spots oídos desde donde dice «Spots oídos desde» (vacío = todo el mundo) */
  try{R.hf=(window.ACRACB_HF&&ACRACB_HF())||""}catch(_){}
  try{const tk=new Set(),now=Date.now();for(const d of (L.dx||[])){if(d.end&&Date.parse(d.end)<now-864e5)continue;const st=String(d.start||"").replace(/-/g,"");
      for(const t of String(d.call||"").toUpperCase().split(/[\s,;]+/)){if(!(/\d/.test(t)&&/[A-Z]/.test(t)&&t.length<=12))continue;const c=t.replace(/[^A-Z0-9/]/g,"");
        const wk=typeof LOG!=="undefined"&&LOG&&LOG.calls?LOG.calls[c]:null;if(wk&&(!st||wk>=st))continue;tk.add(c)}}R.d=[...tk].slice(0,300)}catch(_){}
  try{const g=DXDg();for(const [p,v] of Object.entries(g.p))R.p[p]=+v}catch(_){}
  try{if(typeof LOG!=="undefined"&&LOG&&LOG.e){R.log=1;R.lm=LOG.m?1:0;
      for(const [dx,E] of Object.entries(LOG.e)){const anyC=Object.values(E).includes("C"),cb=[],cm=[];
        for(let b=0;b<=10;b++){const k=typeof BKEY!=="undefined"?BKEY[b]:b;if(E[k]==="C")cb.push(lab(b))}
        const M=LOG.m&&LOG.m[dx];if(M)for(const g of ["CW","PH","DG"])if(M[g]==="C")cm.push(g);
        R.E[dx]=[anyC?2:1,cb.join(","),cm.join(",")]}}}catch(_){}
  /* indicativos con excepción (su entidad no es la de su prefijo): solo los que cambian algo para los avisos, para no mandar miles */
  try{const g=DXDg(),pl=c=>{for(let n=Math.min(8,c.length);n>=1;n--){const v=g.p[c.slice(0,n)];if(v!=null)return +v}return null},
      sig=d=>d==null?"?":(d===13||d===281)?"k"+d:R.log?String((R.E[d]||[0])[0]):"0";
    for(const [c,v0] of Object.entries(g.x||{})){const v=+v0,pv=pl(c);if(pv===v)continue;if(sig(v)!==sig(pv))R.x[c]=v}}catch(_){}
  try{const H=JSON.parse(get("acracb_alhave")||"{}"),now=Date.now();for(const [k,t] of Object.entries(H)){if(!(t>now))continue;
      if(k.startsWith("C:"))R.h.push(k);else if(k.startsWith("E:")){const m=k.slice(2).split("|");const bi=typeof BKEY!=="undefined"?BKEY.indexOf(m[1]):-1;R.h.push("E:"+m[0]+"|"+(bi>=0?lab(bi):m[1])+"|"+m[2])}}}catch(_){}
  try{const v=get("acracb_almute");if(v)R.mute=v==="inf"?9e15:+v||0}catch(_){}
  return R}
window.ACRACB_reglas=()=>reglas();
async function swr(){try{return await Promise.race([navigator.serviceWorker.ready,new Promise(ok=>setTimeout(()=>ok(null),10000))])}catch(_){return null}}
async function saveId(id){try{const c=await caches.open("acracb-push");await c.put("/__pushid",new Response(id||""));await c.put("/__pushlang",new Response(window.ACRACB_LANG==="en"?"en":"es"))}catch(_){}}
let PMSG="",PBUSY=false;
/* 2.11.248: en el iPad y el iPhone, Safari solo deja suscribirse justo al tocar el botón: antes se esperaba al servidor
   (clave de avisos) y a veces se perdía ese permiso y fallaba. Ahora se pide el permiso de notificaciones lo primero, la clave
   se trae antes (al pintar el botón) y se guarda; y si el sistema borra la suscripción, se renueva sola al abrir la plataforma */
let VKEY="";try{VKEY=localStorage.getItem("acracb_pushk")||""}catch(_){}
async function vkey(){if(VKEY)return VKEY;const v=await api("/vapid");if(v.ok&&v.j&&v.j.k){VKEY=v.j.k;try{localStorage.setItem("acracb_pushk",VKEY)}catch(_){}}return VKEY}
async function pushOn(){if(PBUSY)return;PBUSY=true;
  let perm="default";try{perm=Notification.permission;if(perm!=="granted")perm=await Notification.requestPermission()}catch(_){}
  PMSG=T("Activando…","Turning on…");pushUI();
  try{if(perm==="denied")throw new Error(T("las notificaciones de la plataforma están bloqueadas en los ajustes del dispositivo (Ajustes › Notificaciones › ACRACB DX)","notifications for the platform are blocked in the device settings (Settings › Notifications › ACRACB DX)"));
    const reg=await swr();if(!reg||!reg.pushManager)throw new Error(T("el service worker no está listo","the service worker is not ready"));
    let sub=await reg.pushManager.getSubscription();if(!sub){const k=await vkey();if(!k)throw new Error(T("no se ha podido hablar con el servidor","could not reach the server"));sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b2u(k)})}
    const R=reglas(),r=await api("/suscribir",{sub:sub.toJSON(),reglas:R,prueba:1,lang:R.lang},20000);if(!r.ok||!r.j||!r.j.id)throw new Error((r.j&&r.j.status)||("HTTP "+r.status));
    put(KP,r.j.id);put(KPH,hash(JSON.stringify(R)));put(KPT,String(Date.now()));put("acracb_push_ep",sub.endpoint||"");await saveId(r.j.id);PMSG=T("Activado. Te llegará un aviso de prueba en unos segundos.","On. A test notification will arrive in a few seconds.")+(r.j.push?" ("+stTxt(await svcName(),r.j.push)+")":"");PDT=0}
  catch(e){PMSG=T("No se ha podido activar: ","Could not turn it on: ")+String(e&&e.message||e)}PBUSY=false;pushUI()}
async function pushOff(){const id=get(KP);del(KP);del(KPH);del(KPT);del("acracb_push_ep");try{const reg=await swr();const s=reg&&reg.pushManager&&await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(_){}
  try{if(id)await api("/baja",{id})}catch(_){}await saveId("");PMSG=T("Desactivado en este dispositivo.","Turned off on this device.");pushUI()}
async function pushRefresh(){const id=get(KP);if(!id)return;const R=reglas(),h=hash(JSON.stringify(R));
  try{const reg=await swr();let s=reg&&reg.pushManager&&await reg.pushManager.getSubscription();
    /* 2.11.248: el iPhone y el iPad a veces borran la suscripción (al actualizar el sistema o la app): se renueva sola si el
       permiso sigue concedido; si no se puede, se avisa en DX › Avisos en vez de quedarse «activado» sin llegar nada */
    if(!s&&reg&&reg.pushManager){try{if(Notification.permission==="granted"){const k=await vkey();if(k)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b2u(k)})}}catch(_){s=null}
      if(!s){del(KP);del(KPH);del(KPT);PMSG=T("El dispositivo ha anulado los avisos con la plataforma cerrada: vuelve a activarlos.","The device cancelled the alerts with the platform closed: turn them on again.");PSIG="";pushUI();return}
      put(KPH,"")}
    const ep=s.endpoint||"";if(ep===get("acracb_push_ep")&&h===get(KPH)&&Date.now()-(+get(KPT)||0)<7*864e5)return;
    const r=await api("/suscribir",{sub:s.toJSON(),reglas:R},20000);if(r.ok&&r.j&&r.j.id){put(KP,r.j.id);put(KPH,h);put(KPT,String(Date.now()));put("acracb_push_ep",ep);saveId(r.j.id)}}catch(_){}}
let PSIG="",PDIAG="",PDT=0,PDBUSY=false;
/* 2.11.241: estado de los avisos con la plataforma cerrada, tal como lo ve el servidor */
const SVC=h=>/apple/.test(h)?"Apple":/google|fcm/.test(h)?"Google":/mozilla/.test(h)?"Mozilla":/windows/.test(h)?"Microsoft":h;
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?T("ahora","now"):m<60?T(`hace ${m} min`,`${m} min ago`):m<1440?T(`hace ${Math.round(m/60)} h`,`${Math.round(m/60)} h ago`):T(`hace ${Math.round(m/1440)} días`,`${Math.round(m/1440)} days ago`)};
const stTxt=(svc,o)=>!o?"":o.st>=200&&o.st<300?T(`${svc} lo aceptó (${o.st})`,`${svc} accepted it (${o.st})`):o.st?T(`${svc} lo rechazó: ${o.st}${o.txt?" "+o.txt:""}`,`${svc} rejected it: ${o.st}${o.txt?" "+o.txt:""}`):T(`no se pudo enviar${o.txt?": "+o.txt:""}`,`could not be sent${o.txt?": "+o.txt:""}`);
async function svcName(){try{const reg=await swr();const s=reg&&await reg.pushManager.getSubscription();return s?SVC(new URL(s.endpoint).hostname):T("el servicio de avisos","the notification service")}catch(_){return T("el servicio de avisos","the notification service")}}
async function pushDiag(force){const id=get(KP);if(!id||PDBUSY)return;if(!force&&Date.now()-PDT<60000)return;PDBUSY=true;PDT=Date.now();
  try{const r=await api("/aviso?id="+encodeURIComponent(id));const j=r.j||{},svc=await svcName(),L2=[];
    if(!r.ok){PDIAG=T("No se ha podido consultar el estado (","Could not check the status (")+r.status+").";return}
    if(j.existe===false){PDIAG=T("El servidor no tiene este dispositivo dado de alta. Desactívalo y vuelve a activarlo.","The server does not have this device signed up. Turn it off and on again.");return}
    if(j.existe===undefined){PDIAG=T("El servidor tiene una versión antigua del Worker: pega la última.","The server runs an old Worker version: paste the latest one.");return}
    if(j.ult)L2.push(T("Último aviso: ","Last alert: ")+ago(j.ult.at)+" · "+stTxt(svc,j.ult));else L2.push(T("Todavía no se ha enviado ningún aviso a este dispositivo.","No alert has been sent to this device yet."));
    const g=j.diag;if(!g)L2.push(T("El servidor aún no ha hecho ningún repaso: comprueba en Cloudflare el disparador de cada 2 minutos.","The server has not checked yet: check the every-2-minutes trigger in Cloudflare."));
    else if(Date.now()-g.at>10*6e4)L2.push(T("El último repaso del servidor fue ","The server last checked ")+ago(g.at)+T(": el disparador de cada 2 minutos no está funcionando.",": the every-2-minutes trigger is not working."));
    else L2.push(T("Repaso del servidor: ","Server check: ")+ago(g.at)+" · "+(g.err?g.err:T(`${g.spots} spots de los últimos 5 min`,`${g.spots} spots from the last 5 min`)));
    const R=j.reglas;if(R){const X=R.X||{},xs=[X.cur&&T("indicativos curiosos","unusual calls"),X.far&&T("DX lejano","far DX"),X.soc&&T("socios de ACRACB","ACRACB members"),X.act&&T("activaciones","activations")].filter(Boolean);
      L2.push(T("Te avisa de: ","Alerts you about: ")+[R.log?T("entidades, bandas y modos que te faltan","entities, bands and modes you need"):T("entidades nuevas (sin log cargado, no sabe cuáles tienes)","new entities (with no log loaded, it does not know which you have)"),R.d?T(`${R.d} DXpediciones`,`${R.d} DXpeditions`):"",...xs].filter(Boolean).join(", ")+T(` · ${R.b||"todas las"} bandas · ${R.m.length?R.m.join("/"):"todos los modos"}`,` · ${R.b||"all"} bands · ${R.m.length?R.m.join("/"):"all modes"}`))}
    PDIAG=L2.join("<br>")}catch(e){PDIAG=T("No se ha podido consultar el estado.","Could not check the status.")}finally{PDBUSY=false;PSIG="";try{pushUI()}catch(_){}}}
async function pushTest(){const reg=await swr();const sub=reg&&await reg.pushManager.getSubscription();if(!sub){PMSG=T("Este dispositivo ya no tiene la suscripción: desactiva y vuelve a activar.","This device no longer has the subscription: turn it off and on again.");PSIG="";pushUI();return}
  PMSG=T("Enviando aviso de prueba…","Sending a test alert…");PSIG="";pushUI();
  try{const R=reglas(),r=await api("/suscribir",{sub:sub.toJSON(),reglas:R,prueba:1,lang:R.lang},20000);const svc=await svcName();
    PMSG=r.j&&r.j.push?T("Aviso de prueba enviado: ","Test alert sent: ")+stTxt(svc,r.j.push)+(r.j.push.st>=200&&r.j.push.st<300?T(". Si no te llega, el bloqueo está en el dispositivo (permisos de notificaciones o modo Concentración).",". If it does not arrive, the block is on the device (notification permissions or Focus mode)."):"."):T("Respuesta del servidor: ","Server response: ")+(r.status||"?")}
  catch(e){PMSG=T("No se ha podido enviar: ","Could not send: ")+String(e&&e.message||e)}PSIG="";pushDiag(true)}
function pushUI(){const nw=$("notifw");let w=$("pushw");if(!nw){if(w)w.remove();return}
  const on=!!(window.ACRACB_notifOn&&ACRACB_notifOn());if(!on||!canPush()){if(w)w.remove();return}
  const act=!!get(KP),sig=act+"|"+PMSG+"|"+PBUSY+"|"+PDIAG+"|"+window.ACRACB_LANG;if(act)pushDiag(false);if(!act&&!VKEY)vkey().catch(()=>{});
  if(w&&w.previousElementSibling===nw&&sig===PSIG)return;PSIG=sig;
  if(!w||w.previousElementSibling!==nw){if(w)w.remove();w=document.createElement("div");w.id="pushw";w.className="pushw";nw.insertAdjacentElement("afterend",w)}
  w.innerHTML=`<button type="button" class="btn" id="pushb" aria-pressed="${act}"${PBUSY?" disabled":""}>${act?T("Avisos con la plataforma cerrada: activados","Alerts with the platform closed: on"):T("Avisarme también con la plataforma cerrada","Also alert me with the platform closed")}</button>
<span class="note">${T("Con los mismos criterios que los avisos de la plataforma abierta: lo que te falta (con tu log cargado), DXpediciones y lo que elijas en «Avisar también de», en tus bandas y tu modo. Llegan como cualquier notificación del sistema. En el iPhone y el iPad, solo desde el icono de la pantalla de inicio. Al activarlo, el servidor del club guarda la dirección de avisos que da tu navegador (de Apple, Google, Mozilla o Microsoft), tus bandas, tu modo, tus interruptores de «Avisar también de», tu zona aproximada (un cuadro de 1°), el alcance estimado de tu estación en 2 m y 70 cm si tienes encendido «V-UHF a tu alcance» y el estado de cada entidad de tu log (nueva, trabajada o confirmada, y en qué bandas y modos); nunca el log ni tu indicativo. Se borra al desactivarlo, o sola tras 60 días sin abrir la plataforma.","With the same criteria as alerts with the platform open: what you need (with your log loaded), DXpeditions and whatever you choose in “Also alert me to”, in your bands and mode. They arrive like any system notification. On iPhone and iPad, only from the Home Screen icon. When you turn it on, the club’s server keeps the notification address your browser provides (from Apple, Google, Mozilla or Microsoft), your bands, your mode, your “Also alert me to” switches, your approximate area (a 1° square), your station’s estimated reach on 2 m and 70 cm if «V-UHF in reach» is on, and the status of each entity in your log (new, worked or confirmed, and on which bands and modes); never the log or your callsign. It is erased when you turn it off, or automatically after 60 days without opening the platform.")}</span>${PMSG?`<p class="note">${PMSG}</p>`:""}${act?`<p class="note pushst">${PDIAG||T("Consultando el estado…","Checking the status…")}</p><button type="button" class="btn" id="pusht">${T("Enviar un aviso de prueba","Send a test alert")}</button>`:""}`;
  $("pushb").onclick=()=>{PMSG="";PDIAG="";if(get(KP))pushOff();else pushOn()};const pt=$("pusht");if(pt)pt.onclick=()=>{pushTest()}}
/* ===================== arranque ===================== */
async function start(){
  const c=get(KS);if(c){const r=await pullSettings(c,false);if(r==="changed"){location.reload();return}
    if(r==="none"){del(KS);del(KST);del(KSH)}else if(Date.now()-(+get(KST)||0)>90*864e5)pushSettings(true)}
  setInterval(()=>{pushSettings(false)},60000);
  /* 2.11.247: cada 5 s y solo con la plataforma a la vista (antes cada 3 s siempre) */
  setInterval(()=>{if(document.hidden)return;try{syncUI()}catch(_){}try{pushUI()}catch(_){}},5000);
  setTimeout(pushRefresh,8000);setInterval(pushRefresh,10*60000);
  /* 2.11.243: al tocar un interruptor de avisos o «Ya la tengo», el servidor se entera enseguida */
  document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-alx],[data-alhave],[data-alundo]"))setTimeout(pushRefresh,1500)},true);
  try{syncUI()}catch(_){}try{pushUI()}catch(_){}}
window.ACRACB_sync={pushSettings,pullSettings,reglas,pushUI,syncUI};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(start,1500));else setTimeout(start,1500);
})();
