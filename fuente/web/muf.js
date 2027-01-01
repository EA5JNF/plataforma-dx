/* ---- ACRACB 2.19.31: MUF y LUF en directo, en toda la plataforma y como capa del mapa ----
   Tres fuentes, cada una con su nombre para que no se confundan:
   · Previsión: el mismo cálculo de la plataforma (bandP, zonas del mundo) para la hora actual. La MUF prevista es la
     banda más alta con alguna zona abierta (≥ 50 %); la LUF prevista, la más baja. Depende de tu potencia y tu antena.
   · Medida: GloTEC (NOAA SWPC, dominio público). Rejilla mundial de 5° × 2,5° con la densidad y la altura del pico de
     la capa F2: foF2 = √(NmF2 / 1,24·10¹⁰) y MUF(3000) = foF2 · M, con M = 1490 / (hmF2 + 176) (entre 2,5 y 3,8).
     No existe ninguna medida pública en directo de la LUF.
   · Spots: lo que se está oyendo ahora (últimos 30 min) en enlaces de más de 1.000 km escuchados a menos de 2.500 km
     de tu QTH: la frecuencia más alta y la más baja.
   GloTEC pesa unos 2,5 MB: se descarga 8 s después de abrir, como mucho cada 15 min (cada 60 min con datos móviles,
   ahorro de datos o batería baja) y solo con la página a la vista. Se guarda en el dispositivo una rejilla compacta. */
