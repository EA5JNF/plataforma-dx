/* ---- ACRACB 2.12.0: «De un vistazo», el resumen gráfico de Ahora ----
   Arriba del resumen, cuatro piezas que se leen sin texto:
   1) Hacia dónde apuntar: rosa polar de 16 rumbos; en cada rumbo, las estaciones que oye el clúster apiladas por banda,
      con el color de cada banda; el radio crece con el número de estaciones; la aguja del color de acento marca el mejor rumbo.
   2) Bandas ahora: una barra por banda (largo = estaciones en el clúster, las mismas que en la tarjeta «Ahora») y su estado
      según el cálculo (forma y color: punto lleno abierta, medio lleno regular, anillo cerrada).
   3) Próximas 12 horas: día y noche en tu QTH, la hora actual y, hora a hora, la mejor banda según el cálculo.
   Todo con los colores de la plataforma (variables del tema), así que sigue al tema claro u oscuro, al modo rojo y al alto contraste. */
(function(){
"use strict";
const EN=()=>window.ACRACB_LANG==="en";const T=(es,en)=>EN()?en:es;
const e2=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BV=["--b160","--b80","--b40","--b20","--b17","--b15","--b12","--b10","--b60","--b30","--b6","--b2","--b70","--b4","--b23","--bshf"];
const bc=b=>`var(${BV[b]||"--muted"})`;
const ORD=[0,1,8,2,9,3,4,5,6,7,10,13,11,12,14,15];/* de 160 m a SHF, por frecuencia */
const bn=b=>{try{return BANDS[b]}catch(_){return ""}};
const PTS=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSO","SO","OSO","O","ONO","NO","NNO"],PTSEN=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
const pt16=az=>(EN()?PTSEN:PTS)[Math.round(((az%360)+360)%360/22.5)%16];
/* estado: la misma escala que la probabilidad de las filas (50 % y 20 %) */
/* 2.12.1: el estado de cada banda es la conclusión de «Bandas» (cálculo, spots de la última hora y WSPR), con sus mismas palabras y colores */
const VTX={"Abierta":"Open","Floja":"Weak","Cerrada":"Closed","Mejor de lo previsto":"Better than expected","Abierta, sin spots":"Open, no spots","Dudosa":"Uncertain"};
const ST=r=>!r?null:[r.v==="ok"?"ok":r.v==="cl"?"cl":"mx","",EN()?(VTX[r.txt]||r.txt):r.txt];
const stHTML=(s,tt)=>s?`<span class="evst evst-${s[0]}" title="${tt||s[2]}"><i class="evdot" aria-hidden="true"></i><span class="evwd">${s[2]}</span></span>`:"";
function nowH(){try{return localNow()}catch(_){return new Date().getHours()}}
function verdicts(h){const m=new Map();try{(window.ACRACB_contraRows?ACRACB_contraRows(h):[]).forEach(r=>m.set(r.b,r))}catch(_){}return m}
/* estaciones del clúster por banda y rumbo (las mismas que cuenta la tarjeta «Ahora») */
let RC={k:"",v:null};
/* 2.13.16: la rosa y la franja, solo HF (160 m a 6 m). Las estaciones locales de 2 m y 70 cm no dicen hacia dónde hay DX:
   siguen en «Bandas ahora» y en la sección V-UHF */
const HFB=b=>b!=null&&b<11;
function rose(h){let bands=[];try{bands=clBands().concat(clBands(true)).filter(x=>HFB(x.b))}catch(_){return null}
  const k=(L.spots||[]).length+"|"+h+"|"+(window.ACRACB_HF?ACRACB_HF():"")+"|"+bands.map(x=>x.b+":"+x.n).join(",");if(RC.k===k)return RC.v;
  const sec=Array.from({length:16},()=>new Map()),ent=Array.from({length:16},()=>new Map()),secL=Array.from({length:16},()=>new Map()),secS=Array.from({length:16},()=>[]);let tot=0,nlp=0;
  for(const x of bands)for(const [en,a] of x.by.entries())for(const s of a){let e=null;try{e=spotEval(s,h)}catch(_){}if(!e)continue;const az=e.lp?e.laz:e.az;if(!isFinite(az))continue;
    const i=Math.round((((az%360)+360)%360)/22.5)%16;sec[i].set(x.b,(sec[i].get(x.b)||0)+1);ent[i].set(en,(ent[i].get(en)||0)+1);if(e.lp){secL[i].set(x.b,(secL[i].get(x.b)||0)+1);nlp++}secS[i].push({s,b:x.b,en,lp:!!e.lp});tot++}
  RC={k,v:{sec,ent,secL,secS,tot,nlp,bands}};return RC.v}
/* 2.13.7: rosa según el cálculo (con «Previsión» sola): zonas con 30 % o más en cada banda, por rumbo (paso largo si es el mejor) */
let RF={k:"",v:null};
function roseF(h){let T0=[],B=[];try{T0=TG().filter(inMode);B=BI().filter(HFB)}catch(_){return null}/* todas tus bandas, como la tarjeta de previsión (también V-UHF) */const k=h+"|"+T0.length+"|"+B.join(",");if(RF.k===k)return RF.v;
  const sec=Array.from({length:16},()=>new Map()),ent=Array.from({length:16},()=>new Map()),secL=Array.from({length:16},()=>new Map()),secS=Array.from({length:16},()=>[]);let tot=0,nlp=0;
  for(const t of T0)for(const b of B){let a=0,c=0;try{a=prob(t,h,b,false).p;c=t.l?prob(t,h,b,true).p:0}catch(_){continue}const lp=c>a,p=Math.max(a,c);if(p<.3)continue;
    const az=lp?t.laz:t.az;if(!isFinite(az))continue;const i=Math.round((((az%360)+360)%360)/22.5)%16,nm=String(t.name||"").split(" (")[0];
    sec[i].set(b,(sec[i].get(b)||0)+1);ent[i].set(nm,(ent[i].get(nm)||0)+p);if(lp){secL[i].set(b,(secL[i].get(b)||0)+1);nlp++}secS[i].push({fc:1,b,en:nm,p,lp});tot++}
  RF={k,v:{sec,ent,secL,secS,tot,nlp,bands:[],fc:true}};return RF.v}
/* 2.15.15: con «Previsión» y «En el aire» a la vez, la rosa suma las dos: estaciones oídas y zonas con buena previsión */
function roseM(h){const a=rose(h),b=roseF(h);if(!a||!a.tot)return b&&b.tot?b:a;if(!b||!b.tot)return a;
  const mm=(x,y)=>{const m=new Map(x);for(const [k,v] of y)m.set(k,(m.get(k)||0)+v);return m};
  return {sec:a.sec.map((m,i)=>mm(m,b.sec[i])),ent:a.ent.map((m,i)=>mm(m,b.ent[i])),secL:a.secL.map((m,i)=>mm(m,b.secL[i])),secS:a.secS.map((l,i)=>l.concat(b.secS[i])),tot:a.tot+b.tot,nlp:a.nlp+b.nlp,bands:a.bands,mix:true}}
/* 2.13.21: aviso de absorción en la capa D (llamarada o protones, NOAA D-RAP), el mismo que en «Bandas» */
function drapHTML(){let d=null;try{d=window.ACRACB_drapNote&&ACRACB_drapNote()}catch(_){}if(!d)return "";
  const what=d.pr&&!d.xr?T("Tormenta de protones","Proton storm"):d.xr&&d.pr?T("Llamarada y protones","Flare and protons"):T("Llamarada solar","Solar flare");
  const bs=d.bands.map(b=>bn(b).replace(/[\s\u00a0]m$/,"")).join(", ");const ds=d.dirs.map(i=>pt16(i*22.5)).join(", ");
  const parts=[];if(bs)parts.push(T(`aquí, ${bs} m muy atenuadas (por debajo de ${String(d.here).replace(".",",")} MHz)`,`here, ${bs} m heavily attenuated (below ${d.here} MHz)`));
  if(ds)parts.push(T(`rumbos con absorción en 20 m: ${ds}`,`headings with absorption on 20 m: ${ds}`));
  return `<p class="evalert" role="status"><b>${what}</b>: ${parts.join("; ")}.${d.rec?" "+T(`NOAA estima que se normaliza hacia las ${d.rec}.`,`NOAA estimates recovery around ${d.rec}.`):""} <span class="evmut">${T("Ya está descontado en la previsión de esta hora.","Already taken into account in this hour's forecast.")}</span></p>`}
/* 2.13.21: con cuántas manchas se calcula la previsión, y de dónde sale ese número */
function ssnHTML(){let s=null;try{s=window.ACRACB_ssnInfo&&ACRACB_ssnInfo()}catch(_){}if(!s||s.ssn==null)return "";const n=Math.round(s.ssn);
  const src=s.src==="manual"?T(`del flujo solar ${s.sfi} que pusiste a mano`,`from the solar flux ${s.sfi} you entered`):s.src==="sfi"?T(`estimadas del flujo solar ${s.sfi}`,`estimated from solar flux ${s.sfi}`):T(`SSN efectivo, ${s.src}`,`effective SSN, ${s.src}`);
  return `<p class="xpl evlast evssn">${T(`Previsión calculada con ${n} ${n===1?"mancha":"manchas"} (${src}).`,`Forecast calculated with ${n} sunspot${n===1?"":"s"} (${src}).`)}</p>`}
function niceMax(v){for(const m of [5,10,15,20,30,40,50,75,100,150,200,300,500])if(v<=m)return m;return Math.ceil(v/100)*100}
function roseSVG(r){const C=170,R=122,{sec,tot}=r;const sums=sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0));const mx=Math.max(1,...sums),MX=niceMax(mx);
  const rr=v=>R*Math.sqrt(v/MX);const P=(az,q)=>{const a=az*Math.PI/180;return [(C+q*Math.sin(a)).toFixed(1),(C-q*Math.cos(a)).toFixed(1)]};
  let g="";
  const stp=[1,2,5,10,20,25,50,100,200].find(x=>MX/x<=4)||Math.ceil(MX/4);const rings=[];for(let v=stp;v<=MX;v+=stp)rings.push(v);
  /* 2.13.4: los anillos, sin números dentro del círculo */for(const v of rings){g+=`<circle class="evg" cx="${C}" cy="${C}" r="${rr(v).toFixed(1)}"/>`}
  for(let a=0;a<360;a+=22.5){const [x,y]=P(a,R);g+=`<line class="evs" x1="${C}" y1="${C}" x2="${x}" y2="${y}"/>`}
  for(let a=0;a<360;a+=10){const [x1,y1]=P(a,R+3),[x2,y2]=P(a,R+(a%30?7:11));g+=`<line class="${a%90?"evt":"evt evt9"}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
  for(let a=30;a<360;a+=30){if(a%90===0)continue;const [x,y]=P(a,R+22);g+=`<text class="evdg" x="${x}" y="${(+y+4).toFixed(1)}">${a}°</text>`}
  let best=-1;sums.forEach((s,i)=>{if(s&&(best<0||s>sums[best]))best=i});
  sec.forEach((m,i)=>{if(!m.size)return;const a0=i*22.5-10,a1=i*22.5+10;let acc=0;const tip=[];
    const wedge=(r0,r1,cls,st,tt)=>{const p0=P(a0,r0),p1=P(a0,r1),p2=P(a1,r1),p3=P(a1,r0);return `<path class="${cls}" style="${st}" d="M${p0} L${p1} A${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 1 ${p2} L${p3} A${r0.toFixed(1)} ${r0.toFixed(1)} 0 0 0 ${p0}Z"><title>${tt}</title></path>`};
    for(const b of ORD.concat([...m.keys()].filter(b=>!ORD.includes(b)))){const n=m.get(b);if(!n)continue;const nl=(r.secL[i].get(b)||0);tip.push(bn(b)+" "+n+(nl?` (${nl} ${T("paso largo","long path")})`:""));
      /* 2.13.0: primero el paso corto; encima, más claro y con borde discontinuo, el paso largo */
      const ns=n-nl;if(ns){g+=wedge(rr(acc),rr(acc+ns),"evw",`fill:${bc(b)}`,`${pt16(i*22.5)} · ${bn(b)} ${ns}`);acc+=ns}
      if(nl){g+=wedge(rr(acc),rr(acc+nl),"evw evlp",`fill:${bc(b)}`,`${pt16(i*22.5)} · ${bn(b)} ${nl} ${T("por paso largo","by long path")}`);acc+=nl}}
    /* zona táctil de todo el rumbo: al tocarla, debajo salen sus estaciones */
    const hp0=P(a0-1.2,8),hp1=P(a0-1.2,R),hp2=P(a1+1.2,R),hp3=P(a1+1.2,8);
    g+=`<path class="evhit${OPENS.has(i)?" evsel":""}" data-evs="${i}" tabindex="0" role="button" aria-pressed="${OPENS.has(i)}" aria-label="${Math.round(i*22.5)}° ${pt16(i*22.5)}: ${sums[i]} ${UN(r,sums[i])} (${tip.join(", ")})" d="M${hp0} L${hp1} A${R} ${R} 0 0 1 ${hp2} L${hp3} A8 8 0 0 0 ${hp0}Z"><title>${pt16(i*22.5)} · ${tip.join(", ")}</title></path>`});
  if(best>=0){const az=best*22.5,[nx,ny]=P(az,R+2),h1=P(az,R+16),h2=P(az-4.5,R+5),h3=P(az+4.5,R+5);g+=`<line class="evn" x1="${C}" y1="${C}" x2="${nx}" y2="${ny}"/><path class="evnh" d="M${h1} L${h2} L${h3}Z"/>`}
  g+=`<circle class="evc" cx="${C}" cy="${C}" r="4"><title>${T("Tu QTH","Your QTH")}</title></circle>`;
  for(const [l,a] of (EN()?[["N",0],["E",90],["S",180],["W",270]]:[["N",0],["E",90],["S",180],["O",270]])){const [x,y]=P(a,R+30);g+=`<text class="evcd" x="${x}" y="${(+y+5).toFixed(1)}">${l}</text>`}
  const lbl=r.fc?T(`Zonas con buena previsión por rumbo: ${tot}. Mejor rumbo ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`,`Zones with a good forecast by heading: ${tot}. Best heading ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`):tot?T(`Estaciones del clúster por rumbo: ${tot}. Mejor rumbo ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`,`Cluster stations by heading: ${tot}. Best heading ${Math.round(best*22.5)}° ${pt16(best*22.5)}.`):T("Sin estaciones en el clúster","No stations on the cluster");
  return {svg:`<svg class="evrose" viewBox="-6 -6 352 352" role="group" aria-label="${e2(lbl)}">${g}</svg>`,best:best<0?null:best*22.5}}
/* 2.13.0: rumbo elegido en la rosa: sus estaciones (indicativo, banda, frecuencia, modo, país, hace cuánto) */
/* 2.13.4: debajo de la rosa, cada rumbo es una fila desplegable (como las bandas): al abrirla, sus estaciones.
   Se pueden abrir varias; tocar un rumbo en la rosa abre (o cierra) su fila. */
const UN=(r,n)=>r&&r.mix?(n===1?T("resultado","result"):T("resultados","results")):r&&r.fc?(n===1?T("zona","zone"):T("zonas","zones")):(n===1?T("estación","station"):T("estaciones","stations"));
let SELS=null,DIRSOPEN=(()=>{try{return localStorage.getItem("acracb_evdirs")==="1"}catch(_){return false}})();const OPENS=new Set(),ALLS=new Set();let ALLDIRS=false;
function secRows(r,i){const L0=r.secS[i]||[];if(!L0.length)return "";
  if(r.mix){const sp=L0.filter(x=>x.s),zf=L0.filter(x=>!x.s),o={};o[i]=sp;const z={};z[i]=zf;
    return (sp.length?`<p class="evmixh">${T("En el aire","On the air")}</p>`+secRows({secS:o},i):"")+(zf.length?`<p class="evmixh">${T("Previsión","Forecast")}</p>`+secRows({fc:true,secS:z},i):"")}
  if(r.fc){const srt=L0.slice().sort((a,b)=>b.p-a.p),sh=ALLS.has(i)?srt:srt.slice(0,12);
    return `<ul class="evsecl">${sh.map(x=>`<li><b class="evsc">${e2(x.en)}</b><span class="evsb" style="color:${bc(x.b)}">${bn(x.b)}</span>${x.lp?`<span class="evsm">${T("paso largo","long path")}</span>`:""}<span class="evsa">${Math.round(x.p*100)} %</span></li>`).join("")}</ul>${!ALLS.has(i)&&srt.length>12?`<button type="button" class="lnk evsecm" data-evsall="${i}">${T("Ver las ","Show all ")}${srt.length}${T(""," ")} ›</button>`:""}`}
  const ag=s=>{try{const a=spotAge(s);return a==null?"":(typeof ezAgoT==="function"?ezAgoT(a):Math.round(a)+" min")}catch(_){return ""}};
  const srt=L0.slice().sort((a,b)=>{let x=0,y=0;try{x=spotAge(a.s)||0;y=spotAge(b.s)||0}catch(_){}return x-y});const sh=ALLS.has(i)?srt:srt.slice(0,12);
  const fs=window.ACRACB_fShow||String;
  /* 2.15.14: cada estación se toca y se abre su ficha, la misma del clúster (frecuencia, modo, señal, «Apuntar»…) */
  return `<ul class="evsecl evsecx">${sh.map(x=>`<li><details class="evsd" data-evsc="${e2(x.s.call)}" data-evsb="${x.b}" data-evsf="${e2(x.s.f||"")}"><summary><b class="evsc">${e2(x.s.call)}</b><span class="evsb" style="color:${bc(x.b)}">${bn(x.b)}</span><span class="evsf">${e2(fs(x.s.f))}</span><span class="evsm">${e2(x.s.mode||"")}</span><span class="evse">${e2(x.en)}${x.lp?` · <i>${T("paso largo","long path")}</i>`:""}</span><span class="evsa">${ag(x.s)}</span></summary><div class="evsdc"></div></details></li>`).join("")}</ul>
   ${!ALLS.has(i)&&srt.length>12?`<button type="button" class="lnk evsecm" data-evsall="${i}">${T("Ver las ","Show all ")}${srt.length}${T(""," ")} ›</button>`:""}`}
function topDirs(r){const sums=r.sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0));const all=sums.map((n,i)=>({i,n})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  for(const i of [...OPENS])if(!sums[i])OPENS.delete(i);
  const show=ALLDIRS?all:all.filter((x,k)=>k<3||OPENS.has(x.i));
  const rows=show.map(({i,n})=>{const bs=ORD.filter(b=>r.sec[i].has(b)),en=[...r.ent[i].entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>e2(x[0])),op=OPENS.has(i);
    return `<li><details class="evdd" data-evd="${i}"${op?" open":""}><summary class="evtopb${op?" evsel":""}"><b class="evtd">${Math.round(i*22.5)}° ${pt16(i*22.5)}</b><span class="evtn">${n} ${UN(r,n)}</span><span class="evchv" aria-hidden="true"></span><span class="evtx"><span class="evtb">${bs.map(b=>`<span style="color:${bc(b)}">${bn(b)}</span>`).join(" ")}</span><span class="evte">${en.join(" · ")}</span></span></summary><div class="evddc">${op?secRows(r,i):""}</div></details></li>`}).join("");
  const more=all.length>3?`<li class="evmore"><button type="button" class="lnk evsecm" data-evalldirs>${ALLDIRS?T("Ver solo los principales","Show only the main ones"):T(`Ver todos los rumbos (${all.length})`,`Show all headings (${all.length})`)} ›</button></li>`:"";
  return rows+more}
/* las próximas 12 horas: día/noche en tu QTH y la mejor banda de cada hora (si ya está calculada).
   2.12.5: casillas de página (no un dibujo que se agranda): las letras tienen siempre su tamaño y cada hora se puede tocar */
let SELH=null,Y0=null,LASTR=null;
 /* la mejor banda de HF de esa hora: si el cálculo general elige 2 m o 70 cm, se busca la mejor de HF con el mismo criterio */
const HFC=new Map();
/* 2.13.16: mientras se recalculan las horas tras llegar datos nuevos, cada hora conserva lo último calculado (hasta una hora):
   antes la franja se quedaba un momento con una sola fila y volvía a crecer, y movía la página */
const STC=new Map();
/* 2.18.14: las «próximas horas» solo se escriben con los datos ya cargados (previsión del mes y fuentes en directo) */
const EZT0=Date.now();function ezReady(){try{/* sin datos en directo (sin conexión), a los 10 s vale lo que haya */if(!window.ACRACB_liveAt&&Date.now()-EZT0<1e4)return false;if(window.ACRACB_hubLoading&&ACRACB_hubLoading())return false;if(typeof MF==="object"&&MF&&!Object.keys(MF).length)return false}catch(_){}return true}
function hfAt(lh){const e=easyAt(lh);if(!e||HFB(e.b))return e;const k=lh+"|"+MOD()+"|"+st.mode+"|"+BI().join(",")+"|"+Math.floor(Date.now()/36e5);if(HFC.has(k))return HFC.get(k);let best=null;
  for(const b of BI().filter(HFB)){const ts=TG().filter(inMode).map(t=>{const a=prob(t,lh,b,false),c=prob(t,lh,b,true);return c.p>a.p?{t,p:c.p,lp:true}:{t,p:a.p,lp:false}}).filter(x=>x.p>=.3).sort((a,c)=>c.p-a.p);
    const sc=ts.reduce((q,x)=>q+x.p,0);if(!best||sc>best.sc)best={b,ts,sc}}const v=best&&best.ts.length?best:null;if(HFC.size>200)HFC.clear();HFC.set(k,v);return v}
function strip(h){let ok=0;const cells=[];
  for(let i=0;i<12;i++){const hh=(h+i)%24;let el=0;try{el=sunElF(TXP,hh+.5)}catch(_){}let e=null;try{/* 2.12.4: la hora actual se calcula siempre (las siguientes, cuando el Resumen las tiene listas) */if(i===0||ezDone(hh)){ok++;e=hfAt(hh);STC.set(hh,{e,at:Date.now()})}else{const c=STC.get(hh);if(c&&Date.now()-c.at<36e5){ok++;e=c.e}}}catch(_){}cells.push({hh,el,e,b:e?e.b:null})}
  const bs=[...new Set(cells.map(c=>c.b).filter(b=>b!=null))].sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b));
  const hl=hh=>String(hh).padStart(2,"0")+":00",dn=el=>el>0?T("día","day"):el>-6?T("crepúsculo","twilight"):T("noche","night");
  const cell=(c,i,inner,cls)=>`<button type="button" class="evhc ${cls}${i===0?" evh0":""}${(SELH!=null?SELH===c.hh:i===0)?" evhs":""}" data-evh="${c.hh}" title="${hl(c.hh)} · ${dn(c.el)}${c.b!=null?" · "+bn(c.b):""}" aria-label="${hl(c.hh)}, ${dn(c.el)}${c.b!=null?", "+T("mejor banda ","best band ")+bn(c.b):""}">${inner||""}</button>`;
  /* 2.13.13: sin la fila «sol» aparte: el fondo de cada hora ya dice si es de día (más claro), crepúsculo o de noche (más oscuro).
     Si no hay ninguna banda que dibujar, se mantiene la fila del sol para que la franja no quede vacía */
  const dnc=c=>c.el>0?"evbd":c.el>-6?"evbt":"evbn";
  /* 2.15.26: «Próximas horas» con las mismas celdas que el semáforo: una por hora, verde (buena), ámbar (posible), gris (nada), con la mejor banda debajo */
  const sel0=(SELH!=null?cells.find(c=>c.hh===SELH):null)||cells[0];
  const hc=`<div class="sfrow sfh" style="--nb:12">${cells.map((c,i)=>{const p=c.e&&c.e.ts&&c.e.ts[0]?c.e.ts[0].p:0,stt=c.b==null?"off":p>=.7?"on":p>=.3?"fc":"off";return `<button type="button" class="sfc sf-${stt}" data-evh="${c.hh}" aria-pressed="${c===sel0}" aria-label="${hl(c.hh)}${c.b!=null?", "+bn(c.b)+" "+Math.round(p*100)+" %":""}"><small>${i===0?T("ahora","now"):String(c.hh).padStart(2,"0")}</small><span class="sfcl">${c.b!=null?Math.round(p*100):""}</span><b>${c.b!=null?bn(c.b).replace(/ ?c?m$/,""):"—"}</b></button>`}).join("")}</div>`;
  let g=`<div class="evsg">`+(bs.length?"":`<span class="evsl">${T("sol","sun")}</span><div class="evcells">${cells.map((c,i)=>cell(c,i,"",c.el>0?"evd":c.el>-6?"evtw":"evnt")).join("")}</div>`);
  bs.forEach(b=>{g+=`<span class="evsl" style="color:${bc(b)}">${bn(b)}</span><div class="evcells">${cells.map((c,i)=>cell(c,i,c.b===b?`<i style="background:${bc(b)}"></i>`:"","evbb "+dnc(c))).join("")}</div>`});
  if(!bs.length)g+=`<span></span><span class="evsl">${(window.ACRACB_hubFail&&ACRACB_hubFail())?T("Sin datos ahora","No data now"):ok<12?T("Calculando…","Calculating…"):T("Bandas tranquilas","Quiet bands")}</span>`;
  g+=`<span></span><div class="evax"><span class="evnowt" style="grid-column:1/span 4">${T("ahora","now")}</span><span style="grid-column:5/span 4">${String((h+4)%24).padStart(2,"0")} h</span><span style="grid-column:9/span 4">${String((h+8)%24).padStart(2,"0")} h</span></div></div>`;
  /* 2.13.0: al tocar una hora, su detalle: mejor banda, probabilidad y hacia dónde */
  const sc=(SELH!=null?cells.find(c=>c.hh===SELH):null)||cells[0];/* sin tocar nada, la hora actual */
  if(sc){const e=sc.e;let d=`<b>${hl(sc.hh)}</b> · ${dn(sc.el)}`;
    if(e&&e.b!=null){const ts=e.ts||[],t0=ts[0];d+=` · <b style="color:${bc(e.b)}">${bn(e.b)}</b>`;
      if(t0){const az=t0.lp?t0.t.laz:t0.t.az;d+=` · ${Math.round(t0.p*100)} % · ${T("apunta a","point to")} ${Math.round(az)}° ${pt16(az)}${t0.lp?" ("+T("paso largo","long path")+")":""}`;
        const nm=x=>String(x.t.name||"").split(" (")[0];{const t4=ts.slice(0,4),ps=t4.map(x=>Math.round(x.p*100)),same=t4.length>1&&ps.every(v=>v===ps[0]),more=ts.length>4?` · ${T("y","and")} ${ts.length-4} ${T("más","more")}`:"";
          /* 2.13.13: si todas salen igual, se dice una vez: «4 zonas al 100 %: Líbano, Israel, Chipre, Siria · y 87 más» */
          d+=` <span class="evhz">${same?`${t4.length} ${T("zonas al","zones at")} ${ps[0]} %: ${t4.map(x=>e2(nm(x))).join(", ")}`:t4.map(x=>e2(nm(x))+" "+Math.round(x.p*100)+" %").join(" · ")}${more}</span>`}}}
    else d+=` · ${T("aún sin calcular","not calculated yet")}`;
    g+=`<p class="evhd" role="status">${d}</p>`}
  return hc+g}
/* 2.13.0: «Raras en el aire»: DXpediciones con spots en la última hora y su mejor banda para ti (lo que daba la tarjeta antigua) */
/* 2.13.34: salen todas las DXpediciones con spots, no solo las entidades que te faltan (con el log cargado casi nunca salía
   ninguna); las que te faltan van primero y lo dicen */
function rareBox(h){let L0=[];try{L0=(L.dx||[]).map(d=>{let nd=false;try{nd=entNeed(tFor(d))===true}catch(_){}let t=null;try{t=tFor(d)}catch(_){}if(!t)return null;let sp=[];try{sp=(window.ACRACB_dxSpots?ACRACB_dxSpots(d):[]).filter(o=>o.a!=null&&o.a<=60&&o.band!=null)}catch(_){}if(!sp.length)return null;
    let best=null;for(const o of sp){let ps=0,pl=0;try{ps=o.band<10?prob(t,h,o.band,false).p:0;pl=o.band<10&&t.l?prob(t,h,o.band,true).p:0}catch(_){}const pp=Math.max(ps,pl);if(!best||pp>best.p||(pp===best.p&&o.a<best.a))best={p:pp,b:o.band,f:o.f,a:o.a,mode:o.mode,lp:pl>ps}}return {d,t,nd,...best}}).filter(Boolean).sort((a,b)=>(b.nd-a.nd)||b.p-a.p||a.a-b.a).slice(0,5)}catch(_){L0=[]}
  const fs=window.ACRACB_fShow||String;
  if(!L0.length){/* sin spots en la última hora: las DXpediciones activas y cuándo se oyeron por última vez (hasta 6 h) */
    const act=(L.dx||[]).map(d=>{let a=null;try{const sp=window.ACRACB_dxSpots?ACRACB_dxSpots(d):[];sp.forEach(o=>{if(o.a!=null&&(a==null||o.a<a))a=o.a})}catch(_){}return {d,a}}).sort((x,y)=>(x.a??1e9)-(y.a??1e9)).slice(0,6);
    const ago=a=>a==null?T("sin spots en 6 h","no spots in 6 h"):a<120?T(`último spot hace ${Math.round(a)} min`,`last spot ${Math.round(a)} min ago`):T(`último spot hace ${Math.round(a/60)} h`,`last spot ${Math.round(a/60)} h ago`);
    /* 2.13.42: lista corta en vez de una frase larga: indicativo, entidad y cuándo se oyó */
    const ago2=a=>a==null?"—":a<120?Math.round(a)+" min":Math.round(a/60)+" h";
    return (act.length?`<ul class="evract2" title="${T("DXpediciones activas y su último spot (hasta 6 h)","Active DXpeditions and their last spot (up to 6 h)")}">${act.map(x=>{const cc=String(x.d.call||"").split(/[ ,]/)[0];return `<li${x.a==null?' class="off"':""}><b>${x.a!=null?`<button type="button" class="lnk evrcall" data-evrcall="${e2(cc)}" title="${T("Ver sus spots en el clúster","See its spots in the cluster")}">${e2(cc)}</button>`:e2(cc)}</b><span>${e2((()=>{try{const t=tFor(x.d);return t&&t.name?String(t.name).split(" (")[0]:String(x.d.ent||"")}catch(_){return String(x.d.ent||"")}})())}</span><em>${ago2(x.a)}</em></li>`}).join("")}</ul>`:`<p class="evmut evnone">${T("Ninguna DXpedición activa","No active DXpedition")}</p>`)}
  return `<ul class="evrare">${L0.map(x=>{const az=x.lp?x.t.laz:x.t.az;const cc=String(x.d.call||"").split(/[ ,]/)[0];return `<li><b class="evsc"><button type="button" class="lnk evrcall" data-evrcall="${e2(cc)}" title="${T("Ver sus spots en el clúster","See its spots in the cluster")}">${e2(cc)}</button>${x.nd?` <span class="evneed" title="${T("Entidad que no tienes en tu log","Entity not in your log")}">${T("te falta","needed")}</span>`:""}</b><span class="evsb" style="color:${bc(x.b)}">${bn(x.b)}</span><span class="evsf">${e2(fs(x.f||""))}</span><span class="evse">${e2(String(x.t.name||"").split(" (")[0])} · ${Math.round(az)}° ${pt16(az)}${x.lp?" · "+T("paso largo","long path"):""}</span><span class="evsa" title="${T("Probabilidad de que llegue a ti ahora","Chance it reaches you now")}">${x.p>=.005?Math.round(x.p*100)+" %":"&lt;1 %"}</span></li>`}).join("")}</ul>`}
/* 2.13.3: sin casilla del Sol: esos datos ya están arriba de la página (casillas y panel del Sol) */
function html(){const h=nowH();let voa=false,clo=true;try{voa=!!EZV.voa;clo=!!EZV.cl}catch(_){}const FC=voa&&!clo;const r=voa&&clo?roseM(h):FC?roseF(h):rose(h);LASTR=r;let bands=[];try{bands=BI0()}catch(_){try{bands=BI()}catch(_){}}/* 2.13.34: con «Todos los modos» (o varios modos elegidos), también las bandas de esos modos: 30 m es solo CW y digitales y no salía con SSB de base */
  try{if(typeof CMBANDS==="function"&&HB()==null){const u=new Set(bands);CMBANDS().forEach(b=>u.add(b));bands=[...u]}}catch(_){}const VD=verdicts(h);
  const cnt=new Map(),obj=new Map();(r?r.bands:[]).forEach(x=>{cnt.set(x.b,x.n);obj.set(x.b,x)});/* 2.13.39: 6 m, 2 m y 70 cm salían siempre con 0 (la rosa solo cuenta HF): se cuentan igual que en el mapa de actividad */try{if(!FC)clBands().concat(clBands(true)).forEach(x=>{if(HFB(x.b))return;cnt.set(x.b,(cnt.get(x.b)||0)+x.n);
    /* 2.13.42: y con su lista para desplegar (antes 2 m marcaba 8 estaciones y no se abría) */
    const o=obj.get(x.b);if(!o)obj.set(x.b,Object.assign({},x,{by:new Map(x.by||[])}));else{o.n+=x.n;o.ne=(o.ne||0)+(x.ne||0);for(const [k,v] of (x.by||new Map()))o.by.set(k,(o.by.get(k)||[]).concat(v))}})}catch(_){}const mx=Math.max(1,...cnt.values());
  /* 2.15.19: a primera vista, tres datos: mejor rumbo, mejor banda y cuántas estaciones (o zonas, con «Previsión») */
  {const sums=r&&r.tot?r.sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0)):[];const bi=sums.length?sums.indexOf(Math.max(...sums)):-1;const tb=[...cnt.entries()].filter(x=>x[1]>0&&bands.includes(x[0])).sort((a,b)=>b[1]-a[1])[0];
   KEY={nd:sums.filter(Boolean).length,az:bi>=0&&sums[bi]?bi*22.5:null,b:tb?tb[0]:null,bn:tb?tb[1]:0,tot:r&&r.tot?r.tot:[...cnt.values()].reduce((a,b)=>a+b,0),fc:FC,mix:!!(r&&r.mix)}}
  /* 2.12.2: cada banda con estaciones se despliega con su lista (la misma que tenía la tarjeta «Ahora» anterior) */
  const rows=ORD.filter(b=>bands.includes(b)).map(b=>{const n=cnt.get(b)||0,vd=VD.get(b),s=ST(vd),o=obj.get(b);
    /* 2.13.5: el estado es la conclusión de «Bandas» (todos los modos, última hora); el número, tus estaciones ahora: se explica al pasar el ratón */
    const sp=vd&&vd.sp!=null?vd.sp:null,stt=s?`${s[2]} · ${T("conclusión de «Bandas»","verdict from «Bands»")}${sp!=null?`: ${sp} ${sp===1?T("spot","spot"):T("spots","spots")} ${T("en la última hora, todos los modos","in the last hour, all modes")}`:""}`:"";
    /* 2.13.38: al lado, la previsión de esa banda a esta hora (parte de las zonas DX con 30 % o más, como «Busca el verde»):
       así se ve si va mejor o peor de lo previsto */
    let fp=null;try{fp=window.ACRACB_bandPct?ACRACB_bandPct(b,h):null}catch(_){}
    const ftt=fp==null?T("Sin previsión para esta banda con tu antena","No forecast for this band with your antenna"):T(`Previsión para esta hora: ${fp} % de las zonas DX abiertas (30 % o más) en ${bn(b)}`,`Forecast for this hour: ${fp} % of DX zones open (30 % or more) on ${bn(b)}`);
    const line=`<span class="evbn" style="color:${bc(b)}">${bn(b)}</span><span class="evbar"><i style="width:${n?Math.max(3,Math.round(n/mx*100)):0}%;background:${bc(b)}"></i></span><span class="evbc">${n}</span><span class="evbf" title="${ftt}">${fp==null?"—":fp+" %"}</span>${stHTML(s,stt)}`;
    if(!n||!o||typeof clList!=="function")return `<div class="evrow">${line}<span></span></div>`;
    const ne=o.ne,tt=`${n} ${n===1?T("estación","station"):T("estaciones","stations")} · ${ne} ${ne===1?T("entidad","entity"):T("entidades","entities")}`;
    /* 2.12.4: la lista de estaciones solo se genera al desplegar la banda (antes, todas a la vez: más de 500 KB de página) */
    return `<details class="evrd" data-evb="${b}"${OPEN.has(b)?" open":""}><summary class="evrow" title="${tt}">${line}<span class="evchv" aria-hidden="true"></span></summary><div class="ez evez"><p class="evsub">${tt}${o.by?" · "+[...o.by.entries()].sort((a,c)=>c[1].length-a[1].length).slice(0,3).map(x=>e2(x[0])).join(" · "):""}</p><div class="evls" data-evls="${b}"></div></div></details>`}).join("");
  CUR={obj,h};
  const ro=r?roseSVG(r):null;const inR=r?ORD.filter(b=>r.sec.some(m=>m.has(b))):[];
  /* 2.12.5: sin leyenda suelta arriba: cada casilla explica lo suyo. 2.13.6: arriba, los botones «Previsión» y «En el aire» de siempre */
  return `${typeof ezSw==="function"?`<div class="evsw">${ezSw()}</div>`:""}${drapHTML()}${keyHTML()}<div class="evgrid">
   <div class="evcard evrosec eva-rose"><details class="evrosed" data-evrose${RSOPEN?" open":""}><summary class="evbsumm"><span class="evh"><span>${T("Rosa y rumbos","Rose and headings")}</span><span class="evmut">${KEY.nd?T(`${KEY.nd} rumbos activos`,`${KEY.nd} active headings`):T("sin rumbos ahora","no headings now")}</span></span><span class="evchv" aria-hidden="true"></span></summary><div class="evh evrh"><span>${T("Hacia dónde apuntar","Where to point")}${FC?`<small class="evmut"> · ${T("previsión","forecast")}</small>`:r&&r.mix?`<small class="evmut"> · ${T("en el aire y previsión","on the air and forecast")}</small>`:""}</span>${ro&&ro.best!=null?`<b class="evaccent">${Math.round(ro.best)}° ${pt16(ro.best)}</b>`:""}${!FC&&document.getElementById("ezheat")?`<button type="button" class="lnk evmap" data-evmap title="${T("Ver la actividad por banda y continente (DX)","See activity by band and continent (DX)")}">${T("Actividad","Activity")} ›</button>`:""}</div>${rumHTML(r)}${ro?ro.svg:""}
    ${r&&r.tot?(()=>{/* 2.13.5: debajo de la rosa, una sola fila cerrada; dentro, los rumbos (cada uno desplegable) y la leyenda */
      const sums=r.sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0)),nd=sums.filter(Boolean).length,bi=sums.indexOf(Math.max(...sums));
      return `<details class="evdirs" data-evdirs${DIRSOPEN?" open":""}><summary class="evdsum" title="${T("Toca un rumbo en la rosa o ábrelo aquí para ver sus estaciones","Tap a heading on the rose or open it here to see its stations")}"><span class="evdt">${T("Rumbos","Headings")}</span><span class="evmut">${nd} ${T("activos","active")} · ${T("mejor","best")} <b class="evaccent">${Math.round(bi*22.5)}° ${pt16(bi*22.5)}</b> · ${sums[bi]} ${UN(r,sums[bi])}</span><span class="evchv" aria-hidden="true"></span></summary>
      <ol class="evtop" aria-label="${T("Rumbos con más estaciones","Headings with most stations")}">${topDirs(r)}</ol>
      <div class="evbl">${inR.map(b=>`<span><i style="background:${bc(b)}"></i>${bn(b)}</span>`).join("")}<span class="evmut" title="${T("2 m y 70 cm no salen en la rosa: están en «Bandas ahora» y en V-UHF","2 m and 70 cm are not on the rose: see «Bands now» and V-UHF")}">${FC?T("radio = zonas con 30 % o más","radius = zones at 30 % or more"):T("radio = estaciones","radius = stations")} · ${T("solo HF","HF only")}</span><span class="evmut"><i class="evneedle" aria-hidden="true"></i>${T("mejor rumbo","best heading")}</span>${r.nlp?`<span class="evmut"><i class="evlpk" aria-hidden="true"></i>${T("paso largo","long path")}</span>`:""}</div></details>`})():`<p class="note">${FC?T("Ahora mismo ninguna zona llega al 30 % en tus bandas.","No zone reaches 30 % on your bands right now."):T("El clúster no oye estaciones en tus bandas ahora mismo.","The cluster hears no stations on your bands right now.")}</p>`}</details></div>
   <div class="evcard eva-bands"><details class="evbandsd" data-evbands${BOPEN?" open":""}><summary class="evbsumm"><span class="evh"><span>${T("Bandas ahora","Bands now")} · ${(()=>{try{return ezClock()}catch(_){return String(h).padStart(2,"0")+":00"}})()}</span><span class="evmut" title="${(()=>{let md="";try{md=ezAll()?T("todos los modos","all modes"):MOD()}catch(_){}return T(`Número: estaciones en ${md||"tu modo"} ahora. Previsión: qué parte de las zonas DX tiene la banda abierta a esta hora según el cálculo (la misma cuenta que «Busca el verde»). Estado: conclusión de «Bandas», con los spots oídos desde Europa en la última hora.`,`Number: stations in ${md||"your mode"} now. Forecast: share of DX zones with the band open at this hour according to the model (same count as «Look for green»). State: verdict from «Bands», using spots heard from Europe in the last hour.`)})()}">${T("estaciones · previsión · estado","stations · forecast · state")} ⓘ</span></span>${(()=>{/* 2.13.57: cerrada, una línea: las bandas con más estaciones, cada una con su propio punto de estado (el mismo de la
   lista desplegada). Antes ponía «2 abiertas» al lado de tres bandas: eran dos cuentas distintas y no cuadraban */
      const tp=[...cnt.entries()].filter(x=>x[1]>0&&bands.includes(x[0])).sort((a,b)=>b[1]-a[1]).slice(0,4);
      const sd=b=>{const s=ST(VD.get(b));return s?`<i class="evdot evst-${s[0]}" title="${e2(s[2])}" aria-label="${e2(s[2])}"></i>`:""};
      if(!tp.length)return `<span class="evbsum evmut">${T("Ninguna estación en tus bandas ahora","No stations on your bands now")}</span>`;
      return `<span class="evbsum">${tp.map(x=>`<span class="evbi">${sd(x[0])}<b style="color:${bc(x[0])}">${bn(x[0])}</b> ${x[1]}</span>`).join(" · ")} <span class="evbu">${tp.length===1&&tp[0][1]===1?T("estación","station"):T("estaciones","stations")}</span></span>`})()}<span class="evchv evchvb" aria-hidden="true"></span></summary><div class="evbands">${rows}</div><p class="evlast">${(()=>{try{let ag=1e9;(r?r.bands:[]).forEach(x=>x.by.forEach(a=>{const v=spotAge(a[0]);if(v!=null&&v<ag)ag=v}));return ag<1e9?T("Último spot: ","Last spot: ")+(typeof ezAgoT==="function"?ezAgoT(ag):Math.round(ag)+" min"):""}catch(_){return ""}})()}</p></details></div>
   <div class="evcard eva-strip"><div class="evh"><span>${T("Próximas 12 horas","Next 12 hours")}</span><span class="evmut" title="${T("Cada casilla es una hora. Las casillas más claras son horas de día y las más oscuras, de noche.","Each cell is one hour. Lighter cells are daytime hours, darker ones night.")}">${T("previsión: la mejor banda de cada hora","forecast: the best band for each hour")}</span></div>${strip(h)}${ssnHTML()}</div>
   <div class="evcard eva-rare"><details class="evrared" data-evrare${ROPEN?" open":""}><summary class="evbsumm"><span class="evh"><span>${T("Raras en el aire","Rare ones on air")}</span><span class="evmut">${rareSum()}</span></span><span class="evchv" aria-hidden="true"></span></summary>${rareBox(h)}</details></div>
  </div>`}
/* 2.15.23: semáforo de bandas: una fila con todas tus bandas (se oye / solo previsión / cerrada); la elegida enseña sus estaciones */
/* texto legible sobre el color de cada banda */
function onC(c){try{const m=String(c).match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);if(!m)return "#fff";const [r,g,b]=[m[1],m[2],m[3]].map(x=>parseInt(x,16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*r+.7152*g+.0722*b>.36?"#111":"#fff"}catch(_){return "#fff"}}
let BTSEL=null,BTOPEN=false;let BTF={k:"",v:null};
function btFc(h){let mk="";try{mk=MOD()}catch(_){}let ng=0;try{ng=TG().length}catch(_){}const k=h+"|"+mk+"|"+ng+"|"+Math.floor(Date.now()/120000);/* sin caché: si se guarda antes de llegar los datos del Sol, se quedaba con bandas «cerradas» que no lo están */const v=new Map();let any=0;
  try{const T0=TG().filter(inMode);for(const b of BI()){let n=0;for(const t of T0){let p=0;try{p=Math.max(prob(t,h,b,false).p,t.l?prob(t,h,b,true).p:0)}catch(_){}if(p>=.3)n++}v.set(b,n);any+=n}}catch(_){}if(any)BTF={k,v};v.ok=!!any;return v}
function bandTable(){let bands=[];try{bands=BI().filter(b=>b!=null)}catch(_){return ""}/* 2.15.23: todas tus bandas, también las altas */if(!bands.length)return "";const h=nowH(),fc=btFc(h);
  const S=(typeof SPOTS==="function"?SPOTS():[]).filter(s=>bands.includes(s.band));const by=new Map();
  for(const s of S){let e=null;try{e=spotEval(s,h)}catch(_){}if(!e)continue;const a=by.get(s.band)||{n:0,sec:new Array(16).fill(0),L:[]};a.n++;const az=e.lp?e.laz:e.az;if(isFinite(az))a.sec[Math.round((((az%360)+360)%360)/22.5)%16]++;let ag=null;try{ag=spotAge(s)}catch(_){}a.L.push({s,e,a:ag});by.set(s.band,a)}
  const R=bands.slice().sort((x,y)=>x-y).map(b=>{const a=by.get(b),z=fc.get(b)||0;let az=null;if(a){const i=a.sec.indexOf(Math.max(...a.sec));if(a.sec[i])az=i*22.5;a.L.sort((x,y)=>(y.e.p||0)-(x.e.p||0))}return {b,n:a?a.n:0,z,az,L:a?a.L:[],st:a&&a.n?"on":z?"fc":"off"}});
  /* 2.16.1: el número de cada banda y la ficha cuentan exactamente las estaciones que salen en DX › Clúster › Todos con esa banda
     (una por indicativo, con los mismos filtros); así, al pulsar, el clúster enseña lo mismo que se ha contado */
  try{if(window.ACRACB_clPopAll){const P=ACRACB_clPopAll(),M=new Map();for(const x of P){if(x.band==null)continue;let m=M.get(x.band);if(!m){m=new Map();M.set(x.band,m)}const k=x.sk||String(x.call||"").toUpperCase();if(!m.has(k))m.set(k,x)}
    for(const r of R){const m=M.get(r.b);r.P=m?[...m.values()]:[];r.n=r.P.length;if(r.st==="on"&&!r.n)r.st=r.z?"fc":"fc"}}}catch(e){console.error(e)}
  /* orden de las bandas: de la más baja a la más alta, como en la radio */const ORDB=R.slice().sort((x,y)=>{try{return BI().indexOf(x.b)-BI().indexOf(y.b)}catch(_){return 0}});
  const ALL={b:-1,n:R.reduce((a,r)=>a+r.n,0),z:0,az:null,L:R.flatMap(r=>r.L).sort((x,y)=>(y.e.p||0)-(x.e.p||0)),P:R.flatMap(r=>r.P||[]),st:"on"};
  /* 2.18.2: la ficha de debajo resume todas las bandas; cada banda se ve en el clúster */let sel=ALL;
  /* 2.15.25: semáforo de verdad: una celda por banda en una sola fila (verde: se oye, con cuántas; ámbar: solo previsión; gris: cerrada) */
  /* 2.15.37: la banda con su unidad («160 m», «70 cm»), para no confundirla con el número de estaciones */const lab=b=>String(bn(b)).replace(/[\s\u00a0]+/g,"\u00a0").trim();
  /* 2.18.2: cada cuadrito lleva al clúster con esa banda */const chip=r=>`<button type="button" class="btc btc-${r.st}" data-gocl="${r.b}" aria-pressed="false" style="--bc:${bc(r.b)};--bct:${onC(bc(r.b))}" aria-label="${(r.st==="on"?T(`${bn(r.b)}: ${r.n} oídas`,`${bn(r.b)}: ${r.n} heard`):r.st==="fc"?T(`${bn(r.b)}: solo previsión`,`${bn(r.b)}: forecast only`):T(`${bn(r.b)}: cerrada`,`${bn(r.b)}: closed`))+T(". Ver en el clúster",". See in the cluster")}" title="${bn(r.b)}"><span class="btcl">${r.st==="on"&&r.n?r.n:""}</span> <b>${lab(r.b)}</b></button>`;
  const lin0=sel?`<p class="btsel"><b style="color:${sel.b<0?"inherit":bc(sel.b)}">${sel.b<0?T("Todas las bandas","All bands"):bn(sel.b)}</b>${sel.n?` · ${T(`${sel.n} ${sel.n===1?"oída":"oídas"}`,`${sel.n} heard`)}`:""}${sel.az!=null?` · ${T("hacia","towards")} ${Math.round(sel.az)}° ${pt16(sel.az)}`:""}${!fc.ok||sel.b<0?"":sel.z>=40?T(" · previsión buena"," · good forecast"):sel.z?T(" · previsión regular"," · fair forecast"):T(" · previsión: cerrada"," · forecast: closed")}</p>`:"";
  /* 2.15.33: Resumen decide la banda; las estaciones están en el clúster */const det="";
  /* 2.15.37: al elegir una banda, una ficha pequeña desplegable: de dónde se oye, en qué modos y la previsión */
  const info=(()=>{if(!sel)return "";const cnt=(f)=>{const m=new Map();(sel.P||sel.L.map(x=>({s:x.s,cont:x.s.cont}))).forEach(x=>{const k=f(Object.assign({},x.s,{cont:x.cont||(x.s&&x.s.cont)}));if(k)m.set(k,(m.get(k)||0)+1)});return [...m].sort((a,b)=>b[1]-a[1])};
    const cn=k=>{try{return window.ACRACB_contName?ACRACB_contName(k):k}catch(_){return k}};
    /* 2.15.38: ficha gráfica: una barra por continente (pulsa y vas al clúster con esa banda y ese continente), los modos y un medidor de previsión */
    const cl=cnt(s=>s.cont).slice(0,6),mx=Math.max(1,...cl.map(x=>x[1])),bb=sel.b>=0?sel.b:-1;
    const co=cl.length?`<div class="btbars">${cl.map(([k,v])=>`<button type="button" class="btbar" data-gocl="${bb}" data-gocont="${k}" aria-label="${T(`${v} en ${cn(k)}: ver en el clúster`,`${v} in ${cn(k)}: see in the cluster`)}"><span class="btbn">${cn(k)}</span><span class="btbt"><i style="width:${Math.max(6,Math.round(v/mx*100))}%"></i></span><b>${v}</b><span class="btbg" aria-hidden="true">›</span></button>`).join("")}</div>`:"";
    const mo=cnt(s=>String(s.mode||"").toUpperCase()).slice(0,5).map(([k,v])=>`<span class="btmc">${k} <b>${v}</b></span>`).join("");
    let ng=0;try{ng=TG().filter(inMode).length}catch(_){}
    const fz=!fc.ok||sel.b<0?"":(()=>{const q=sel.z>=40?T("buena","good"):sel.z?T("regular","fair"):T("cerrada","closed"),pc=ng?Math.min(100,Math.round(sel.z/ng*100)):0;return `<div class="btfz"><span class="btbt btfzb"><i style="width:${Math.max(sel.z?4:0,pc)}%"></i></span><span>${q}${ng?T(`: ${sel.z} de ${ng} zonas abiertas`,`: ${sel.z} of ${ng} zones open`):""}</span></div>`})();
    const rw=(k,v)=>v?`<div class="bti"><span>${k}</span><div>${v}</div></div>`:"";
    const body=rw(T("Dónde están","Where they are"),co)+rw(T("Modos","Modes"),mo?`<div class="btmcs">${mo}</div>`:"")+rw(T("Previsión","Forecast"),fz);
    return body||`<p class="note">${T("Ahora no se oye ninguna estación en esta banda.","No station heard on this band now.")}</p>`})();
  const lin=sel?`<details class="btdet"${BTOPEN?" open":""}><summary>${lin0.replace(/^<p class="btsel">/,'<span class="btsel">').replace(/<\/p>$/,"</span>")}</summary><div class="btinfo">${info}</div></details>`:"";
  /* 2.15.27: próximas horas en una línea: solo cuando cambia la mejor banda */
  /* 2.18.14: sin saltos: solo se escribe cuando están calculadas las 11 horas siguientes (si falta alguna, se queda lo último que se mostró),
     y un cambio de banda que dura una sola hora no cuenta (era ruido del modelo que hacía bailar las horas) */
  let nh="";try{const hs=[];let miss=false;for(let i=1;i<12;i++){const hh=(h+i)%24;let c=STC.get(hh);
      /* 2.19.43: si la hora ya está calculada pero la franja aún no la ha guardado, se toma directamente (antes se esperaba al siguiente repintado, hasta 1 min) */
      if((!c||Date.now()-c.at>=36e5)&&ezDone(hh)){try{c={e:hfAt(hh),at:Date.now()};STC.set(hh,c)}catch(_){}}
      const e=c&&c.e;if(!c||Date.now()-c.at>=36e5)miss=true;hs.push({hh,b:e&&e.b!=null?e.b:null})}
    if(miss)nhWait();
    if(!ezReady())miss=true;const out=[];let last=null;if(!miss){
    for(let i=0;i<hs.length;i++){const x=hs[i];if(x.b==null||x.b===last)continue;const nx=hs[i+1];if(nx&&nx.b!==x.b)continue;out.push(`<span class="bthx" style="--bc:${bc(x.b)}"><small>${String(x.hh).padStart(2,"0")} h</small> <b>${bn(x.b)}</b></span>`);last=x.b;if(out.length>=4)break}}
    if(miss&&window.__nhLast&&window.__nhLast.h===h)nh=window.__nhLast.v;else if(miss)nh=`<div class="btgrp btnx"><span class="btgl">${T("Previsión para las próximas horas","Forecast for the next hours")}</span><div class="btnxr"><span class="bthx bthw"><small>${(window.ACRACB_hubFail&&ACRACB_hubFail())?T("Sin datos ahora","No data now"):T("Calculando…","Working it out…")}</small><b aria-hidden="true">​</b></span></div></div>`;else if(out.length)nh=`<div class="btgrp btnx"><span class="btgl">${T("Previsión para las próximas horas","Forecast for the next hours")}</span><div class="btnxr">${out.join(" ")}</div></div>`;if(!miss)window.__nhLast={h,v:nh}}catch(_){}
  /* 2.18.3: «Destacadas ahora»: hasta cuatro estaciones del clúster (las mismas que cuenta el semáforo): primero las DXpediciones
     y las entidades que te faltan (si has subido tu log) y, si no, las más lejanas de otros continentes; al pulsar, su ficha */
  let hl="";try{if(window.ACRACB_clPopAll&&typeof tFor==="function"){const seen=new Set(),L0=[];let my="";try{my=ACRACB_myCont?ACRACB_myCont():""}catch(_){}
    for(const x of ACRACB_clPopAll()){const k=x.sk||String(x.call||"").toUpperCase();if(!k||seen.has(k))continue;seen.add(k);let t=null;try{t=tFor(x.s||x)}catch(_){}
      let nd=null;try{nd=t&&typeof entNeed==="function"?entNeed(t):null}catch(_){}let dxp=false;try{dxp=typeof dxFor==="function"&&!!dxFor(String(x.call).split("/").sort((a,b)=>b.length-a.length)[0])}catch(_){}
      let km=0;try{const pos=(x.s&&x.s.dx)||(t?[t.lon,t.lat]:null);if(pos)km=Math.round(distJS(TXP,pos))}catch(_){}
      const far=km>=4000&&x.cont&&x.cont!==my;if(nd!==true&&!dxp&&!far)continue;let ent=null;try{ent=callEnt(x.call)}catch(_){}L0.push({x,nd,dxp,km,ent})}
    L0.sort((a,b)=>(b.dxp-a.dxp)||((b.nd===true)-(a.nd===true))||(b.km-a.km));const top=L0.slice(0,4);
    if(top.length){const fl=c=>{try{return flagURL(c)}catch(_){return ""}};const e3=v=>String(v==null?"":v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
      hl=`<div class="bthl"><span class="btgl">${T("Destacadas ahora","Highlights now")}</span><div class="bthlr">${top.map(({x,nd,dxp,km,ent})=>{const f=(x.s&&x.s.f)||x.f;const u=ent&&fl(ent.cc);const tg=dxp?T("DXpedición","DXpedition"):nd===true?T("Te falta","You need it"):`${km.toLocaleString(window.ACRACB_LANG==="en"?"en-US":"es-ES")} km`;
        return `<button type="button" class="bthli" data-hlcall="${e3(x.call)}"><span class="bthlc">${u?`<img class="fl" src="${u}" alt="" width="18" height="12"> `:""}<b>${e3(x.call)}</b></span><span class="bthlf" style="color:${bc(x.band)}">${f?e3(window.ACRACB_fShow?ACRACB_fShow(f):f):e3(bn(x.band))}</span><span class="bthle">${ent?e3(ent.name):""}</span><span class="bthlt">${tg}</span></button>`}).join("")}</div></div>`}}}catch(e){console.error(e)}
  return `<div class="evcard eva-bt">${(()=>{/* 2.15.25: dos filas fijas: HF y V-UHF, con celdas del mismo ancho */const hf=ORDB.filter(r=>HFB(r.b)),vu=ORDB.filter(r=>!HFB(r.b)),nc=Math.max(hf.length,vu.length,1);return `<div class="btgrp"><span class="btgl">HF</span><div class="btrow" role="group" aria-label="HF" style="--nb:${nc}">${hf.map(chip).join("")}</div></div>`+(vu.length?`<div class="btgrp"><span class="btgl">V-UHF</span><div class="btrow btvu" role="group" aria-label="V-UHF" style="--nb:${nc}">${vu.map(chip).join("")}</div></div>`:"")})()}${nh}<p class="btleg xpl"><span class="btlg btc-on"><i></i>${T("se oye","heard")}</span><span class="btlg btc-fc"><i></i>${T("solo previsión","forecast only")}</span><span class="btlg btc-off"><i></i>${T("cerrada","closed")}</span></p>${hl}${lin}<div class="btl">${det}</div><p class="btgo">${sel&&sel.b>=0?`<button type="button" class="btall lnk" data-btsel="-1">${T("Ver todas las bandas","See all bands")}</button>`:""}<button type="button" class="lnk" data-gocl="${sel&&sel.b>=0?sel.b:-1}">${sel&&sel.b>=0?T(`Ver las estaciones de ${bn(sel.b)} en el clúster`,`See ${bn(sel.b)} stations in the cluster`):T("Ver todas en el clúster","See all in the cluster")} →</button></p></div>`}
document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.classList&&d.classList.contains("btdet")&&d.closest("#evbt"))BTOPEN=d.open},true);
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#evbt [data-hlcall]");if(!b)return;ev.preventDefault();try{if(typeof openCall==="function")openCall(b.dataset.hlcall)}catch(e){console.error(e)}});
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#evbt [data-btsel]");if(!b)return;ev.preventDefault();BTSEL=+b.dataset.btsel;BTOPEN=BTSEL>=0;try{render()}catch(e){console.error(e)}});
/* 2.15.24: Resumen como el Clúster: la conclusión arriba, cuatro pestañas (Estaciones, Próximas horas, Rumbos, Raras) y una sola vista cada vez */
let RZ=(()=>{try{return localStorage.getItem("acracb_rztab")||"est"}catch(_){return "est"}})();
function rzTabs(fe){let t=document.getElementById("rztabs");if(!t){t=document.createElement("div");t.id="rztabs";t.className="seg xview rztabs";t.setAttribute("role","tablist");
  t.innerHTML=[["est",T("Estaciones","Stations")],["hrs",T("Próximas horas","Next hours")],["rum",T("Rumbos","Headings")],["rar",T("Raras","Rare")]].map(([k,l])=>`<button type="button" role="tab" data-rz="${k}">${l}</button>`).join("");
  t.addEventListener("click",ev=>{const b=ev.target.closest("[data-rz]");if(!b)return;RZ=b.dataset.rz;try{localStorage.setItem("acracb_rztab",RZ)}catch(_){}rzApply()})}
  return t}
function rzApply(){const fe=document.getElementById("f_easy");if(!fe)return;fe.dataset.rz=RZ;fe.classList.add("rzon");document.querySelectorAll("#rztabs [data-rz]").forEach(b=>{const on=b.dataset.rz===RZ;b.setAttribute("aria-selected",String(on));b.setAttribute("aria-pressed",String(on))});
  const d=RZ==="rum"?document.querySelector("#ezviz details.evrosed"):RZ==="rar"?document.querySelector("#ezviz details.evrared"):null;if(d&&!d.open)d.open=true}
/* 2.15.26: «Rumbos» con las mismas celdas que el semáforo: 16 rumbos en dos filas (N a SSE, S a NNO); verde con cuántas, gris sin nada; al tocar uno, sus estaciones o zonas */
let DSEL=null;
function rumHTML(r){if(!r||!r.tot)return `<p class="note">${T("Ahora no hay nada que apuntar.","Nothing to point at now.")}</p>`;const sums=r.sec.map(m=>[...m.values()].reduce((a,b)=>a+b,0)),mx=Math.max(1,...sums);
  let si=DSEL!=null&&sums[DSEL]?DSEL:sums.indexOf(Math.max(...sums));
  const cell=i=>{const n=sums[i],stt=!n?"off":n>=mx*.5?"on":"fc";return `<button type="button" class="sfc sf-${stt}" data-dsel="${i}" aria-pressed="${i===si}" aria-label="${Math.round(i*22.5)}° ${pt16(i*22.5)}${n?": "+n:""}"><span class="sfcl">${n||""}</span><b>${pt16(i*22.5)}</b></button>`};
  const bands=[...r.sec[si].entries()].filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).map(([b,n])=>`<b style="color:${bc(b)}">${bn(b)}</b> ${n}`).join(" · ");
  const ents=[...(r.ent[si]||new Map()).entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>e2(String(x[0]).split(" (")[0])).join(", ");
  return `<div class="sfrow" style="--nb:8">${[0,1,2,3,4,5,6,7].map(cell).join("")}</div><div class="sfrow" style="--nb:8">${[8,9,10,11,12,13,14,15].map(cell).join("")}</div>`+
    `<p class="sfsel"><b>${Math.round(si*22.5)}° ${pt16(si*22.5)}</b> · ${sums[si]} ${UN(r,sums[si])}${bands?" · "+bands:""}${ents?` · <span class="evmut">${ents}</span>`:""}</p><div class="sfl">${(()=>{/* las estaciones oídas, en filas como las del clúster; las zonas de la previsión, como estaban */const L0=r.secS[si]||[],sp=L0.filter(x=>x.s),zf=L0.filter(x=>!x.s);let o="";if(sp.length&&window.ACRACB_recCards){const h=nowH(),it=sp.map(x=>{let e=null,a=null;try{e=spotEval(x.s,h)}catch(_){}try{a=spotAge(x.s)}catch(_){}return {s:x.s,e:e||{p:0},a}}).sort((a,b)=>(b.e.p||0)-(a.e.p||0));o+=ACRACB_recCards(it.slice(0,30),[],30)}if(zf.length){const z={};z[si]=zf;o+=secRows({fc:true,secS:z},si)}return o||secRows(r,si)})()}</div>`}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#ezviz [data-dsel]");if(!b)return;DSEL=+b.dataset.dsel;try{LAST="";render()}catch(e){console.error(e)}});
/* 2.15.19: franja de tres datos encima de todo; cada uno abre su detalle */
let KEY={nd:0,az:null,b:null,bn:0,tot:0},RSOPEN=(()=>{try{return localStorage.getItem("acracb_evrose")==="1"}catch(_){return false}})();
function keyHTML(){let k=KEY;/* 2.15.21: con «En el aire», los mismos datos que «Qué hacer ahora» (antes uno decía 20 m y el otro 40 m) */if(!k.fc&&!k.mix&&window.ACRACB_nowKey){const q=ACRACB_nowKey();if(q)k=Object.assign({},k,{b:q.b,az:q.az,tot:q.tot})}const un=k.mix?T("resultados","results"):k.fc?T("zonas","zones"):T("estaciones","stations");
  const it=(lab,val,go,col)=>`<button type="button" class="evki" data-evk="${go}"><small>${lab}</small><b${col?` style="color:${col}"`:""}>${val}</b></button>`;
  return `<div class="evkey" role="group" aria-label="${T("Resumen","Summary")}">${it(T("Mejor rumbo","Best heading"),k.az!=null?`${Math.round(k.az)}° ${pt16(k.az)}`:"—","rose")}${it(T("Mejor banda","Best band"),k.b!=null?bn(k.b):"—","bands",k.b!=null?bc(k.b):"")}${it(un.charAt(0).toUpperCase()+un.slice(1),String(k.tot||0),"bands")}</div>`}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#ezviz [data-evk]");if(!b)return;const w=b.dataset.evk==="rose"?document.querySelector("#ezviz details.evrosed"):document.querySelector("#ezviz details.evbandsd");if(!w)return;w.open=true;try{w.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){w.scrollIntoView()}});
document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.matches&&d.matches("#ezviz details.evrosed")){RSOPEN=d.open;try{localStorage.setItem("acracb_evrose",d.open?"1":"0")}catch(_){}}},true);
let LAST="",CUR={obj:new Map(),h:0};
/* 2.13.44: «Raras en el aire» plegable (cerrada de entrada, se recuerda) y con un resumen corto */
let ROPEN=(()=>{try{return localStorage.getItem("acracb_evrare")==="1"}catch(_){return false}})();
function rareSum(){let n1=0,n6=0;try{(L.dx||[]).forEach(d=>{let a=null;try{(window.ACRACB_dxSpots?ACRACB_dxSpots(d):[]).forEach(o=>{if(o.a!=null&&(a==null||o.a<a))a=o.a})}catch(_){}if(a!=null){n6++;if(a<=60)n1++}})}catch(_){}
  return n1?T(`${n1} en el aire ahora`,`${n1} on air now`):n6?T(`ninguna ahora · ${n6} hoy`,`none now · ${n6} today`):T("ninguna ahora","none now")}let BOPEN=(()=>{try{return localStorage.getItem("acracb_evbands")==="1"}catch(_){return false}})();const OPEN=new Set(),OPENC=new Set(),MORE=new Set();
/* 2.12.4: lo que tienes abierto (bandas, países y «Ver más estaciones») sigue abierto tras cada actualización de datos */
const ckey=d=>{const r=d.closest("details.evrd"),n=d.querySelector(":scope>summary .ezdn");return (r?r.dataset.evb:"")+"|"+(n?n.textContent:"")};
function fillList(d){const b=+d.dataset.evb,box=d.querySelector("[data-evls]");if(!box)return;const o=CUR.obj.get(b);if(!o||typeof clList!=="function"){box.innerHTML="";return}
  try{box.innerHTML=clList(o,CUR.h)}catch(_){box.innerHTML=""}
  box.querySelectorAll("details.ezdst").forEach(x=>{const k=ckey(x);if(OPENC.has(k))x.open=true;if(MORE.has(k)){const r=x.querySelector(".ezrest"),m=x.querySelector("[data-ezmore]");if(r)r.hidden=false;if(m)m.remove()}})}
document.addEventListener("toggle",ev=>{const d=ev.target;if(!d||!d.matches)return;
  if(d.matches("#ezviz details.evrd")){const b=+d.dataset.evb;if(d.open){OPEN.add(b);const box=d.querySelector("[data-evls]");if(box&&!box.firstChild)fillList(d)}else OPEN.delete(b);return}
  if(d.matches("#ezviz details.ezdst")){const k=ckey(d);if(d.open)OPENC.add(k);else OPENC.delete(k)}},true);
document.addEventListener("click",ev=>{const m=ev.target.closest&&ev.target.closest("#ezviz [data-ezmore]");if(!m)return;const d=m.closest("details.ezdst");if(d)MORE.add(ckey(d))},true);
/* 2.13.34: al cambiar «Mi modo / Todos los modos» (o el modo de arriba), «Bandas ahora» se rehace con las bandas de esos modos */
document.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest("[data-recm]"))[80,400].forEach(ms=>setTimeout(()=>{try{render()}catch(_){}},ms))});
document.addEventListener("change",ev=>{if(ev.target&&ev.target.id==="modesel")[80,400].forEach(ms=>setTimeout(()=>{try{render()}catch(_){}},ms))});
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-evrcall]");if(!b)return;ev.preventDefault();const c=b.dataset.evrcall;
  try{go("dx")}catch(_){}setTimeout(()=>{try{window.ACRACB_search&&ACRACB_search(c);const w=document.getElementById("srch");if(w)w.scrollIntoView({block:"start"})}catch(_){}},150)});
function render(){const fe=document.getElementById("f_easy"),ez=document.getElementById("easy");if(!fe||!ez||typeof L==="undefined")return;
  let el=document.getElementById("ezviz");if(!el){el=document.createElement("section");el.id="ezviz";el.className="ezviz";el.setAttribute("aria-label",T("De un vistazo","At a glance"))}
  /* 2.15.23: el semáforo de bandas, lo primero del Resumen (antes de «Qué hacer ahora») */{let bt=document.getElementById("evbt");if(!bt){bt=document.createElement("section");bt.id="evbt";bt.className="ezviz evbtw";bt.setAttribute("aria-label",T("Bandas ahora","Bands now"))}const ea0=document.getElementById("easy");const tb0=rzTabs(fe);if(ea0&&ea0.parentElement===fe){if(ea0.nextElementSibling!==tb0)ea0.insertAdjacentElement("afterend",tb0);if(tb0.nextElementSibling!==bt)tb0.insertAdjacentElement("afterend",bt)}let hb="";try{hb=bandTable()}catch(e){console.error(e)}if(bt.dataset.h!==hb){bt.dataset.h=hb;bt.innerHTML=hb}}
  /* 2.15.22: «Qué hacer ahora» primero; este bloque, debajo */const eaz=document.getElementById("evbt")||document.getElementById("easy");const nv=fe.querySelector(".eznav");if(eaz&&eaz.parentElement===fe){if(eaz.nextElementSibling!==el)eaz.insertAdjacentElement("afterend",el)}else if(nv){if(nv.nextElementSibling!==el)nv.insertAdjacentElement("afterend",el)}else{const anchor=document.getElementById("ezheat")||ez;if(el.nextElementSibling!==anchor)anchor.insertAdjacentElement("beforebegin",el)}
  /* 2.13.9: la ficha de arriba se rehace entera al actualizarse y este bloque sale un instante de la página; la página se quedaba
     más corta y el navegador subía o bajaba solo (lo que se veía como un salto sin tocar nada). Vuelto a colocar, se deja donde estaba */
  /* 2.13.6: «En el aire» = este bloque; «Previsión» = la tarjeta de previsión de siempre; los dos a la vez, ambas */
  let voa=false,cl=true;try{voa=!!EZV.voa;cl=!!EZV.cl}catch(_){}fe.classList.add("evtog");fe.classList.toggle("evon",!voa);fe.classList.toggle("evnocl",!cl);
  let h="";try{h=html()}catch(e){console.error(e);return}if(h!==LAST){LAST=h;/* 2.13.38: en Safari se apunta dónde está lo que miras justo antes de cambiar nada y se corrige justo después, en el mismo instante; antes solo se corregía cuando avisaba el navegador y, alguna vez, no avisaba */let fix=false;try{fix=ANC&&!!el.firstChild&&el.isConnected}catch(_){}if(fix){try{ancSet()}catch(_){}}if(el.firstChild){try{const t=document.createElement("template");t.innerHTML=h;morph(el,t.content)}catch(e){console.error(e);el.innerHTML=h}}else el.innerHTML=h;el.querySelectorAll("details.evrd[open]").forEach(fillList);if(fix){try{ancFix()}catch(_){}}try{ancWatch()}catch(_){}}}
/* 2.13.17: Safari no mantiene en su sitio lo que estás leyendo cuando crece o encoge algo que está más arriba (Chrome y Firefox sí,
   con «overflow-anchor»). Aquí se hace lo mismo que ellos, solo en el Resumen: se recuerda qué hay en lo alto de la pantalla y,
   cada vez que algo cambia de alto (aunque sea un momento después de dibujarse), se corrige en el mismo instante, antes de pintar.
   Si lo de arriba no cambia, no hace nada */
const ANC=!(window.CSS&&CSS.supports&&CSS.supports("overflow-anchor","auto"));let AN=null,ANRO=null,ANF=null,ANFT=0,ANFX=0;
/* pasados esos segundos, se vuelve a anclar lo de arriba de la pantalla (si no, lo tocado seguía mandando hasta el siguiente desplazamiento) */
const anfLater=()=>{clearTimeout(ANFX);ANFX=setTimeout(()=>{try{ancSet()}catch(_){}},4100)};
/* 2.13.19: lo último que tocaste dentro del bloque (un desplegable, un botón, una hora) es lo que se queda quieto mientras siga en pantalla,
   aunque cambie algo entre eso y lo de arriba del todo (por ejemplo, si llegan datos nuevos justo al pulsar) */
if(ANC)document.addEventListener("click",e=>{try{const t=e.target&&e.target.closest&&e.target.closest("#ezviz summary,#ezviz button,#ezviz [data-evh],#ezviz [data-evalldirs],#ezviz a");ANF=t||null;ANFT=Date.now();ancSet();anfLater()}catch(_){}},true);
function ancSet(){AN=null;if(!ANC)return;try{const fe=document.getElementById("f_easy");if(!fe||!fe.getClientRects().length)return;const nav=document.querySelector(".nav"),nb=(nav&&nav.getBoundingClientRect().bottom)||0,y=Math.min(innerHeight-2,nb+8);
  /* lo tocado manda solo unos segundos: lo justo para cubrir lo que llega al pulsar; después, como siempre, lo de arriba de la pantalla */
  if(ANF&&Date.now()-ANFT<4000&&ANF.isConnected&&ANF.getClientRects().length&&fe.contains(ANF)){const r=ANF.getBoundingClientRect();if(r.bottom>nb&&r.top<innerHeight){const ch=[];for(let m=ANF,k=0;m&&m!==fe&&k<12;k++,m=m.parentElement)ch.push([m,m.getBoundingClientRect().top]);AN=ch;return}}
  /* 2.13.24: si encima hay algo flotante (el aviso de novedades, un mensaje), se mira debajo: antes no se anclaba nada y, al
     actualizarse el bloque, lo de arriba de la pantalla bajaba. Se prueba en varias alturas por si en esa no hay bloque */
  let n=null;const X=Math.round(innerWidth/2);for(const yy of [y,y+40,y+120,innerHeight/2]){const L=document.elementsFromPoint?document.elementsFromPoint(X,Math.round(Math.min(innerHeight-2,yy))):[document.elementFromPoint(X,Math.round(yy))];
    n=L.find(x=>x&&fe.contains(x)&&x!==fe)||null;if(n)break}if(!n)return;const ch=[];for(let k=0;n&&n!==fe&&k<12;k++,n=n.parentElement)ch.push([n,n.getBoundingClientRect().top]);AN=ch}catch(_){AN=null}}
function ancFix(){if(!AN)return;for(const [n,t] of AN){if(!n.isConnected||!n.getClientRects().length)continue;const dy=n.getBoundingClientRect().top-t;if(Math.abs(dy)>=1){window.scrollBy(0,dy)}return}ancSet()}
function ancWatch(){if(!ANC||typeof ResizeObserver!=="function")return;if(!ANRO){ANRO=new ResizeObserver(()=>{try{ancFix()}catch(_){}});addEventListener("scroll",ancSet,{passive:true});addEventListener("resize",ancSet,{passive:true});ancSet()}
  const fe=document.getElementById("f_easy");if(!fe)return;ANRO.observe(document.body);ANRO.observe(fe);fe.querySelectorAll("#ezviz,#ezviz .evcard,#ezviz details").forEach(x=>ANRO.observe(x))}
/* 2.13.14: al actualizarse (cada minuto cambia al menos la hora) ya no se borra y se vuelve a dibujar todo el bloque: se cambia solo
   lo que es distinto (un número, un color, una fila). Así no parpadea la rosa ni se mueve lo que estás mirando */
window.ACRACB_evMorph=(a,b)=>morph(a,b);function morph(a,b){if(a.nodeType===1&&b.nodeType===1){/* arriba del todo, «b» es un fragmento sin atributos: el bloque conserva los suyos */for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);for(const at of [...b.attributes])if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value)}
  /* las filas con clave (banda, rumbo, hora, sector) se reconocen por su clave y no por su posición: si cambian de orden,
     cada una conserva lo suyo (abierta o cerrada, su lista) en lugar de pasárselo a la de al lado */
  const bc=[...b.childNodes];
  for(let i=0;i<bc.length;i++){const y=bc[i];let x=a.childNodes[i]||null;const ky=mkey(y);
    if(ky!=null&&(!x||mkey(x)!==ky)){let f=null;for(let j=i+1;j<a.childNodes.length;j++){const z=a.childNodes[j];if(z.nodeName===y.nodeName&&mkey(z)===ky){f=z;break}}
      if(f){a.insertBefore(f,x);x=f}else{a.insertBefore(y,x);continue}}
    if(!x){a.appendChild(y);continue}
    if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(x.nodeType===1&&mkey(x)!==ky)){a.replaceChild(y,x);continue}
    if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;continue}morph(x,y)}
  while(a.childNodes.length>bc.length)a.lastChild.remove()}
/* 2.13.23: el botón que se queda quieto es el nuevo (al redibujar, el que pulsaste puede haberse sustituido); si no, al llegar
   datos justo después, se anclaba lo de arriba de la pantalla y el botón podía bajar */
function keep(n,y){if(!n||y==null||!n.getClientRects().length)return;const dy=n.getBoundingClientRect().top-y;if(Math.abs(dy)>=1)window.scrollBy(0,dy);try{if(ANC){ANF=n;ANFT=Date.now();anfLater()}ancSet()}catch(_){}}
function mkey(n){if(!n||n.nodeType!==1)return null;for(const k of ["data-evb","data-evd","data-evls","data-evh","data-evs"]){const v=n.getAttribute(k);if(v!=null)return k+"="+v}return null}
{const r0=render;render=function(){r0.apply(this,arguments);try{rzApply()}catch(_){}}}
/* 2.19.43: mientras «Próximas horas» dice «Calculando…», se mira cada medio segundo si ya están las horas y se repinta en cuanto estén */
let NHW=0;function nhWait(){if(NHW)return;const t0=Date.now();NHW=setInterval(()=>{try{const h=nowH();let ok=ezReady();for(let i=1;i<12&&ok;i++)if(!ezDone((h+i)%24))ok=false;
  if(ok||Date.now()-t0>9e4){clearInterval(NHW);NHW=0;if(ok){LAST="";render()}}}catch(_){clearInterval(NHW);NHW=0}},500)}
window.ACRACB_ezviz=render;window.ACRACB_evDrap=drapHTML;window.ACRACB_evSsn=ssnHTML;window.ACRACB_evOn=true;
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-evmap]");if(!b)return;const hz=document.getElementById("ezheat");if(hz)hz.click()});
function pickSec(el){const i=+el.dataset.evs,kb=document.activeElement===el;if(OPENS.has(i))OPENS.delete(i);else{OPENS.add(i);SELS=i;DIRSOPEN=true}LAST="";render();
  if(kb)try{const f=document.querySelector(`#ezviz path.evhit[data-evs="${i}"]`);if(f)f.focus({preventScroll:true})}catch(_){}
  /* en el móvil la lista queda debajo: se lleva a la vista la fila abierta */
  if(OPENS.has(i))try{const d=document.querySelector(`#ezviz details.evdd[data-evd="${i}"]`);if(d&&d.getBoundingClientRect().top>innerHeight-80)d.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){}}
