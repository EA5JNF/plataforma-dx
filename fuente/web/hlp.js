/* ---- ACRACB 2.15.9: SENCILLEZ ----
   En la primera vista solo se ven los datos. Cada sección que tiene explicaciones («cómo se lee», «cómo se mide»,
   leyendas…) lleva un «?» pequeño junto a su título: al pulsarlo se muestran (y se ocultan otra vez). No se borra nada. */
(function(){"use strict";if(window.__hkHlp)return;window.__hkHlp=1;
const T=(es,en)=>window.ACRACB_LANG==="en"?en:es,SEL=".xpl,.tlintro,.qrpdef,.vxk small,figcaption .swd";
function cardOf(e){return e.closest("details.fold,details.card,.card")}
function scan(){try{const seen=new Set();document.querySelectorAll(SEL).forEach(e=>{const c=cardOf(e);if(!c||seen.has(c))return;seen.add(c);
  const sm=c.tagName==="DETAILS"?c.querySelector(":scope>summary"):null;const host=sm?(sm.querySelector("h2,h3")||sm):(c.querySelector("h2,h3")||null);if(!host||host.querySelector(".hlpb"))return;
  const b=document.createElement("button");b.type="button";b.className="hlpb";b.textContent="?";b.setAttribute("aria-pressed",String(c.classList.contains("hlpon")));
  b.title=T("Ver u ocultar la explicación","Show or hide the explanation");b.setAttribute("aria-label",b.title);host.appendChild(b);})}catch(_){}}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".hlpb");if(!b)return;ev.preventDefault();ev.stopPropagation();const c=cardOf(b);if(!c)return;
  const on=c.classList.toggle("hlpon");b.setAttribute("aria-pressed",String(on));if(c.tagName==="DETAILS"&&!c.open)c.open=true},true);
/* 2.19.19: las tarjetas que van dentro de una pestaña tienen el título oculto (la pestaña ya lo dice), y con él su «?».
   Por eso la pestaña activa lleva su propio «?» pequeño, junto a su nombre: al pulsarlo se abre o se cierra la explicación
   de esa tarjeta. No ocupa sitio en la tarjeta. */
function hasHelp(c){return !!(c&&c.querySelector(SEL))}
function tabs(){try{document.querySelectorAll(".ptabs button[data-t]").forEach(b=>{const c=document.getElementById(b.dataset.t);let q=b.querySelector(":scope>.thlp");
    if(!hasHelp(c)){if(q)q.remove();return}
    if(!q){q=document.createElement("span");q.className="thlp";q.setAttribute("aria-hidden","true");q.textContent="?";b.appendChild(q)}
    const sel=b.getAttribute("aria-selected")==="true";q.hidden=!sel;q.classList.toggle("on",!!(c&&c.classList.contains("hlpon")));
    q.title=T("Ver u ocultar la explicación","Show or hide the explanation");
    if(sel)b.setAttribute("aria-description",T("Pulsa el «?» para ver u ocultar la explicación","Press «?» to show or hide the explanation"));else b.removeAttribute("aria-description")})}catch(_){}}
document.addEventListener("click",ev=>{const q=ev.target.closest&&ev.target.closest(".ptabs .thlp");if(!q)return;const b=q.closest("button[data-t]");const c=b&&document.getElementById(b.dataset.t);if(!c)return;
  ev.preventDefault();ev.stopPropagation();const on=c.classList.toggle("hlpon");const hb=c.querySelector(".hlpb");if(hb)hb.setAttribute("aria-pressed",String(on));if(c.tagName==="DETAILS"&&!c.open)c.open=true;tabs()},true);
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(()=>{scan();tabs()},300)};
try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}
try{new MutationObserver(tabs).observe(document.body,{attributes:true,subtree:true,attributeFilter:["aria-selected"]})}catch(_){}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{scan();tabs()});else{scan();tabs()}})();
/* 2.15.13: Mapa: la leyenda va plegada detrás de un botón «Leyenda» (en pantalla completa se ve como siempre) */
(()=>{const T=(es,en)=>window.ACRACB_LANG==="en"?en:es;
function mk(){const lg=document.getElementById("mlegend");if(!lg)return;const card=lg.parentElement;if(!card||document.getElementById("mlgb"))return;
  const b=document.createElement("button");b.type="button";b.id="mlgb";b.className="mlgb";b.setAttribute("aria-controls","mlegend");b.innerHTML=`<b>${T("Leyenda","Legend")}</b><span>${T("colores, símbolos y líneas","colours, symbols and lines")}</span>`;
  let on=false;try{on=localStorage.getItem("acracb_mlg")==="1"}catch(_){}
  const set=v=>{card.classList.toggle("mlgon",v);b.setAttribute("aria-expanded",String(v))};set(on);
  b.onclick=()=>{const v=!card.classList.contains("mlgon");set(v);try{localStorage.setItem("acracb_mlg",v?"1":"0")}catch(_){}};
  lg.insertAdjacentElement("beforebegin",b)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mk);else mk();setTimeout(mk,1500)})();
