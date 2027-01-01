/* ---- ACRACB 2.11.39: anunciar un spot en el clúster interno de la plataforma ----
   Según el documento del proyecto: el spot se publica en el clúster interno (el intermediario del club en Cloudflare lo
   guarda una hora) y lo ven todos los socios en unos segundos, sin recargar. La difusión a clústeres externos es aparte,
   nunca retrasa la publicación interna y solo va a los nodos que admiten spots sin registro (SpottedHam, WA9PIE y EA7JXH).
   Nada se envía sin que lo confirmes; tu spot lo puedes retirar desde este mismo dispositivo. */
(function(){
"use strict";
const T=(a,b)=>window.ACRACB_LANG==="en"?b:a,$=id=>document.getElementById(id);
const RELAY="https://acracb-dx.ea5jnf.workers.dev",WEB="https://www.dxsummit.fi/";
const KCALL="acracb_mycall",KLAST="acracb_spotlast",KMINE="acracb_myspots2";
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* 2.11.202: también sin cifras (NEPM, especiales), igual que el Worker 10.1. 2.11.185: cualquier indicativo real (prefijo de otro país, sufijos /P /M /MM /QRP /KH6, dos sufijos, especiales largos, que empiecen por número). Igual que el Worker 9.3 */
const CALL={test:s=>{s=String(s||"");if(s.length<3||s.length>24||!/^[A-Z0-9]{1,16}(\/[A-Z0-9]{1,16}){0,2}$/.test(s))return false;return s.split("/").some(p=>p.length>=3&&/[A-Z]/.test(p))}};
/* 2.11.202: reserva en Google (Apps Script) por si la red bloquea Cloudflare (bloqueos de LaLiga): reenvía al mismo Worker */
const GAS="https://script.google.com/macros/s/AKfycbyox87BolYicTOtGqcCwosCzWEhGtMrbCIRHWpDUl-ZwXDo9GIzkXd_7IPwTEdtDXwE/exec";let GASP=0;
function gas(p,b,ms){return new Promise((ok,ko)=>{const ac=window.AbortController?new AbortController():null;const tm=setTimeout(()=>{try{ac&&ac.abort()}catch(_){}ko(new Error("timeout"))},ms||20000);
  const o=b==null?{method:"GET"}:{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({p,b})};
  fetch(b==null?GAS+"?p="+encodeURIComponent(p):GAS,Object.assign(o,{redirect:"follow",cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:ac?ac.signal:undefined}))
    .then(q=>q.json()).then(j=>{clearTimeout(tm);const st=+(j&&j.s)||502;ok({status:st,ok:st>=200&&st<300,t:typeof(j&&j.b)==="string"?j.b:""})}).catch(e=>{clearTimeout(tm);ko(e)})})}
window.ACRACB_gas=gas;/* Google contesta desde aquí tras redirigir; se nombra para que entre en la lista de sitios permitidos */window.ACRACB_GASU="https://script.googleusercontent.com";const gasFirst=()=>Date.now()<GASP;
const get=k=>{try{return localStorage.getItem(k)||""}catch(_){return ""}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const base=c=>String(c||"").toUpperCase().split("/").sort((a,b)=>b.length-a.length)[0];
const ICON=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a3 3 0 0 1 0 6"/><path d="M19 6a7 7 0 0 1 0 12"/></svg>`;
window.ACRACB_spotIcon=ICON;
/* 2.12.6: también «7.150.5» (MHz.kHz.décima), además de 7150.5, 7150,5 y 7.1505 */
/* 2.13.58: hasta SHF. «10368.2» se lee como MHz si en kHz no cae en ninguna banda (en kHz sería 10,368 MHz) */
const inBK=k=>BRK.some(r=>k>=r[1]&&k<=r[2]);
function khz(v){const k0=window.ACRACB_fParse?ACRACB_fParse(v):(()=>{const n=parseFloat(String(v||"").trim().replace(",","."));return n<1000?n*1000:n})();if(!isFinite(k0)||k0<=0)return null;let k=k0;if(!inBK(k)&&inBK(k*1000))k*=1000;return k>=1800&&k<=250000000?Math.round(k*10)/10:null}
/* 2.13.55: modo del spot. Los clústeres no tienen un campo de modo: va al principio del comentario («FT8 -12dB»), que es de donde
   lo leen el intermediario y los demás clústeres. Si el comentario ya lo dice, no se repite; entre los dos, 30 caracteres */
const SPM=["CW","SSB","FT8","FT4","FT2","RTTY","AM","FM","PSK31","JT65","MSK144","Q65","SSTV","DV"];
const mOf=t=>{const m=String(t||"").toUpperCase().match(/\b(CW|SSB|USB|LSB|AM|FM|FT8|FT4|FT2|RTTY|PSK31|PSK|JT65|MSK144|Q65|SSTV|DV)\b/);return m?(m[1]==="USB"||m[1]==="LSB"?"SSB":m[1]==="PSK"?"PSK31":m[1]):""};
const spMode=()=>{const e=$("spm");return e?e.value:""};
const infoOf=()=>{const c=$("spi").value.trim(),m=spMode();return ((m&&mOf(c)!==m?m+" ":"")+c).slice(0,30).trim()};
const spLim=()=>{const m=spMode(),i=$("spi");if(!i)return;const n=m&&mOf(i.value)!==m?30-m.length-1:30;i.maxLength=n;if(i.value.length>n)i.value=i.value.slice(0,n)};
function check(){const de=$("spde").value.trim().toUpperCase(),dx=$("spdx").value.trim().toUpperCase(),f=khz($("spf").value),info=infoOf();
  if(!CALL.test(de))return {err:T("Revisa tu indicativo.","Check your callsign."),el:"spde"};
  if(!CALL.test(dx))return {err:T("Revisa el indicativo del DX.","Check the DX callsign."),el:"spdx"};
  if(base(dx)===base(de))return {err:T("No se puede anunciar uno mismo.","You cannot spot yourself."),el:"spdx"};
  if(f==null)return {err:T("Revisa la frecuencia (por ejemplo 7150.5, 7.150.5 o 14025).","Check the frequency (for example 7150.5, 7.150.5 or 14025)."),el:"spf"};
  try{const L=JSON.parse(get(KLAST)||"null");if(L&&L.dx===dx&&Math.abs(L.f-f)<1&&Date.now()-L.at<6e5)return {err:T("Ya anunciaste este spot hace menos de 10 minutos.","You posted this spot less than 10 minutes ago."),el:"spdx"}}catch(_){}
  return {de,dx,f,info:info.slice(0,30)}}
function msg(h,c){const m=$("spmsg");m.className="spmsg"+(c?" "+c:"");m.innerHTML=h;m.hidden=!h}
const manual=s=>T(`Si quieres, puedes anunciarlo tú mismo en <a href="${WEB}" target="_blank" rel="noopener noreferrer" data-ext>DX Summit</a>: tu indicativo <b>${esc(s.de)}</b>, DX <b>${esc(s.dx)}</b>, <b>${s.f.toFixed(1)}</b> kHz${s.info?`, «${esc(s.info)}»`:""}.`,`If you like, you can post it yourself on <a href="${WEB}" target="_blank" rel="noopener noreferrer" data-ext>DX Summit</a>: your call <b>${esc(s.de)}</b>, DX <b>${esc(s.dx)}</b>, <b>${s.f.toFixed(1)}</b> kHz${s.info?`, “${esc(s.info)}”`:""}.`);

/* ---- spots de los socios: llegan del intermediario cada 15 s (con la página a la vista) y entran en el clúster de la
   plataforma marcados como «comunicados por un socio»; los tuyos salen al momento en tu dispositivo ---- */
const BRK=[[0,1800,2000],[1,3500,4000],[8,5250,5450],[2,7000,7300],[9,10100,10150],[3,14000,14350],[4,18068,18168],[5,21000,21450],[6,24890,24990],[7,28000,29700],[10,50000,54000],[13,69900,71500],[11,144000,146000],[12,430000,440000],[14,1240000,1300000],[15,2300000,2450000],[15,5725000,5850000],[15,10000000,10500000],[15,24000000,24250000],[15,47000000,47200000],[15,76000000,81000000],[15,134000000,141000000],[15,241000000,250000000]];
try{localStorage.removeItem("acracb_sociocod")}catch(_){}
let MYI={t:0,s:new Set()};function myIds(){if(Date.now()-MYI.t>1000)MYI={t:Date.now(),s:new Set(mineAll().map(x=>x.id).filter(Boolean))};return MYI.s}
function mineAll(){try{return (JSON.parse(get(KMINE)||"[]")||[]).filter(x=>Date.now()-x.ts<36e5)}catch(_){return []}}
const saveMine=a=>put(KMINE,JSON.stringify(a.slice(-20)));
/* 2.11.227: historial de tus spots (30 días, en este dispositivo): DX, frecuencia, hora y cómo quedó en cada clúster */
const KHIST="acracb_spothist";
function histAll(){try{const a=JSON.parse(get(KHIST)||"[]");return Array.isArray(a)?a.filter(x=>x&&Date.now()-x.ts<30*864e5):[]}catch(_){return []}}
function histPut(m,ch){if(!m||!m.id)return;const a=histAll();let h=a.find(x=>x.id===m.id);if(!h){h={id:m.id,dx:m.dx,f:m.f,ts:m.ts||Date.now(),estado:{}};a.push(h)}Object.assign(h,ch||{});put(KHIST,JSON.stringify(a.slice(-200)))}
/* 2.13.17: el historial se queda abierto o cerrado como lo dejes. Antes, al refrescarse la lista cada pocos segundos, se volvía a
   dibujar cerrado: se abría y al momento se cerraba solo */
let HOPEN=false;document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains("sphist"))HOPEN=d.open},true);
/* la lista solo se vuelve a dibujar si ha cambiado algo */
function HTML(el){if(el.__h!==el.__nh){el.__h=el.__nh;el.innerHTML=el.__nh}}
function histHTML(){const a=histAll();if(!a.length)return "";const loc=window.ACRACB_LANG==="en"?"en-GB":"es-ES";
  const rows=a.slice().reverse().map(h=>{const d=new Date(h.ts),dd=d.toLocaleDateString(loc,{day:"2-digit",month:"2-digit",timeZone:"UTC"})+" "+d.toISOString().slice(11,16)+" UTC";
    const ext=Object.entries(h.estado||{}).filter(([k,v])=>v!=="deshabilitado").map(([k,v])=>`${esc(k)}: ${estTxt(v)}`).join(" · ");
    return `<div class="sphr"><span class="sphd">${dd}</span><b>${esc(h.dx)}</b> <span class="sphf">${(+h.f).toFixed(1)} kHz</span>${h.ret?` <span class="xtag sphx">${T("Retirado","Removed")}</span>`:""}${ext?`<small class="spno">${ext}</small>`:""}</div>`}).join("");
  return `<details class="sphist"${HOPEN?" open":""}><summary>${T("Historial de los últimos 30 días","History, last 30 days")} <b>${a.length}</b></summary><div class="sphl">${rows}</div><p class="note">${T("Solo en este dispositivo.","On this device only.")}</p></details>`}
