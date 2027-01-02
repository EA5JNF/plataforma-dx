/* ---- ACRACB 2.19.42: operativa de concursos RTTY (Modo Concursos › pestaña «RTTY») ----
   Para el concurso RTTY elegido: qué se envía y qué se recibe, macros listas para copiar, frecuencias del plan IARU
   Región 1, ajustes de la emisora, reglas de tiempo y descansos, y los spots RTTY de ahora con su multiplicador.
   Intercambios y tiempos sacados de las bases oficiales (ARRL, CQ, DARC, PZK, URE, ARI), resumidos con palabras propias. */
(function(){
"use strict";
if(window.__hkRtty)return;window.__hkRtty=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const $i=id=>document.getElementById(id);
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS=k=>{try{return localStorage.getItem(k)||""}catch(_){return ""}};
/* datos de cada concurso: cq = llamada, tx = lo que envías (función), rx = lo que recibes, tm = tiempo para monooperador */
const RT={
 rttyru:{cq:"CQ RU",tx:()=>"599 "+T("+ número de serie (001, 002…)","+ serial number (001, 002…)"),ex:"#",
   rx:T("EE. UU. y Canadá: 599 + estado o provincia. Resto del mundo: 599 + número de serie.","USA and Canada: 599 + state or province. Rest of the world: 599 + serial number."),
   tm:T("30 h: monooperador, 24 h como máximo. Las 6 h de descanso, en 1 o 2 bloques de 30 min o más.","30 h: single operator, 24 h at most. The 6 h off, in 1 or 2 breaks of 30 min or more."),
   x:T("Cada estación, una vez por banda. Los estados de EE. UU., las provincias de Canadá y los países DXCC multiplican una sola vez en todo el concurso.","Each station once per band. US states, Canadian provinces and DXCC countries count once for the whole contest.")},
 cqwwrtty:{cq:"CQ TEST",tx:z=>"599 "+z+" "+T("(tu zona CQ)","(your CQ zone)"),ex:"Z",
   rx:T("599 + zona CQ. EE. UU. continental y Canadá añaden el estado o la provincia.","599 + CQ zone. Continental USA and Canada also send state or province."),
   tm:T("48 h sin límite de tiempo: puedes operar todo el concurso.","48 h with no time limit: you may operate the whole contest."),
   x:T("Zonas, países, estados y provincias multiplican en cada banda.","Zones, countries, states and provinces count on each band.")},
 wpxrtty:{cq:"CQ TEST",tx:()=>"599 "+T("+ número de serie","+ serial number"),ex:"#",
   rx:T("599 + número de serie.","599 + serial number."),
   tm:T("48 h: monooperador, 30 h como máximo; cada descanso, de 60 min o más.","48 h: single operator, 30 h at most; each break 60 min or more."),
   x:T("Cada prefijo multiplica una sola vez en todo el concurso; 80 y 40 m dan el doble de puntos.","Each prefix counts once for the whole contest; 80 and 40 m score double.")},
 waerty:{cq:"CQ TEST",tx:()=>"599 "+T("+ número de serie","+ serial number"),ex:"#",
   rx:T("599 + número de serie. En RTTY trabaja todo el mundo con todo el mundo.","599 + serial number. In RTTY everyone works everyone."),
   tm:T("48 h: monooperador, 36 h como máximo; cada descanso, de 60 min o más.","48 h: single operator, 36 h at most; each break 60 min or more."),
   x:T("QTC: a cada estación puedes pasarle hasta 10 QSO anteriores (hora, indicativo y número). Cada QTC suma 1 punto, como un QSO.","QTC: you may pass each station up to 10 earlier QSOs (time, call and number). Each QTC is worth 1 point, like a QSO.")},
 spdxrtty:{cq:"CQ TEST",tx:()=>"599 "+T("+ número de serie","+ serial number"),ex:"#",
   rx:T("Resto del mundo: 599 + número de serie. Polonia: 599 + su provincia.","Rest of the world: 599 + serial number. Poland: 599 + their province."),
   tm:T("24 h (de 12:00 a 12:00 UTC).","24 h (12:00 to 12:00 UTC)."),x:""},
 eartty:{cq:"CQ EA TEST",tx:p=>"599 "+p+" "+T("(tu provincia)","(your province)"),ex:"P",
   rx:T("España: 599 + provincia. Resto del mundo: 599 + número de serie.","Spain: 599 + province. Rest of the world: 599 + serial number."),
   tm:T("24 h.","24 h."),x:T("Concurso de la URE: provincias, entidades EADX-100 y distritos de EE. UU., Canadá, Japón y Australia multiplican en cada banda.","URE contest: provinces, EADX-100 entities and US, Canadian, Japanese and Australian districts count on each band.")},
 ari:{cq:"CQ TEST",tx:()=>"599 "+T("+ número de serie (no vuelve a 001 al cambiar de banda o modo)","+ serial number (does not restart at 001 on band or mode change)"),ex:"#",
   rx:T("Italia: 599 + provincia (2 letras). Resto del mundo: 599 + número de serie.","Italy: 599 + province (2 letters). Rest of the world: 599 + serial number."),
   tm:T("24 h. En RTTY, de 80 a 10 m.","24 h. On RTTY, 80 to 10 m."),x:""}
};
const mycall=()=>(LS("acracb_mycall")||"").toUpperCase();
const zone=c=>/^(E[A-H]|A[M-O])[89]/.test(c)?33:14;
const prov=()=>(LS("acracb_prov")||"").toUpperCase();
function key(){try{const s=$i("contest");return (s&&s.value)||(typeof store!=="undefined"&&store.get("contest"))||""}catch(_){return ""}}
function macros(k,c,r){const me=mycall()||T("TU_INDICATIVO","YOUR_CALL"),ex=r.ex==="Z"?String(zone(me)):r.ex==="P"?(prov()||"PROV"):"#";
  const x=`599 ${ex} ${ex}`;
  return [["F1 CQ",`${r.cq} ${me} ${me} ${r.cq.split(" ").slice(1).join(" ")||"CQ"}`],
    ["F2 "+T("Intercambio","Exchange"),`! ${x} !`],
    ["F3 TU",`TU ${me} ${r.cq.split(" ").slice(1).join(" ")||"TEST"}`],
    ["F4 "+T("Mi indicativo","My call"),`${me} ${me}`],
    ["F5 "+T("Contestar (S&P)","Answer (S&P)"),`! TU ${x} ${me}`],
    ["F6 "+T("Repetir","Again"),`AGN AGN`],
    ["F7 "+T("¿Número?","Number?"),`NR? NR?`]]}
function spots(c){try{const lh=localNow(),out=[];
    for(const s of [...((typeof L!=="undefined"&&L.spots)||[])].sort((u,v)=>((typeof spotAge==="function"?spotAge(u):0)||0)-((typeof spotAge==="function"?spotAge(v):0)||0))){if(String(s.mode||"").toUpperCase()!=="RTTY")continue;if(c.bands&&!c.bands.includes(s.band))continue;
      const a=typeof spotAge==="function"?spotAge(s):null;if(a!=null&&a>30)continue;let e=null;try{e=spotEval(s,lh)}catch(_){}
      const id=s.call+"|"+s.band;if(out.some(x=>x.id===id))continue;
      out.push({id,s,a,p:e&&e.p!=null?e.p:null,t:e&&e.t})}
    return out.sort((u,v)=>(u.a==null?99:u.a)-(v.a==null?99:v.a)).slice(0,14)}catch(_){return []}}
/* inicio y fin reales de un concurso del calendario: fecha de calNext + hora de inicio escrita en la entrada ("18:00 sáb – …") */
function win(cc){const n=calNext(cc);if(!n)return null;const m=String(cc[4]||"").match(/^(\d{1,2}):(\d{2})/);const a=new Date(+n.st+(m?(+m[1]*60+ +m[2])*6e4:0));return {a,e:n.en,sat:n.sat}}
/* multiplicador de un spot según el concurso (mk) */
const PB=/^(.*?\d+)[A-Z]*$/;
function wpx(c){c=String(c||"").toUpperCase().split("/").sort((a,b)=>b.length-a.length)[0]||"";const m=c.match(PB);return m?m[1]:c}
const ONCE=k=>k==="rttyru"||k==="wpxrtty";
function mkeys(k,call,dxcc,cq,band){const b=ONCE(k)?"*":band,o=[];
  if(k==="wpxrtty")o.push(b+"|P"+wpx(call));else{if(dxcc)o.push(b+"|D"+dxcc);if(k==="cqwwrtty"&&cq)o.push(b+"|Z"+cq)}return o}
const BN={"80M":1,"40M":2,"20M":3,"15M":5,"10M":7};
let WK=null,WKk="",WKt=0;
async function worked(k,c){const now=Date.now();if(WKk===k&&now-WKt<60000)return WK;WKk=k;WKt=now;WK=null;
  let st0=null;try{const cc=CAL.find(q=>q[6]===k);const w=cc?win(cc):null;if(w&&w.a<=new Date())st0=w.a}catch(_){}
  if(!st0||typeof window.ACRACB_libroEach!=="function")return null;
  const S=new Set();let n=0;const d0=st0.toISOString().replace(/[-:T]/g,"").slice(0,12);
  try{await window.ACRACB_libroEach(f=>{if(String(f.MODE||"").toUpperCase()!=="RTTY")return;const d=String(f.QSO_DATE||"")+String(f.TIME_ON||"").slice(0,4);if(d<d0)return;const b=BN[String(f.BAND||"").toUpperCase()];if(b==null)return;n++;mkeys(k,f.CALL,f.DXCC,f.CQZ,b).forEach(x=>S.add(x))})}catch(_){}
  WK=n?S:null;return WK}
function seg(){try{return (typeof SEGDG!=="undefined"?SEGDG:[])}catch(_){return []}}
function cn(t){return t&&t.name?String(t.name).split(" (")[0]:""}
const TTz=z=>T("Zona ","Zone ")+z;
async function render(force){const el=$i("rttyb");if(!el)return;
  /* no repintar mientras escribes la provincia: se perdería el foco */
  if(!force&&document.activeElement&&el.contains(document.activeElement)&&document.activeElement.tagName==="INPUT")return;const k=key(),r=RT[k];let c=null;try{c=CONTESTS[k]}catch(_){}
  if(typeof st==="undefined"||st.mode!=="contest"||!r||!c){
    let up="";try{const L0=Object.keys(RT).map(x=>{const cc=(typeof CAL!=="undefined"?CAL:[]).find(q=>q[6]===x);const n=cc?calNext(cc):null;const w=cc?win(cc):null;return n?{x,n,w,hr:cc[4],name:CONTESTS[x]?CONTESTS[x].n:cc[0]}:null}).filter(Boolean).sort((a,b)=>a.n.st-b.n.st);
      up=`<ul class="rtyu">${L0.map(q=>`<li><button type="button" class="btn rtyg" data-rtyk="${q.x}">${E(q.name)}</button> ${q.w&&q.w.a<=new Date()&&new Date()<q.w.e?`<b class="rtynw">${T("en curso","on now")}</b> `:q.w&&q.w.a-new Date()<864e5?`<b class="rtynw">${T("empieza en menos de 24 h","starts within 24 h")}</b> `:""}<span>${q.n.sat.toLocaleDateString(EN()?"en-GB":"es-ES",{day:"numeric",month:"short",timeZone:"UTC"})} · ${E(q.hr)} UTC</span></li>`).join("")}</ul>`}catch(_){}
    el.innerHTML=`<p class="note">${T("Aquí sale cómo operar un concurso de RTTY: intercambio, macros, frecuencias, ajustes de la emisora, descansos y spots RTTY de ahora. Pulsa uno para verlo:","This shows how to run an RTTY contest: exchange, macros, frequencies, rig settings, breaks and live RTTY spots. Tap one to see it:")}</p>${up}`;
    el.querySelectorAll("[data-rtyk]").forEach(b=>b.onclick=()=>pick(b.dataset.rtyk));return}
  const me=mycall();const M=macros(k,c,r);
  const sp=spots(c);const W=await worked(k,c);
  sp.forEach(x=>{const t=x.t||{};const ks=mkeys(k,x.s.call,x.s.dxcc,t.cq,x.s.band);x.lab=k==="wpxrtty"?wpx(x.s.call):k==="cqwwrtty"&&t.cq?TTz(t.cq)+" · "+cn(t):cn(t);x.nw=W?ks.some(q=>!W.has(q)):false});
  el.innerHTML=`<div class="rty">
   <h3>${E(c.n)}</h3><p>${r.tm}</p>
   <h4>${T("Intercambio","Exchange")}</h4>
   <div class="rtyx"><span class="rtyk">${T("Tú envías","You send")}</span><b>${E(r.tx(r.ex==="Z"?zone(me):prov()||"PROV"))}</b>
    <span class="rtyk">${T("Recibes","You receive")}</span><span>${r.rx}</span></div>
   ${r.ex==="P"?`<label class="rtyp">${T("Tu provincia (abreviatura URE)","Your province (URE abbreviation)")} <input id="rtyprov" maxlength="2" value="${E(prov())}" placeholder="A" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>`:""}
   ${r.x?`<p class="note">${r.x}</p>`:""}
   <p class="note">${T("En RTTY, manda el 599 en cifras y no «5NN»: cada cambio entre letras y cifras puede estropear la copia.","On RTTY send 599 in figures, not «5NN»: every letters/figures shift can spoil the copy.")}</p>
   <h4>${T("Macros","Macros")}</h4>
   <p class="note">${T("Para N1MM+, MMTTY, 2Tone o similares: «!» es su indicativo y «#» tu número de serie. Repetir el intercambio dos veces ayuda con señales flojas.","For N1MM+, MMTTY, 2Tone or similar: «!» is their call and «#» your serial number. Sending the exchange twice helps with weak signals.")}${me?"":` <b>${T("Escribe tu indicativo en la línea de la estación para que salga aquí.","Enter your callsign in the station line so it shows here.")}</b>`}</p>
   <div class="rtym">${M.map(([n,t])=>`<div class="rtymr"><span class="rtymn">${E(n)}</span><code>${E(t)}</code><button type="button" class="btn rtyc" data-copy="${E(t)}" aria-label="${T("Copiar","Copy")} ${E(n)}">${T("Copiar","Copy")}</button></div>`).join("")}</div>
   <h4>${T("Frecuencias (plan IARU Región 1)","Frequencies (IARU Region 1 band plan)")}</h4>
   <div class="rtyf">${seg().filter(s=>!c.bands||c.bands.includes(s[0])).map(s=>`<div class="rtyfr"><b style="color:${BC[s[0]]}">${BANDS[s[0]]}</b><span>${E(s[1])}</span><small>${s[4]||""}</small></div>`).join("")}</div>
   <p class="note">${T("Nada de concursos en 30, 17 ni 12 m.","No contests on 30, 17 or 12 m.")}</p>
   <h4>${T("Ajustes de la emisora","Rig settings")}</h4>
   <ul class="rtyl"><li>${T("45,45 baudios y 170 Hz de desplazamiento (Baudot).","45.45 baud and 170 Hz shift (Baudot).")}</li>
    <li>${T("FSK si tu equipo lo tiene; si usas AFSK por la tarjeta de sonido, en LSB (la costumbre en RTTY). Filtro de 250 a 500 Hz.","FSK if your rig has it; if you use AFSK from the sound card, on LSB (the RTTY convention). 250 to 500 Hz filter.")}</li>
    <li>${T("RTTY transmite al 100 % todo el rato: salvo que tu equipo esté hecho para servicio continuo, baja la potencia (a menudo a la mitad de la nominal) para no calentarlo.","RTTY transmits at 100 % the whole time: unless your rig is rated for continuous duty, turn the power down (often to half its rating) so it does not overheat.")}${typeof PWN==="function"?` ${T("Ahora tienes puesto","You now have")} ${E(PWN())}.`:""}</li>
    <li>${T("Nivel de audio sin ALC y sin compresor: una señal limpia se copia mejor que una fuerte.","Audio level with no ALC and no compressor: a clean signal copies better than a loud one.")}</li></ul>
   <h4>${T("Plan horario y descansos","Hourly plan and breaks")}</h4>
   <p>${T("Qué banda trabajar cada hora y cuándo descansar, con tu estación y la propagación de esos días:","Which band to work each hour and when to rest, for your station and that weekend's propagation:")}</p>
   <p class="rtyb2"><button type="button" class="btn" data-rtygo="c_plan">${T("Ver el plan de bandas","Band plan")}</button><button type="button" class="btn" data-rtygo="f_cpause">${T("Ver los descansos","Breaks")}</button><button type="button" class="btn" data-rtygo="c_live">${T("Estrategia en directo","Live strategy")}</button></p>
   <h4>${T("Spots RTTY de ahora","RTTY spots now")}</h4>
   ${sp.length?`<div class="rtys">${sp.map(x=>`<div class="rtysr"><b style="color:${BC[x.s.band]}">${BANDS[x.s.band]}</b><span class="rtysf">${E(x.s.f)}</span><b class="rtysc">${E(x.s.call)}</b><span class="rtysn">${E(x.lab)}${x.nw?` <b class="rtynw">${T("multiplicador nuevo","new multiplier")}</b>`:""} <small>${x.a!=null?x.a+" min":""}${x.p!=null?` · ${Math.round(x.p*100)} %`:""}</small></span></div>`).join("")}</div><p class="note">${T("Spots en RTTY de los últimos 30 min en las bandas del concurso (clúster y RBN). El % es la probabilidad de que el contacto salga desde tu estación.","RTTY spots from the last 30 min on the contest bands (cluster and RBN). The % is the chance of making the contact from your station.")} ${W?T("«Multiplicador nuevo»: aún no lo tienes en los QSO de RTTY de este concurso apuntados en el Libro de guardia.","«New multiplier»: not yet among this contest's RTTY QSOs in your Logbook."):T("Si apuntas los QSO del concurso en el Libro de guardia, aquí se marcan los multiplicadores que te faltan.","If you log the contest QSOs in the Logbook, the multipliers you still need are marked here.")}</p>`:`<p class="note">${T("Ahora no hay spots de RTTY en las bandas del concurso.","No RTTY spots on the contest bands right now.")}</p>`}
  </div>`;
  el.querySelectorAll("[data-copy]").forEach(b=>b.onclick=()=>{const t=b.dataset.copy;const ok=()=>{const o=b.textContent;b.textContent=T("Copiado","Copied");setTimeout(()=>b.textContent=o,1200)};try{navigator.clipboard.writeText(t).then(ok,ok)}catch(_){ok()}});
  el.querySelectorAll("[data-rtygo]").forEach(b=>b.onclick=()=>{try{selTab("concursos",b.dataset.rtygo,true);const d=$i(b.dataset.rtygo);if(d){d.open=true;d.scrollIntoView({block:"start",behavior:"smooth"})}}catch(_){}});
  const pi=$i("rtyprov");if(pi)pi.onchange=()=>{const v=pi.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,2);try{localStorage.setItem("acracb_prov",v)}catch(_){}pi.blur();render(true)};
}
/* elegir un concurso RTTY desde la lista: modo RTTY, Modo Concursos y ese concurso */
function pick(k){try{const ms=$i("modesel");if(ms&&ms.value!=="rtty"){ms.value="rtty";ms.dispatchEvent(new Event("change",{bubbles:true}))}
  if(st.mode!=="contest"){const m=document.querySelector('.modes [data-m="contest"]');if(m)m.click()}
  const cs=$i("contest");if(cs&&[...cs.options].some(o=>o.value===k)){cs.value=k;cs.dispatchEvent(new Event("change",{bubbles:true}))}}catch(_){}
  render();const d=$i("f_rtty");if(d)try{d.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}}
window.ACRACB_rtty=render;
let tt=0;const soon=()=>{clearTimeout(tt);tt=setTimeout(render,400)};
function boot(){render();document.addEventListener("change",e=>{if(e.target&&(e.target.id==="contest"||e.target.id==="modesel"))soon()});
  document.addEventListener("click",e=>{if(e.target&&e.target.closest&&e.target.closest(".modes"))soon()});
  addEventListener("acracb-upd",soon);setInterval(()=>{const d=$i("f_rtty");if(d&&d.offsetParent)render()},60000);
  try{new MutationObserver(soon).observe(document.documentElement,{attributes:true,attributeFilter:["class","data-mode"]})}catch(_){}
  const d=$i("f_rtty");if(d)d.addEventListener("toggle",()=>{if(d.open)render()})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