document.addEventListener("toggle",ev=>{const d=ev.target;if(d&&d.matches&&d.matches("#ezviz details.evdirs")){DIRSOPEN=d.open;try{localStorage.setItem("acracb_evdirs",d.open?"1":"0")}catch(_){}return}
  if(d&&d.matches&&d.matches("#ezviz details.evbandsd")){BOPEN=d.open;try{localStorage.setItem("acracb_evbands",d.open?"1":"0")}catch(_){}return}if(d&&d.matches&&d.matches("#ezviz details.evrared")){ROPEN=d.open;try{localStorage.setItem("acracb_evrare",d.open?"1":"0")}catch(_){}return}if(!d||!d.matches||!d.matches("#ezviz details.evdd"))return;const i=+d.dataset.evd,was=OPENS.has(i);if(d.open===was)return;
  if(d.open){OPENS.add(i);SELS=i}else OPENS.delete(i);const kb=d.contains(document.activeElement);
  /* 2.13.12: al abrir o cerrar un rumbo, la fila tocada se queda donde estaba (antes la página daba un salto hacia arriba) */
  /* 2.13.14: abrir o cerrar un rumbo ya no vuelve a dibujar todo el bloque (eso hacía que Safari moviera la página y se viera
     un salto): solo se rellena o vacía esa fila y se marca su sector en la rosa */
  try{const c=d.querySelector(":scope>.evddc");if(c)c.innerHTML=d.open&&LASTR?secRows(LASTR,i):"";
    const sm=d.querySelector(":scope>summary");if(sm)sm.classList.toggle("evsel",d.open);
    const pth=document.querySelector(`#ezviz path.evhit[data-evs="${i}"]`);if(pth){pth.classList.toggle("evsel",d.open);pth.setAttribute("aria-pressed",String(d.open))}
    LAST=html()}catch(e){console.error(e)}return;
  if(kb)try{const s0=document.querySelector(`#ezviz details.evdd[data-evd="${i}"]>summary`);if(s0)s0.focus({preventScroll:true})}catch(_){}},true);
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target;if(!t)return;
  /* 2.13.16: «Ver todos los rumbos», «Ver solo los principales» y «Ver las N»: lo que tocas se queda donde está, en el mismo
     instante (la lista crece o encoge por encima del botón, la pantalla no salta) */
  const a=t.closest("#ezviz [data-evsall]");if(a){const i=a.dataset.evsall,q=`#ezviz details.evdd[data-evd="${i}"]>summary`,sm=document.querySelector(q),y=sm?sm.getBoundingClientRect().top:null;ALLS.add(+i);LAST="";render();
    keep(document.querySelector(q),y);return}
  const m=t.closest("#ezviz [data-evalldirs]");if(m){const y=m.getBoundingClientRect().top;ALLDIRS=!ALLDIRS;LAST="";render();keep(document.querySelector("#ezviz [data-evalldirs]"),y);return}
  const c=t.closest("#ezviz path[data-evs]");if(c)pickSec(c)});