/* 2.11.198: estados en lenguaje llano y sin el texto técnico del nodo. «enviado» = el nodo lo recibió pero no lo devolvió
   (casi siempre está publicado); los fallos pasajeros (nodo saturado, sin respuesta) los reintenta el Worker 10 solo */
const ESTX={pendiente:["enviándose","sending"],enviado:["enviado","sent"],aceptado:["aceptado","accepted"]};
const estTxt=v=>{v=String(v||"");if(/^enviado/.test(v))return T(ESTX.enviado[0],ESTX.enviado[1]);
  if(/^error/.test(v))return /no respondi|no pidi|no dej|saturado|a tiempo/i.test(v)?T("no disponible ahora, se reintenta solo","unavailable now, retried automatically"):T("no lo admite","not accepted")+" ("+esc(v.replace(/^error:?\s*/,"").slice(0,40))+")";
  const t=ESTX[v];return t?T(t[0],t[1]):esc(v)};
function mkSpot(m){try{const b=(BRK.find(r=>m.f>=r[1]&&m.f<=r[2])||[])[0];if(b==null)return null;const dx=window.ACRACB_areaPos?ACRACB_areaPos(m.dx):null;if(!dx)return null;
  const e=(typeof callEnt==="function")?callEnt(m.dx):null,d=new Date(m.ts);let from=[0,0];try{if(typeof TXP!=="undefined"&&TXP)from=TXP}catch(_){}
  const md=m.modo||(/\bCW\b/i.test(m.info)?"CW":/FT8/i.test(m.info)?"FT8":/FT4/i.test(m.info)?"FT4":/\bFT2\b/i.test(m.info)?"FT2":/RTTY/i.test(m.info)?"RTTY":"");
  return {call:m.dx,f:String(+(m.f/1000).toFixed(4)),band:b,mode:md,t:d.toISOString().slice(11,16),utc:d.toISOString(),
    by:[m.de],from:[from],dx,dxcc:e&&e.dxcc||null,kind:e&&+e.dxcc===281?"near":"dx",c:m.info||"",nw:true,ns:1,src:["ACRACB"],sid:m.id||null,dxp:false,mine:!!m.clave}}catch(_){return null}}
