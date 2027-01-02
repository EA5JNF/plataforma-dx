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
const maxAge=()=>(lowData()?30:15)*6e4;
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
  G={t:Date.parse(ok.time_tag),at:Date.now(),m};save();
  /* 2.19.38: se deja también el punto de tu QTH para la tarjeta «Ionosfera medida sobre tu QTH» (Ahora › Tu QTH), que así
     no vuelve a descargar los mismos 2,5 MB */
  try{const P=(typeof TXP!=="undefined"&&TXP)||[-0.67,38.63];let best=null,bd=1e9;for(const f of gj.features||[]){const c=f.geometry&&f.geometry.coordinates,q=f.properties;if(!c||!q)continue;let dl=Math.abs(c[0]-P[0]);if(dl>180)dl=360-dl;const d=dl*Math.cos(P[1]*Math.PI/180)**2+Math.abs(c[1]-P[1])*2;if(d<bd){bd=d;best={c,q}}}
    if(best)localStorage.setItem("acracb_glotec",JSON.stringify({at:Date.now(),t:G.t,pt:best.c,tec:+best.q.tec,an:+best.q.anomaly,hm:+best.q.hmF2,nm:+best.q.NmF2,ll:P.join(",")}))}catch(_){}upd();try{if(typeof renderQTH==="function")renderQTH()}catch(_){}try{if(typeof st!=="undefined"&&st.ly&&st.ly.muf&&st.page==="mapa"&&typeof drawMap==="function")drawMap()}catch(_){}}
 catch(_){}finally{busy=false}}
/* MUF(3000) medida en un punto: interpolación entre los cuatro puntos de la rejilla que lo rodean */
/* 2.19.38: la MUF de tu QTH se calcula igual que en «Ionosfera medida sobre tu QTH» (el punto de la rejilla más cercano),
   para que las dos tarjetas digan lo mismo */
function qthMuf(){try{const c=JSON.parse(localStorage.getItem("acracb_glotec")||"null"),P=(typeof TXP!=="undefined"&&TXP)||null;
  if(c&&c.nm>0&&c.hm>0&&(!c.ll||!P||c.ll===P.join(","))){const fo=Math.sqrt(c.nm/1.24e10),M=Math.max(2.5,Math.min(3.8,1490/(c.hm+176)));return fo*M}}catch(_){}
  const P=(typeof TXP!=="undefined"&&TXP)||null;return P?mufAt(P[0],P[1]):null}
function mufAt(lon,lat){if(!G)return null;let x=(lon-LON0)/DLON;x=((x%NX)+NX)%NX;const y=Math.max(0,Math.min(NY-1,(lat-LAT0)/DLAT));
  const i0=Math.floor(x),i1=(i0+1)%NX,j0=Math.floor(y),j1=Math.min(NY-1,j0+1),fx=x-i0,fy=y-j0;let s=0,w=0;
  [[i0,j0,(1-fx)*(1-fy)],[i1,j0,fx*(1-fy)],[i0,j1,(1-fx)*fy],[i1,j1,fx*fy]].forEach(([i,j,k])=>{const v=G.m[j*NX+i];if(v===v&&k>0){s+=v*k;w+=k}});return w?s/w:null}
const HF=()=>{try{return BI().filter(b=>MHZ[b]<30).sort((a,b)=>MHZ[a]-MHZ[b])}catch(_){return []}};
/* una banda cuenta como abierta para DX si llega (≥ 50 %) a 3 zonas o más a más de 1.000 km */
function openBands(lh){const ts=TG(),bs=HF();if(!ts||!ts.length||!bs.length)return null;return bs.filter(b=>{let n=0;for(const t of ts){if((t.km==null||t.km>=1000)&&bandP(t,lh,b)>=.5&&++n>=3)return true}return false})}
function forecast(){try{return fcAt(localNow())}catch(_){return null}}
function gdist(a,b){const R=Math.PI/180,s=Math.sin((b[1]-a[1])*R/2)**2+Math.cos(a[1]*R)*Math.cos(b[1]*R)*Math.sin((b[0]-a[0])*R/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(s)))}
function heard(){try{const me=(typeof TXP!=="undefined"&&TXP)||[-0.5,38.4],now=Date.now();let lo=null,hi=null,n=0;const by={};
    for(const s of (typeof L!=="undefined"&&L&&L.spots)||[]){const f=parseFloat(s.f);if(!(f>1.7&&f<30)||!s.dx||!s.from||!s.from.length)continue;const t=Date.parse(s.utc);if(!(now-t<30*6e4))continue;
      if(!s.from.some(p=>gdist(p,me)<2500&&gdist(p,s.dx)>1000))continue;n++;if(lo==null||f<lo)lo=f;if(hi==null||f>hi)hi=f;
      /* 2.19.35: también por continente del DX que se oye */
      const c=s.cont||"?";const k=by[c]||(by[c]={lo:f,hi:f,n:0});k.n++;if(f<k.lo)k.lo=f;if(f>k.hi)k.hi=f}
    return n?{lo,hi,n,by}:null}catch(_){return null}}