document.addEventListener("keydown",ev=>{if(ev.key!=="Enter"&&ev.key!==" ")return;const c=ev.target.closest&&ev.target.closest("#ezviz path[data-evs]");if(!c)return;ev.preventDefault();pickSec(c)});
document.addEventListener("click",ev=>{const c=ev.target.closest&&ev.target.closest("#ezviz [data-evh]");if(!c)return;const hh=+c.dataset.evh;SELH=SELH===hh?null:hh;
  /* 2.13.14: tocar una hora solo cambia la franja, no todo el bloque */
  try{const card=c.closest(".eva-strip"),hd=card&&card.querySelector(":scope>.evh");if(!hd)throw 0;while(hd.nextSibling)hd.nextSibling.remove();hd.insertAdjacentHTML("afterend",strip(nowH()));
    const n=card.querySelector(`[data-evh="${hh}"]`);if(n&&ev.detail===0)n.focus({preventScroll:true})/* solo con teclado */;LAST=html()}catch(_){LAST="";render()}});
function hook(){if(window.__hkViz)return true;const o=window.renderEasyS;if(typeof o!=="function")return false;window.__hkViz=1;const w=function(){/* mientras se rehace la ficha, conserva su alto: si la página encoge un instante, el navegador la recoloca solo */
    const fe=document.getElementById("f_easy"),mh=fe?fe.style.minHeight:"";if(fe&&fe.offsetParent)fe.style.minHeight=fe.offsetHeight+"px";
    let r;try{r=o.apply(this,arguments)}finally{try{render()}catch(e){}if(fe)requestAnimationFrame(()=>{fe.style.minHeight=mh})}return r};
  for(const k in o)try{w[k]=o[k]}catch(_){}window.renderEasyS=w;return true}