let REC=[],recOK=false,recOff=false;
async function recW(){if(gasFirst())throw new Error("gas");const r=await fetch(RELAY+"/recientes",{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});return {status:r.status,ok:r.ok,t:await r.text()}}
async function pullRec(){if(recOff||document.hidden)return;try{let r;try{r=await recW()}catch(_){r=await gas("/recientes",null,15000);if(r.ok&&!gasFirst())GASP=Date.now()+6e5}
  if(r.status===404||r.status===405){recOff=true;return}if(!r.ok)return;const j=JSON.parse(r.t);if(!Array.isArray(j))return;
  REC=j.filter(x=>x&&typeof x.dx==="string"&&isFinite(+x.f)&&isFinite(+x.ts)&&Date.now()-x.ts<36e5).map(x=>({id:/^[0-9a-f-]{36}$/.test(x.id||"")?x.id:null,de:String(x.de||"").slice(0,20),dx:x.dx.slice(0,20),f:+x.f,info:String(x.info||"").slice(0,30),modo:typeof x.modo==="string"?x.modo.slice(0,8):"",ts:+x.ts,estado:x.estado&&typeof x.estado==="object"?x.estado:{}}));
  recOK=true;putMine();showMine()}catch(_){}}
function putMine(){if(document.hidden)return;try{if(typeof L==="undefined"||!L||!Array.isArray(L.spots))return;const k=x=>String(x.call).toUpperCase()+"|"+Math.round(parseFloat(x.f)*500);
  const mine=mineAll(),ids=new Set(REC.map(x=>x.id).concat(mine.map(x=>x.id)).filter(Boolean));let ch=0;
  /* los spots de socios que ya no están (retirados o caducados) salen también del clúster de la plataforma */
  if(recOK){L.spots.forEach(x=>{if(x.soc2&&x.sid&&!ids.has(x.sid)){x.src=(x.src||[]).filter(z=>z!=="ACRACB");delete x.sid;delete x.mine;delete x.soc2;ch++}});const n0=L.spots.length;L.spots=L.spots.filter(x=>!(x.src&&x.src.includes("ACRACB")&&x.sid&&!ids.has(x.sid)));ch+=n0-L.spots.length}
  /* 2.11.277: si la misma estación ya llegó de otro clúster (los nodos externos devuelven el spot del socio), se marca como de socio en vez de quedarse fuera: antes «Spots de socios» salía vacío */
  const have=new Map(L.spots.map(x=>[k(x),x]));for(const m of REC.concat(mine.filter(x=>!REC.some(r=>r.id===x.id)))){const sp=mkSpot(m);if(!sp)continue;const ex=have.get(k(sp));
    if(!ex){L.spots.unshift(sp);have.set(k(sp),sp);ch++;continue}
    if(!(Array.isArray(ex.src)&&ex.src.includes("ACRACB"))){ex.src=["ACRACB"].concat(Array.isArray(ex.src)?ex.src:ex.src?[ex.src]:[]).slice(0,4);ex.sid=sp.sid;ex.mine=sp.mine;ex.soc2=1;const by=new Set([].concat(sp.by,ex.by||[]).filter(Boolean));ex.by=[...by].slice(0,6);if(!ex.mode&&sp.mode)ex.mode=sp.mode;ch++}}
  if(ch){try{CACHE.clear()}catch(_){}try{refresh()}catch(_){}}}catch(_){}}