const bn=b=>{try{return BANDS[b]}catch(_){return ""}};
/* 2.19.46: la MUF y la LUF previstas son una banda: se muestran con el comienzo de esa banda (10 m → 28 MHz), igual que los cortes de la capa
   del mapa. Antes salía la frecuencia de referencia de la banda (10 m → 28,5, redondeado a «29 MHz»), que no casaba con la MUF oída */
const EDG={0:1.8,1:3.5,2:7,3:14,4:18.068,5:21,6:24.89,7:28,8:5.35,9:10.1};const BF=b=>EDG[b]!=null?EDG[b]:MHZ[b];
const fq=v=>{const r=Math.round(v*10)/10;return nf(r,r%1?1:0)};
const mhz=v=>fq(v);
/* 2.19.32: los datos van dentro del bloque del Sol y la propagación (arriba, en todas las secciones): una línea bajo la
   previsión y, al desplegarlo, una tarjeta «Frecuencias útiles» con las próximas horas */
const bvar=b=>{try{return `var(--b${String(BANDS[b]).replace(/\s*c?m$/,"")})`}catch(_){return "inherit"}};
function bandOfF(f){let r=null;for(const b of HF())if(MHZ[b]<=f*1.02)r=b;return r}
const col=f=>{const b=bandOfF(f);return b==null?"inherit":bvar(b)};
function fcAt(lh){try{const open=openBands(lh);if(!open)return null;return open.length?{lo:open[0],hi:open[open.length-1]}:{none:true}}catch(_){return null}}
window.ACRACB_mufHead=function(){const fc=forecast(),hd=heard(),ok=fc&&!fc.none;if(!hd&&!ok)return "";
  /* 2.19.40: coherente con las bandas de arriba: MUF y LUF de lo que se está oyendo ahora (los spots cerca de ti en enlaces
     de más de 1.000 km) y, detrás, la previsión. La MUF de GloTEC sobre tu QTH va en la tarjeta desplegada: mide la
     vertical de tu QTH y no los caminos DX, que rebotan en otras zonas, y por eso podía contradecir lo que se oye */
  const b=f=>`<b style="color:${col(f)}">${mhz(f)}</b>`;
  if(hd)return `<span class="sthmuf"><span class="smg"><span class="smk">MUF</span>${b(hd.hi)}<span class="smk">LUF</span>${b(hd.lo)}<small class="smu">MHz ${T("oído ahora","heard now")}</small></span>${ok?`<span class="smg"><small>${T("previsión","forecast")}</small>${b(BF(fc.lo))}–${b(BF(fc.hi))}</span>`:""}</span>`;
  return `<span class="sthmuf"><span class="smg"><span class="smk">MUF</span>${b(BF(fc.hi))}<span class="smk">LUF</span>${b(BF(fc.lo))}<small class="smu">MHz ${T("previstas","forecast")}</small></span></span>`};
/* 2.19.46: la MUF y la foF2 medidas sobre tu QTH, para que «Tu QTH» muestre lo mismo que esta tarjeta (antes allí salía una estimación distinta) */
window.ACRACB_qthIono=function(){try{const age=G?Math.round((Date.now()-G.t)/6e4):null;if(age==null||age>=180)return null;const m=qthMuf();if(m==null)return null;
  let fo=null;try{const c=JSON.parse(localStorage.getItem("acracb_glotec")||"null");if(c&&c.nm>0)fo=Math.sqrt(c.nm/1.24e10)}catch(_){}return {muf:m,fo,age,txt:mhz(m),fot:fo!=null?fq(fo):null}}catch(_){return null}};