(function(){
"use strict";
if(window.__hkMuf)return;window.__hkMuf=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const nf=(v,d)=>(+v).toFixed(d).replace(".",EN()?".":",");
const BASE="https://services.swpc.noaa.gov",PX="https://acracb-dx.ea5jnf.workers.dev/?u=",KEY="acracb_mufg";
const NX=72,NY=72,LON0=-177.5,LAT0=-88.75,DLON=5,DLAT=2.5;
let G=null,busy=false,lastTry=0;
/* rejilla guardada: MUF en MHz × 4, un byte por punto, en base64 */
try{const c=JSON.parse(localStorage.getItem(KEY)||"null");if(c&&c.q){const b=atob(c.q),a=new Float32Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i)/4;G={t:c.t,at:c.at,m:a}}}catch(_){}
function save(){try{let s="";for(let i=0;i<G.m.length;i++)s+=String.fromCharCode(Math.max(0,Math.min(255,Math.round(G.m[i]*4))));localStorage.setItem(KEY,JSON.stringify({t:G.t,at:G.at,q:btoa(s)}))}catch(_){}}
const lowData=()=>{try{const c=navigator.connection||{};if(c.saveData||c.type==="cellular"||/2g|3g/.test(c.effectiveType||""))return true}catch(_){}try{return !!(window.ACRACB_lowPower&&ACRACB_lowPower())}catch(_){return false}};
const maxAge=()=>(lowData()?60:15)*6e4;
async function get(u,max){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),30000);try{const r=await fetch(u,{signal:ac.signal,credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok)throw new Error("HTTP "+r.status);const t=await r.text();if(t.length>max)throw new Error("size");return JSON.parse(t)}finally{clearTimeout(tm)}}
async function get2(u,max){try{return await get(u,max)}catch(e){return await get(PX+encodeURIComponent(u),max)}}
async function load(force){if(busy||document.hidden)return;if(!force&&G&&Date.now()-G.at<maxAge())return;if(Date.now()-lastTry<5*6e4&&!force)return;
  busy=true;lastTry=Date.now();try{
  const idx=await get2(BASE+"/products/glotec/geojson_2d_urt.json",8e6);if(!Array.isArray(idx)||!idx.length)throw 0;
  const cand=idx.filter(x=>x&&x.url&&x.time_tag&&/^\/products\/glotec\//.test(x.url)).sort((a,b)=>Date.parse(b.time_tag)-Date.parse(a.time_tag)).slice(0,3);
  if(G&&cand[0]&&Date.parse(cand[0].time_tag)<=G.t){G.at=Date.now();save();return}
  let gj=null,ok=null;for(const c of cand){try{gj=await get2(BASE+c.url,8e6);ok=c;break}catch(_){}}if(!gj)throw 0;
  const m=new Float32Array(NX*NY).fill(NaN);
  for(const f of gj.features||[]){const c=f.geometry&&f.geometry.coordinates,p=f.properties;if(!c||!p||!(p.NmF2>0)||!(p.hmF2>0))continue;
    const i=Math.round((c[0]-LON0)/DLON),j=Math.round((c[1]-LAT0)/DLAT);if(i<0||i>=NX||j<0||j>=NY)continue;
    const fo=Math.sqrt(p.NmF2/1.24e10),M=Math.max(2.5,Math.min(3.8,1490/(p.hmF2+176)));m[j*NX+i]=fo*M}
  G={t:Date.parse(ok.time_tag),at:Date.now(),m};save();upd();try{if(typeof st!=="undefined"&&st.ly&&st.ly.muf&&st.page==="mapa"&&typeof drawMap==="function")drawMap()}catch(_){}}
 catch(_){}finally{busy=false}}
/* MUF(3000) medida en un punto: interpolación entre los cuatro puntos de la rejilla que lo rodean */
function mufAt(lon,lat){if(!G)return null;let x=(lon-LON0)/DLON;x=((x%NX)+NX)%NX;const y=Math.max(0,Math.min(NY-1,(lat-LAT0)/DLAT));
  const i0=Math.floor(x),i1=(i0+1)%NX,j0=Math.floor(y),j1=Math.min(NY-1,j0+1),fx=x-i0,fy=y-j0;let s=0,w=0;
  [[i0,j0,(1-fx)*(1-fy)],[i1,j0,fx*(1-fy)],[i0,j1,(1-fx)*fy],[i1,j1,fx*fy]].forEach(([i,j,k])=>{const v=G.m[j*NX+i];if(v===v&&k>0){s+=v*k;w+=k}});return w?s/w:null}
const HF=()=>{try{return BI().filter(b=>MHZ[b]<30).sort((a,b)=>MHZ[a]-MHZ[b])}catch(_){return []}};
function forecast(){try{const lh=localNow(),ts=TG(),bs=HF();if(!ts||!ts.length||!bs.length)return null;const open=bs.filter(b=>{for(const t of ts){if(bandP(t,lh,b)>=.5)return true}return false});
    if(!open.length)return {none:true};return {lo:open[0],hi:open[open.length-1]}}catch(_){return null}}
function gdist(a,b){const R=Math.PI/180,s=Math.sin((b[1]-a[1])*R/2)**2+Math.cos(a[1]*R)*Math.cos(b[1]*R)*Math.sin((b[0]-a[0])*R/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(s)))}
function heard(){try{const me=(typeof TXP!=="undefined"&&TXP)||[-0.5,38.4],now=Date.now();let lo=null,hi=null,n=0;
    for(const s of (typeof L!=="undefined"&&L&&L.spots)||[]){const f=parseFloat(s.f);if(!(f>1.7&&f<30)||!s.dx||!s.from||!s.from.length)continue;const t=Date.parse(s.utc);if(!(now-t<30*6e4))continue;
      if(!s.from.some(p=>gdist(p,me)<2500&&gdist(p,s.dx)>1000))continue;n++;if(lo==null||f<lo)lo=f;if(hi==null||f>hi)hi=f}
    return n?{lo,hi,n}:null}catch(_){return null}}
