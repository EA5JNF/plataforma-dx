/* ---- ACRACB 2.10.22: concurso en marcha ----
   Con el calendario de concursos de la plataforma (CAL) se mira si ahora mismo hay uno en marcha, a la hora exacta de sus bases.
   - Arriba, en todas las secciones, un aviso: cuál es, hasta cuándo y su modo.
   - Si la plataforma tiene sus reglas (CONTESTS), el aviso ofrece «Participar»: solo entonces pasa a modo concursos con ese concurso (desde 2.11.75 ya no lo hace sola):
     bandas del concurso, puntos, multiplicadores, estrategia en directo, pausas… Si vuelves a modo DX, se respeta hasta el siguiente.
   - Al terminar, si lo había activado ella, vuelve sola a modo DX.
   - Con las notificaciones activadas, avisa una vez por concurso. */
(function(){
"use strict";
if(window.__hkCtNow)return;window.__hkCtNow=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const e2=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
const DOFF={vie:-1,"sáb":0,dom:1,lun:2,fri:-1,sat:0,sun:1,mon:2};
/* ventana exacta: primera hora y su día, última hora y su día («12:00 sáb – 12:00 dom», «12:00–22:59 sáb y 05:00–11:59 dom»…) */
function win(c,sat){/* 2.19.25: eventos largos (WWA, todo un mes): la ventana sale de la regla, no del texto */if(c[8]&&c[8].r&&(c[8].u||0)>1440){const st=new Date(Date.UTC(sat.getUTCFullYear(),sat.getUTCMonth(),sat.getUTCDate())+(c[8].s||0)*6e4),en=new Date(+st+c[8].u*6e4);en.e59=true;return {st,en}}const tx=String(c[4]||"");const tk=[];/* 2.11.75: también con los días en inglés (la versión inglesa traduce «sáb» y «dom»: antes el final salía un día antes) */const re=/(\d{1,2}):(\d{2})|(vie|sáb|dom|lun|fri|sat|sun|mon)/gi;let m;while((m=re.exec(tx)))tk.push(m[1]!=null?{t:+m[1]*60+ +m[2]}:{d:DOFF[m[3].toLowerCase()]});
  const times=tk.map((x,i)=>[x,i]).filter(([x])=>x.t!=null);if(!times.length)return null;
  const dayAfter=i=>{for(let j=i+1;j<tk.length;j++)if(tk[j].d!=null)return tk[j].d;for(let j=i-1;j>=0;j--)if(tk[j].d!=null)return tk[j].d;return 0};
  const [f,fi]=times[0],[l,li]=times[times.length-1];const base=Date.UTC(sat.getUTCFullYear(),sat.getUTCMonth(),sat.getUTCDate());
  const st=new Date(base+dayAfter(fi)*864e5+f.t*6e4);let en=new Date(base+dayAfter(li)*864e5+l.t*6e4);let e59=false;if(l.t%60===59){en=new Date(+en+6e4);e59=true}if(en<=st)en=new Date(+en+864e5);/* 2.17.0: «termina a las 23:59» si las bases dicen 23:59; «a las 15:00» si dicen 15:00 (antes salía 14:59) */en.e59=e59;return {st,en}}
function list(){const out=[];if(typeof CAL==="undefined"||typeof calDate!=="function")return out;const now=new Date();
  for(const c of CAL){for(const y of [now.getUTCFullYear()-1,now.getUTCFullYear()]){const sat=calDate(y,c[2],c[3],c[8]);if(!sat)continue;const w=win(c,sat);if(!w)continue;
    if(now>=w.st&&now<w.en)out.push({c,st:w.st,en:w.en,key:c[0]+"|"+w.st.toISOString(),plan:c[6]&&typeof CONTESTS!=="undefined"&&CONTESTS[c[6]]?c[6]:null})}}
  return out.sort((a,b)=>(!!b.plan-!!a.plan)||(a.en-b.en))}
window.ACRACB_ctNow=list;
/* 2.19.21: para exportar en Cabrillo: la ventana (inicio y fin) del concurso «plan» en curso o del último que terminó (hasta 10 días) */
window.ACRACB_ctWin=plan=>{try{if(typeof CAL==="undefined"||typeof calDate!=="function"||!plan)return null;const now=new Date();let best=null;
  for(const c of CAL){if(c[6]!==plan)continue;for(const y of [now.getUTCFullYear()-1,now.getUTCFullYear()]){const sat=calDate(y,c[2],c[3],c[8]);if(!sat)continue;const w=win(c,sat);if(!w||w.st>now||now-w.en>10*864e5)continue;if(!best||w.st>best.st)best={st:w.st,en:w.en,name:c[0]}}}
  return best}catch(e){return null}};
const XB=()=>`<button type="button" class="ctx" data-ctclose aria-label="${T("Cerrar aviso del concurso","Close contest notice")}" title="${T("Cerrar","Close")}">×</button>`;
const hm=d=>d.toLocaleTimeString(EN()?"en-US":"es-ES",{hour:"2-digit",minute:"2-digit",timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")});
const utc=d=>d.toISOString().slice(11,16);
/* 2.11.64: la hora real del final (23:59 UTC), no el minuto siguiente redondeado */
function whenEnd(d){d=d&&d.e59?new Date(+d-6e4):new Date(+d);const now=new Date(),same=d.toDateString()===now.toDateString(),tom=new Date(+now+864e5).toDateString()===d.toDateString();
  const far=d-now>6*864e5;const day=same?T("hoy","today"):tom?T("mañana","tomorrow"):d.toLocaleDateString(EN()?"en-US":"es-ES",far?{weekday:"long",day:"numeric",month:"long",timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")}:{weekday:"long",timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")});
  return T(`termina ${day} a las ${hm(d)} (${utc(d)} UTC)`,`ends ${day} at ${hm(d)} (${utc(d)} UTC)`)}
function inIt(x){try{return st.mode==="contest"&&$("contest")&&$("contest").value===x.plan}catch(e){return false}}
function join(x,user){if(!x.plan)return;const K=CONTESTS[x.plan];try{
  if(!K.modes.includes(MOD())){const s=$("modesel");if(s){if(!user&&!LS.get("acracb_ctprevmode"))LS.set("acracb_ctprevmode",s.value);s.value=K.modes[0];try{store.set("c_modesel",s.value);store.set("c_modebase",s.value)}catch(_){}s.dispatchEvent(new Event("change",{bubbles:true}))}}
  store.set("contest",x.plan);setMode("contest",true);const cs=$("contest");if(cs&&cs.value!==x.plan){cs.value=x.plan;store.set("contest",x.plan)}
  try{CACHE.clear()}catch(_){}try{renderBandSeg()}catch(_){}refresh()}catch(e){console.error(e)}
  if(!user)LS.set("acracb_ctauto",x.key);LS.set("acracb_ctdecl",null);draw()}
/* 2.11.14: si al entrar solo en un concurso se cambió tu modo (p. ej. de SSB a CW), al salir o al terminar vuelve el tuyo */
function restoreMode(){const pm=LS.get("acracb_ctprevmode");if(!pm)return;LS.set("acracb_ctprevmode",null);const s=$("modesel");if(s&&s.value!==pm){s.value=pm;try{store.set("c_modesel",pm);store.set("c_modebase",pm)}catch(_){}s.dispatchEvent(new Event("change",{bubbles:true}))}}
function leave(x){LS.set("acracb_ctdecl",x.key);LS.set("acracb_ctauto",null);try{restoreMode();setMode("dx",true);refresh()}catch(e){}draw()}
/* 2.17.0: concursos detectados en el aire. El calendario fijo no los recoge todos (cambian de fecha, hay muchos pequeños):
   se miran los comentarios de los spots de la última hora y, si 4 o más estaciones distintas nombran el mismo concurso,
   sale como «en el aire» aunque no esté en el calendario. Se dice siempre que viene del clúster. */
const LIVEK=[[/\bRAC\b/,"RAC",/WINTER/,"RAC Winter Contest"],[/\bRAEM\b/,"RAEM"],[/STEW\s?PERRY|\bSTEW\b/,"Stew Perry Topband"],[/\bOQRP\b|ORIGINAL\s?QRP/,"Original QRP"],[/\bCQ\s?-?WW\b/,"CQ WW"],[/\bWPX\b/,"CQ WPX"],[/\bIARU\b/,"IARU HF"],[/\bEU\s?DX\b/,"EU DX"],[/\bARRL\b/,"ARRL"],[/\bWAE\b/,"WAE DX"],[/\bHA\s?DX\b/,"HA DX"],[/\bYO\s?DX\b/,"YO DX"],[/\bLZ\s?DX\b/,"LZ DX"],[/\bSP\s?DX\b/,"SP DX"],[/\bRDXC\b|RUSSIAN\s?DX/,"Russian DX"],[/\bPACC\b/,"PACC"],[/\bUBA\b/,"UBA"],[/\bREF\b/,"REF"],[/\bOK\s?OM\b/,"OK/OM DX"],[/ALL\s?ASIAN|\bAA\s?DX\b/,"All Asian DX"],[/\bJIDX\b/,"JIDX"],[/\bCQ\s?160\b/,"CQ 160 m"],[/\bSAC\b/,"SAC"],[/\bWAG\b/,"WAG"],[/\bEA\s?DX\b|\bEA\s?RTTY\b|S\.?\s?M\.?\s?EL\s?REY/,"EA DX"],[/\bNAQP\b/,"NAQP"],[/\bSPRINT\b/,"Sprint"],[/\bQSO\s?PARTY\b|\bQP\b/,"QSO Party"],[/\bRTTY\s?(RU|ROUNDUP)\b/,"RTTY Roundup"],[/\bWWDIGI\b|WW\s?DIGI/,"WW Digi"]];
function live(){const sp=(typeof L!=="undefined"&&L.spots)||[],M=new Map();for(const z of sp){let a=0;try{a=spotAge(z)}catch(_){}if(a>60)continue;const t=String((z.ce||"")+" "+(z.c||"")).toUpperCase();
    for(const k of LIVEK){if(k[0].test(t)){let o=M.get(k[1]);if(!o){o={name:k[1],calls:new Set(),alt:false};M.set(k[1],o)}o.calls.add(String(z.call||"").toUpperCase());if(k[2]&&k[2].test(t))o.alt=k[3]}}}
  return [...M.values()].filter(o=>o.calls.size>=4).map(o=>({name:o.alt||o.name,n:o.calls.size})).sort((a,b)=>b.n-a.n)}
window.ACRACB_ctLive=live;
function liveTxt(skip){const sk=String(skip||"").toUpperCase();const L1=live().filter(o=>!sk.includes(o.name.toUpperCase().split(" ")[0]));if(!L1.length)return "";
  return ` <span class="ctoth ctlive">${T("En el aire según el clúster","On the air according to the cluster")}: ${e2(L1.map(o=>`${o.name} (${o.n} ${T("estaciones","stations")})`).join(", "))}</span>`}
function liveBanner(){const L1=live();let b=document.getElementById("ctnowbn");if(!L1.length){if(b&&b.dataset.live)b.remove();renderLive(L1);return false}
  if(LS.get("acracb_ctclose")==="live:"+L1.map(o=>o.name).join("|")){if(b)b.remove();renderLive(L1);return true}
  if(!b){b=document.createElement("div");b.id="ctnowbn";b.className="ctnowbn";b.setAttribute("role","status");const ref=document.getElementById("albar")||document.querySelector(".updrow");if(!ref)return false;ref.insertAdjacentElement("beforebegin",b)}
  b.dataset.live="1";const h=`<b>${T("Concurso en el aire","Contest on the air")}: ${e2(L1[0].name)}</b> · ${T(`${L1[0].n} estaciones lo nombran en el clúster en la última hora`,`${L1[0].n} stations mention it in the cluster in the last hour`)}`+(L1.length>1?` <span class="ctoth">${T("También","Also")}: ${e2(L1.slice(1).map(o=>`${o.name} (${o.n})`).join(", "))}</span>`:"")+` <span class="ctoth">${T("Aún no está en el calendario de la plataforma: consulta sus bases antes de participar.","It is not in the platform calendar yet: check its rules before taking part.")}</span>`+` <button type="button" class="ctx" data-ctlclose aria-label="${T("Cerrar","Close")}">×</button>`;
  if(b.innerHTML!==h)b.innerHTML=h;renderLive(L1);return true}
function renderLive(L1){const sec=document.querySelector('section.page[data-pg="concursos"]');if(!sec)return;let c=document.getElementById("ctlivec");
  if(!L1.length){if(c)c.remove();return}if(!c){c=document.createElement("div");c.id="ctlivec";c.className="ctnowbn ctnowc";const r=document.getElementById("ctnowc");if(r)r.after(c);else sec.insertBefore(c,sec.firstChild)}
  const h=`<b>${T("En el aire según el clúster","On the air according to the cluster")}</b><ul class="ctll">${L1.map(o=>`<li><b>${e2(o.name)}</b> · ${T(`${o.n} estaciones lo nombran en la última hora`,`${o.n} stations mention it in the last hour`)}</li>`).join("")}</ul><p class="note">${T("Se detecta por los comentarios de los spots. Consulta las bases de cada concurso antes de participar.","Detected from spot comments. Check each contest's rules before taking part.")}</p>`;
  if(c.innerHTML!==h)c.innerHTML=h}
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-ctlclose]");if(!t)return;LS.set("acracb_ctclose","live:"+live().map(o=>o.name).join("|"));const b=document.getElementById("ctnowbn");if(b)b.remove()});
function draw(){const L0=list();let b=document.getElementById("ctnowbn");const x=L0[0];
  /* al terminar el concurso que se activó solo, vuelta a modo DX */
  const au=LS.get("acracb_ctauto");if(au&&!L0.some(y=>y.key===au)){LS.set("acracb_ctauto",null);try{if(st.mode==="contest"){restoreMode();setMode("dx",true);refresh()}}catch(e){}}
  if(!x){if(b&&!b.dataset.live)b.remove();renderCt(null);if(!liveBanner())week();return}if(b)delete b.dataset.live;
  {const w=document.getElementById("ctweekbn");if(w)w.remove()}
  /* 2.11.75: ya no se pasa sola a modo concursos ni cambia tu modo (SSB, CW…): se queda lo último que elegiste.
     Para usar el concurso, «Participar» en el aviso. Si antes se había cambiado sola, se deshace una vez */
  if(LS.get("acracb_ctauto")&&!LS.get("acracb_ctmig75")){LS.set("acracb_ctmig75","1");LS.set("acracb_ctauto",null);LS.set("acracb_ctdecl",x.key);try{restoreMode();if(st.mode==="contest"){setMode("dx",true);refresh()}}catch(e){}}
  /* 2.10.34: se puede cerrar como los demás avisos; no vuelve hasta el siguiente concurso y no cambia el modo */
  if(LS.get("acracb_ctclose")===x.key){if(b)b.remove();renderCt(x);return}
  if(!b){b=document.createElement("div");b.id="ctnowbn";b.className="ctnowbn";b.setAttribute("role","status");const ref=document.getElementById("albar")||document.querySelector(".updrow");if(!ref)return;ref.insertAdjacentElement("beforebegin",b)}
  const on=inIt(x),others=L0.slice(1).map(y=>y.c[0]);
  const h=`<b>${T("Concurso en marcha","Contest running")}: ${e2(x.c[0])}</b> <span class="ctm">${e2(x.c[1])}</span> · ${whenEnd(x.en)}`+
    (x.plan?(on?` · <span>${T("La plataforma está trabajando para este concurso: bandas, puntos, multiplicadores y estrategia.","The platform is working for this contest: bands, points, multipliers and strategy.")}</span> <button type="button" class="lnk" data-ctgo>${T("Ver la estrategia","See the strategy")}</button> <button type="button" class="lnk" data-ctleave>${T("Volver a modo DX","Back to DX mode")}</button>`
      :` <button type="button" class="btn" data-ctjoin>${T("Participar","Take part")}</button>`)
      :` · <span>${T("La plataforma aún no tiene sus reglas, así que no calcula su estrategia.","The platform does not have its rules yet, so it does not calculate its strategy.")}</span>`)+
    (others.length?` <span class="ctoth">${T("También en marcha","Also running")}: ${e2(others.join(", "))}</span>`:"")+liveTxt(L0.map(y=>y.c[0]).join(" "))+XB();
  if(b.innerHTML!==h)b.innerHTML=h;renderCt(x);try{renderLive(live().filter(o=>!L0.some(y=>String(y.c[0]).toUpperCase().includes(o.name.toUpperCase().split(" ")[0]))))}catch(e){}}
/* 2.13.12: aviso con antelación. Desde 3 días antes, «Este fin de semana: …» con el día y la hora de cada concurso del calendario.
   Se puede cerrar y no vuelve hasta el fin de semana siguiente. Mientras hay un concurso en marcha manda el aviso de arriba */
function soon(){const out=[];if(typeof CAL==="undefined"||typeof calDate!=="function")return out;const now=Date.now();
  for(const c of CAL){if(c[8]&&c[8].r==="w")continue;/* 2.18.18: los semanales no se anuncian como «próximos» */for(const y of [new Date().getUTCFullYear(),new Date().getUTCFullYear()+1]){const sat=calDate(y,c[2],c[3],c[8]);if(!sat)continue;const w=win(c,sat);if(!w)continue;
    const d=+w.st-now;if(d>0&&d<=3*864e5)out.push({c,st:w.st,en:w.en})}}return out.sort((a,b)=>a.st-b.st)}
const dayT=d=>{try{const now=new Date(),dd=Math.round((new Date(d.toDateString())-new Date(now.toDateString()))/864e5);
  const dn=dd===0?T("hoy","today"):dd===1?T("mañana","tomorrow"):d.toLocaleDateString(EN()?"en-GB":"es-ES",{weekday:"long"});return dn+" "+hhmm(d)+" ("+d.toISOString().slice(11,16)+" UTC)"}catch(e){return hhmm(d)}};
function week(){let w=document.getElementById("ctweekbn");const L=soon();const k=L.length?"wk|"+L[0].st.toISOString().slice(0,10):"";
  if(!L.length||LS.get("acracb_ctwkclose")===k){if(w)w.remove();return}
  if(!w){w=document.createElement("div");w.id="ctweekbn";w.className="ctnowbn ctweek";w.setAttribute("role","status");const ref=document.getElementById("albar")||document.querySelector(".updrow");if(!ref)return;ref.insertAdjacentElement("beforebegin",w)}
  const h=`<b>${T("Próximos concursos","Coming contests")}:</b> `+L.slice(0,4).map(y=>`<span class="ctwi">${e2(y.c[0])} <span class="ctm">${e2(y.c[1])}</span> · ${dayT(y.st)}</span>`).join(" · ")+(L.length>4?` · +${L.length-4}`:"")+
    ` <button type="button" class="lnk" data-ctcal>${T("Ver el calendario","See the calendar")}</button><button type="button" class="ctx" data-ctwkclose="${k}" aria-label="${T("Cerrar aviso de próximos concursos","Close coming contests notice")}" title="${T("Cerrar","Close")}">×</button>`;
  if(w.innerHTML!==h)w.innerHTML=h}
document.addEventListener("click",ev=>{const t=ev.target;if(!t.closest)return;const c=t.closest("[data-ctwkclose]");if(c){LS.set("acracb_ctwkclose",c.dataset.ctwkclose);week();return}
  if(t.closest("[data-ctcal]")){try{go("concursos")}catch(e){}}});
/* en la sección Concursos, arriba */
function renderCt(x){const sec=document.querySelector('section.page[data-pg="concursos"]');if(!sec)return;let c=document.getElementById("ctnowc");
  if(!x||LS.get("acracb_ctclose")===x.key){if(c)c.remove();return}if(!c){c=document.createElement("div");c.id="ctnowc";c.className="ctnowbn ctnowc";sec.insertBefore(c,sec.firstChild)}
  const K=x.plan?CONTESTS[x.plan]:null;
  const h=`<b>${T("En marcha ahora","Running now")}: ${e2(x.c[0])}</b> <span class="ctm">${e2(x.c[1])}</span> · ${whenEnd(x.en)}`+(K?`<p class="note">${e2(T(K.tip,K.tip))}</p><p class="note">${T("Multiplicadores","Multipliers")}: ${e2(K.mult)}.</p>`+(inIt(x)?"":`<button type="button" class="btn" data-ctjoin>${T("Participar","Take part")}</button>`):"")+XB();
  if(c.innerHTML!==h)c.innerHTML=h}
document.addEventListener("click",ev=>{const t=ev.target;if(!t.closest)return;const x=list()[0];if(!x)return;
  if(t.closest("[data-ctjoin]")){join(x,true);return}
  if(t.closest("[data-ctleave]")){leave(x);return}
  if(t.closest("[data-ctclose]")){LS.set("acracb_ctclose",x.key);draw();return}
  if(t.closest("[data-ctgo]")){try{go("concursos");selTab("concursos","c_live",true)}catch(e){}return}
  /* pasar a modo DX a mano durante el concurso cuenta como «no participo» */
  const mb=t.closest('.modes button[data-m="dx"]');if(mb&&x.plan){LS.set("acracb_ctdecl",x.key);LS.set("acracb_ctauto",null);try{restoreMode()}catch(e){}setTimeout(draw,50)}
  const mc=t.closest('.modes button[data-m="contest"]');if(mc){LS.set("acracb_ctdecl",null);setTimeout(draw,50)}},true);
/* 2.10.37: se envía por el mismo camino que el resto (service worker): «new Notification» no funciona en el iPhone, el iPad
   ni Android, y la marca de «ya avisado» solo se guarda si la notificación ha salido de verdad */
/* 2.11.14: avisa de TODOS los concursos del calendario: una hora antes de empezar y al empezar (cada uno una vez),
   también si coinciden varios a la vez */
function upcoming(){const out=[];if(typeof CAL==="undefined"||typeof calDate!=="function")return out;const now=Date.now();
  for(const c of CAL){if(c[8]&&c[8].r==="w")continue;/* 2.18.18: los semanales no se anuncian como «próximos» */for(const y of [new Date().getUTCFullYear(),new Date().getUTCFullYear()+1]){const sat=calDate(y,c[2],c[3],c[8]);if(!sat)continue;const w=win(c,sat);if(!w)continue;
    const d=+w.st-now;if(d>0&&d<=36e5)out.push({c,st:w.st,en:w.en,key:"pre|"+c[0]+"|"+w.st.toISOString()})}}return out}
function sentSet(){try{return new Set(JSON.parse(LS.get("acracb_ctnotif2")||"[]"))}catch(e){return new Set()}}
function markSent(k){const s=[...sentSet(),k].slice(-80);LS.set("acracb_ctnotif2",JSON.stringify(s))}
const hhmm=d=>{try{return d.toLocaleTimeString(EN()?"en-US":"es-ES",{hour:"2-digit",minute:"2-digit"})}catch(e){return d.toISOString().slice(11,16)+" UTC"}};
function notif(){try{if(!(window.ACRACB_notifOn&&ACRACB_notifOn())||!window.ACRACB_notify)return;const S=sentSet();let q=Promise.resolve();
  {const L=soon().filter(y=>+y.st-Date.now()<=2*864e5);if(L.length){const k="wk|"+L[0].st.toISOString().slice(0,10);if(!S.has(k))q=q.then(()=>ACRACB_notify(T("Concursos este fin de semana","Contests this weekend"),L.slice(0,4).map(y=>y.c[0]+" · "+dayT(y.st)).join(" · "),"ctwk")).then(ok=>{if(ok)markSent(k)}).catch(()=>{})}}
  for(const x of upcoming()){if(S.has(x.key))continue;q=q.then(()=>ACRACB_notify(T("Concurso dentro de una hora: ","Contest in one hour: ")+x.c[0],x.c[1]+" · "+T("empieza a las ","starts at ")+hhmm(x.st),"ctpre|"+x.c[0])).then(ok=>{if(ok)markSent(x.key)}).catch(()=>{})}
  for(const x of list()){if(S.has(x.key)||LS.get("acracb_ctnotif")===x.key)continue;
    q=q.then(()=>ACRACB_notify(T("Concurso en marcha: ","Contest running: ")+x.c[0],x.c[1]+" · "+whenEnd(x.en)+(x.plan?" · "+T("la plataforma ya está preparada para él","the platform is set up for it"):""),"ctnow|"+x.c[0])).then(ok=>{if(ok)markSent(x.key)}).catch(()=>{})}}catch(e){}}
/* 2.17.0: también al llegar spots nuevos, para los concursos detectados en el clúster */
(window.ACRACB_afterDraw=window.ACRACB_afterDraw||[]).push(()=>{try{draw()}catch(_){}});
function boot(){if(typeof CAL==="undefined"||typeof setMode!=="function"||!document.querySelector(".updrow"))return setTimeout(boot,400);
  try{draw();notif()}catch(e){console.error(e)}setInterval(()=>{if(!document.hidden)try{draw();notif()}catch(e){}},60000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