window.ACRACB_mufBody=function(){const fc=forecast(),me=(typeof TXP!=="undefined"&&TXP)||null,mm0=qthMuf(),hd=heard(),ok=fc&&!fc.none;
  const age=G?Math.round((Date.now()-G.t)/6e4):null,mm=age!=null&&age<180?mm0:null;
  const row=(k,v,c,m)=>`<div class="st3r"><span class="st3k">${k}</span><b class="st3v" style="color:${c}">${v}</b><span class="st3m">${m}</span></div>`;
  let h=row(T("MUF sobre tu QTH","MUF over your QTH"),mm!=null?mhz(mm)+" MHz":"—",mm!=null?col(mm):"inherit",mm!=null?T(`medida en la vertical de tu locator (saltos de 3.000 km) · GloTEC (NOAA), hace ${age} min. Los DX lejanos rebotan en otras zonas y pueden llegar más arriba`,`measured straight above your locator (3,000 km hops) · GloTEC (NOAA), ${age} min ago. Distant DX bounces off other areas and may reach higher`):(busy?T("descargando…","loading…"):T("sin datos todavía","no data yet")));
  h+=row(T("MUF prevista","Forecast MUF"),ok?fq(BF(fc.hi))+" MHz":"—",ok?bvar(fc.hi):"inherit",ok?T(`banda más alta abierta para DX ahora: ${BANDS[fc.hi]}`,`highest band open for DX now: ${BANDS[fc.hi]}`):T("ninguna banda abierta","no band open"));
  h+=row(T("LUF prevista","Forecast LUF"),ok?fq(BF(fc.lo))+" MHz":"—",ok?bvar(fc.lo):"inherit",ok?T(`banda más baja abierta para DX ahora: ${BANDS[fc.lo]}`,`lowest band open for DX now: ${BANDS[fc.lo]}`):"");
  h+=row(T("Se oye (MUF y LUF reales)","Heard (real MUF and LUF)"),hd?`${mhz(hd.lo)}–${mhz(hd.hi)} MHz`:"—","inherit",hd?T(`${hd.n} spots de los últimos 30 min cerca de ti`,`${hd.n} spots from the last 30 min near you`):T("sin spots cerca ahora","no spots nearby now"));
  if(hd&&hd.by){const CN={EU:T("Europa","Europe"),NA:T("Norteamérica","North America"),SA:T("Sudamérica","South America"),AF:T("África","Africa"),AS:"Asia",OC:T("Oceanía","Oceania"),AN:T("Antártida","Antarctica")};
    const ks=Object.keys(hd.by).filter(k=>CN[k]).sort((a,b)=>hd.by[b].n-hd.by[a].n);
    if(ks.length)h+=`<div class="mfcz"><div class="mftl">${T("Se oye, por continente del DX","Heard, by DX continent")}</div>${ks.map(k=>{const v=hd.by[k];return `<div class="mftr mfcr"><span class="mfcn">${CN[k]}</span><span class="mftc"><b style="color:${col(v.lo)}">${mhz(v.lo)}</b>${v.hi>v.lo?`–<b style="color:${col(v.hi)}">${mhz(v.hi)}</b>`:""} <small>MHz</small></span><span class="mftc mfcs"><small>${v.n} spot${v.n===1?"":"s"}</small></span></div>`}).join("")}</div>`}
  /* 2.19.34: próximas horas en tabla sencilla (hora · LUF · MUF), en vez de barras de color sin rótulos */
  let lh0=12;try{lh0=localNow()}catch(_){}let rows="";const cell=b=>`<span class="mftc"><b style="color:${bvar(b)}">${BANDS[b]}</b> <small>${fq(BF(b))} MHz</small></span>`;
  for(let k=0;k<8;k++){const lh=(lh0+k*3)%24,f=fcAt(lh);const lbl=k===0?T("ahora","now"):String(lh).padStart(2,"0")+":00";
    rows+=`<div class="mftr${k===0?" mftn":""}"><span class="mfth">${lbl}</span>${f&&!f.none?cell(f.lo)+cell(f.hi):`<span class="mftc mftx">${T("nada abierto","nothing open")}</span>`}</div>`}
  h+=`<div class="mft"><div class="mftl">${T("Próximas horas: bandas útiles para DX, de la LUF a la MUF previstas","Next hours: usable DX bands, from forecast LUF to MUF")}</div><div class="mftr mfthd"><span class="mfth">${T("Hora","Time")}</span><span class="mftc">LUF</span><span class="mftc">MUF</span></div>${rows}</div>`;
  h+=`<button type="button" class="btn mfmap" data-mufmap>${T("Ver en el mapa","Show on the map")}</button>`;
  return `<section class="mufsec"><h4>${T("Frecuencias útiles (MUF y LUF)","Usable frequencies (MUF and LUF)")}</h4>${h}</section>`};