/* 2.11.44: cada 15 s mientras se usa la plataforma; si pasan 5 minutos sin tocar nada, cada 2 minutos; con la página oculta,
   nada. Así el intermediario no pasa del límite diario del plan gratuito de Cloudflare aunque muchos socios la dejen abierta */
let ACTV=Date.now(),LASTP=0;["pointerdown","keydown","wheel","touchstart","scroll"].forEach(ev=>addEventListener(ev,()=>{const idle=Date.now()-ACTV>3e5;ACTV=Date.now();if(idle)pullRec()},{passive:true}));
/* 2.11.136: cada 30 s con la plataforma en uso (antes 15 s) y cada 2 min si no se toca: la mitad de peticiones al Worker */
/* 2.11.247: en móviles y tabletas, cada minuto con la plataforma en uso y cada 3 min si no se toca (antes 30 s y 2 min),
   y además justo después de cada actualización automática, cuando la radio del móvil ya está despierta: menos batería */
const LOWP=()=>{try{return !!(window.ACRACB_lowPower&&ACRACB_lowPower())}catch(_){return false}};
addEventListener("acracb-upd",()=>{if(!document.hidden&&LOWP()&&Date.now()-LASTP>2e4){LASTP=Date.now();pullRec()}});
function tickRec(){if(document.hidden)return;const lp=LOWP(),gap=Date.now()-ACTV>3e5?(lp?18e4:12e4):(lp?6e4:3e4);if(Date.now()-LASTP>=gap-500){LASTP=Date.now();pullRec()}}
setInterval(putMine,15000);setTimeout(putMine,4000);setInterval(tickRec,15000);setTimeout(()=>{LASTP=Date.now();pullRec()},3000);document.addEventListener("visibilitychange",()=>{if(!document.hidden){LASTP=Date.now();pullRec()}});
/* etiqueta «Socio» en las tarjetas y filas del clúster: un spot comunicado por un socio no es una predicción ni una
   observación automática de la red */
(function tag(){const f=window.ACRACB_tags;if(typeof f!=="function"||f.__socio){setTimeout(tag,300);return}
  /* 2.11.157: en tus propios spots, botón «Retirar» en la misma tarjeta o fila del clúster */
  const w=function(s,inline){const t=f.apply(this,arguments)||"";if(!(s&&s.src&&s.src.includes("ACRACB")))return t;
    const mio=s.sid&&myIds().has(s.sid)?`<span class="xtag xret" role="button" tabindex="0" data-ret="${esc(s.sid)}" title="${T("Quitar este spot tuyo del clúster de la plataforma","Remove this spot of yours from the platform cluster")}">${T("Retirar","Remove")}</span>`:"";
    return `<span class="xtag xsoc" title="${T("Comunicado por un socio desde la plataforma","Reported by a member from the platform")}">${T("Socio","Member")}</span>`+mio+t};w.__socio=1;window.ACRACB_tags=w})();

/* tus spots de la última hora, con su estado y el botón para retirarlos */
/* 2.11.156: «Tus spots» en un desplegable arriba, junto a los indicativos, y con un botón «Mis spots» en la pestaña DX */
function showMine(){const box=$("spmine"),ls=$("spminel");try{mbtn()}catch(_){}if(!box||!ls)return;const a=mineAll();
  /* 2.11.158: siempre a la vista, también sin spots, para que se sepa dónde se retiran */
  box.hidden=false;{const hn=histAll().length;$("spmines").innerHTML=`${T("Tus spots de la última hora","Your spots from the last hour")} <b>${a.length}</b>${hn?`<span class="sphn"> · ${T("historial","history")} ${hn}</span>`:""}`}
  if(!a.length){ls.__nh=`<p class="note spmn">${T("No has anunciado ningún spot en la última hora desde este dispositivo. Los que anuncies saldrán aquí, con «Retirar» para quitarlos del clúster de la plataforma.","You have not posted any spot in the last hour from this device. The ones you post will show here, with «Remove» to take them off the platform cluster.")}</p>`+histHTML();HTML(ls);return}
  ls.__nh=`<p class="note spmn">${T("«Retirar» lo quita del clúster de la plataforma al momento. En los clústeres externos (SpottedHam, WA9PIE, EA7JXH) no se puede borrar un spot ya difundido: si estaba mal, anuncia el correcto.","«Remove» takes it off the platform cluster at once. On external clusters (SpottedHam, WA9PIE, EA7JXH) a spot already sent cannot be deleted: if it was wrong, post the correct one.")}</p>`+a.slice().reverse().map(m=>{const r=REC.find(x=>x.id===m.id),est=(r&&r.estado)||m.estado||{};if(r&&r.estado)histPut(m,{estado:r.estado});
    const ext=Object.entries(est).filter(([k,v])=>v!=="deshabilitado").map(([k,v])=>`${esc(k)}: ${estTxt(v)}`).join(" · ");
    return `<div class="spmi"><span><b>${esc(m.dx)}</b> ${(m.f).toFixed(1)} kHz · ${new Date(m.ts).toISOString().slice(11,16)} UTC${ext?`<small class="spno">${T("Otros clústeres: ","Other clusters: ")}${ext}</small>`:""}</span><button type="button" class="btn spret" data-ret="${esc(m.id)}">${T("Retirar","Remove")}</button></div>`}).join("")+histHTML();HTML(ls)}
