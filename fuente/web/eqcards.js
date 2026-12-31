/* ---- ACRACB 2.1.12: tarjetas del mismo tamaño ----
   En las listas de varias columnas (clúster, actividad cercana, DXpediciones, objetivos) todas las tarjetas
   de la misma fila miden lo mismo: la altura de la más alta de esa fila.
   2.11.31: las tarjetas de estación, todas iguales en todo el grupo. En una sola columna (móvil) cada una mide lo que necesita. */
(function(){
"use strict";
const LISTS="#spots,#near,.goal,.alc,.satl,.reccards,#dxl,.dxlg";
const CARD=":scope>.sp,:scope>.dx,:scope>.sc";
function cols(el){const t=getComputedStyle(el).gridTemplateColumns;return t&&t!=="none"?t.trim().split(/\s+/).length:1}
/* cada apartado (DX, POTA…) se iguala por separado: un título o una nota entre tarjetas empieza un grupo nuevo */
function groups(el){const out=[];let g=[];for(const c of el.children){if(c.matches(".sp,.dx,.sc")){if(c.getClientRects().length)g.push(c)}else if(g.length){out.push(g);g=[]}}if(g.length)out.push(g);return out}
/* 2.11.95: la altura que se iguala es la de la tarjeta con sus desplegables cerrados: al abrir uno (por ejemplo «Frecuencias y
   cómo trabajarlo» en un satélite) crece solo esa tarjeta y las demás no se estiran como si se hubieran abierto también */
function hC(c){let h=c.getBoundingClientRect().height;c.querySelectorAll("details[open]").forEach(d=>{if(d.parentElement&&d.parentElement.closest("details[open]")&&d.parentElement.closest("details[open]")!==d&&c.contains(d.parentElement.closest("details[open]")))return;const sm=d.querySelector(":scope>summary");h-=d.getBoundingClientRect().height-(sm?sm.getBoundingClientRect().height:0)});return h}
function fit(){const z=parseFloat(getComputedStyle(document.documentElement).zoom)||1;document.querySelectorAll(LISTS).forEach(el=>{if(!el.getClientRects().length)return;
  /* 2.19.14: en una sola columna (móvil) no hay nada que igualar: solo se quitan las alturas puestas antes, sin medir cada tarjeta.
     Antes se medían todas en cada cambio de la página y el móvil iba más lento */
  if(cols(el)<2){if(el.dataset.eqh){el.querySelectorAll(":scope>.sp,:scope>.dx,:scope>.sc").forEach(c=>{if(c.style.minHeight)c.style.minHeight=""});delete el.dataset.eqh}return}
  el.dataset.eqh="1";const gs=groups(el);gs.flat().forEach(c=>c.style.minHeight="");
  /* 2.4.1: se igualan las tarjetas de la misma fila, no las de toda la lista: así ninguna queda medio vacía al desplegar «Mostrar más» */
  for(const cs of gs){if(cs.length<2)continue;const rows=new Map();cs.forEach(c=>{const k=Math.round(c.getBoundingClientRect().top);if(!rows.has(k))rows.set(k,[]);rows.get(k).push(c)});
    /* 2.11.31: las tarjetas de estación miden todas lo mismo, también de una fila a otra (en la vista compacta, por filas) */
    if(!document.documentElement.classList.contains("vc")&&cs.every(c=>c.matches(".sc"))){const h=Math.max(...cs.map(hC));cs.forEach(c=>c.style.minHeight=Math.ceil(h/z)+"px");continue}
    rows.forEach(r=>{if(r.length<2)return;const h=Math.max(...r.map(hC));r.forEach(c=>c.style.minHeight=Math.ceil(h/z)+"px")})}})}
let raf=0,busy=false;const later=()=>{if(raf||busy)return;raf=requestAnimationFrame(()=>{raf=0;busy=true;try{fit()}finally{busy=false}})};
function start(){fit();try{new MutationObserver(m=>{if(window.ACRACB_mut(m))later()}).observe(document.body,{childList:true,subtree:true})}catch(e){}addEventListener("resize",window.ACRACB_rz?ACRACB_rz(later):later,{passive:true});
  document.addEventListener("toggle",later,true);document.addEventListener("click",()=>setTimeout(later,60),true)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
