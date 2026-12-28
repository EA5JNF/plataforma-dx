/* ---- ACRACB 2.19.0: «Pantalla del cuarto de radio» ----
   Para un monitor o una tele siempre encendidos: la plataforma va pasando sola por Ahora, Mapa, DX, Concursos y Sol
   (las que elijas), cada una el tiempo que digas, y baja despacio por cada página para que se vea entera.
   - A pantalla completa cuando el navegador lo permite, y sin que la pantalla se apague (Wake Lock) cuando lo admite.
   - Los datos se siguen actualizando solos, como siempre.
   - Si tocas, haces clic o usas la rueda o el teclado, se para 1 minuto y luego sigue con la página siguiente.
   - Barra abajo con la página, el tiempo que queda, Pausa, Siguiente, Ajustes y Salir. Teclas: espacio (pausa), → (siguiente),
     Esc (salir). Se entra desde «Vista» o con la tecla P. */
(function(){
"use strict";
if(window.__hkKS)return;window.__hkKS=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const PG=[["ahora","Ahora","Now"],["mapa","Mapa","Map"],["dx","DX","DX"],["concursos","Concursos","Contests"],["sol","Sol","Sun"]];
const IV=[30,60,120],K="acracb_kiosk",IDLE=60000;
const pgName=k=>{const g=PG.find(x=>x[0]===k);return g?T(g[1],g[2]):k};
function cfg(){let o={};try{o=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch(e){}
  const p=(Array.isArray(o.p)?o.p:[]).filter(x=>PG.some(g=>g[0]===x));return {p:p.length?p:PG.map(g=>g[0]),s:IV.includes(o.s)?o.s:60}}
function save(c){try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}}
let ON=false,IX=0,T0=0,HOLD=0,PAUSED=false,RAF=0,WL=null,BAR=null,CFG=false,PREV=null,LASTP=0,FSK=false,DIM=0;
const goP=p=>{try{if(typeof window.go==="function")window.go(p,true)}catch(e){}};
const cur=()=>{try{return st.page}catch(e){return null}};
/* que la pantalla no se apague. En el iPhone y el iPad (sobre todo abierta desde el icono de inicio) el Wake Lock no siempre
   funciona: la pantalla se oscurecía y acababa bloqueándose. Ahí se reproduce además un vídeo mudo, diminuto y en bucle, que
   el sistema trata como reproducción y no deja que se apague. */
const IOSK=(()=>{try{return /iP(hone|ad|od)/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)}catch(e){return false}})();
let NSV=null;
function nsOn(){try{if(!NSV){NSV=document.createElement("video");NSV.setAttribute("playsinline","");NSV.setAttribute("muted","");NSV.muted=true;NSV.loop=true;NSV.setAttribute("aria-hidden","true");NSV.tabIndex=-1;
  NSV.style.cssText="position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1";NSV.src="data:video/mp4;base64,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";document.body.appendChild(NSV)}
  const pr=NSV.play();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}}
function nsOff(){try{if(NSV){NSV.pause();NSV.remove();NSV=null}}catch(e){}}
/* que la pantalla no se apague */
async function wake(){if(ON&&(IOSK||!("wakeLock" in navigator))&&document.visibilityState==="visible")nsOn();if(!ON||WL||!("wakeLock" in navigator)||document.visibilityState!=="visible")return;try{WL=await navigator.wakeLock.request("screen");WL.addEventListener("release",()=>{WL=null})}catch(e){WL=null}}
function unwake(){try{WL&&WL.release()}catch(e){}WL=null;nsOff()}
document.addEventListener("visibilitychange",()=>{if(ON&&document.visibilityState==="visible")wake()});
function show(i){const c=cfg();IX=((i%c.p.length)+c.p.length)%c.p.length;goP(c.p[IX]);T0=performance.now();HOLD=0;PAUSED=false;requestAnimationFrame(()=>window.scrollTo(0,top0()));paint(true)}
function next(){show(IX+1)}
function barHTML(){const c=cfg();const pills=PG.map(g=>`<button type="button" data-ksp="${g[0]}" aria-pressed="${c.p.includes(g[0])}">${T(g[1],g[2])}</button>`).join("");
  const ivs=IV.map(s=>`<button type="button" data-ksi="${s}" aria-pressed="${c.s===s}">${s<60?s+" s":(s/60)+" min"}</button>`).join("");
  return `<div class="kscfg"${CFG?"":" hidden"}><span class="ksl">${T("Páginas","Pages")}</span><div class="seg" role="group">${pills}</div>
  <span class="ksl">${T("Cada una","Each one")}</span><div class="seg" role="group">${ivs}</div>
  <small class="note">${T("La pantalla no se apagará mientras esté abierta. Si aun así se apaga, quita el bloqueo automático en los ajustes del aparato.","The screen will not turn off while it is open. If it still does, turn off auto-lock in the device settings.")} ${T("Teclas: espacio, pausa; →, siguiente; Esc, salir.","Keys: space, pause; →, next; Esc, exit.")}</small></div>
  <div class="ksrow"><span class="ksclk" id="ksclk"></span><span class="kst"><b id="ksname"></b> <span id="ksnum" class="ksn"></span></span><span class="ksp" aria-hidden="true"><i id="ksprog"></i></span><span id="ksleft" class="ksc"></span>
  <span class="ksb"><button type="button" class="btn" data-ks="pause" id="kspause"></button><button type="button" class="btn" data-ks="next">${T("Siguiente","Next")}</button><button type="button" class="btn" data-ks="cfg" aria-expanded="${CFG}">${T("Ajustes","Settings")}</button><button type="button" class="btn" data-ks="exit">${T("Salir","Exit")}</button></span></div>`}
function build(){if(!BAR){BAR=document.createElement("div");BAR.id="ksbar";BAR.className="ksbar";BAR.setAttribute("role","region");document.body.appendChild(BAR)}
  BAR.setAttribute("aria-label",T("Pantalla del cuarto de radio","Shack display"));BAR.innerHTML=barHTML();paint(true);requestAnimationFrame(()=>{try{document.documentElement.style.setProperty("--ksh",BAR.offsetHeight+"px")}catch(e){}})}
function paint(force){if(!BAR)return;const now=performance.now();if(!force&&now-LASTP<250)return;LASTP=now;const c=cfg(),dur=c.s*1000;
  const el=Math.min(dur,now-T0-HOLD);const n=document.getElementById("ksname"),m=document.getElementById("ksnum"),pr=document.getElementById("ksprog"),lf=document.getElementById("ksleft"),pb=document.getElementById("kspause");
  if(n)n.textContent=pgName(c.p[IX]);{const k=document.getElementById("ksclk");if(k){const d=new Date(),z=x=>String(x).padStart(2,"0");let lo="";try{lo=d.toLocaleTimeString(EN()?"en-GB":"es-ES",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:window.ACRACB_TZ?ACRACB_TZ():undefined})}catch(e){lo=z(d.getHours())+":"+z(d.getMinutes())}k.innerHTML=`<b>${z(d.getUTCHours())}:${z(d.getUTCMinutes())}</b> UTC · ${lo} ${T("local","local")}`}}if(m)m.textContent=`${IX+1}/${c.p.length}`;if(pr)pr.style.width=(PAUSED?0:Math.max(0,el/dur*100))+"%";
  if(lf)lf.textContent=PAUSED?T("En pausa","Paused"):T(`siguiente en ${Math.max(0,Math.ceil((dur-el)/1000))} s`,`next in ${Math.max(0,Math.ceil((dur-el)/1000))} s`);
  if(pb){pb.textContent=PAUSED?T("Seguir","Resume"):T("Pausa","Pause");pb.setAttribute("aria-pressed",PAUSED)}}