async function retirar(id){const a=mineAll(),m=a.find(x=>x.id===id);if(!m)return;
  try{const rb=JSON.stringify({id,clave:m.clave});let r;try{if(gasFirst())throw 0;r=await fetch(RELAY+"/retirar",{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:rb,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"})}catch(_){r=await gas("/retirar",rb)}
    if(!r.ok){msg(T("No se ha podido retirar. Vuelve a intentarlo en un momento.","It could not be removed. Try again in a moment."),"warn");return}}catch(_){msg(T("Sin conexión: no se ha podido retirar.","No connection: it could not be removed."),"warn");return}
  histPut(m,{ret:1});saveMine(a.filter(x=>x.id!==id));MYI.t=0;REC=REC.filter(x=>x.id!==id);recOK=true;putMine();showMine();msg(T(`Retirado: <b>${esc(m.dx)}</b> ya no sale en el clúster de la plataforma.`,`Removed: <b>${esc(m.dx)}</b> no longer shows on the platform cluster.`),"ok")}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-ret]");if(b){e.preventDefault();e.stopPropagation();
  /* desde el clúster se pide confirmación (en la ventana ya está a la vista lo que se retira) */
  if(!b.closest(".spdlg")){const m=mineAll().find(x=>x.id===b.dataset.ret);if(!m||!confirm(T(`¿Retirar tu spot de ${m.dx} en ${(+m.f).toFixed(1)} kHz del clúster de la plataforma?`,`Remove your spot of ${m.dx} on ${(+m.f).toFixed(1)} kHz from the platform cluster?`)))return}
  retirar(b.dataset.ret)}},true);
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("span[data-ret]")){e.preventDefault();e.target.click()}},true);

