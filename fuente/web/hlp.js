/* ---- ACRACB 2.15.9: SENCILLEZ ----
   En la primera vista solo se ven los datos. Cada sección que tiene explicaciones («cómo se lee», «cómo se mide»,
   leyendas…) lleva un «?» pequeño junto a su título: al pulsarlo se muestran (y se ocultan otra vez). No se borra nada. */
(function(){"use strict";if(window.__hkHlp)return;window.__hkHlp=1;
const T=(es,en)=>window.ACRACB_LANG==="en"?en:es,SEL=".xpl,.tlintro,.qrpdef,.vxk small,figcaption .swd";
function cardOf(e){return e.closest("details.fold,details.card,.card")}
function scan(){try{const seen=new Set();document.querySelectorAll(SEL).forEach(e=>{const c=cardOf(e);if(!c||seen.has(c))return;seen.add(c);
  const sm=c.tagName==="DETAILS"?c.querySelector(":scope>summary"):null;const host=sm?(sm.querySelector("h2,h3")||sm):(c.querySelector("h2,h3")||null);if(!host||host.querySelector(".hlpb"))return;
  const b=document.createElement("button");b.type="button";b.className="hlpb";b.textContent="?";b.setAttribute("aria-pressed",String(c.classList.contains("hlpon")));
  b.title=T("Ver u ocultar la explicación","Show or hide the explanation");b.setAttribute("aria-label",b.title);host.appendChild(b)})}catch(_){}}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".hlpb");if(!b)return;ev.preventDefault();ev.stopPropagation();const c=cardOf(b);if(!c)return;
  const on=c.classList.toggle("hlpon");b.setAttribute("aria-pressed",String(on));if(c.tagName==="DETAILS"&&!c.open)c.open=true},true);
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(scan,300)};
try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",scan);else scan();})();