function boot(){let n=0;const t=setInterval(()=>{if(hook()||++n>75){clearInterval(t);try{render()}catch(e){}}},200);setInterval(()=>{if(!document.hidden)try{render()}catch(e){}},60000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
/* 2.15.20: «Qué hacer ahora» empieza por lo que de verdad se oye: la banda con más estaciones de tus bandas y su mejor rumbo */
window.ACRACB_nowKey=()=>{try{const h=nowH();let bands=[];try{bands=BI0()}catch(_){try{bands=BI()}catch(_){}}
  /* las mismas estaciones que la lista de «Qué hacer ahora» (tu modo o todos, según el botón): así cuadra con lo de debajo */
  const S=(typeof SPOTS==="function"?SPOTS():L.spots||[]).filter(s=>bands.includes(s.band));/* 2.15.24: todas las bandas, como el semáforo */const cnt=new Map(),sec=new Map();
  for(const s of S){let e=null;try{e=spotEval(s,h)}catch(_){}if(!e)continue;const az=e.lp?e.laz:e.az;cnt.set(s.band,(cnt.get(s.band)||0)+1);if(isFinite(az)){const i=Math.round((((az%360)+360)%360)/22.5)%16,m=sec.get(s.band)||new Array(16).fill(0);m[i]++;sec.set(s.band,m)}}
  const tb=[...cnt.entries()].sort((a,b)=>b[1]-a[1])[0];if(!tb)return null;const sb=sec.get(tb[0])||[0],bi=sb.indexOf(Math.max(...sb));
  return {b:tb[0],bn:bn(tb[0]),col:bc(tb[0]),n:tb[1],az:bi*22.5,azt:`${Math.round(bi*22.5)}° ${pt16(bi*22.5)}`,tot:[...cnt.values()].reduce((a,b)=>a+b,0)}}catch(_){return null}};
})();
/* 2.13.14: la línea de estado de arriba («Actualizando…», «Actualización automática a las …») cambiaba de una a dos líneas cada
   minuto y empujaba toda la página arriba y abajo. Ahora guarda el alto mayor que ha tenido (hasta que cambie el ancho de la
   pantalla): el texto cambia, la página no se mueve */