async function send(s){const b=$("spgo");b.disabled=true;msg(T("Publicando…","Posting…"));if(!get("acracb_mycallset"))put(KCALL,s.de);
  let r=null,j=null;
  /* 2.11.200: tres caminos distintos, por si un navegador (Firefox/Zen en Linux) o la red retienen uno: 1) fetch, 2) XMLHttpRequest,
     3) sendBeacon y comprobación en el clúster de la plataforma. Cada intento tiene su tiempo máximo y se dice en pantalla
     cuál va; el Worker no admite el mismo spot dos veces, así que repetir no duplica nada */
  let why="";const body=JSON.stringify({de_call:s.de,dx_call:s.dx,frequency:s.f.toFixed(1),info:s.info});
  const viaFetch=()=>new Promise((ok,ko)=>{const ac=window.AbortController?new AbortController():null;const tm=setTimeout(()=>{try{ac&&ac.abort()}catch(_){}ko(new Error("timeout"))},9000);
    fetch(RELAY+"/spot",{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body,cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:ac?ac.signal:undefined})
      .then(q=>q.text().then(t=>{clearTimeout(tm);ok({status:q.status,ok:q.ok,t})})).catch(e=>{clearTimeout(tm);ko(e)})});
  const viaXHR=()=>new Promise((ok,ko)=>{try{const x=new XMLHttpRequest();x.open("POST",RELAY+"/spot",true);x.timeout=9000;x.setRequestHeader("Content-Type","text/plain;charset=UTF-8");
    x.onload=()=>ok({status:x.status,ok:x.status>=200&&x.status<300,t:x.responseText});x.onerror=()=>ko(new Error("red"));x.ontimeout=()=>ko(new Error("timeout"));x.send(body)}catch(e){ko(e)}});
  const viaBeacon=async()=>{if(!navigator.sendBeacon||!navigator.sendBeacon(RELAY+"/spot",new Blob([body],{type:"text/plain;charset=UTF-8"})))throw new Error("beacon");
    for(let i=0;i<6;i++){await new Promise(z=>setTimeout(z,2500));try{await pullRec()}catch(_){}const m=(REC||[]).find(x=>x.dx===s.dx&&Math.abs(x.f-s.f)<=1&&x.de===s.de&&Date.now()-x.ts<120000);
      if(m)return {status:200,ok:true,t:JSON.stringify({status:"ok",spot:Object.assign({},m,{estado:m.estado||{}}),clave:null})}}throw new Error("sin confirmar")};
  const viaGAS=async()=>{const q=await gas("/spot",body,24000);if(q.status===502)throw new Error("reserva");GASP=Date.now()+6e5;return q};
  const vias=(gasFirst()?[viaGAS,viaFetch,viaXHR,viaBeacon]:[viaFetch,viaGAS,viaXHR,viaBeacon]).map((f,i)=>[f,i?[""," (2.º intento)"," (3.er intento)"," (4.º intento)"][i]:""]);
  for(const [fn,et] of vias){if(r)break;if(et)msg(T("Publicando…","Posting…")+T(et,et.replace("2.º","2nd").replace("3.er","3rd").replace("4.º","4th").replace("intento","try")));
    try{const q=await Promise.race([fn(),new Promise((_,ko)=>setTimeout(()=>ko(new Error("timeout")),fn===viaBeacon?20000:fn===viaGAS?25000:10000))]);try{j=q.t?JSON.parse(q.t):null}catch(_){j=null}r=q}catch(e){why=String(e&&e.message||e&&e.name||e||"")}}
  if(!r)try{window.ACRACB_reportErr&&ACRACB_reportErr("spot: "+why)}catch(_){}
  b.disabled=false;
  /* si un intento anterior sí llegó (el servidor contesta «duplicado» o «espera»), el spot está publicado: se confirma en el clúster */
  if(!(r&&r.ok&&j&&j.status==="ok"&&j.spot)&&(!r||r.status===409||r.status===429)){try{await pullRec()}catch(_){}
    const m=(REC||[]).find(x=>x.dx===s.dx&&Math.abs(x.f-s.f)<=1&&x.de===s.de&&Date.now()-x.ts<180000);if(m){r={status:200,ok:true};j={status:"ok",spot:Object.assign({},m,{estado:m.estado||{}}),clave:null}}}
  if(r&&r.ok&&j&&j.status==="ok"&&j.spot){put(KLAST,JSON.stringify({dx:s.dx,f:s.f,at:Date.now()}));$("spconf").hidden=true;
    const m=Object.assign({},j.spot,{clave:j.clave});const a=mineAll();a.push(m);saveMine(a);histPut(m,{estado:m.estado||{}});MYI.t=0;putMine();showMine();/* 2.11.199: el estado de los clústeres externos se actualiza solo en los segundos siguientes */[4,10,20,35,60,120,240].forEach(t=>setTimeout(()=>{try{pullRec().then(()=>{try{showMine()}catch(_){}})}catch(_){}},t*1000));
    const hay=Object.values(j.spot.estado||{}).some(v=>v!=="deshabilitado");
    msg(T(`Publicado: <b>${esc(s.dx)}</b> en ${s.f.toFixed(1)} kHz ya está en el clúster de la plataforma. Los demás socios lo verán en unos segundos.`,`Posted: <b>${esc(s.dx)}</b> on ${s.f.toFixed(1)} kHz is now on the platform cluster. Other members will see it within seconds.`)
      +(hay?`<small class="spno">${T("También se envía a otros clústeres de la red; su estado sale abajo.","It is also sent to other clusters on the network; their status is shown below.")}</small>`:""),"ok");return}
  if(r&&r.status===409&&j&&j.spot){msg(T(`Ese spot ya está publicado: <b>${esc(j.spot.dx)}</b> en ${(+j.spot.f).toFixed(1)} kHz, por ${esc(j.spot.de)} a las ${new Date(j.spot.ts).toISOString().slice(11,16)} UTC.`,`That spot is already posted: <b>${esc(j.spot.dx)}</b> on ${(+j.spot.f).toFixed(1)} kHz, by ${esc(j.spot.de)} at ${new Date(j.spot.ts).toISOString().slice(11,16)} UTC.`),"warn");return}
  if(r&&r.status===429){msg(T("Espera medio minuto entre un spot y el siguiente.","Wait half a minute between spots."),"warn");return}
  if(r&&r.status===400&&j&&j.status){msg(T(`No se ha publicado: ${esc(j.status)}.`,`Not posted: ${esc(j.status)}.`),"warn");return}
  msg(T("No se ha podido publicar en el clúster de la plataforma ahora mismo","It could not be posted to the platform cluster right now")+(r?` (${r.status})`:why?` (${esc(why==="AbortError"?T("sin respuesta en 15 s","no answer in 15 s"):why)})`:"")+". "+manual(s),"warn")}
