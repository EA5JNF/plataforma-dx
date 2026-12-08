/* ---- ACRACB 2.11.141: actualización automática ----
   La plataforma mira cada 10 minutos (y al volver a ella) si hay una versión nueva publicada. Si la hay, se pone al día
   sola sin que tengas que recargar: en cuanto la dejas en segundo plano o tras 2 minutos sin tocarla, y vuelve a la misma
   pestaña y al mismo punto de la página. Tus ajustes no cambian (están guardados en el dispositivo). */
(function(){
"use strict";
if(window.__autoupd)return;window.__autoupd=1;
if(location.protocol!=="https:")return;
const mine=()=>{const e=document.querySelector(".fver");const m=e&&e.textContent.match(/(\d+)\.(\d+)\.(\d+)/);return m?[+m[1],+m[2],+m[3]]:null};
const newer=(a,b)=>{for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}return false};
let pend=false,last=Date.now(),busy=false;
["pointerdown","keydown","wheel","touchstart"].forEach(ev=>addEventListener(ev,()=>{last=Date.now()},{passive:true,capture:true}));
/* no se recarga si estás escribiendo algo (anunciar un spot, una búsqueda…) ni con una ventana abierta */
function typing(){const a=document.activeElement;if(a&&(a.tagName==="TEXTAREA"||(a.tagName==="INPUT"&&/^(text|search|email|number|tel|url|)$/.test(a.type||""))))return true;
  if(document.querySelector("dialog[open]"))return true;return [...document.querySelectorAll("textarea")].some(t=>t.value.trim())}
function go(){if(busy||typing())return;busy=true;try{sessionStorage.setItem("acracb_upd_y",String(Math.round(scrollY)))}catch(_){}location.reload()}
async function check(){if(pend||!navigator.onLine)return;const me=mine();if(!me)return;
  try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store",credentials:"omit"});if(!r.ok)return;const j=await r.json();
    const m=String(j&&j.v||"").match(/^(\d+)\.(\d+)\.(\d+)$/);if(!m)return;if(newer([+m[1],+m[2],+m[3]],me)){pend=true;if(document.hidden)go()}}catch(_){}}
/* recarga solo cuando no molesta: al pasar a segundo plano o tras 2 min sin tocar nada */
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(pend)go()}else check()});
setInterval(()=>{if(pend&&!document.hidden&&Date.now()-last>120000)go()},15000);
/* 2.11.247: en móviles y tabletas, cada 30 min (al volver a la app también se mira) */
let LCK=Date.now();setInterval(()=>{if(document.hidden)return;const lp=(()=>{try{return !!(window.ACRACB_lowPower&&ACRACB_lowPower())}catch(_){return false}})();if(Date.now()-LCK<(lp?18e5:6e5)-5e3)return;LCK=Date.now();check()},600000);
setTimeout(check,60000);
/* tras la actualización, vuelve al mismo punto de la página */
try{const y=sessionStorage.getItem("acracb_upd_y");if(y!=null){const k=+y,t0=Date.now();let ok=0;const end=()=>{clearInterval(t);try{sessionStorage.removeItem("acracb_upd_y")}catch(_){}};const t=setInterval(()=>{if(last>t0)return end();if(Math.abs(scrollY-k)<4){if(++ok>=4&&Date.now()-t0>4500)end()}else{ok=0;scrollTo(0,k)}if(Date.now()-t0>8000)end()},250)}}catch(_){}
})();