function upd(){try{window.ACRACB_stPlace&&ACRACB_stPlace()}catch(_){}}
function place(){return true}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mufmap]");if(!b)return;try{const d=b.closest("details");if(d)d.open=false}catch(_){}
  try{st.ly.muf=true;store.set("ly",JSON.stringify(st.ly));go("mapa");renderBandSeg();drawMap();load(false)}catch(_){}
  /* 2.19.34: se cierra el bloque desplegado y se lleva la vista al mapa (antes el mapa se abría debajo, fuera de la pantalla, y parecía que el botón no hacía nada) */
  setTimeout(()=>{try{const m=document.getElementById("mapcard");if(m)m.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){}},120);});
/* capa del mapa: franjas de color según la banda más alta que llega (MUF(3000)); se dibuja por filas uniendo celdas iguales */
const LV=[[28,7],[24.89,6],[21,5],[18.068,4],[14,3],[10.1,9],[7,2],[5.35,8],[3.5,1]];
function lvOf(v){for(const [f,b] of LV)if(v>=f)return b;return 0}
/* 2.19.31: la capa tiene tres vistas: MUF medida (GloTEC, ahora), MUF prevista y LUF prevista (cálculo de la plataforma
   para tu estación, a la hora elegida en el mapa, en cada zona del mundo) */
let MV="med";try{const v=localStorage.getItem("acracb_mufv");if(["med","fmuf","fluf"].includes(v))MV=v}catch(_){}
/* 2.19.46: la previsión se pinta como la medida: una rejilla continua de 4° en la que cada celda toma la zona de destino más cercana
   (hasta 1.800 km; más lejos no hay zona y se deja sin color). Antes eran círculos sueltos en cada zona y no se veían franjas */
function runs(nx,ny,lon0,lat0,dlon,dlat,at){const by={};
  for(let j=0;j<ny;j++){let run=null;const lat=lat0+j*dlat;for(let i=0;i<=nx;i++){const b=i<nx?at(i,j):-1;
      if(run&&run.b===b)continue;if(run&&run.b>=0){const w0=lon0+run.i*dlon-dlon/2,w1=lon0+i*dlon-dlon/2,s=lat-dlat/2,n=lat+dlat/2,ring=[];
        for(let x=w0;x<w1;x+=dlon)ring.push([x,s]);ring.push([w1,s]);for(let x=w1;x>w0;x-=dlon)ring.push([x,n]);ring.push([w0,n]);ring.push([w0,s]);(by[run.b]=by[run.b]||[]).push([ring.reverse()])}
      run={b,i}}}return by}
function paint(Z,path,by,cls){const g=Z.append("g").attr("class",cls).attr("aria-hidden","true");
  Object.keys(by).forEach(b=>g.append("path").attr("d",path({type:"MultiPolygon",coordinates:by[b]})).attr("fill",BC[+b]||"#888"))}
const FN=90,FY=45,FL0=-178,FA0=-88,FD=4;let NN=null;
function nearT(T0){const k=T0.length+"|"+(T0[0]&&T0[0].lat)+"|"+(T0[T0.length-1]&&T0[T0.length-1].lon);if(NN&&NN.k===k)return NN.a;
  const R=Math.PI/180,P=T0.map(t=>t.lat==null||t.lon==null?null:[Math.sin(t.lat*R),Math.cos(t.lat*R),t.lon*R]);const a=new Int16Array(FN*FY).fill(-1);const lim=Math.cos(1800/6371);
  for(let j=0;j<FY;j++){const la=(FA0+j*FD)*R,sl=Math.sin(la),cl=Math.cos(la);for(let i=0;i<FN;i++){const lo=(FL0+i*FD)*R;let best=-1,bc=lim;
      for(let q=0;q<P.length;q++){const p=P[q];if(!p)continue;const c=sl*p[0]+cl*p[1]*Math.cos(lo-p[2]);if(c>bc){bc=c;best=q}}a[j*FN+i]=best}}
  NN={k,a};return a}
function fcLayer(Z,path,luf){let lh;try{lh=st.mhour}catch(_){lh=localNow()}const bs=HF();if(!bs.length)return;const T0=TG();if(!T0.length)return;
  const col=T0.map(t=>{if(t.lat==null||t.lon==null)return -1;const open=bs.filter(b=>bandP(t,lh,b)>=.5);return open.length?(luf?open[0]:open[open.length-1]):-1});
  const nn=nearT(T0);paint(Z,path,runs(FN,FY,FL0,FA0,FD,FD,(i,j)=>{const q=nn[j*FN+i];return q<0?-1:col[q]}),"muflyr muffc")}