function dlg(){let d=$("spdlg");if(d)return d;d=document.createElement("dialog");d.id="spdlg";d.className="spdlg";d.setAttribute("aria-labelledby","spdlgt");
  /* 2.11.170: navegadores sin ventanas modales nativas (Safari anterior a iOS 15.4, Firefox antiguo, algunos navegadores
     integrados): se imitan aquí para que «Anunciar» funcione igual; antes la ventana no se veía y «Cerrar» recargaba la página */
  if(typeof d.showModal!=="function"){d.classList.add("dlgfb");d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
    d.showModal=d.show=function(){this.setAttribute("open","");document.documentElement.classList.add("dlgon")};
    d.close=function(){if(!this.hasAttribute("open"))return;this.removeAttribute("open");document.documentElement.classList.remove("dlgon");try{this.dispatchEvent(new Event("close"))}catch(_){}};
    d.addEventListener("submit",e=>{e.preventDefault();d.close()},true);
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&d.hasAttribute("open"))d.close()})}
  d.innerHTML=`<form method="dialog" class="spdh"><h3 id="spdlgt">${ICON} ${T("Anunciar un spot","Post a spot")}</h3><button class="spx" value="x" aria-label="${T("Cerrar","Close")}">×</button></form>
    <p class="spsub">${T("Al clúster de la plataforma: lo ven todos los socios en unos segundos. Gratis y sin registro.","To the platform cluster: every member sees it within seconds. Free, no sign-up.")}</p>
    <p id="spnodes" class="note spnodes" aria-live="polite"></p>
    <details id="spmine" class="spmine" hidden><summary id="spmines"></summary><div id="spminel"></div></details>
    <div class="spfrm">
      <label><span>${T("Tu indicativo","Your call")}</span><input id="spde" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" value="${esc(get(KCALL))}"></label>
      <label><span>DX</span><input id="spdx" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24"></label>
      <label><span>${T("Frecuencia (kHz)","Frequency (kHz)")}</span><input id="spf" inputmode="decimal" autocomplete="off" maxlength="10" placeholder="7150.5"></label>
      <label><span>${T("Modo","Mode")}</span><select id="spm"><option value="">${T("Sin indicar","Not stated")}</option>${SPM.map(m=>`<option value="${m}">${m}</option>`).join("")}</select></label>
      <label class="spcom"><span>${T("Comentario","Comment")}</span><input id="spi" autocomplete="off" maxlength="30" placeholder="CQ, 59, up 2…"></label>
    </div>
    <div id="spconf" class="spconf" hidden></div>
    <div class="spbtn"><button type="button" class="btn primary" id="sprev">${T("Revisar","Review")}</button></div>
    <p id="spmsg" class="spmsg" hidden aria-live="polite"></p>
    <p class="note">${T("El spot es público y lleva tu indicativo: usa solo el tuyo y anuncia solo estaciones que hayas oído tú.","The spot is public and carries your callsign: use only your own, and only spot stations you have heard yourself.")}</p>`;
  document.body.appendChild(d);
  d.querySelector(".spfrm").addEventListener("input",()=>{$("spconf").hidden=true;$("sprev").hidden=false});
  /* el selector y el comentario dicen siempre el mismo modo */
  const MRE=/\b(CW|SSB|USB|LSB|AM|FM|FT8|FT4|FT2|RTTY|PSK31|PSK|JT65|MSK144|Q65|SSTV|DV)\b/i;
  $("spm").addEventListener("change",()=>{const i=$("spi"),m=spMode(),c=mOf(i.value);if(c&&c!==m)i.value=m?i.value.replace(MRE,m):i.value.replace(MRE,"").replace(/\s{2,}/g," ").trim();spLim();$("spconf").hidden=true;$("sprev").hidden=false});
  $("spi").addEventListener("input",()=>{const c=mOf($("spi").value);if(c&&SPM.includes(c)&&c!==spMode())$("spm").value=c;spLim()});
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
  $("sprev").addEventListener("click",()=>{const c=check();const cf=$("spconf");if(c.err){cf.hidden=true;msg(c.err,"warn");$(c.el).focus();return}msg("");
    cf.innerHTML=`<p>${T("Se publicará así:","It will be posted as:")}</p><p class="spline">DX de ${esc(c.de)}: <b>${c.f.toFixed(1)}</b> <b>${esc(c.dx)}</b> ${esc(c.info)}</p><div class="spbtn"><button type="button" class="btn primary" id="spgo">${T("Publicar","Post")}</button><button type="button" class="btn" id="spno">${T("Corregir","Edit")}</button></div>`;
    cf.hidden=false;$("sprev").hidden=true;$("spgo").onclick=()=>send(c);$("spno").onclick=()=>{cf.hidden=true;$("sprev").hidden=false;$("spdx").focus()};$("spgo").focus()});
  return d}
/* 2.11.283: estado de los clústeres externos antes de enviar, según el último spot de la plataforma (de cualquier socio) que cada nodo contestó */
const NODES=["SpottedHam","WA9PIE","EA7JXH"];
function nodesHTML(){const el=$("spnodes");if(!el)return;const now=Date.now(),lim=6*3600e3;
  const rec=REC.concat(mineAll()).filter(r=>r&&r.estado&&now-(+r.ts||0)<lim).sort((a,b)=>(+b.ts||0)-(+a.ts||0));
  const part=NODES.map(n=>{const r=rec.find(x=>{const v=String(x.estado[n]||"");return v&&v!=="pendiente"&&v!=="deshabilitado"});
    if(!r)return `${esc(n)}: <span class="spn0">${T("sin datos recientes","no recent data")}</span>`;
    const v=String(r.estado[n]),m=Math.max(1,Math.round((now-r.ts)/6e4)),ago=m<60?T(`hace ${m} min`,`${m} min ago`):T(`hace ${Math.round(m/60)} h`,`${Math.round(m/60)} h ago`);
    const ok=/^(aceptado|enviado)/.test(v);return `${esc(n)}: <span class="${ok?"spnok":"spnko"}">${ok?T("funciona","working"):estTxt(v)}</span> <small>(${ago})</small>`});
  el.innerHTML=`<b>${T("Clústeres externos:","External clusters:")}</b> `+part.join(" · ")}