(()=>{try{const u=document.getElementById("updst");if(!u||typeof MutationObserver!=="function")return;let mx=0,w=innerWidth;
  const fit=()=>{if(innerWidth!==w){w=innerWidth;mx=0}u.style.minHeight="";const h=u.offsetHeight;if(h>mx)mx=h;if(mx)u.style.minHeight=mx+"px"};
  new MutationObserver(fit).observe(u,{childList:true,characterData:true,subtree:true});addEventListener("resize",()=>{if(innerWidth!==w)fit()},{passive:true});fit()}catch(_){}
})();

/* 2.15.14: ficha de la estación al abrir su fila en «Rumbos» */
document.addEventListener("toggle",ev=>{const d=ev.target;if(!d||!d.matches||!d.matches("details.evsd"))return;const c=d.querySelector(":scope>.evsdc");if(!c)return;if(!d.open){c.innerHTML="";return}
  try{const call=d.dataset.evsc,b=+d.dataset.evsb,f=d.dataset.evsf;const S=(typeof L!=="undefined"&&L.spots)||[];
    const s=S.find(z=>z.call===call&&z.band===b&&String(z.f||"")===f)||S.find(z=>z.call===call&&z.band===b);if(!s){c.innerHTML="";return}
    let e={p:0,t:null},a=null;try{e=spotEval(s,localNow())||e}catch(_){}try{a=spotAge(s)}catch(_){}
    c.innerHTML=window.ACRACB_recCards?ACRACB_recCards([{s,e,a}],[]):""}catch(_){c.innerHTML=""}},true);

