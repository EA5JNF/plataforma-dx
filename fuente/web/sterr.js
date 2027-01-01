/* ---- ACRACB 2.10.12: panel «Sol y propagación ahora», al estilo de los paneles clásicos de radioaficionado ----
   Arriba del todo en Ahora (la página principal) y en Sol, antes de las pestañas. Plegado, la línea del título ya
   resume lo esencial; desplegado, tres columnas (Sol, VHF y HF) y cada dato con una frase sencilla que dice qué
   significa. Datos de las fuentes de la plataforma (NOAA SWPC, SILSO, GFZ) y de su modelo para tu estación. */
(function(){
"use strict";
if(window.__hkSterr)return;window.__hkSterr=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const e2=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nf=(v,d)=>v==null||!isFinite(v)?"—":(+v).toFixed(d).replace(".",EN()?".":",");
const OPEN={};try{Object.assign(OPEN,JSON.parse(localStorage.getItem("acracb_stopen")||"{}"))}catch(e){}
/* 2.11.218: umbrales según la escala habitual (NOAA/SWPC y ARRL): SFI 150+ excelente, 120–150 bueno hasta 10 m, 90–120 regular, 70–90 bajo, <70 muy bajo */
const sfiM=v=>v==null?["n","—"]:v>=150?["g",T("excelente: 15, 12 y 10 m abren bien de día","excellent: 15, 12 and 10 m open well by day")]:v>=120?["g",T("bueno: 15, 12 y 10 m abren de día","good: 15, 12 and 10 m open by day")]:v>=90?["y",T("regular: 10 m abre poco; 20 a 15 m, bien","fair: 10 m opens little; 20 to 15 m, well")]:v>=70?["r",T("bajo: bandas altas casi cerradas","low: high bands nearly closed")]:["r",T("muy bajo: de día lo mejor es 20 m","very low: by day 20 m is best")];
/* 2.11.218: manchas equivalentes al flujo solar (SSN 105 ≈ SFI 150, 70 ≈ 120, 35 ≈ 90): verde desde 70, amarillo 35–69, rojo por debajo */
const ssnM=v=>v==null?["n","—"]:v>=105?["g",T("Sol muy activo","very active Sun")]:v>=70?["g",T("Sol activo","active Sun")]:v>=35?["y",T("Sol moderado","moderate Sun")]:v>=15?["r",T("Sol poco activo","quiet Sun")]:["r",T("Sol casi sin manchas","Sun almost spotless")];
const aM=v=>v==null?["n","—"]:v<8?["g",T("últimas 24 h muy tranquilas","very quiet last 24 h")]:v<16?["g",T("últimas 24 h tranquilas","quiet last 24 h")]:v<30?["y",T("últimas 24 h algo agitadas","somewhat unsettled last 24 h")]:v<100?["y",T("tormenta en las últimas 24 h","storm in the last 24 h")]:["r",T("tormenta fuerte en las últimas 24 h","strong storm in the last 24 h")];
const kpM=v=>v==null?["n","—"]:v<2?["g",T("muy tranquilo: buenas señales","very quiet: good signals")]:v<3?["g",T("tranquilo","quiet")]:v<4?["y",T("inestable: algo de desvanecimiento","unsettled: some fading")]:v<5?["y",T("activo: peor en rutas polares","active: worse on polar paths")]:v<7?["y",T("tormenta: HF degradada","storm: HF degraded")]:["r",T("tormenta fuerte: HF muy degradada","strong storm: HF badly degraded")];
const xrM=x=>{const s=String(x||"");return !s?["n","—"]:/^X/.test(s)?["r",T("llamarada fuerte: cortes de HF de día","strong flare: HF blackouts by day")]:/^M/.test(s)?["y",T("llamarada media: puede cortar la HF de día unos minutos","medium flare: may cut daytime HF for minutes")]:/^C/.test(s)?["g",T("actividad baja: sin cortes","low activity: no blackouts")]:["g",T("tranquilo: sin cortes","quiet: no blackouts")]};
const wM=v=>v==null?["n","—"]:v<400?["g",T("lento: normal","slow: normal")]:v<500?["g",T("normal","normal")]:v<600?["y",T("algo rápido: puede agitar el campo","somewhat fast: may unsettle the field")]:["r",T("rápido: riesgo de tormenta","fast: storm risk")];
const bzM=v=>{const l=ACRACB_bzLv(v);return l==="n"?["n","—"]:l==="g"?["g",T("hacia el norte: protege","northward: protective")]:l==="y"?["y",T("algo al sur: deja entrar algo de energía","slightly southward: lets some energy in")]:["r",T("al sur: el Kp puede subir en 1–3 h","southward: Kp may rise within 1–3 h")]};
const prM=s=>/S[1-9]/.test(s||"")?["r",T("tormenta de protones: mala HF en rutas polares","proton storm: poor HF on polar paths")]:["g",T("normal","normal")];
const nzM=kp=>kp==null?"—":kp<2?"S0–S1":kp<3?"S1–S2":kp<4?"S2–S3":kp<5?"S3–S4":kp<6?"S4–S6":"S6–S9";
/* 2.10.34: HF con el MISMO cálculo que el Resumen de Ahora: destinos de tu modo con al menos un 30 % de probabilidad
   (paso corto o largo), en las bandas de tus antenas. Así el panel y el Resumen nunca se contradicen. */
function bandN(b,lh){return memo("stbn|"+b+"|"+lh+"|"+MOD()+"|"+st.mode,()=>{let n=0;for(const t of TG().filter(inMode)){const p=Math.max(prob(t,lh,b,false).p,prob(t,lh,b,true).p);if(p>=.3)n++}return n})}
function lvN(n){return n>=40?["g",T(`${n} zonas`,`${n} zones`)]:n>=10?["y",T(`${n} zonas`,`${n} zones`)]:n>0?["o",T(`${n} zona${n===1?"":"s"}`,`${n} zone${n===1?"":"s"}`)]:["r",T("cerrada","closed")]}
/* 2.11.86: hf(true) da todas las bandas del modo, también 6 m, 2 m y 70 cm, para el detalle por banda */
function hf(all){const out=[];try{let now=12;try{now=localNow()}catch(_){}const bs=(all?BI0():BI().filter(b=>b<10)).sort((a,b)=>MHZ[a]-MHZ[b]);
  for(const b of bs)out.push([BANDS[b],lvN(bandN(b,now)),lvN(bandN(b,13)),lvN(bandN(b,1)),bandN(b,now),b,bandN(b,13),bandN(b,1)])}catch(e){}return out}
function vhf(){try{const s=window.ACRACB_vuhf&&ACRACB_vuhf.state();if(!s)return [];const es6=s.es.cl.find(([b,c])=>b==="6"&&c.you)||(s.es.obsB||[]).includes("6 m"),es2=s.es.cl.find(([b,c])=>b==="2"&&c.you)||(s.es.obsB||[]).includes("2 m");
  const L3=(l,o,n,c)=>l==="g"?["g",o]:l==="y"?["y",n]:["r",c];
  return [[T("Esporádica E 6 m","Sporadic E 6 m"),es6?["g",T("abierta","open")]:s.es.cl.some(([b])=>b==="6")?["y",T("en Europa, lejos de ti","in Europe, away from you")]:["r",T("cerrada","closed")]],
   [T("Esporádica E 2 m","Sporadic E 2 m"),es2?["g",T("abierta","open")]:s.es.cl.some(([b])=>b==="2")?["y",T("en Europa, lejos de ti","in Europe, away from you")]:["r",T("cerrada","closed")]],
   [T("Aurora","Aurora"),L3(s.au.l,T("posible: apunta al norte","possible: aim north"),T("podría llegar","could come"),T("no ahora","not now"))],
   [T("Tropo (2 m y 70 cm)","Tropo (2 m and 70 cm)"),s.tro.l==="n"?["n",T("ábrela en V-UHF para calcularla","open it in V-UHF to calculate")]:L3(s.tro.l,T("conductos: llega lejos","ducts: reaches far"),T("algo mejor de lo normal","somewhat better than usual"),T("normal","normal"))],
   [T("Meteoros","Meteors"),L3(s.ms.l,T("buen momento","good time"),T("posible","possible"),T("poca actividad","little activity"))],
   [T("Rebote lunar","Moonbounce"),L3(s.eme.l,T("Luna alta","Moon high"),T("Luna baja","Moon low"),T("Luna bajo el horizonte","Moon below horizon"))],
   [T("6 m a larga distancia (TEP y F2)","6 m long distance (TEP and F2)"),s.tep.obs?[s.tep.l,s.tep.l==="g"?T("abierta: hay spots","open: spots now"):T("posible","possible")]:L3(s.tep.l,T("abierta","open"),T("posible","possible"),T("no ahora","not now"))]]}catch(e){return []}}
function storms(){const sp=L.space||{};const kp=L.kp!=null?+L.kp:null;
  const g=kp==null?null:kp>=9?5:kp>=8?4:kp>=7?3:kp>=6?2:kp>=5?1:0;
  const xm=String(sp.xray||"").match(/^([ABCMX])\s*([\d.]+)/);let r=null;if(xm){const v=+xm[2];r=xm[1]==="X"?(v>=20?5:v>=10?4:3):xm[1]==="M"?(v>=5?2:1):0}
  const pm=String(sp.proton||"").match(/S\s*([0-5])/);const sv=pm?+pm[1]:null;
  return {g,r,s:sv}}
function stM(k,n){if(n==null)return ["n","—"];if(!n)return ["g",T("no hay","none")];
  const lv=[0,T("menor","minor"),T("moderada","moderate"),T("fuerte","strong"),T("severa","severe"),T("extrema","extreme")][n];
  const ef={g:T("bandas bajas y rutas polares peor","low bands and polar paths worse"),r:T("de día, bandas bajas mudas un rato","by day, low bands silent for a while"),s:T("rutas polares cortadas","polar paths cut")}[k];
  return [n>=3?"r":"y",`${lv}: ${ef}`]}
/* 2.11.85: la mejor banda en un momento (ahora, 13 h o 1 h): la misma que el Resumen y que «HF para tu estación» */
function momTop(H,i){const r=H.filter(x=>x[i]>0).sort((p,q)=>q[i]-p[i]);if(!r.length)return null;let top=r[0];try{const hh=i===4?localNow():i===6?13:1,e=easyAt(hh);const z=e&&r.find(x=>x[5]===e.b);if(z)top=z}catch(_){}return top}
function momOrder(nowH){const x13=((13-nowH)%24+24)%24||24,x1=((1-nowH)%24+24)%24||24;const A={i:6,lab:nowH<13?T("Hoy, de día","Today, by day"):T("Mañana, de día","Tomorrow, by day"),sh:nowH<13?T("De día","By day"):T("Mañana","Tomorrow"),hr:"13:00"},B={i:7,lab:nowH<1?T("Hoy, de noche","Tonight"):T("Esta noche","Tonight"),sh:T("Esta noche","Tonight"),hr:"01:00"};return x1<x13?[B,A]:[A,B]}
/* 2.11.85: la barra plegada invita a abrirla: dice para qué sirve y enseña ya la mejor banda de ahora, de esta noche y de mañana */
function head(){if(typeof L==="undefined"||!L)return `<span class="sth-main"><span class="sth-t">${T("Sol y propagación","Sun and propagation")}</span></span>`;
  const H=hf();let nowH=12;try{nowH=Math.round(localNow())%24}catch(_){}
  /* 2.11.88: sin «destinos» en la vista plegada: cada ficha dice la banda y la hora; el número está al abrir */
  const chip=(lab,top,hr)=>top?`<span class="sthc"><small>${lab}</small><b style="color:${BC[top[5]]}">${top[0]}</b><i>${hr}</i></span>`:`<span class="sthc sthc0"><small>${lab}</small><b>${T("cerrado","closed")}</b><i>${hr}</i></span>`;
  let now=momTop(H,4),nn=now?now[4]:null;try{const e=easyAt(localNow());if(e&&now&&now[5]===e.b)nn=e.ts.length}catch(_){}
  const S=storms(),a=[];if(S.g)a.push("G"+S.g);if(S.r)a.push("R"+S.r);if(S.s)a.push("S"+S.s);const kp=L.kp!=null?+L.kp:null;
  /* 2.11.89: abajo solo lo que abre para ti: HF ahora, esta noche y mañana, y V-UHF; el Sol y las tormentas van en la tira de arriba */
  /* 2.11.90: la ficha dice qué bandas (6 m, 2 m, 70 cm) y, debajo, por qué fenómeno */
  /* 2.11.92: la ficha V-UHF dice exactamente lo mismo que las líneas de 6 m, 2 m y 70 cm de Ahora → V-UHF y de Bandas
     (misma función, vhfStatus): primero lo abierto; si no hay nada abierto, lo posible; si no, cerrado */
  let VS=[];try{VS=(typeof VBL!=="undefined"?VBL:[10,11,12]).map(b=>[b,vhfStatus(b)]).filter(x=>x[1])}catch(_){}
  const pickL=VS.some(x=>x[1][0]==="g")?"g":VS.some(x=>x[1][0]==="y")?"y":null,sel=pickL?VS.filter(x=>x[1][0]===pickL):[];
  const bn=sel.map(x=>BANDS[x[0]]),bl=bn.length>1?bn.slice(0,-1).join(", ")+T(" y "," and ")+bn[bn.length-1]:bn[0]||"";
  const sub=sel.length===1?String(sel[0][1][1]):pickL==="g"?T(`${sel.length} bandas abiertas`,`${sel.length} bands open`):T(`${sel.length} bandas posibles`,`${sel.length} bands possible`);
  const sol=`<span class="sthc sthvu${pickL?"":" sthc0"}"><small>V-UHF</small><b${pickL?` class="st-${pickL}"`:""}>${pickL?bl:T("cerrado","closed")}</b><i>${pickL?e2(sub):T("sin aperturas","no openings")}</i></span>`;
  const load=!H.length||!H.some(r=>r[4]||r[6]||r[7])||(!now&&window.ACRACB_hubLoading&&ACRACB_hubLoading());
  const chips=load?`<span class="sthc sthc0"><small>HF</small><b>${T("calculando…","calculating…")}</b><i>&nbsp;</i></span>`:chip(T("Ahora","Now"),now,`${String(nowH).padStart(2,"0")}:00`)+momOrder(nowH).map(m=>chip(m.sh,momTop(H,m.i),m.hr)).join("");
  /* 2.11.105: en el teléfono, la barra plegada es una sola línea (ahora, noche, mañana y V-UHF); al tocarla se abre todo */
  let line="";try{const nm=x=>x?`<b style="color:${BC[x[5]]}">${x[0]}</b>`:`<b>${T("cerrado","closed")}</b>`;const mo=momOrder(nowH);
    line=load?T("calculando…","calculating…"):`${T("Ahora","Now")} ${nm(now)} · ${mo.map(m=>`${m.sh} ${nm(momTop(H,m.i))}`).join(" · ")} · V-UHF <b${pickL?` class="st-${pickL}"`:""}>${pickL?(bn.length>1?T(`${bn.length} abiertas`,`${bn.length} open`):bl):T("cerrado","closed")}</b>`}catch(_){}
  /* 2.15.6: el mismo diseño en todas las pantallas: título y flecha pequeña arriba (como el resto de secciones plegables)
     y cuatro datos cortos en una fila: Ahora, la noche, mañana y V-UHF, cada uno con su banda. El detalle, al desplegar */
  const it=(lab,top)=>`<span class="sthi"${top?` style="--bc:${BC[top[5]]}"`:""}><small>${lab}</small>${top?`<b>${top[0]}</b>`:`<b class="sthz">${T("cerrado","closed")}</b>`}</span>`;
  /* 2.18.9: el color de cada casilla, el mismo del semáforo del Resumen (variables del tema: cambia con claro, oscuro y rojo) */
  /* 2.15.28: V-UHF como el semáforo del Resumen: una celda por banda con su color (rellena: abierta; con borde: posible; gris: cerrada) */
  const vu=(()=>{let VB=[];try{VB=(typeof VBL!=="undefined"?VBL:[10,11,12])}catch(_){VB=[10,11,12]}const st=new Map(VS.map(x=>[x[0],x[1][0]]));
    const lab=b=>String(BANDS[b]).replace(/[\s\u00a0]*c?m$/,"").trim().replace("SHF","S");
    if(!pickL)return `<span class="sthi sthvu3 sthvu0"><small>V-UHF</small><b class="sthz">${T("cerradas","closed")}</b></span>`;return `<span class="sthi sthvu3"><small>V-UHF</small><span class="sthvc" aria-label="V-UHF: ${pickL?bn.join(", "):T("cerrado","closed")}">${VB.map(b=>{const l=st.get(b);return `<span class="vc vc-${l==="g"?"on":l==="y"?"fc":"off"}" style="--bc:var(${["--b160","--b80","--b40","--b20","--b17","--b15","--b12","--b10","--b60","--b30","--b6","--b2","--b70","--b4","--b23","--bshf"][b]||"--muted"})" title="${BANDS[b]}: ${l==="g"?T("abierta","open"):l==="y"?T("posible","possible"):T("cerrada","closed")}"><i></i><em>${lab(b)}</em></span>`}).join("")}</span></span>`})();
  const items=load?`<span class="sthi sthw"><small>HF</small><b class="sthz">${T("calculando…","calculating…")}</b></span>`:it(T("Ahora","Now"),now)+momOrder(nowH).map(m=>{/* 2.15.14: etiquetas cortas para que quepa en una línea: «Día», «Noche» */const sh=String(m.sh).replace(/^(de|esta|este|by|this|at)\s+/i,"");return it(sh.charAt(0).toUpperCase()+sh.slice(1),momTop(H,m.i))}).join("")+vu;
  return `<span class="sth-main sth2"><span class="sth-t">${/* 2.18.5: se rotula como previsión: sale del modelo, no del clúster */T("Previsión para tu estación","Forecast for your station")}${window.ACRACB_staleTxt?` <span class="sthstale">${T("datos de hace","data from")} ${window.ACRACB_staleTxt}${window.ACRACB_LANG==="en"?" ago":""}</span>`:""}</span><span class="sthbtn"><span class="sth-o2">${T("Ver previsión","See forecast")}</span><span class="sth-c2">${T("Cerrar","Close")}</span><span class="sthchev" aria-hidden="true"></span></span></span><span class="sthx">${items}</span>${/* 2.19.32: MUF y LUF */(()=>{try{return window.ACRACB_mufHead?ACRACB_mufHead():""}catch(_){return ""}})()}`}
function headTxt(){if(typeof L==="undefined"||!L)return "";const kp=L.kp!=null?+L.kp:null;let top=null;try{let now=12;try{now=localNow()}catch(_){}const e=easyAt(now);if(e)top=[BANDS[e.b],null,null,null,e.ts.length]}catch(_){}
  return `${(()=>{const S=storms();const a=[];if(S.g)a.push("G"+S.g);if(S.r)a.push("R"+S.r);if(S.s)a.push("S"+S.s);/* 2.15.9: el mismo color que en la tabla y los índices: G1–G2 amarillo, G3 o más rojo (escala NOAA) */return a.length?`<b class="${Math.max(S.g||0,S.r||0,S.s||0)>=3?"st-r":"st-y"}">${T("tormenta","storm")} ${a.join(" ")}</b>`:T("sin tormentas","no storms")})()} · ${(window.ACRACB_hubFail&&ACRACB_hubFail())?T("sin datos de propagación ahora: no se ha podido descargar la previsión; vuelve a intentarlo","no propagation data now: the forecast could not be downloaded; try again"):top&&top[4]>0?T(`ahora, mejor ${top[0]} (${top[4]} zonas)`,`now, best ${top[0]} (${top[4]} zones)`):(window.ACRACB_hubLoading&&ACRACB_hubLoading())?T("calculando la previsión de tu zona…","calculating the forecast for your area…"):T("HF cerrada ahora","HF closed now")}`}
function body(){if(typeof L==="undefined"||!L)return "";const sp=L.space||{};const kp=L.kp!=null?+L.kp:null;
  const row=(k,v,m)=>`<div class="st3r"><span class="st3k">${k}</span><b class="st3v st-${m[0]}">${v}</b><span class="st3m">${m[1]}</span></div>`;
  const S=storms(),stv=(c,n)=>n==null?"—":c+n;const sun=[row(T("Tormenta geomagnética","Geomagnetic storm"),stv("G",S.g),stM("g",S.g)),row(T("Apagón de radio","Radio blackout"),stv("R",S.r),stM("r",S.r)),row(T("Tormenta de protones","Proton storm"),stv("S",S.s),stM("s",S.s)),row(T("Flujo solar","Solar flux"),nf(L.sfi,0),sfiM(L.sfi)),row(T("Manchas solares","Sunspots"),nf(sp.ssn,0),ssnM(sp.ssn)),row(T("Índice A","A index"),nf(sp.a,0),aM(sp.a)),row(T("Índice K","K index"),nf(kp,0),kpM(kp)),
    row(T("Rayos X","X-rays"),e2(sp.xray||"—"),xrM(sp.xray)),row(T("Viento solar","Solar wind"),L.wind!=null?nf(L.wind,0)+" km/s":"—",wM(L.wind)),row("Bz",ACRACB_bzTxt(L.bz)||"—",bzM(L.bz)),(()=>{const io=L.iono;if(!io||io.fof2==null)return "";const mu=io.mufd!=null?+io.mufd:null;return row(T("Ionosonda","Ionosonde")+(io.station?` <small>${e2(String(io.station).replace(/\s*\(.*\)$/,""))}</small>`:""),"foF2 "+nf(io.fof2,1)+" MHz"+(mu!=null?" · MUF "+nf(mu,1)+" MHz":""),[mu==null?"n":mu>=28?"g":mu>=14?"y":"r",mu==null?T("medida real de la ionosfera","real measurement of the ionosphere"):T(`medida real: a 3.000 km rebota hasta ${nf(mu,0)} MHz`,`real measurement: up to ${nf(mu,0)} MHz bounces at 3,000 km`)])})(),
    row(T("Ruido geomagnético","Geomagnetic noise"),nzM(kp),["n",T("orientativo, según el Kp","a guide, from Kp")])];
  /* 2.10.19: cada fenómeno de VHF con una línea que explica qué es, como el resto del panel */
  const VQ=[T("nubes ionizadas a 100 km: saltos de 500 a 2.000 km","ionised clouds at 100 km: hops of 500 to 2,000 km"),T("lo mismo en 2 m: rara y corta, de 1.000 a 2.200 km","the same on 2 m: rare and brief, 1,000 to 2,200 km"),T("rebote en la aurora: señal ronca, apuntando al norte","reflection off the aurora: raspy signal, aim north"),T("inversión de temperatura: cientos de km o más","temperature inversion: hundreds of km or more"),T("rebote en estelas de meteoros, en ráfagas de segundos","bounce off meteor trails, in bursts of seconds"),T("QSO rebotando en la Luna: hace falta la Luna alta","QSO off the Moon: needs the Moon high"),T("transecuatorial o capa F2: miles de km, sobre todo hacia el sur","transequatorial or F2: thousands of km, mostly southwards")];
/* 2.11.70: cada fenómeno con un medidor de tres pasos (nada · posible · bueno) y la palabra en gris si no hay nada:
     «cerrada» no es una alarma, es lo normal. Lo que está abierto o es posible sube arriba. La tropo se calcula aquí
     también (antes había que abrir V-UHF): se pide la previsión a Open-Meteo una vez y se rehace el panel al llegar */
  try{const vs=window.ACRACB_vuhf&&ACRACB_vuhf.state();if(vs&&vs.tro&&vs.tro.l==="n"&&!window.__stTro){window.__stTro=1;Promise.resolve(ACRACB_vuhf.troFetch()).catch(()=>{}).then(()=>{window.__stTroDone=1;try{ACRACB_stPlace()}catch(_){}})}}catch(_){}
  const VLV={g:3,y:2,o:1,r:0,n:-1};
  const V=vhf().map(([k,m],i)=>({k,m,q:VQ[i],lv:VLV[m[0]]!=null?VLV[m[0]]:0,i})).sort((a,b)=>(b.lv-a.lv)||(a.i-b.i)).map(({k,m,q,lv})=>{
    const txt=m[0]==="n"?(window.__stTroDone?T("sin datos ahora","no data now"):T("calculando…","calculating…")):m[1];
    const seg=[1,2,3].map(n=>`<i class="${lv>=n?"on":""}"></i>`).join("");
    return `<div class="vxr vx${lv<0?"n":lv}"><div class="vxk"><b>${k}</b>${q?`<small>${q}</small>`:""}</div><div class="vxv"><span class="vxm" aria-hidden="true">${seg}</span><span class="vxt">${txt}</span></div></div>`}).join("");
  /* 2.11.47: «HF para tu estación» más clara: para qué sirve en una línea, columnas con nombre (ahora, de día, de noche)
     y la mejor banda de ahora marcada, para comparar de un vistazo qué bandas abren de día y cuáles de noche */
  const H=hf();let nowH=12;try{nowH=Math.round(localNow())%24}catch(_){}
  const num=x=>String(x).replace(/\s*(destinos?|destinations?)$/i,"");
  /* 2.11.68: «la mejor» de la tabla es la misma banda que dicen la frase de arriba y la barra (no solo la de más zonas) */
  let best=H.reduce((m,r)=>r[4]>(m?m[4]:0)?r:m,null);try{const e=easyAt(localNow());const z=e&&H.find(r=>r[5]===e.b&&r[4]>0);if(z)best=z}catch(_){}
  const hfI=`<p class="st3n st3i">${T("Cuántas zonas puedes trabajar en cada banda con tu antena, tu potencia y tu modo (al menos un 30 % de fiabilidad). Sirve para elegir banda ahora y para ver cuáles se abren de noche y cuáles de día.","How many zones you can work on each band with your antenna, power and mode (at least 30% reliability). Use it to pick a band now and to see which bands open at night and which by day.")}</p>`;
  /* 2.11.49: lo que se lee primero son tres frases: la mejor banda ahora, esta noche y mañana, y las otras abiertas;
     la tabla por bandas queda plegada debajo para quien quiera el detalle */
  const lst=a=>{if(a.length<2)return a.join("");const y=T(" y "," and ");return a.slice(0,-1).join(", ")+y+a[a.length-1]};
  const mom=(lab,hr,i)=>{const r=H.filter(x=>x[i]>0).sort((p,q)=>q[i]-p[i]);if(!r.length)return `<p class="hfm"><b>${lab}</b> <span class="hfh">${hr}</span>: ${T("todo cerrado o casi.","everything closed or nearly.")}</p>`;
    let top=r[0];try{const hh=i===4?localNow():i===6?13:1,e=easyAt(hh);const z=e&&r.find(x=>x[5]===e.b);if(z)top=z}catch(_){}/* la misma «mejor» que la barra de arriba */const more=H.filter(x=>x!==top&&x[i]>=40).map(x=>x[0].replace(/\s*m$/,""));
    return `<p class="hfm"><b>${lab}</b> <span class="hfh">${hr}</span>: ${T("mejor","best")} <b class="st-g">${top[0]}</b>${more.length?`; ${T("también","also")} ${lst(more)} m`:""}.</p>`};
  /* 2.11.85: los tres momentos como fichas (antes, tres frases): la banda en grande con su color, cuántos destinos, y las otras abiertas */
  const tile=(lab,hr,i)=>{const top=momTop(H,i);const nd=window.ACRACB_hubFail&&ACRACB_hubFail();if(!top||nd)return `<div class="hft hft0"><span class="hftl">${lab}<small>${hr}</small></span><b class="hftb">${nd?T("sin datos","no data"):T("cerrado","closed")}</b><span class="hftn">${nd?T("no se ha podido descargar la previsión","the forecast could not be downloaded"):T("casi nada abierto","almost nothing open")}</span></div>`;
    const more=H.filter(x=>x!==top&&x[i]>=40).map(x=>x[0].replace(/\s*m$/,""));
    return `<div class="hft"><span class="hftl">${lab}<small>${hr}</small></span><b class="hftb" style="color:${BC[top[5]]}">${top[0]}</b><span class="hftn">${top[i]} ${T("zonas","zones")}</span>${more.length?`<span class="hfto">${T("también","also")} ${lst(more)}&nbsp;m</span>`:""}</div>`};
  const hfS=`<div class="hfsum">${tile(T("Ahora","Now"),`${String(nowH).padStart(2,"0")}:00`,4)}${momOrder(nowH).map(m=>tile(m.sh,m.hr,m.i)).join("")}</div>`;
  /* 2.11.68: columnas por orden de hora (ahora, y después la 1 h o las 13 h según cuál llegue antes) y como mapa de calor:
     cada casilla con su número de destinos y un fondo más intenso cuantos más hay; una banda cerrada es un «—» discreto,
     en vez de la palabra «cerrada» en rojo repetida por toda la tabla */
  const d13=((13-nowH)%24+24)%24||24,d1=((1-nowH)%24+24)%24||24;
  const C13={lab:nowH<13?T("Hoy","Today"):T("Mañana","Tomorrow"),sub:T("13:00, de día","13:00, daytime"),k:6},C1={lab:nowH<1?T("Hoy","Today"):T("Esta noche","Tonight"),sub:T("01:00, de noche","01:00, night"),k:7};
  const COLS=[{lab:T("Ahora","Now"),sub:`${String(nowH).padStart(2,"0")}:00`,k:4}].concat(d1<d13?[C1,C13]:[C13,C1]);
  const HA=hf(true);const MX=Math.max(1,...HA.map(r=>Math.max(r[4]||0,r[6]||0,r[7]||0)));
  const cell=v=>{v=v||0;if(v<=0)return `<span class="hmc hm0" title="${T("cerrada","closed")}">—</span>`;/* 2.11.90: el mismo código de colores que el resto de la plataforma (verde, ámbar, naranja), sin degradados */return `<span class="hmc${v>=40?" hmg":v>=10?" hmy":" hmo"}">${v}</span>`};
  /* 2.11.98: 6 m, 2 m y 70 cm, igual que en Ahora → V-UHF, Bandas y el panel principal (misma función, vhfStatus):
     el estado de ahora según los spots y la previsión de tropo; a otras horas no hay previsión fiable, así que no se inventa */
  const vcell=b=>{let v=null;try{v=vhfStatus(b)}catch(_){}const lv=v&&v[0];const tx=v?String(v[1]):"";
    const now=lv==="g"?`<span class="hmc hmg hmv" title="${e2(tx)}">${T("abierta","open")}</span>`:lv==="y"?`<span class="hmc hmy hmv" title="${e2(tx)}">${T("posible","possible")}</span>`:`<span class="hmc hm0" title="${e2(tx||T("cerrada","closed"))}">—</span>`;
    return now+COLS.slice(1).map(()=>`<span class="hmc hm0 hmna" title="${T("Sin previsión por horas en V-UHF: depende de aperturas puntuales","No hourly forecast on V-UHF: it depends on sporadic openings")}">—</span>`).join("")};
  const hfT0=`<div class="hmt"><div class="hmr hmh"><span>${T("Banda","Band")}</span>${COLS.map(c=>`<span>${c.lab}<small>${c.sub}</small></span>`).join("")}</div>`+HA.map(r=>{const bb=best&&r[5]===best[5]&&r[4]>0;return `<div class="hmr${bb?" hmbest":""}"><span class="hmb">${r[0]}${bb?`<small>${T("la mejor ahora","best now")}</small>`:""}</span>${r[5]>=10?vcell(r[5]):COLS.map(c=>cell(r[c.k])).join("")}</div>`}).join("")+`</div><p class="st3n st3u">${`${T("Zonas al alcance en cada banda a esa hora.","Zones within reach on each band at that hour.")} ${T("6 m, 2 m y 70 cm: estado de ahora, el mismo que en V-UHF («·»: sin previsión por horas).","6 m, 2 m and 70 cm: current state, the same as in V-UHF («·»: no hourly forecast).")} <span class="hmlg"><i class="hmg"></i>40+ <i class="hmy"></i>10–39 <i class="hmo"></i>1–9</span> ${T("«—»: cerrada.","«—»: closed.")}`}${(()=>{try{const miss=[9,8,4,6].filter(b=>!BI0().includes(b)).map(b=>BANDS[b]);return miss.length?" "+T(`${miss.join(", ")} no ${miss.length>1?"salen":"sale"} en ${MD().s}: cambia de modo para verlas.`,`${miss.join(", ")} ${miss.length>1?"are":"is"} not shown in ${MD().s}: change mode to see ${miss.length>1?"them":"it"}.`):""}catch(_){return ""}})()}</p>`;
  const hfT=hfS+`<details class="hfdet"><summary>${T("Ver el detalle por banda","See the detail by band")}</summary>${hfT0.replace(hfI,"")}</details>`;
  /* 2.10.19: cinco bloques que se reparten solos en columnas de altura parecida (antes quedaban columnas medio vacías) */
  const G=ix=>ix.map(i=>sun[i]).join("");
  return `<div class="st3"><section><h4>${/* 2.18.6: es previsión del modelo, como la franja de arriba */T("Previsión HF para tu estación","HF forecast for your station")}</h4>${hfT}<p class="xpl st3n">${T("Horas locales. Los países de cada banda, en Ahora → Bandas. En V-UHF solo se da el estado de ahora: sus aperturas no se pueden prever por horas.","Local times. The countries on each band, in Now → Bands. V-UHF shows only the current state: its openings cannot be forecast by the hour.")}</p></section>${(()=>{try{return window.ACRACB_mufBody?ACRACB_mufBody():""}catch(_){return ""}})()}<section><h4>${T("Tormentas ahora","Storms now")}</h4>${G([0,1,2])}</section><section><h4>${T("Campo magnético","Magnetic field")}</h4>${G([5,6,8,9,11])}</section><section><h4>${T("Sol","Sun")}</h4>${G([3,4,7,10])}</section><section><h4>VHF ${T("y superiores","and up")}</h4>${V}</section></div>
   <p class="note">${T("Datos de NOAA SWPC, SILSO y GFZ Potsdam; HF calculada para tu estación ahora, a las 13:00 y a la 01:00; VHF, del panel de aperturas especiales.","Data from NOAA SWPC, SILSO and GFZ Potsdam; HF calculated for your station now, at 13:00 and at 01:00; VHF from the special openings panel.")} ${T("Actualizado","Updated")}: ${e2(L.updated||"")}.</p>`}
/* 2.11.122: al cambiar de tema, los colores de banda de la barra se repintan en seguida (antes se quedaban los del tema anterior) */
try{new MutationObserver(()=>setTimeout(()=>{document.querySelectorAll("details.sterr").forEach(d=>{try{fill(d)}catch(_){}})},60)).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]})}catch(_){}
function mk(id){const d=document.createElement("details");d.className="sterr";d.id=id;d.innerHTML=`<summary></summary><div class="stb"></div>`;
  if(OPEN[id])d.open=true;d.addEventListener("toggle",()=>{OPEN[id]=d.open;try{localStorage.setItem("acracb_stopen",JSON.stringify(OPEN))}catch(e){}if(d.open)fill(d)});return d}
