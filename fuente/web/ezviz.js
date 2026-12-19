/* ---- ACRACB 2.12.0: «De un vistazo», el resumen gráfico de Ahora ----
   Arriba del resumen, cuatro piezas que se leen sin texto:
   1) Hacia dónde apuntar: rosa polar de 16 rumbos; en cada rumbo, las estaciones que oye el clúster apiladas por banda,
      con el color de cada banda; el radio crece con el número de estaciones; la aguja del color de acento marca el mejor rumbo.
   2) Bandas ahora: una barra por banda (largo = estaciones en el clúster, las mismas que en la tarjeta «Ahora») y su estado
      según el cálculo (forma y color: punto lleno abierta, medio lleno regular, anillo cerrada).
   3) Próximas 12 horas: día y noche en tu QTH, la hora actual y, hora a hora, la mejor banda según el cálculo.
   4) El Sol: flujo solar, Kp ahora y Kp máximo previsto (NOAA), con el mismo código de colores.
   Todo con los colores de la plataforma (variables del tema), así que sigue al tema claro u oscuro, al modo rojo y al alto contraste. */
(function(){
"use strict";
const EN=()=>window.ACRACB_LANG==="en";const T=(es,en)=>EN()?en:es;
const e2=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BV=["--b160","--b80","--b40","--b20","--b17","--b15","--b12","--b10","--b60","--b30","--b6","--b2","--b70"];
const bc=b=>`var(${BV[b]||"--muted"})`;
const ORD=[0,1,8,2,9,3,4,5,6,7,10,11,12];/* de 160 m a 70 cm, por frecuencia */
const bn=b=>{try{return BANDS[b]}catch(_){return ""}};
const PTS=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"],PTSEN=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const pt16=az=>(EN()?PTSEN:PTS)[Math.round(((az%360)+360)%360/22.5)%16];
/* estado: la misma escala que la probabilidad de las filas (50 % y 20 %) */
/* 2.12.1: el estado de cada banda es la conclusión de «Bandas» (cálculo, spots de la última hora y WSPR), con sus mismas palabras y colores */
const VTX={"Abierta":"Open","Floja":"Weak","Cerrada":"Closed","Mejor de lo previsto":"Better than expected","Abierta, sin spots":"Open, no spots","Dudosa":"Uncertain"};
const ST=r=>!r?null:[r.v==="ok"?"ok":r.v==="cl"?"cl":"mx","",EN()?(VTX[r.txt]||r.txt):r.txt];
const stHTML=s=>s?`<span class="evst evst-${s[0]}" title="${s[2]}"><i class="evdot" aria-hidden="true"></i><span class="evwd">${s[2]}</span></span>`:"";
function nowH(){try{return localNow()}catch(_){return new Date().getHours()}}
function verdicts(h){const m=new Map();try{(window.ACRACB_contraRows?ACRACB_contraRows(h):[]).forEach(r=>m.set(r.b,r))}catch(_){}return m}
/* estaciones del clúster por banda y rumbo (las mismas que cuenta la tarjeta «Ahora») */
let RC={k:"",v:null};
function rose(h){let bands=[];try{bands=clBands().concat(clBands(true))}catch(_){return null}
  const k=(L.spots||[]).length+"|"+h+"|"+bands.map(x=>x.b+":"+x.n).join(",");if(RC.k===k)return RC.v;
  const sec=Array.from({length:16},()=>new Map()),ent=Array.from({length:16},()=>new Map());let tot=0;
  for(const x of bands)for(const [en,a] of x.by.entries())for(const s of a){let e=null;try{e=spotEval(s,h)}catch(_){}if(!e)continue;const az=e.lp?e.laz:e.az;if(!isFinite(az))continue;
    const i=Math.round((((az%360)+360)%360)/22.5)%16;sec[i].set(x.b,(sec[i].get(x.b)||0)+1);ent[i].set(en,(ent[i].get(en)||0)+1);tot++}
  RC={k,v:{sec,ent,tot,bands}};return RC.v}
function niceMax(v){for(const m of [5,10,15,20,30,40,50,75,100,150,200,300,500])if(v<=m)return m;return Math.ceil(v/100)*100}
function roseSVG(r){const C=170,R=122,{sec,tot}=r;const sums=sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0));const mx=Math.max(1,...sums),MX=niceMax(mx);
  const rr=v=>R*Math.sqrt(v/MX);const P=(az,q)=>{const a=az*Math.PI/180;return [(C+q*Math.sin(a)).toFixed(1),(C-q*Math.cos(a)).toFixed(1)]};
  let g="";
  const stp=[1,2,5,10,20,25,50,100,200].find(x=>MX/x<=4)||Math.ceil(MX/4);const rings=[];for(let v=stp;v<=MX;v+=stp)rings.push(v);
  for(const v of rings){g+=`<circle class="evg" cx="${C}" cy="${C}" r="${rr(v).toFixed(1)}"/>`;const [x,y]=P(191.25,rr(v));g+=`<text class="evrl" x="${(+x+3).toFixed(1)}" y="${(+y+4).toFixed(1)}">${v}</text>`}
  for(let a=0;a<360;a+=22.5){const [x,y]=P(a,R);g+=`<line class="evs" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/>`}
  for(let a=0;a<360;a+=10){const [x1,y1]=P(a,R+3),[x2,y2]=P(a,R+(a%30?7:11));g+=`<line class="${a%90?"evt":"evt evt9"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
  for(let a=30;a<360;a+=30){if(a%90===0)continue;const [x,y]=P(a,R+22);g+=`<text class="evdg" x="${x}" y="${(+y+4).toFixed(1)}">${a}°</text>`}
  let best=-1;sums.forEach((s,i)=>{if(s&&(best<0||s>sums[best]))best=i});
  sec.forEach((m,i)=>{if(!m.size)return;const a0=i*22.5-10,a1=i*22.5+10;let acc=0;const tip=[];
    for(const b of ORD.concat([...m.keys()].filter(b=>!ORD.includes(b)))){const n=m.get(b);if(!n)continue;tip.push(bn(b)+" "+n);
      const r0=rr(acc),r1=rr(acc+n);acc+=n;const p0=P(a0,r0),p1=P(a0,r1),p2=P(a1,r1),p3=P(a1,r0);
      g+=`<path class="evw" style="fill:${bc(b)}" d="M${p0} L${p1} A${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${p2} L${p3} A${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${p0}Z"><title>${pt16(i*22.5)} · ${tip.join(", ")}</title></path>`}});
  if(best>=0){const az=best*22.5,[nx,ny]=P(az,R+2),h1=P(az,R+16),h2=P(az-4.5,R+5),h3=P(az+4.5,R+5);g+=`<line class="evn" x1="${C}" y1="${C}" x2="${nx}" y2="${ny}"/><path class="evnh" d="M${h1} L${h2} L${h3}Z"/>`}
  g+=`<circle class="evc" cx="${C}" cy="${C}" r="4"><title>${T("Tu QTH","Your QTH")}</title></circle>`;
  for(const [l,a] of (EN()?[["N",0],["E",90],["S",180],["W",270]]:[["N",0],["E",90],["S",180],["O",270]])){const [x,y]=P(a,R+30);g+=`<text class="evcd" x="${x}" y="${(+y+5).toFixed(1)}">${l}</text>`}
  const lbl=tot?T(`Estaciones del clúster por rumbo: ${tot}. Mejor rumbo ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`,`Cluster stations by heading: ${tot}. Best heading ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`):T("Sin estaciones en el clúster","No stations on the cluster");
  return {svg:`<svg class="evrose" viewBox="-6 -6 352 352" role="img" aria-label="${e2(lbl)}">${g}</svg>`,best:best<0?null:best*22.5}}
/* las próximas 12 horas: día/noche en tu QTH y la mejor banda de cada hora (si ya está calculada) */
/* 2.12.1: los tres rumbos con más estaciones: cuántas, en qué bandas y desde dónde */
function topDirs(r){const sums=r.sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0));return sums.map((n,i)=>({i,n})).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,3).map(({i,n})=>{
  const bs=ORD.filter(b=>r.sec[i].has(b)),en=[...r.ent[i].entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>e2(x[0]));
  return `<li><b class="evtd">${Math.round(i*22.5)}° ${pt16(i*22.5)}</b><span class="evtn">${n} ${n===1?T("estación","station"):T("estaciones","stations")}</span><span class="evtx"><span class="evtb">${bs.map(b=>`<span style="color:${bc(b)}">${bn(b)}</span>`).join(" ")}</span><span class="evte">${en.join(" · ")}</span></span></li>`}).join("")}
function strip(h){const W=300,X0=46,HW=(W-X0)/12;let ok=0;const cells=[];
  for(let i=0;i<12;i++){const hh=(h+i)%24;let el=0;try{el=sunElF(TXP,hh+.5)}catch(_){}let e=null;try{/* 2.12.4: la hora actual se calcula siempre (las siguientes, cuando el Resumen las tiene listas) */if(i===0||ezDone(hh)){ok++;e=easyAt(hh)}}catch(_){}cells.push({hh,el,b:e?e.b:null})}
  const bs=[...new Set(cells.map(c=>c.b).filter(b=>b!=null))].sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));
  const rowH=16,top=30,H=top+Math.max(1,bs.length)*rowH+24;let g="";
  cells.forEach((c,i)=>{g+=`<rect class="${c.el>0?"evd":c.el>-6?"evtw":"evnt"}" x="${(X0+i*HW).toFixed(1)}" y="6" width="${(HW+.3).toFixed(1)}" height="12"><title>${String(c.hh).padStart(2,"0")}:00 · ${c.el>0?T("día","day"):c.el>-6?T("crepúsculo","twilight"):T("noche","night")}</title></rect>`});
  g+=`<text class="evsl" x="0" y="16">${T("sol","sun")}</text>`;
  bs.forEach((b,k)=>{const y=top+k*rowH;g+=`<text class="evsl" x="0" y="${y+9}" style="fill:${bc(b)}">${bn(b)}</text>`;
    cells.forEach((c,i)=>{if(c.b!==b)return;const x=X0+i*HW;g+=`<rect style="fill:${bc(b)}" x="${(x+.6).toFixed(1)}" y="${y}" width="${(HW-1.2).toFixed(1)}" height="10" rx="2"><title>${String(c.hh).padStart(2,"0")}:00 · ${bn(b)}</title></rect>`})});
  if(!bs.length)g+=`<text class="evsl" x="${X0}" y="${top+9}">${ok<12?T("Calculando…","Calculating…"):T("Bandas tranquilas","Quiet bands")}</text>`;
  const yb=H-6;g+=`<line class="evnow" x1="${X0+1}" y1="2" x2="${X0+1}" y2="${yb-12}"/>`;
  g+=`<text class="evsl evnowt" x="${X0}" y="${yb}">${T("ahora","now")}</text>`;
  for(const i of [4,8])g+=`<text class="evsl" x="${(X0+i*HW).toFixed(1)}" y="${yb}" text-anchor="middle">${String((h+i)%24).padStart(2,"0")} h</text>`;
  g+=`<text class="evsl" x="${W}" y="${yb}" text-anchor="end">${String((h+12)%24).padStart(2,"0")} h</text>`;
  return `<svg class="evstrip" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e2(T("Próximas 12 horas: día y noche en tu QTH y la mejor banda de cada hora","Next 12 hours: day and night at your QTH and the best band for each hour"))}">${g}</svg>`}
function sunBox(){const sfi=L.sfi!=null&&L.sfi!==""?+L.sfi:null,kp=L.kp!=null&&L.kp!==""?+L.kp:null;let kx=null,kd="";
  try{const f=L.kpfc;if(f&&f.blocks){f.blocks.forEach((d,i)=>d.forEach(v=>{if(kx==null||v>kx){kx=v;kd=(f.days||[])[i]||""}}))}}catch(_){}
  const lv=(v,g,y,inv)=>v==null||isNaN(v)?null:inv?(v<g?"ok":v<y?"warn":"bad"):(v>=g?"ok":v>=y?"warn":"bad");
  const W={ok:["●",T("favorable","good")],warn:["◐",T("regular","fair")],bad:["○",T("desfavorable","poor")]};
  const tile=(val,lab,l,wd)=>`<div class="evsun"><b>${e2(val)}</b><span>${lab}</span>${l?`<span class="evst evst-${l}"><i class="evdot" aria-hidden="true"></i>${wd||W[l][1]}</span>`:""}</div>`;
  const nf=v=>(Math.round(v*10)/10).toString().replace(".",EN()?".":",");
  return `<div class="evsuns">${sfi!=null?tile(sfi,T("flujo solar","solar flux"),lv(sfi,120,90)):""}${kp!=null?tile("Kp "+nf(kp),T("ahora","now"),lv(kp,3,5,1),kp<3?T("en calma","quiet"):kp<5?T("inquieto","unsettled"):T("tormenta","storm")):""}${kx!=null?tile("Kp "+nf(kx),T("previsto","forecast")+(kd?" · "+e2(EN()?kd.replace(/^Sáb/,"Sat").replace(/^Dom/,"Sun").replace(/^Lun/,"Mon").replace(/^Mar/,"Tue").replace(/^Mié/,"Wed").replace(/^Jue/,"Thu").replace(/^Vie/,"Fri"):kd):""),lv(kx,3,5,1),kx<3?T("en calma","quiet"):kx<5?T("inquieto","unsettled"):T("tormenta","storm")):""}</div>`}
function html(){const h=nowH();const r=rose(h);let bands=[];try{bands=BI0()}catch(_){try{bands=BI()}catch(_){}}const VD=verdicts(h);
  const cnt=new Map(),obj=new Map();(r?r.bands:[]).forEach(x=>{cnt.set(x.b,x.n);obj.set(x.b,x)});const mx=Math.max(1,...cnt.values());
  /* 2.12.2: cada banda con estaciones se despliega con su lista (la misma que tenía la tarjeta «Ahora» anterior) */
  const rows=ORD.filter(b=>bands.includes(b)).map(b=>{const n=cnt.get(b)||0,s=ST(VD.get(b)),o=obj.get(b);
    const line=`<span class="evbn" style="color:${bc(b)}">${bn(b)}</span><span class="evbar"><i style="width:${n?Math.max(3,Math.round(n/mx*100)):0}%;background:${bc(b)}"></i></span><span class="evbc">${n}</span>${stHTML(s)}`;
    if(!n||!o||typeof clList!=="function")return `<div class="evrow">${line}<span></span></div>`;
    const ne=o.ne,tt=`${n} ${n===1?T("estación","station"):T("estaciones","stations")} · ${ne} ${ne===1?T("entidad","entity"):T("entidades","entities")}`;
    /* 2.12.4: la lista de estaciones solo se genera al desplegar la banda (antes, todas a la vez: más de 500 KB de página) */
    return `<details class="evrd" data-evb="${b}"${OPEN.has(b)?" open":""}><summary class="evrow" title="${tt}">${line}<span class="evchv" aria-hidden="true"></span></summary><div class="ez evez"><p class="evsub">${tt}${o.by?" · "+[...o.by.entries()].sort((a,c)=>c[1].length-a[1].length).slice(0,3).map(x=>e2(x[0])).join(" · "):""}</p><div class="evls" data-evls="${b}"></div></div></details>`}).join("");
  CUR={obj,h};
  const ro=r?roseSVG(r):null;const inR=r?ORD.filter(b=>r.sec.some(m=>m.has(b))):[];
  return `<div class="evleg" aria-hidden="true"><span class="evst evst-ok"><i class="evdot"></i>${T("abierta","open")}</span><span class="evst evst-mx"><i class="evdot"></i>${T("las fuentes no coinciden","sources disagree")}</span><span class="evst evst-cl"><i class="evdot"></i>${T("cerrada","closed")}</span><span>${T("largo = estaciones","length = stations")}</span><span class="evaccent">▍${T("ahora · mejor rumbo","now · best heading")}</span></div>
  <div class="evgrid">
   <div class="evcard evrosec"><div class="evh"><span>${T("Hacia dónde apuntar","Where to point")}</span>${ro&&ro.best!=null?`<b class="evaccent">${Math.round(ro.best)}° ${pt16(ro.best)}</b>`:""}</div>${ro?ro.svg:""}
    ${r&&r.tot?`<ol class="evtop" aria-label="${T("Rumbos con más estaciones","Headings with most stations")}">${topDirs(r)}</ol>`:""}
    ${inR.length?`<div class="evbl">${inR.map(b=>`<span><i style="background:${bc(b)}"></i>${bn(b)}</span>`).join("")}<span class="evmut">${T("radio = estaciones","radius = stations")}</span></div>`+(document.getElementById("ezheat")?`<button type="button" class="lnk evmap" data-evmap>${T("Ver el mapa de actividad","See the activity map")} ›</button>`:""):`<p class="note">${T("El clúster no oye estaciones en tus bandas ahora mismo.","The cluster hears no stations on your bands right now.")}</p>`}</div>
   <div class="evcard"><div class="evh"><span>${T("Bandas ahora","Bands now")} · ${(()=>{try{return ezClock()}catch(_){return String(h).padStart(2,"0")+":00"}})()}</span><span class="evmut">${T("estaciones · estado","stations · state")}</span></div><div class="evbands">${rows}</div><p class="evlast">${(()=>{try{let ag=1e9;(r?r.bands:[]).forEach(x=>x.by.forEach(a=>{const v=spotAge(a[0]);if(v!=null&&v<ag)ag=v}));return ag<1e9?T("Último spot: ","Last spot: ")+(typeof ezAgoT==="function"?ezAgoT(ag):Math.round(ag)+" min"):""}catch(_){return ""}})()}</p></div>
   <div class="evcard"><div class="evh"><span>${T("Próximas 12 horas","Next 12 hours")}</span><span class="evmut">${T("mejor banda","best band")}</span></div>${strip(h)}</div>
   <div class="evcard"><div class="evh"><span>${T("El Sol","The Sun")}</span></div>${sunBox()}</div>
  </div>`}
let LAST="",CUR={obj:new Map(),h:0};const OPEN=new Set(),OPENC=new Set(),MORE=new Set();
/* 2.12.4: lo que tienes abierto (bandas, países y «Ver más estaciones») sigue abierto tras cada actualización de datos */
const ckey=d=>{const r=d.closest("details.evrd"),n=d.querySelector(":scope>summary .ezdn");return (r?r.dataset.evb:"")+"|"+(n?n.textContent:"")};
function fillList(d){const b=+d.dataset.evb,box=d.querySelector("[data-evls]");if(!box)return;const o=CUR.obj.get(b);if(!o||typeof clList!=="function"){box.innerHTML="";return}
  try{box.innerHTML=clList(o,CUR.h)}catch(_){box.innerHTML=""}
  box.querySelectorAll("details.ezdst").forEach(x=>{const k=ckey(x);if(OPENC.has(k))x.open=true;if(MORE.has(k)){const r=x.querySelector(".ezrest"),m=x.querySelector("[data-ezmore]");if(r)r.hidden=false;if(m)m.remove()}})}
document.addEventListener("toggle",ev=>{const d=ev.target;if(!d||!d.matches)return;
  if(d.matches("#ezviz details.evrd")){const b=+d.dataset.evb;if(d.open){OPEN.add(b);const box=d.querySelector("[data-evls]");if(box&&!box.firstChild)fillList(d)}else OPEN.delete(b);return}
  if(d.matches("#ezviz details.ezdst")){const k=ckey(d);if(d.open)OPENC.add(k);else OPENC.delete(k)}},true);
document.addEventListener("click",ev=>{const m=ev.target.closest&&ev.target.closest("#ezviz [data-ezmore]");if(!m)return;const d=m.closest("details.ezdst");if(d)MORE.add(ckey(d))},true);
function render(){const fe=document.getElementById("f_easy"),ez=document.getElementById("easy");if(!fe||!ez||typeof L==="undefined")return;
  let el=document.getElementById("ezviz");if(!el){el=document.createElement("section");el.id="ezviz";el.className="ezviz";el.setAttribute("aria-label",T("De un vistazo","At a glance"))}
  const nv=fe.querySelector(".eznav");if(nv){if(nv.nextElementSibling!==el)nv.insertAdjacentElement("afterend",el)}else{const anchor=document.getElementById("ezheat")||ez;if(el.nextElementSibling!==anchor)anchor.insertAdjacentElement("beforebegin",el)}
  fe.classList.add("evon");
  let h="";try{h=html()}catch(e){console.error(e);return}if(h!==LAST){LAST=h;el.innerHTML=h;el.querySelectorAll("details.evrd[open]").forEach(fillList)}}
window.ACRACB_ezviz=render;window.ACRACB_evOn=true;
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-evmap]");if(!b)return;const hz=document.getElementById("ezheat");if(hz)hz.click()});
function hook(){if(window.__hkViz)return true;const o=window.renderEasyS;if(typeof o!=="function")return false;window.__hkViz=1;const w=function(){const r=o.apply(this,arguments);try{render()}catch(e){}return r};
  for(const k in o)try{w[k]=o[k]}catch(_){}window.renderEasyS=w;return true}
function boot(){let n=0;const t=setInterval(()=>{if(hook()||++n>75){clearInterval(t);try{render()}catch(e){}}},200);setInterval(()=>{if(!document.hidden)try{render()}catch(e){}},60000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