/* 2.15.32: Resumen enseña solo unas pocas estaciones; la lista entera está en el clúster */
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#evbt [data-gocl]");if(!b)return;e.preventDefault();/* 2.18.6: el clúster con los mismos modos que el Resumen («Mi modo» o «Todos los modos»): antes se quedaba con los suyos y salía vacío */try{window.ACRACB_cmsCopy&&ACRACB_cmsCopy("ahora","dx")}catch(_){}try{const n=+b.dataset.gocl;window.ACRACB_clBand&&ACRACB_clBand(n>=0?n:null,b.dataset.gocont||"")}catch(_){}try{go("dx")}catch(_){}try{selTab("dx","f_cl",true)}catch(_){}try{window.ACRACB_spotEns&&ACRACB_spotEns()}catch(_){}try{const f=document.getElementById("f_cl");if(f){f.open=true;/* 2.16.1: un solo salto, sin animación, en el fotograma siguiente */const jump=()=>{/* debajo de la barra de secciones fija */let top=0;document.querySelectorAll("header,.nav,.ptabs").forEach(e=>{const cs=getComputedStyle(e);if(cs.position==="sticky"||cs.position==="fixed"){const r=e.getBoundingClientRect();if(r.top<=1&&r.bottom>top)top=r.bottom}});const y=f.getBoundingClientRect().top+scrollY-top-8;window.scrollTo({top:Math.max(0,y),behavior:"instant"})};/* 2.16.1: el salto, antes de pintar (sin ver un momento el final de la página) y otra vez cuando todo está colocado */jump();requestAnimationFrame(jump);setTimeout(jump,300)}}catch(_){}});