/* dónde empieza el contenido propio de la página, por debajo de la barra de secciones, que se queda fija arriba */
function top0(){try{const sec=document.querySelector(`section.page[data-pg="${cur()}"]`);if(!sec)return 0;const nav=document.querySelector("nav.nav");const nh=nav?nav.offsetHeight:0;
  return Math.max(0,Math.round(sec.getBoundingClientRect().top+scrollY-nh-8))}catch(e){return 0}}
/* hasta dónde bajar: el final del contenido de la página justo encima de la barra; nunca el pie ni el hueco de debajo */
function end0(){try{const sec=document.querySelector(`section.page[data-pg="${cur()}"]`);if(!sec)return 1e9;const vh=(window.visualViewport&&visualViewport.height)||innerHeight;
  return Math.max(0,Math.round(sec.getBoundingClientRect().bottom+scrollY-(vh-(BAR?BAR.offsetHeight:0))+12))}catch(e){return 1e9}}
/* el bucle: baja despacio por la página (quieta al principio y al final) y pasa a la siguiente */
let PT=0;
function loop(){if(!ON)return;RAF=requestAnimationFrame(loop);const now=performance.now();
  if(PAUSED){if(PT&&now>PT){PT=0;next()}else{HOLD+=now-(loop.l||now)}loop.l=now;paint();return}
  if(document.hidden){HOLD+=now-(loop.l||now);loop.l=now;return}
  loop.l=now;const c=cfg(),dur=c.s*1000,el=now-T0-HOLD;
  if(el>=dur){next();return}
  const se=document.scrollingElement||document.documentElement,max=Math.min(Math.max(0,se.scrollHeight-innerHeight),end0()),y0=Math.min(max,top0());
  /* cada página empieza en su propio contenido (lo de arriba es igual en todas) y baja como mucho 60 px por segundo */
  {const f=Math.min(1,Math.max(0,(el-.15*dur)/(.7*dur)));const y=Math.round(y0+f*Math.min(max-y0,.7*dur/1000*60));if(Math.abs(se.scrollTop-y)>1)window.scrollTo(0,y)}
  paint()}