function open(call,f,lista,mode){const d=dlg();
  /* modo: el de la estación si vienes de su botón; si no, tu modo, cuando has elegido uno concreto */
  {const sel=$("spm");if(sel){let m=mOf(mode);if(!m&&call==null){const ms=document.getElementById("modesel");m=mOf(ms&&ms.value)}sel.value=SPM.includes(m)?m:"";spLim()}}try{nodesHTML();pullRec().then(()=>{try{nodesHTML()}catch(_){}})}catch(_){}$("spconf").hidden=true;$("sprev").hidden=false;msg("");if(call!=null){$("spdx").value=String(call||"").toUpperCase();const k=khz(f);$("spf").value=k?k.toFixed(1):""}
  showMine();try{if(!d.hasAttribute("open"))d.showModal()}catch(_){d.setAttribute("open","")}if(lista){$("spmine").open=true;$("spmines").focus();return}($("spde").value?(call?$("spi"):$("spdx")):$("spde")).focus()}
window.ACRACB_spotFill=open;
/* 2.11.283: para el resumen de actividad de «Mi log» */
window.ACRACB_spotHist=()=>histAll().map(h=>({ts:+h.ts||0,b:(BRK.find(r=>+h.f>=r[1]&&+h.f<=r[2])||[])[0],ret:!!h.ret}));
/* botón visible junto al buscador de la pestaña DX */
function btn(){const r=document.querySelector("#srch .srrow");if(!r)return false;if($("spopen"))return true;
  const b=document.createElement("button");b.type="button";b.id="spopen";b.className="btn spopen";b.innerHTML=`${ICON}<span>${T("Anunciar spot","Post spot")}</span>`;b.setAttribute("aria-label",T("Anunciar un spot","Post a spot"));b.title=T("Anunciar un spot en el clúster de la plataforma","Post a spot to the platform cluster");b.onclick=()=>open();r.appendChild(b);return true}
/* botón «Mis spots (N)» junto a «Anunciar spot»: solo si has anunciado alguno en la última hora */
/* 2.11.252: «Mis spots» va siempre detrás de «Anunciar spot». Si la búsqueda se volvía a dibujar y este botón se ponía antes
   que el otro, en el móvil quedaban en dos filas distintas y descolocados */
function mbtn(){const r=document.querySelector("#srch .srrow");if(!r)return;btn();let b=$("spmy");const n=mineAll().length;
  if(!b){b=document.createElement("button");b.type="button";b.id="spmy";b.className="btn spmy";b.onclick=()=>open(null,null,true)}
  {const o=$("spopen");if(o&&o.nextElementSibling!==b)o.after(b);else if(!o&&b.parentNode!==r)r.appendChild(b)}
  /* 2.11.164: solo escribe si algo cambia (antes reescribía el botón cada segundo y eso redibujaba las barras: gasto de batería) */
  const h=`${T("Mis spots","My spots")}${n?` <b>${n}</b>`:""}`,ti=T("Ver y retirar tus spots de la última hora","See and remove your spots from the last hour");
  if(b.hidden)b.hidden=false;if(b.__h!==h){b.__h=h;b.innerHTML=h}if(b.title!==ti)b.title=ti}
/* el botón de cada estación (tarjeta o fila) abre la ventana ya rellena */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-spot]");if(!b)return;e.preventDefault();e.stopPropagation();const fh=b.dataset.spf||((b.closest("[data-f]")||{}).dataset||{}).f||"";
  const sc=b.closest(".sc,[data-f]"),mq=sc&&sc.querySelector("[data-mode]"),mt=sc&&sc.querySelector(".l-m,.mb");open(b.dataset.spot,fh,false,b.dataset.mode||(mq&&mq.dataset.mode)||(mt&&mt.textContent)||"")},true);
/* 2.11.26: también arriba, junto a «Actualizar», para tenerlo a mano desde cualquier pestaña */
function top(){const r=document.querySelector(".updrow");if(!r)return false;if($("sptop"))return true;
  const b=document.createElement("button");b.type="button";b.id="sptop";b.className="sptop";b.innerHTML=`<span class="ic">${ICON}</span><span class="tx">${T("Anunciar spot","Post spot")}</span>`;b.title=T("Anunciar en el clúster de la plataforma una estación que oyes","Post to the platform cluster a station you hear");b.onclick=()=>open();const u=document.getElementById("updbtn");if(u)u.after(b);else r.appendChild(b);return true}
/* 2.11.51: antes se dejaba de intentar a los 15 s; en un iPad con la carga lenta el buscador de DX aparece más tarde
   y se quedaba sin botón. Ahora se comprueba después de cada dibujado y cada segundo (es solo mirar si existe) */
/* 2.11.247: cada 4 s (antes cada segundo): también se comprueba tras cada dibujado, que es cuando pueden faltar */
const ens=()=>{if(document.hidden)return;try{btn();top();mbtn()}catch(e){}};ens();setInterval(ens,4000);/* 2.18.6: los botones, en cuanto se abre una página (antes podían tardar hasta 4 s y empujaban el clúster hacia abajo) */window.ACRACB_spotEns=ens;/* 2.18.7: y en cuanto aparece el buscador (al pintarse el clúster), antes de que se vea: así la fila no salta al llegar el botón */
try{let q=0;new MutationObserver(()=>{if(q)return;q=1;queueMicrotask(()=>{q=0;const r=document.querySelector("#srch .srrow");if(r&&!document.getElementById("spopen"))ens()})}).observe(document.body,{childList:true,subtree:true})}catch(_){}document.addEventListener("click",()=>setTimeout(ens,0),true);
window.ACRACB_afterDraw=window.ACRACB_afterDraw||[];window.ACRACB_afterDraw.push(ens);
})();