/* 2.15.34: Ahora › V-UHF: arriba, las mismas celdas del semáforo (6 m … SHF); al pulsar una, se abre su explicación */
(()=>{const T=(a,b)=>window.ACRACB_LANG==="en"?b:a;const VL=["6 m","4 m","2 m","70 cm","23 cm","SHF"];
const nm=t=>String(t||"").replace(/[\s\u00a0]+/g," ").trim();
const key=lab=>lab;
function sync(){const f=document.getElementById("f_vhf"),vu=document.getElementById("vuhf");if(!f||!vu)return;
  const src=[...document.querySelectorAll("#evbt .btc")].filter(c=>VL.includes(nm((c.querySelector("b")||{}).textContent)));
  let w=document.getElementById("vusem");if(!src.length){if(w)w.remove();return}
  const cells=VL.map(l=>src.find(c=>nm(c.querySelector("b").textContent)===l)).filter(Boolean).map(c=>{const d=c.cloneNode(true);d.removeAttribute("data-btsel");d.setAttribute("aria-pressed","false");d.dataset.vusel=nm(d.querySelector("b").textContent);return d.outerHTML}).join("");
  const h=`<div class="evcard eva-bt"><div class="btgrp"><span class="btgl">V-UHF</span><div class="btrow" role="group" aria-label="V-UHF" style="--nb:10">${cells}</div></div></div>`;
  if(!w){w=document.createElement("div");w.id="vusem";const first=f.querySelector("#vhfo")||vu;first.parentNode.insertBefore(w,first)}
  if(w.__h!==h){w.innerHTML=h;w.__h=h}}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#vusem [data-vusel]");if(!b)return;ev.preventDefault();const k=key(b.dataset.vusel);
  const d=[...document.querySelectorAll("#f_vhf details.sxr")].find(x=>nm((x.querySelector("summary b")||{}).textContent).replace(/^●\s*/,"").startsWith(k+":"));
  if(d){d.open=true;try{d.scrollIntoView({block:"center",behavior:"smooth"})}catch(_){d.scrollIntoView()}}});
setInterval(()=>{try{const f=document.getElementById("f_vhf");if(f&&f.getClientRects().length)sync()}catch(_){}},1500);
document.addEventListener("click",()=>setTimeout(()=>{try{sync()}catch(_){}},200),true);
})();
