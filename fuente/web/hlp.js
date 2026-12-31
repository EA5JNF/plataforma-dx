/* ---- ACRACB 2.15.9: SENCILLEZ ----
   En la primera vista solo se ven los datos. Cada sección que tiene explicaciones («cómo se lee», «cómo se mide»,
   leyendas…) lleva un «?» pequeño junto a su título: al pulsarlo se muestran (y se ocultan otra vez). No se borra nada. */
(function(){"use strict";if(window.__hkHlp)return;window.__hkHlp=1;
const T=(es,en)=>window.ACRACB_LANG==="en"?en:es,SEL=".xpl,.tlintro,.qrpdef,.vxk small,figcaption .swd";
function cardOf(e){return e.closest("details.fold,details.card,.card")}
function scan(){try{const seen=new Set();document.querySelectorAll(SEL).forEach(e=>{const c=cardOf(e);if(!c||seen.has(c))return;seen.add(c);
  const sm=c.tagName==="DETAILS"?c.querySelector(":scope>summary"):null;const host=sm?(sm.querySelector("h2,h3")||sm):(c.querySelector("h2,h3")||null);if(!host||host.querySelector(".hlpb"))return;
  const b=document.createElement("button");b.type="button";b.className="hlpb";b.textContent="?";b.setAttribute("aria-pressed",String(c.classList.contains("hlpon")));
  b.title=T("Ver u ocultar la explicación","Show or hide the explanation");b.setAttribute("aria-label",b.title);host.appendChild(b);
  /* 2.19.14: dentro de las pestañas el título de la tarjeta está oculto (la pestaña ya lo dice) y su «?» no se podía pulsar.
     Ahora esas tarjetas llevan también el botón al principio de su contenido, a la derecha; se ve solo cuando la tarjeta está en una pestaña */
  if(sm&&!c.querySelector(":scope>.hlprow")){const r=document.createElement("div");r.className="hlprow";const b2=document.createElement("button");b2.type="button";b2.className="hlpb hlpb2";
    b2.innerHTML=`<span aria-hidden="true">?</span> ${T("Explicación","Explanation")}`;b2.title=b.title;b2.setAttribute("aria-pressed",b.getAttribute("aria-pressed"));r.appendChild(b2);sm.insertAdjacentElement("afterend",r)}})}catch(_){}}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".hlpb");if(!b)return;ev.preventDefault();ev.stopPropagation();const c=cardOf(b);if(!c)return;
  const on=c.classList.toggle("hlpon");c.querySelectorAll(":scope>summary .hlpb,:scope>.hlprow>.hlpb").forEach(x=>x.setAttribute("aria-pressed",String(on)));if(c.tagName==="DETAILS"&&!c.open)c.open=true},true);
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(scan,300)};
try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",scan);else scan();})();
/* 2.15.13: Mapa: la leyenda va plegada detrás de un botón «Leyenda» (en pantalla completa se ve como siempre) */
(()=>{const T=(es,en)=>window.ACRACB_LANG==="en"?en:es;
function mk(){const lg=document.getElementById("mlegend");if(!lg)return;const card=lg.parentElement;if(!card||document.getElementById("mlgb"))return;
  const b=document.createElement("button");b.type="button";b.id="mlgb";b.className="mlgb";b.setAttribute("aria-controls","mlegend");b.innerHTML=`<b>${T("Leyenda","Legend")}</b><span>${T("colores, símbolos y líneas","colours, symbols and lines")}</span>`;
  let on=false;try{on=localStorage.getItem("acracb_mlg")==="1"}catch(_){}
  const set=v=>{card.classList.toggle("mlgon",v);b.setAttribute("aria-expanded",String(v))};set(on);
  b.onclick=()=>{const v=!card.classList.contains("mlgon");set(v);try{localStorage.setItem("acracb_mlg",v?"1":"0")}catch(_){}};
  lg.insertAdjacentElement("beforebegin",b)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mk);else mk();setTimeout(mk,1500)})();