const bn=b=>{try{return BANDS[b]}catch(_){return ""}};
const mhz=v=>v>=10?nf(v,v>=20?0:1):nf(v,1);
function upd(){const bar=document.getElementById("mufbar");if(!bar)return;const fc=forecast(),me=(typeof TXP!=="undefined"&&TXP)||null,mm=me?mufAt(me[0],me[1]):null,hd=heard();
  const age=G?Math.round((Date.now()-G.t)/6e4):null,ok=fc&&!fc.none;
  /* 2.19.31: sencillo: MUF (medida y prevista), LUF (prevista) y lo que se oye; el detalle y las fuentes, al pasar el ratón */
  const tM=T(`MUF medida: saltos de 3.000 km sobre tu QTH, con la capa F2 de GloTEC (NOAA SWPC)${age!=null?`, datos de hace ${age} min`:""}. MUF prevista: banda más alta abierta desde tu estación a esta hora.`,`Measured MUF: 3,000 km hops over your QTH, from the GloTEC F2 layer (NOAA SWPC)${age!=null?`, data ${age} min old`:""}. Forecast MUF: highest band open from your station at this hour.`);
  const tL=T("LUF prevista: banda más baja abierta desde tu estación a esta hora (depende de tu potencia y tu antena). La LUF no se mide en directo en ningún sitio.","Forecast LUF: lowest band open from your station at this hour (depends on your power and antenna). LUF is not measured live anywhere.");
  const tS=T("Frecuencias más baja y más alta de los spots de los últimos 30 min en enlaces de más de 1.000 km escuchados cerca de ti.","Lowest and highest frequencies of the spots from the last 30 min on paths over 1,000 km heard near you.");
  const html=`<span class="mfi" title="${tM}"><b>MUF</b> ${mm!=null?`${mhz(mm)} MHz <span class="mfk">${T("medida","measured")}</span>`:`<span class="mfk">${busy?T("descargando…","loading…"):"—"}</span>`}${ok?` · ${mhz(MHZ[fc.hi])} MHz <span class="mfk">${T("prevista","forecast")}</span>`:""}</span>`+
    `<span class="mfi" title="${tL}"><b>LUF</b> ${ok?`${mhz(MHZ[fc.lo])} MHz <span class="mfk">${T("prevista","forecast")}</span>`:"—"}</span>`+
    `<span class="mfi" title="${tS}"><b>${T("Se oye","Heard")}</b> ${hd?`${mhz(hd.lo)}–${mhz(hd.hi)} MHz`:"—"}</span>`+
    `<button type="button" class="mfmap" data-mufmap>${T("Mapa","Map")}</button>`;
  if(bar.__h!==html){bar.innerHTML=html;bar.__h=html}}
function place(){if(document.getElementById("mufbar"))return true;const h=document.querySelector("header.top");if(!h)return false;
  const d=document.createElement("div");d.id="mufbar";d.className="mufbar";d.setAttribute("role","status");d.setAttribute("aria-live","off");h.appendChild(d);upd();return true}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mufmap]");if(!b)return;try{st.ly.muf=true;store.set("ly",JSON.stringify(st.ly));go("mapa");renderBandSeg();drawMap();load(false)}catch(_){}});
/* capa del mapa: franjas de color según la banda más alta que llega (MUF(3000)); se dibuja por filas uniendo celdas iguales */
const LV=[[28,7],[24.89,6],[21,5],[18.068,4],[14,3],[10.1,9],[7,2],[5.35,8],[3.5,1]];
function lvOf(v){for(const [f,b] of LV)if(v>=f)return b;return 0}
/* 2.19.31: la capa tiene tres vistas: MUF medida (GloTEC, ahora), MUF prevista y LUF prevista (cálculo de la plataforma
   para tu estación, a la hora elegida en el mapa, en cada zona del mundo) */
let MV="med";try{const v=localStorage.getItem("acracb_mufv");if(["med","fmuf","fluf"].includes(v))MV=v}catch(_){}
function fcLayer(Z,path,luf){let lh;try{lh=st.mhour}catch(_){lh=localNow()}const bs=HF();if(!bs.length)return;const g=Z.append("g").attr("class","muflyr muffc").attr("aria-hidden","true");
  for(const t of TG()){if(t.lat==null||t.lon==null)continue;const open=bs.filter(b=>bandP(t,lh,b)>=.5);if(!open.length)continue;const b=luf?open[0]:open[open.length-1];
    g.append("path").attr("d",path(d3.geoCircle().center([t.lon,t.lat]).radius(3.2)())).attr("fill",BC[b]||"#888")}}