/* 2.11.52: al refrescar no se pisa lo que ya está igual, y «Ver el detalle por banda» se queda abierto si lo abriste */
function put(el,h){if(!el)return;const dt=el.querySelector(".hfdet"),op=!!(dt&&dt.open);if(el.__h===h)return;el.__h=h;el.innerHTML=h;if(op){const n=el.querySelector(".hfdet");if(n)n.open=true}}
function fill(d){const s=d.querySelector("summary");if(s)s.innerHTML=head();if(d.open){put(d.querySelector(".stb"),body())}}
/* 2.11.101: en el teléfono, los índices se pliegan en una sola línea (SFI, SSN, Kp y tormentas) que se abre al tocarla */
function swMini(sw){let m=document.getElementById("swmini");if(!m){m=document.createElement("button");m.type="button";m.id="swmini";m.className="swmini";
    m.addEventListener("click",()=>{const o=document.documentElement.classList.toggle("swopen");try{localStorage.setItem("acracb_swopen",o?"1":"0")}catch(_){}m.setAttribute("aria-expanded",String(o))});
    try{if(localStorage.getItem("acracb_swopen")==="1")document.documentElement.classList.add("swopen")}catch(_){}}
  if(sw.previousElementSibling!==m)sw.before(m);
  let g="";try{const S=storms();g=`G${S.g==null?"–":S.g} R${S.r==null?"–":S.r} S${S.s==null?"–":S.s}`}catch(_){}
  const ssn=(L.space&&L.space.ssn!=null)?L.space.ssn:(L.ssn!=null?L.ssn:null);
  /* 2.11.116: también el índice A, el mismo dato que en la tira completa */
  const av0=(L.space||{}).a,av=av0!=null&&av0!==""&&!isNaN(+av0)?Math.round(+av0):null;
  /* 2.11.124: el mismo punto de color (bueno, regular, malo) que cada índice lleva en la tira completa: se lee de ella */
  const lvOf=re=>{const c=[...sw.querySelectorAll(".chip")].find(x=>re.test(((x.querySelector(".k")||{}).textContent||"").trim()));const l=c?["g","y","r"].find(k=>c.classList.contains(k)):"";return l?`<s class="swd ${l}" aria-hidden="true"></s>`:""};
  /* 2.11.178: cada índice lleva, al tocarlo o pasar el ratón, la misma explicación en palabras llanas que en la tira completa */
  const tt=re=>{const c=[...sw.querySelectorAll(".chip")].find(x=>re.test(((x.querySelector(".k")||{}).textContent||"").trim()));return c&&c.title?` title="${c.title.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}"`:""};
  const h=`<span class="swm-v"><i${tt(/^SFI/i)}>${lvOf(/^SFI/i)}<b>SFI</b> ${nf(L.sfi,0)}</i> · <i${tt(/^SSN/i)}>${lvOf(/^SSN/i)}<b>SSN</b> ${ssn!=null?nf(ssn,0):"–"}</i> · <i${tt(/^Kp/i)}>${lvOf(/^Kp/i)}<b>Kp</b> ${nf(L.kp,0)}</i> · <i${tt(/^(Índice A|A index|A)$/i)}>${lvOf(/^(Índice A|A index|A)$/i)}<b>A</b> ${av!=null?nf(av,0):"–"}</i> · <i${tt(/^(Tormentas|Storms)/i)}>${lvOf(/^(Tormentas|Storms)/i)}${g}</i></span><span class="swm-t"><span class="swm-o">${T("Ver índices","Show indices")}</span><span class="swm-c">${T("Ocultar","Hide")}</span></span>`;
  if(m.dataset.h!==h){m.innerHTML=h;m.dataset.h=h}m.setAttribute("aria-label",T("Índices del Sol: ver u ocultar todos","Sun indices: show or hide all"));m.setAttribute("aria-expanded",String(document.documentElement.classList.contains("swopen")))}
