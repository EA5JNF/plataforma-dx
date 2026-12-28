window.__vmenu=1;
/* ---- ACRACB 2.10.35: menú «Vista» ----
   Antes había dos botones de solo icono en la cabecera (completa/compacta y tarjetas/lista): no se sabía cuál era cuál
   ni en qué estado estaban, y al cambiar solo se redibujaba el clúster (el resto seguía igual hasta la siguiente
   actualización) y la página saltaba. Ahora es un único botón «Vista» que abre un menú con texto:
     Detalle: Completa | Compacta        Estaciones: Tarjetas | Lista
   Al elegir se redibuja todo a la vez y la página se queda donde estabas. */
(function(){
"use strict";
if(window.__hkVM)return;window.__hkVM=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const IC_CARDS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/></svg>';
const IC_LIST='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>';
/* 2.11.267: alto contraste: lo elige la persona en «Vista»; si no ha elegido, sigue al aparato («Aumentar contraste») */
const isH=()=>document.documentElement.classList.contains("hicon");
function setH(on){try{localStorage.setItem("acracb_hc",on?"1":"0")}catch(e){}document.documentElement.classList.toggle("hicon",on)}
try{const mq=matchMedia("(prefers-contrast: more)");const f=()=>{let k=null;try{k=localStorage.getItem("acracb_hc")}catch(e){}if(k==null)document.documentElement.classList.toggle("hicon",mq.matches)};mq.addEventListener?mq.addEventListener("change",f):mq.addListener(f)}catch(e){}
const isC=()=>{try{return ACRACB_view()==="compact"}catch(e){return false}},isL=()=>{try{return !!ACRACB_list()}catch(e){return false}};
function label(){return (isC()?T("Compacta","Compact"):T("Completa","Full"))+" · "+(isL()?T("Lista","List"):T("Tarjetas","Cards"))}
function paintBtn(){const b=document.getElementById("viewbtn");if(!b)return;b.innerHTML=(isL()?IC_LIST:IC_CARDS)+`<span class="vbt">${T("Vista","View")}</span>`;
  b.classList.toggle("vbon",isC()||isL());b.title=T("Vista: ","View: ")+label()+T(" (pulsa para cambiarla)"," (tap to change)");b.setAttribute("aria-label",b.title)}
/* 2.11.129: pantalla completa de toda la plataforma, como la del mapa. En iPhone Safari no la permite en una web: se explica
   cómo abrirla sin barras (añadida a la pantalla de inicio). Si ya se abre así, no hace falta. */
const FSE=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
const fsOn=()=>FSE()===document.documentElement;
const fsCan=()=>{const d=document.documentElement;return !!((d.requestFullscreen||d.webkitRequestFullscreen)&&(document.fullscreenEnabled!==false||document.webkitFullscreenEnabled))};
const STD=()=>{try{return matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches||navigator.standalone===true}catch(e){return false}};
const IOS=()=>/iPhone|iPod/.test(navigator.userAgent);
function fsSet(on){const d=document.documentElement;try{if(on&&!fsOn()){const r=d.requestFullscreen||d.webkitRequestFullscreen;const p=r.call(d,{navigationUI:"hide"});if(p&&p.catch)p.catch(()=>{})}else if(!on&&FSE()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}}catch(e){}}
window.ACRACB_fs=v=>fsSet(v==null?!fsOn():!!v);window.ACRACB_fsOn=fsOn;
["fullscreenchange","webkitfullscreenchange"].forEach(ev=>document.addEventListener(ev,()=>{document.documentElement.classList.toggle("pfs",fsOn());const m=document.getElementById("viewmenu");if(m&&!m.hidden)m.innerHTML=menuHTML()}));
function menuHTML(){const opt=(k,v,on,tx)=>`<button type="button" role="radio" aria-checked="${on}" data-vm="${k}:${v}">${tx}</button>`;
  return `<p class="vmh">${T("Cómo se ve la plataforma","How the platform looks")}</p>
  <div class="vmg"><span class="vml" id="vml1">${T("Detalle","Detail")}</span><div class="vmseg" role="radiogroup" aria-labelledby="vml1">${opt("view","full",!isC(),T("Completa","Full"))}${opt("view","compact",isC(),T("Compacta","Compact"))}</div>
  <small>${isC()?T("Lo esencial de un vistazo, sin explicaciones.","The essentials at a glance, without explanations."):T("Todo, con sus explicaciones y desplegables.","Everything, with its explanations and folds.")}</small></div>
  <div class="vmg"><span class="vml" id="vml2">${T("Estaciones","Stations")}</span><div class="vmseg" role="radiogroup" aria-labelledby="vml2">${opt("list","0",!isL(),T("Tarjetas","Cards"))}${opt("list","1",isL(),T("Lista","List"))}</div>
  <small>${isL()?T("Una fila por estación, como un clúster web. Toca una fila para ver sus detalles.","One row per station, like a web cluster. Tap a row to see its details."):T("Una tarjeta por estación, con todos sus datos.","One card per station, with all its data.")}</small></div>
  <div class="vmg"><span class="vml" id="vml4">${T("Contraste","Contrast")}</span><div class="vmseg" role="radiogroup" aria-labelledby="vml4">${opt("hc","0",!isH(),T("Normal","Normal"))}${opt("hc","1",isH(),T("Alto","High"))}</div>
  <small>${isH()?T("Texto en negro o blanco puro, sin grises claros, y bordes más marcados.","Pure black or white text, no light greys, and stronger borders."):T("Si tu aparato tiene activado «Aumentar contraste», se pone en alto él solo.","If your device has «Increase contrast» turned on, it switches to high by itself.")}</small></div>
  <div class="vmg"><span class="vml" id="vml3">${T("Pantalla","Screen")}</span>${STD()?`<small>${T("Ya la tienes abierta como aplicación, a pantalla completa y sin barras del navegador.","You already have it open as an app, full screen and without browser bars.")}</small>`:fsCan()?`<div class="vmseg" role="radiogroup" aria-labelledby="vml3">${opt("fs","0",!fsOn(),T("Normal","Normal"))}${opt("fs","1",fsOn(),T("Completa","Full"))}</div>
  <small>${fsOn()?T("Sin barras del navegador ni del sistema. Sal con Esc, con la tecla F o aquí.","No browser or system bars. Leave with Esc, the F key or here."):T("Toda la plataforma ocupa la pantalla entera, como el mapa. Tecla F.","The whole platform fills the screen, like the map. F key.")}</small>`:`<small>${IOS()?T("En el iPhone, Safari no deja poner una web a pantalla completa. Para verla así: botón Compartir y «Añadir a pantalla de inicio»; ábrela desde ese icono y se verá sin barras.","On iPhone, Safari does not let a website go full screen. To see it that way: Share button and «Add to Home Screen»; open it from that icon and it shows without bars."):T("Este navegador no permite la pantalla completa. Puedes instalarla como aplicación desde su menú para verla sin barras.","This browser does not allow full screen. You can install it as an app from its menu to see it without bars.")}</small>`}</div>`+`<div class="vmg"><span class="vml">${T("Cuarto de radio","Shack")}</span><button type="button" class="btn vmks" data-kiosk="1">${T("Pantalla del cuarto de radio","Shack display")}</button>
  <small>${T("Para un monitor o una tele siempre encendidos: va pasando sola por Ahora, Mapa, DX, Concursos y Sol, a pantalla completa y sin que se apague. Tecla P.","For a monitor or TV that is always on: it moves by itself through Now, Map, DX, Contests and Sun, full screen and without the screen turning off. P key.")}</small></div>`}
function place(m,b){const r=b.getBoundingClientRect(),vw=document.documentElement.clientWidth;const w=Math.min(340,vw-16);m.style.width=w+"px";
  let x=r.right-w;if(x<8)x=8;if(x+w>vw-8)x=vw-8-w;m.style.left=x+"px";m.style.top=(r.bottom+6)+"px"}
function open(){const b=document.getElementById("viewbtn");if(!b)return;let m=document.getElementById("viewmenu");
  if(!m){m=document.createElement("div");m.id="viewmenu";m.className="viewmenu";m.setAttribute("role","dialog");document.body.appendChild(m)}
  m.setAttribute("aria-label",T("Vista","View"));m.innerHTML=menuHTML();m.hidden=false;place(m,b);b.setAttribute("aria-expanded","true");
  const f=m.querySelector('[aria-checked="true"]');if(f)try{f.focus({preventScroll:true})}catch(e){}}
function close(){const m=document.getElementById("viewmenu");if(m)m.hidden=true;const b=document.getElementById("viewbtn");if(b)b.setAttribute("aria-expanded","false")}
/* redibujar todo y dejar la página donde estaba: se toma como referencia la primera sección visible */
/* 2.10.36: más rápido. Antes se vaciaba la caché de cálculos (VOACAP, probabilidades…) y se recalculaba todo: no hace
   falta, solo cambia cómo se pintan las tarjetas. El menú se marca al instante y el redibujado va justo después, en el
   siguiente fotograma, y si se pulsan varias opciones seguidas solo se redibuja una vez. */
let RT=0;
function reflow(){cancelAnimationFrame(RT);RT=requestAnimationFrame(()=>setTimeout(()=>{
  const tops=[...document.querySelectorAll("details.fold,.card,section.page")].filter(e=>e.getClientRects().length);
  const ref=tops.find(e=>e.getBoundingClientRect().bottom>90),y0=ref?ref.getBoundingClientRect().top:0;
  /* 2.11.131: cambiar de vista solo cambia cómo se dibuja: se repinta lo que ves con lo ya calculado, sin rehacer el modelo de propagación */
  try{if(typeof renderTop==="function"&&typeof renderPage==="function"){renderTop();renderPage()}else refresh()}catch(e){try{refresh()}catch(_){}}try{window.ACRACB_clrender&&ACRACB_clrender()}catch(e){}try{if(st.page==="dx")renderAlerts()}catch(e){}try{window.renderAlBar&&renderAlBar()}catch(e){}
  if(ref){const d=ref.getBoundingClientRect().top-y0;if(Math.abs(d)>2)window.scrollBy(0,d)}},0))}
(window.ACRACB_tb=window.ACRACB_tb||[]).push(()=>btn());function btn(){if(document.getElementById("viewbtn"))return true;const z=document.getElementById("zoombtn");if(!z)return false;
  const b=document.createElement("button");b.id="viewbtn";b.type="button";b.className="thbtn viewbtn vbtn";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-expanded","false");
  z.parentElement.insertBefore(b,z);paintBtn();
  b.addEventListener("click",ev=>{ev.stopPropagation();const m=document.getElementById("viewmenu");if(m&&!m.hidden)close();else open()});return true}
document.addEventListener("click",ev=>{const t=ev.target;if(!t.closest)return;const o=t.closest("#viewmenu [data-vm]");
  if(o){const [k,v]=o.dataset.vm.split(":");if(k==="fs"){fsSet(v==="1");return}if(k==="hc"){setH(v==="1");const m=document.getElementById("viewmenu");if(m){m.innerHTML=menuHTML();const f=m.querySelector(`[data-vm="hc:${v}"]`);if(f)try{f.focus({preventScroll:true})}catch(e){}}try{window.ACRACB_heat&&ACRACB_heat()}catch(e){}return}if(k==="view")ACRACB_view(v);else ACRACB_list(v==="1");paintBtn();
    const m=document.getElementById("viewmenu");if(m){m.innerHTML=menuHTML();const f=m.querySelector(`[data-vm="${k}:${v}"]`);if(f)try{f.focus({preventScroll:true})}catch(e){}}
    reflow();return}
  if(!t.closest("#viewmenu")&&!t.closest("#viewbtn"))close()});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"){const m=document.getElementById("viewmenu");if(m&&!m.hidden){close();const b=document.getElementById("viewbtn");b&&b.focus()}}});
["resize","scroll"].forEach(e=>window.addEventListener(e,()=>{const m=document.getElementById("viewmenu"),b=document.getElementById("viewbtn");if(m&&!m.hidden&&b)place(m,b)},{passive:true}));
(function tryB(n){if(!btn()&&n<400)setTimeout(()=>tryB(n+1),16)})(0);
})();
