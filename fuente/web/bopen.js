/* ---- ACRACB 2.19.0: «Banda abierta hacia…» ----
   Avisa cuando una banda se abre DE VERDAD hacia la zona que elijas. No es una previsión: se mira en los spots del clúster
   y del Reverse Beacon de los últimos 20 minutos quién se está oyendo entre tu zona (a menos de 2.000 km de tu QTH)
   y la zona elegida, en los dos sentidos:
     - estaciones de esa zona oídas por alguien cerca de ti;
     - estaciones cerca de ti oídas por alguien de esa zona.
   Con dos estaciones distintas o más, la banda se da por abierta. Si tienes las notificaciones activadas, avisa al abrirse
   (como mucho una vez cada 3 horas por banda y zona) y respeta el silencio de los avisos. */
(function(){
"use strict";
if(window.__hkBO)return;window.__hkBO=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const e2=s=>String(s==null?"":s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const K="acracb_bo",KN="acracb_bon",WIN=20,NEAR=2000,MINST=2,RENOT=3*36e5;
/* bandas de HF y 6 m, en orden de frecuencia (índices de BANDS) */
const BO=[0,1,8,2,9,3,4,5,6,7,10];
const RG=[["na","Norteamérica","North America"],["ca","Caribe y Centroamérica","Caribbean and Central America"],["sa","Sudamérica","South America"],
  ["af","África","Africa"],["ja","Japón","Japan"],["as","Resto de Asia","Rest of Asia"],["oc","Oceanía","Oceania"],["an","Antártida","Antarctica"]];
const rgName=k=>{const r=RG.find(x=>x[0]===k);return r?T(r[1],r[2]):k};
const bName=b=>{try{return BANDS[b]}catch(e){return String(b)}};
function cfg(){let o={};try{o=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
  return {b:(Array.isArray(o.b)?o.b:[]).filter(x=>BO.includes(x)),r:(Array.isArray(o.r)?o.r:[]).filter(x=>RG.some(g=>g[0]===x))}}
function save(c){try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}}
function km(a,b){const R=6371,d=Math.PI/180,la1=a[1]*d,la2=b[1]*d,dl=(b[1]-a[1])*d,dn=(b[0]-a[0])*d;
  const h=Math.sin(dl/2)**2+Math.cos(la1)*Math.cos(la2)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(h)))}
const okP=p=>Array.isArray(p)&&p.length===2&&isFinite(p[0])&&isFinite(p[1]);
function me(){try{return okP(TXP)?TXP:null}catch(e){return null}}
/* zona de una posición [lon,lat]; Japón por su DXCC cuando se sabe (339) y, si no, por su recuadro (sin Corea) */
function rgOf(p,dxcc){if(+dxcc===339)return "ja";if(!okP(p))return null;const lon=p[0],lat=p[1];
  if(lon>=129&&lon<=146.5&&lat>=30&&lat<=45.8&&!(lon<130.6&&lat>34.6))return "ja";
  let c=null;try{c=window.ACRACB_cont?ACRACB_cont(p):null}catch(e){}
  if(c==="NA")return lat<24?"ca":"na";if(c==="SA")return "sa";if(c==="AF")return "af";if(c==="AS")return "as";if(c==="OC")return "oc";if(c==="AN")return "an";return null}
/* estado de una banda hacia una zona: estaciones distintas oídas en los últimos 20 minutos */
function state(b,r){const M=me();if(!M)return null;const now=Date.now(),seen=new Map();
  let SP=[];try{SP=(typeof L!=="undefined"&&L&&L.spots)||[]}catch(e){}
  for(const s of SP){if(s.band!==b)continue;const t=Date.parse(s.utc||"");if(isNaN(t)||now-t>WIN*6e4||t-now>5*6e4)continue;
    const fr=Array.isArray(s.from)?s.from:[],by=Array.isArray(s.by)?s.by:[s.by];
    const dxIn=rgOf(s.dx,s.dxcc)===r,dxNear=okP(s.dx)&&km(M,s.dx)<=NEAR;
    fr.forEach((p,i)=>{if(!okP(p))return;
      /* la estación de esa zona, oída cerca de ti */
      if(dxIn&&km(M,p)<=NEAR){const c=s.call;const o=seen.get(c);if(!o||o.t<t)seen.set(c,{c,t})}
      /* una estación cerca de ti, oída desde esa zona: cuenta quien la oye */
      else if(dxNear&&rgOf(p)===r){const c=String(by[i]||"").replace(/-#$/,"");if(!c)return;const o=seen.get(c);if(!o||o.t<t)seen.set(c,{c,t})}})}
  const a=[...seen.values()].sort((x,y)=>y.t-x.t);return {open:a.length>=MINST,n:a.length,calls:a.map(x=>x.c),last:a.length?a[0].t:null}}
function pairs(){const c=cfg(),o=[];c.b.forEach(b=>c.r.forEach(r=>o.push([b,r])));return o}
/* notificaciones: al abrirse, como mucho una vez cada 3 horas por banda y zona */
function sentMap(){try{const v=JSON.parse(localStorage.getItem(KN)||"{}");return v&&typeof v==="object"?v:{}}catch(e){return {}}}
let BUSY=false;
function check(){if(BUSY)return;const P=pairs();if(!P.length)return;
  if(!(window.ACRACB_notifOn&&ACRACB_notifOn())||!window.ACRACB_notify)return;if(window.ACRACB_alMuted&&ACRACB_alMuted())return;
  const S=sentMap(),now=Date.now(),fresh=[];
  for(const [b,r] of P){const s=state(b,r);if(!s||!s.open)continue;const k=b+"|"+r;if(S[k]&&now-S[k]<RENOT)continue;fresh.push({b,r,s,k})}
  if(!fresh.length)return;BUSY=true;
  const f=fresh[0],ag=Math.max(0,Math.round((now-f.s.last)/6e4));
  const title=fresh.length>1?T(`${fresh.length} bandas abiertas hacia donde vigilas`,`${fresh.length} bands open where you are watching`):T(`${bName(f.b)} abierta hacia ${rgName(f.r)}`,`${bName(f.b)} open to ${rgName(f.r)}`);
  const body=fresh.length>1?fresh.slice(0,4).map(x=>`${bName(x.b)} → ${rgName(x.r)}`).join(" · ")+(fresh.length>4?" …":"")
    :T(`${f.s.n} estaciones en los últimos ${WIN} min: ${f.s.calls.slice(0,4).join(", ")}${f.s.n>4?"…":""} · último spot hace ${ag} min`,`${f.s.n} stations in the last ${WIN} min: ${f.s.calls.slice(0,4).join(", ")}${f.s.n>4?"…":""} · last spot ${ag} min ago`);
  Promise.resolve(ACRACB_notify(title,body,"acracb-bo-"+f.k,"")).then(ok=>{if(ok){const S2=sentMap();fresh.forEach(x=>S2[x.k]=Date.now());
    for(const k in S2)if(Date.now()-S2[k]>24*36e5)delete S2[k];try{localStorage.setItem(KN,JSON.stringify(S2))}catch(e){}}}).finally(()=>{BUSY=false})}
/* el bloque, dentro de Avisos DX, junto a «Avisar también de» */
let OPEN=false;
function row(){const c=cfg(),P=pairs(),M=me();const st=P.map(([b,r])=>({b,r,s:state(b,r)}));const op=st.filter(x=>x.s&&x.s.open);
  const chip=(k,v,on,tx)=>`<button type="button" data-bo="${k}:${v}" aria-pressed="${on}">${tx}</button>`;
  const now=Date.now(),ago=t=>{const m=Math.max(0,Math.round((now-t)/6e4));return m<1?T("hace menos de 1 min","under 1 min ago"):T(`hace ${m} min`,`${m} min ago`)};
  const sum=P.length?T(`${P.length} vigilada${P.length===1?"":"s"} · ${op.length} abierta${op.length===1?"":"s"} ahora`,`${P.length} watched · ${op.length} open now`):T("apagado","off");
  let list="";
  if(!M)list=`<p class="note">${T("Pon tu QTH en «Ahora › Tu QTH» para saber qué estaciones están cerca de ti.","Set your QTH in «Now › Your QTH» so it knows which stations are near you.")}</p>`;
  else if(!P.length)list=`<p class="note">${T("Elige al menos una banda y una zona.","Choose at least one band and one area.")}</p>`;
  else{list=op.map(x=>`<p class="bost bopen"><b>${e2(bName(x.b))} → ${e2(rgName(x.r))}</b> <span class="bok">${T("abierta","open")}</span> · ${x.s.n} ${T("estaciones","stations")}: ${e2(x.s.calls.slice(0,5).join(", "))}${x.s.n>5?"…":""} · ${T("último spot","last spot")} ${ago(x.s.last)}</p>`).join("");
    const cl=st.filter(x=>!(x.s&&x.s.open));
    if(cl.length)list+=`<p class="note bost">${T("Sin señales suficientes ahora","Not enough signals now")}: ${e2(cl.map(x=>`${bName(x.b)} → ${rgName(x.r)}${x.s&&x.s.n?` (${x.s.n})`:""}`).join(" · "))}.</p>`;
    if(!(window.ACRACB_notifOn&&ACRACB_notifOn()))list+=`<p class="note">${T("Activa «Avisarme con una notificación», arriba, para que te avise aunque no estés mirando.","Turn on «Notify me», above, so it alerts you even when you are not looking.")}</p>`}
  return `<details class="alxr alxd bod"${OPEN?" open":""}><summary class="alxh">${T("Banda abierta hacia…","Band open to…")}${(()=>{try{return localStorage.getItem(K)==null}catch(e){return false}})()?` <span class="nwb">${T("NUEVO","NEW")}</span>`:""} <span class="alxn">${e2(sum)}</span></summary><div class="bobox">
  <p class="note">${T(`Te avisa cuando una banda se abre de verdad hacia la zona que elijas. No es una previsión: mira en el clúster y en el Reverse Beacon quién se está oyendo en los últimos ${WIN} minutos entre tu zona (a menos de 2.000 km de tu QTH) y esa otra zona, en los dos sentidos. Con dos estaciones distintas o más, la da por abierta.`,`It alerts you when a band really opens to the area you choose. It is not a forecast: it looks in the cluster and the Reverse Beacon for who is being heard in the last ${WIN} minutes between your area (within 2,000 km of your QTH) and that other area, both ways. With two different stations or more, it counts as open.`)}</p>
  <span class="bol">${T("Bandas","Bands")}</span><div class="seg bosg" role="group" aria-label="${T("Bandas","Bands")}">${BO.map(b=>chip("b",b,c.b.includes(b),e2(bName(b)))).join("")}</div>
  <span class="bol">${T("Hacia","To")}</span><div class="seg bosg" role="group" aria-label="${T("Hacia","To")}">${RG.map(r=>chip("r",r[0],c.r.includes(r[0]),e2(T(r[1],r[2])))).join("")}</div>
  <div class="bolist" aria-live="polite">${list}</div></div></details>`}
window.ACRACB_boRow=row;
document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains("bod"))OPEN=d.open},true);
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-bo]");if(!t)return;const [k,v]=t.dataset.bo.split(":");const c=cfg();
  if(k==="b"){const b=+v;c.b=c.b.includes(b)?c.b.filter(x=>x!==b):c.b.concat(b).sort((x,y)=>BO.indexOf(x)-BO.indexOf(y))}
  else{c.r=c.r.includes(v)?c.r.filter(x=>x!==v):c.r.concat(v).sort((x,y)=>RG.findIndex(g=>g[0]===x)-RG.findIndex(g=>g[0]===y))}
  save(c);const y0=t.getBoundingClientRect().top;
  try{window.ACRACB_alertCards&&ACRACB_alertCards()}catch(e){}
  try{const nb=document.querySelector(`#alerts [data-bo="${k}:${v}"]`);if(nb){const dy=nb.getBoundingClientRect().top-y0;if(Math.abs(dy)>1)window.scrollBy(0,dy);try{nb.focus({preventScroll:true})}catch(e){}}}catch(e){}
  setTimeout(()=>{try{check()}catch(e){}},50)});
/* se comprueba cada vez que llegan avisos nuevos (también en segundo plano) y cada minuto con la página a la vista */
function hook(){try{const a0=renderAlerts;renderAlerts=function(){const v=a0.apply(this,arguments);try{check()}catch(e){}return v}}catch(e){}try{check()}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(hook,40));else setTimeout(hook,40);
setInterval(()=>{try{check()}catch(e){}},60000);
window.ACRACB_boState=state;
})();