/* si la persona toca o usa la rueda o el teclado, se para un minuto y luego sigue con la página siguiente */
function pauseFor(ms){PAUSED=true;PT=ms?performance.now()+ms:0;paint(true)}
function user(ev){if(!ON)return;if(ev.target&&ev.target.closest&&ev.target.closest("#ksbar"))return;pauseFor(IDLE)}
["wheel","touchstart","pointerdown"].forEach(e=>window.addEventListener(e,user,{passive:true,capture:true}));
/* la barra se atenúa sola al cabo de unos segundos sin mover el ratón */
function wakeBar(){if(!BAR)return;BAR.classList.remove("ksdim");clearTimeout(DIM);DIM=setTimeout(()=>{if(BAR&&!CFG)BAR.classList.add("ksdim")},8000)}
window.addEventListener("pointermove",()=>{if(ON)wakeBar()},{passive:true});
function start(){if(ON)return;ON=true;PREV=cur();CFG=false;document.documentElement.classList.add("kiosk");
  try{const vm=document.getElementById("viewmenu");if(vm)vm.hidden=true;const vb=document.getElementById("viewbtn");if(vb)vb.setAttribute("aria-expanded","false")}catch(e){}
  FSK=false;try{if(window.ACRACB_fsOn&&!ACRACB_fsOn()&&window.ACRACB_fs){ACRACB_fs(true);FSK=true}}catch(e){}
  build();wake();wakeBar();const c=cfg();const i=c.p.indexOf(PREV);show(i>=0?i:0);loop.l=0;cancelAnimationFrame(RAF);RAF=requestAnimationFrame(loop)}
function stop(){if(!ON)return;ON=false;cancelAnimationFrame(RAF);unwake();document.documentElement.classList.remove("kiosk");document.documentElement.style.removeProperty("--ksh");if(BAR){BAR.remove();BAR=null}
  try{if(FSK&&window.ACRACB_fsOn&&ACRACB_fsOn())ACRACB_fs(false)}catch(e){}FSK=false;window.scrollTo(0,0)}
window.ACRACB_kiosk=v=>{if(v==null?!ON:v)start();else stop()};window.ACRACB_kioskOn=()=>ON;
/* si se sale de la pantalla completa que abrió este modo (Esc en el navegador), se sale también del modo */
["fullscreenchange","webkitfullscreenchange"].forEach(e=>document.addEventListener(e,()=>{if(ON&&FSK&&!(document.fullscreenElement||document.webkitFullscreenElement))stop()}));
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-ks],[data-ksp],[data-ksi],[data-kiosk]");if(!t)return;
  if(t.dataset.kiosk){ev.preventDefault();start();return}
  if(!ON)return;wakeBar();
  if(t.dataset.ks==="exit"){stop();return}
  if(t.dataset.ks==="next"){next();return}
  if(t.dataset.ks==="pause"){if(PAUSED){PAUSED=false;PT=0;paint(true)}else pauseFor(0);return}
  if(t.dataset.ks==="cfg"){CFG=!CFG;build();return}
  const c=cfg();
  if(t.dataset.ksp){const k=t.dataset.ksp;let p=c.p.includes(k)?c.p.filter(x=>x!==k):c.p.concat(k);if(!p.length)p=[k];c.p=PG.map(g=>g[0]).filter(x=>p.includes(x));save(c);const ci=c.p.indexOf(cur());IX=ci>=0?ci:Math.min(IX,c.p.length-1);build();return}
  if(t.dataset.ksi){c.s=+t.dataset.ksi;save(c);build()}});
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(!ON)return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();stop();return}
  if(e.key===" "){e.preventDefault();if(PAUSED){PAUSED=false;PT=0;paint(true)}else pauseFor(0);return}
  if(e.key==="ArrowRight"){e.preventDefault();next();return}
  if(e.key==="ArrowLeft"){e.preventDefault();show(IX-1);return}
  pauseFor(IDLE)},true);
})();