function place(){const sw=document.getElementById("sw");if(sw){try{if(typeof L!=="undefined"&&L)swMini(sw)}catch(_){}let d=document.getElementById("st_ahora");if(!d)d=mk("st_ahora");if(sw.nextElementSibling!==d)sw.after(d);fill(d)}const old=document.getElementById("st_sol");if(old)old.remove();
  const pb=document.getElementById("propbox");if(pb){put(pb,body());const fs=document.getElementById("s_prop");if(fs)fs.innerHTML=headTxt()}}
window.ACRACB_afterDraw=window.ACRACB_afterDraw||[];window.ACRACB_afterDraw.push(()=>{try{window.ACRACB_stPlace?ACRACB_stPlace():place()}catch(e){}});
function boot(){if(!document.querySelector('section.page[data-pg="sol"]'))return setTimeout(boot,500);/* 2.11.234: la primera vez también en diferido, para no retrasar el primer dibujo */setTimeout(()=>{try{window.ACRACB_stPlace()}catch(_){try{place()}catch(e){}}},0);setInterval(()=>{if(!document.hidden)try{window.ACRACB_stPlace()}catch(e){}},15000);
  /* 2.11.18: la cabecera se rehace también en cuanto llega la previsión de la zona o termina una actualización,
     sin esperar al siguiente repaso */
  /* 2.11.139: siempre en diferido y con sus horas calculadas antes a trozos: nunca bloquea */
  let q=0;const sched=()=>{if(q)return;q=setTimeout(()=>{const go=()=>{q=0;try{place()}catch(_){}};try{let h=12;try{h=localNow()}catch(_){}if(typeof warmHours==="function")warmHours([h,13,1],go);else go()}catch(_){go()}},0)};
  window.ACRACB_stPlace=sched;
  /* 2.11.137: la barra «Sol y propagación» se rehace tras cada recálculo (modo, banda, potencia, antena…);
     antes se quedaba con la banda del modo anterior hasta el siguiente repaso de 15 s */
  try{const r0=refresh;if(typeof r0==="function"&&!r0.__st){const w=function(){const v=r0.apply(this,arguments);sched();return v};w.__st=1;refresh=w}}catch(_){}document.addEventListener("visibilitychange",()=>{if(!document.hidden)window.ACRACB_stPlace()})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