window.ACRACB_mufLayer=function(Z,path){if(MV!=="med"){try{fcLayer(Z,path,MV==="fluf")}catch(_){}return}if(!G){load(true);return}
  paint(Z,path,runs(NX,NY,LON0,LAT0,DLON,DLAT,(i,j)=>{const v=G.m[j*NX+i];return v===v?lvOf(v):-1}),"muflyr")};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-mufv]");if(!b)return;MV=b.dataset.mufv;try{localStorage.setItem("acracb_mufv",MV)}catch(_){}try{drawMap()}catch(_){}try{ACRACB_mufLegend()}catch(_){}});
const NOWH=()=>{try{return !st.play&&st.mhour===localNow()}catch(_){return true}};
const CAP=()=>MV==="med"?(NOWH()?T("MUF medida en cada zona del mundo, no desde tu locator","MUF measured in each area of the world, not from your locator"):T("MUF medida ahora: no cambia con la hora. Para ver cómo varía, «MUF prevista»","MUF measured now: it does not change with the hour. To see how it varies, «Forecast MUF»")):MV==="fmuf"?T("MUF prevista desde tu locator hacia cada zona","Forecast MUF from your locator to each zone"):T("LUF prevista desde tu locator hacia cada zona","Forecast LUF from your locator to each zone");
function cap(on){const lg=document.getElementById("mlegend");if(!lg)return;let c=lg.querySelector(".mufcap");if(!on){if(c)c.remove();return}
  if(!c){c=document.createElement("span");c.className="mufcap"}if(lg.firstChild!==c)lg.prepend(c);
  const h=`<i aria-hidden="true"></i>${CAP()}`;if(c.__h!==h){c.innerHTML=h;c.__h=h}}
function swSeg(on){cap(on);const lyb=document.querySelector('[data-ly="muf"]');const host=lyb&&lyb.closest(".seg");if(!host)return;let w=document.getElementById("mufsw");
  if(!w){w=document.createElement("div");w.id="mufsw";w.className="seg mufsw";w.setAttribute("role","group");host.after(w)}w.setAttribute("aria-label",T("Frecuencias útiles: qué mostrar","Usable frequencies: what to show"));
  const h=[["med",T("MUF medida","Measured MUF")],["fmuf",T("MUF prevista","Forecast MUF")],["fluf",T("LUF prevista","Forecast LUF")]].map(([k,l])=>`<button type="button" data-mufv="${k}" aria-pressed="${MV===k}">${l}</button>`).join("");
  if(w.__h!==h){w.innerHTML=h;w.__h=h}w.hidden=!on}
window.ACRACB_mufLegend=function(){const lg=document.getElementById("mlegend");if(!lg)return;let x=document.getElementById("mufleg");const on=!!(typeof st!=="undefined"&&st.ly&&st.ly.muf);swSeg(on);
  if(!on){if(x)x.remove();return}if(!x){x=document.createElement("div");x.id="mufleg";x.className="mufleg"}if(lg.nextSibling!==x)lg.after(x);
  const age=G?Math.round((Date.now()-G.t)/6e4):null;
  const sw="";
  if(MV!=="med"){x.innerHTML=sw+`<b>${MV==="fmuf"?T("MUF prevista desde tu locator hacia cada zona","Forecast MUF from your locator to each zone"):T("LUF prevista desde tu locator hacia cada zona","Forecast LUF from your locator to each zone")}</b>`+
    HF().slice().reverse().map(b=>`<span><i style="background:${BC[b]}"></i>${BANDS[b]}</span>`).join("")+`<span class="note">${T("A la hora elegida en el mapa, con tu potencia y tu antena.","At the hour chosen on the map, with your power and antenna.")}</span>`;return}
  x.innerHTML=sw+`<b>${T("MUF medida en cada zona del mundo, no desde tu locator","MUF measured in each area of the world, not from your locator")}</b>`+
    LV.map(([f,b])=>`<span><i style="background:${BC[b]}"></i>${BANDS[b]}</span>`).join("")+`<span><i style="background:${BC[0]}"></i>${BANDS[0]}</span>`+
    `<span class="note">${G?T(`Medida hace ${age} min · GloTEC, NOAA SWPC`,`Measured ${age} min ago · GloTEC, NOAA SWPC`):T("Descargando los datos de GloTEC…","Downloading GloTEC data…")}</span>`};
window.ACRACB_muf={at:mufAt,load,get state(){return G}};
function boot(){setTimeout(()=>load(false),G&&Date.now()-G.t>maxAge()?2500:8000);
  setInterval(()=>{upd();if(!document.hidden)load(false)},60000);addEventListener("acracb-upd",()=>setTimeout(upd,500));
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){upd();load(false)}});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