window.ACRACB_mufLayer=function(Z,path){if(MV!=="med"){try{fcLayer(Z,path,MV==="fluf")}catch(_){}return}if(!G){load(true);return}const by={};
  for(let j=0;j<NY;j++){let run=null;const lat=LAT0+j*DLAT;for(let i=0;i<=NX;i++){const v=i<NX?G.m[j*NX+i]:NaN,b=v===v?lvOf(v):-1;
      if(run&&run.b===b)continue;if(run&&run.b>=0){const w0=LON0+run.i*DLON-DLON/2,w1=LON0+i*DLON-DLON/2,s=lat-DLAT/2,n=lat+DLAT/2,ring=[];
        for(let x=w0;x<w1;x+=DLON)ring.push([x,s]);ring.push([w1,s]);for(let x=w1;x>w0;x-=DLON)ring.push([x,n]);ring.push([w0,n]);ring.push([w0,s]);(by[run.b]=by[run.b]||[]).push([ring.reverse()])}
      run={b,i}}}
  const g=Z.append("g").attr("class","muflyr").attr("aria-hidden","true");
  Object.keys(by).forEach(b=>g.append("path").attr("d",path({type:"MultiPolygon",coordinates:by[b]})).attr("fill",BC[+b]||"#888"));};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mufv]");if(!b)return;MV=b.dataset.mufv;try{localStorage.setItem("acracb_mufv",MV)}catch(_){}try{drawMap()}catch(_){}try{ACRACB_mufLegend()}catch(_){}});
window.ACRACB_mufLegend=function(){const lg=document.getElementById("mlegend");if(!lg)return;let x=document.getElementById("mufleg");const on=!!(typeof st!=="undefined"&&st.ly&&st.ly.muf);
  if(!on){if(x)x.remove();return}if(!x){x=document.createElement("div");x.id="mufleg";x.className="mufleg"}if(lg.nextSibling!==x)lg.after(x);
  const age=G?Math.round((Date.now()-G.t)/6e4):null;
  const sw=`<div class="seg mufsw" role="group" aria-label="${T("Qué mostrar","What to show")}">${[["med",T("MUF medida","Measured MUF")],["fmuf",T("MUF prevista","Forecast MUF")],["fluf",T("LUF prevista","Forecast LUF")]].map(([k,l])=>`<button type="button" data-mufv="${k}" aria-pressed="${MV===k}">${l}</button>`).join("")}</div>`;
  if(MV!=="med"){x.innerHTML=sw+`<b>${MV==="fmuf"?T("Banda más alta abierta hacia cada zona","Highest band open to each zone"):T("Banda más baja abierta hacia cada zona","Lowest band open to each zone")}</b>`+
    HF().slice().reverse().map(b=>`<span><i style="background:${BC[b]}"></i>${BANDS[b]}</span>`).join("")+`<span class="note">${T("A la hora elegida en el mapa, con tu potencia y tu antena.","At the hour chosen on the map, with your power and antenna.")}</span>`;return}
  x.innerHTML=sw+`<b>${T("Banda más alta que llega en cada zona (saltos de 3.000 km)","Highest band that gets through in each area (3,000 km hops)")}</b>`+
    LV.map(([f,b])=>`<span><i style="background:${BC[b]}"></i>${BANDS[b]}</span>`).join("")+`<span><i style="background:${BC[0]}"></i>${BANDS[0]}</span>`+
    `<span class="note">${G?T(`Medida hace ${age} min · GloTEC, NOAA SWPC`,`Measured ${age} min ago · GloTEC, NOAA SWPC`):T("Descargando los datos de GloTEC…","Downloading GloTEC data…")}</span>`};
window.ACRACB_muf={at:mufAt,load,get state(){return G}};
function boot(){if(!place())return setTimeout(boot,500);setTimeout(()=>load(false),8000);
  setInterval(()=>{upd();if(!document.hidden)load(false)},60000);addEventListener("acracb-upd",()=>setTimeout(upd,500));
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){upd();load(false)}});
  let tt=0;try{new MutationObserver(()=>{clearTimeout(tt);tt=setTimeout(upd,400)}).observe(document.getElementById("ssum")||document.body,{childList:true,subtree:true,characterData:true})}catch(_){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
