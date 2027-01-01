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
/* 2.19.28: la explicación de la pestaña sale justo debajo de las pestañas, a la vista (antes se abría dentro de la
   tarjeta, a veces muy abajo, y parecía que el «?» no hacía nada). Se copian los textos de ayuda de la tarjeta */
const ON=new Set();
const INTRO={f_easy:[`Aquí ves de un vistazo qué bandas sirven ahora desde tu estación. Cada cuadro es una banda. Si tiene color y un número, esa banda está abierta y el número es cuántas estaciones se están oyendo en ella. Si está pálido, la previsión dice que debería abrir pero ahora no se oye a nadie. Si está vacío, está cerrada. Debajo tienes la previsión para las próximas horas.`,`At a glance, which bands work now from your station. Each box is a band. If it is coloured with a number, the band is open and the number is how many stations are being heard on it. If it is pale, the forecast says it should open but nobody is heard right now. If it is empty, it is closed. Below you have the forecast for the next few hours.`]};
function helpNodes(c){const had=c.classList.contains("hlpon");if(!had)c.classList.add("hlpon");const out=[];
  c.querySelectorAll(SEL).forEach(e=>{if(!e.offsetParent||!e.textContent.trim())return;if(out.some(o=>o.contains(e)))return;const k=e.cloneNode(true);k.removeAttribute("id");k.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));k.querySelectorAll(".hlpb,button,select,input").forEach(x=>x.remove());out.push(k)});
  if(!had)c.classList.remove("hlpon");return out}
function box(){try{document.querySelectorAll(".ptabs").forEach(pt=>{const b=pt.querySelector('button[data-t][aria-selected="true"]');const id=b&&b.dataset.t;const c=id&&document.getElementById(id);
    let x=pt.nextElementSibling&&pt.nextElementSibling.classList.contains("tabhlp")?pt.nextElementSibling:null;
    if(!c||!ON.has(id)||!hasHelp(c)){if(x)x.remove();return}
    if(!x){x=document.createElement("div");x.className="tabhlp";x.setAttribute("role","note");pt.insertAdjacentElement("afterend",x)}
    if(x.dataset.for===id&&x.dataset.lang===String(window.ACRACB_LANG))return;x.dataset.for=id;x.dataset.lang=String(window.ACRACB_LANG);x.innerHTML="";
    const h=document.createElement("b");h.className="tabhlpt";h.textContent=T("Cómo se lee","How to read it");x.appendChild(h);
    if(INTRO[id]){const p=document.createElement("div");p.className="tabhlpp";p.textContent=T(INTRO[id][0],INTRO[id][1]);x.appendChild(p)}
    if(!INTRO[id])helpNodes(c).forEach(n=>{const w=document.createElement("div");w.className="tabhlpi";w.innerHTML=n.innerHTML;x.appendChild(w)})})}catch(_){}}
function tabs2(){tabs();document.querySelectorAll(".ptabs button[data-t]").forEach(b=>{const q=b.querySelector(":scope>.thlp");if(q)q.classList.toggle("on",ON.has(b.dataset.t))});box()}
document.addEventListener("click",ev=>{const q=ev.target.closest&&ev.target.closest(".ptabs .thlp");if(!q)return;const b=q.closest("button[data-t]");const c=b&&document.getElementById(b.dataset.t);if(!c)return;
  ev.preventDefault();ev.stopPropagation();const id=b.dataset.t;if(ON.has(id))ON.delete(id);else ON.add(id);
  const x=b.closest(".ptabs").nextElementSibling;if(x&&x.classList.contains("tabhlp"))x.dataset.for="";tabs2();
  const nx=b.closest(".ptabs").nextElementSibling;if(ON.has(id)&&nx&&nx.classList.contains("tabhlp")){const r=nx.getBoundingClientRect();if(r.bottom>innerHeight)nx.scrollIntoView({block:"nearest",behavior:"smooth"})}},true);
let t=0;const soon=()=>{clearTimeout(t);t=setTimeout(()=>{scan();tabs2()},300)};
try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(_){}
try{new MutationObserver(tabs2).observe(document.body,{attributes:true,subtree:true,attributeFilter:["aria-selected"]})}catch(_){}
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
