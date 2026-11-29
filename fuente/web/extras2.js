/* 2.11.109: modo noche rojo, atajos de teclado, novedades para socios y «Avisar de un fallo» */
(function(){if(window.__x2)return;window.__x2=1;const EN=()=>window.ACRACB_LANG==="en",T=(e,n)=>EN()?n:e;
const S={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
/* --- modo noche rojo: no deslumbra a oscuras y conserva la visión nocturna --- */
function red(on){document.documentElement.classList.toggle("redn",on);S.set("acracb_red",on?"1":"0");const b=document.getElementById("redbtn");if(b){b.setAttribute("aria-pressed",String(on));b.title=on?T("Quitar el modo noche rojo","Turn off red night mode"):T("Modo noche rojo (para el cuarto de radio a oscuras)","Red night mode (for a dark shack)")}}
if(S.get("acracb_red")==="1")document.documentElement.classList.add("redn");

(window.ACRACB_tb=window.ACRACB_tb||[]).push(()=>{if(!document.getElementById("redbtn"))addBtn()});function addBtn(){const th=document.getElementById("thbtn");if(!th)return setTimeout(addBtn,16);if(document.getElementById("redbtn"))return;
  const b=document.createElement("button");b.id="redbtn";b.type="button";b.className="thbtn redbtn";
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2"/></svg><span class="rdot"></span>';
  b.onclick=()=>red(!document.documentElement.classList.contains("redn"));th.after(b);red(document.documentElement.classList.contains("redn"))}addBtn();
/* --- atajos de teclado (ordenador) --- */
const KEYS=[["A",()=>{const b=document.querySelector(".updrow button,#upd button,#updbtn");if(b)b.click()},T("Actualizar","Update")],
  ["1",()=>go("ahora"),T("Ahora","Now")],["2",()=>go("dx"),"DX"],["3",()=>go("mapa"),T("Mapa","Map")],["4",()=>go("sol"),T("Sol","Sun")],["5",()=>go("concursos"),T("Concursos","Contests")],
  ["/",()=>{go("dx");setTimeout(()=>{const q=document.getElementById("srchq");if(q){q.focus();q.select&&q.select()}},250)},T("Buscar en el clúster","Search the cluster")],
  ["N",()=>red(!document.documentElement.classList.contains("redn")),T("Modo noche rojo","Red night mode")],["F",()=>{if(window.ACRACB_fs)ACRACB_fs()},T("Pantalla completa","Full screen")],["?",()=>help(),T("Esta ayuda","This help")]];
function go(p){try{window.go?window.go(p):null}catch(_){}}
function help(){let d=document.getElementById("kbhelp");if(d){d.remove();return}d=document.createElement("div");d.id="kbhelp";d.className="kbhelp";d.setAttribute("role","dialog");
  d.innerHTML=`<b>${T("Atajos de teclado","Keyboard shortcuts")}</b><dl>${KEYS.map(([k,,t])=>`<dt><kbd>${k}</kbd></dt><dd>${t}</dd>`).join("")}</dl><button type="button" class="lnk" id="kbx">${T("Cerrar","Close")}</button>`;
  document.body.appendChild(d);document.getElementById("kbx").onclick=()=>d.remove()}
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(e.key==="Escape"){const d=document.getElementById("kbhelp");if(d)d.remove();return}
  const k=KEYS.find(x=>x[0].toLowerCase()===String(e.key).toLowerCase());if(!k)return;e.preventDefault();k[1]()});
/* --- novedades para socios: lo último, en lenguaje llano, solo una vez por versión --- */
const NEWS=[["2.11.111",T("Novedades de esta semana","What's new this week"),[
  T("En el móvil todo se pliega: los índices del Sol y la previsión caben en tres líneas; toca para ver más.","On phones everything folds: Sun indices and forecast fit in three lines; tap to see more."),
  T("Los spots sin modo ya no salen como SSB: se deduce de la frecuencia (con «?» si es deducido).","Spots with no mode no longer show as SSB: it is worked out from the frequency (with «?» when deduced)."),
  T("Las referencias POTA, SOTA, WWFF y GMA llevan a su ficha.","POTA, SOTA, WWFF and GMA references open their page."),
  T("Potencias con las definiciones oficiales: QRP 5 W en CW y 10 W PEP en SSB; en concursos, 5 W.","Power with the official definitions: QRP 5 W on CW and 10 W PEP on SSB; in contests, 5 W."),
  T("Modo noche rojo (botón junto al de tema) y atajos de teclado en el ordenador (pulsa ?).","Red night mode (button next to the theme one) and keyboard shortcuts on computers (press ?)."),
  T("Nuevo en DX: «El club en el aire», con los spots que anuncian los socios desde la plataforma.","New in DX: «The club on the air», with the spots members post from the platform."),
  T("En las tarjetas: la línea gris de cada estación y, en las DXpediciones, cómo entrar en el pile-up.","On the cards: each station's grey line and, for DXpeditions, how to get through the pile-up."),
  T("¿Algo falla? «Avisar de un fallo», al pie, abre Telegram con EA5JNF y copia los datos de tu pantalla.","Something wrong? «Report a problem», at the bottom, opens Telegram with EA5JNF and copies your screen details."),
  T("Al pie: «Mis escuchas en ADIF» descarga lo que marcaste «Lo oigo» para tu programa de log.","At the bottom: «My listening reports as ADIF» downloads what you marked «I hear it» for your logging program.")]]];
function news(){const v=NEWS[0][0];if(S.get("acracb_news")===v)return true;if(document.getElementById("newsbox"))return true;
  const anchor=document.querySelector(".updrow");if(!anchor)return false;const d=document.createElement("div");d.id="newsbox";d.className="card newsbox";
  d.innerHTML=`<div class="nbh"><b>${NEWS[0][1]}</b><button type="button" class="lnk" id="nbx">${T("Entendido","Got it")}</button></div><ul>${NEWS[0][2].map(x=>`<li>${x}</li>`).join("")}</ul>`;
  anchor.before(d);document.getElementById("nbx").onclick=()=>{S.set("acracb_news",v);d.remove()};return true}
/* --- avisar de un fallo: abre el correo con la versión, la pantalla y la página ya puestas --- */
function report(){const v=(document.querySelector(".foot")||{}).textContent||"";const ver=(v.match(/\d+\.\d+\.\d+/)||[""])[0];
  const pg=(document.querySelector("section.page.on")||{}).dataset||{};const body=[T("Describe el fallo:","Describe the problem:"),"","",T("— Datos para el desarrollo —","— Details for the developer —"),"Versión: "+ver,"Página: "+(pg.pg||""),"Pantalla: "+innerWidth+"×"+innerHeight,"Idioma: "+(EN()?"en":"es"),"Tema: "+document.documentElement.getAttribute("data-theme"),"Navegador: "+navigator.userAgent,"",T("Si puedes, envía también una captura de pantalla.","If you can, send a screenshot too.")].join("\n");
  /* 2.11.112: por Telegram a EA5JNF. Telegram no deja poner el texto en el enlace a un chat personal: se copia al portapapeles */
  const txt=T("Plataforma DX: fallo","DX platform: problem")+" ("+ver+")\n\n"+body;let ok=false;
  const fb=()=>{try{const t=document.createElement("textarea");t.value=txt;t.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(t);t.select();ok=document.execCommand("copy");t.remove()}catch(_){}};
  const go=()=>{let w=null;try{w=window.open("https://t.me/"+TG,"_blank");if(w)w.opener=null}catch(_){}if(!w)location.href="https://t.me/"+TG;
    const b=document.getElementById("repbtn");if(b){let n=document.getElementById("repnote");if(!n){n=document.createElement("span");n.id="repnote";n.className="repnote";b.after(n)}
      n.textContent=ok?T(" · Informe copiado: pégalo en el chat de Telegram y cuenta qué falla."," · Report copied: paste it in the Telegram chat and say what is wrong."):T(" · Cuenta en el chat qué falla, en qué página y con qué pantalla."," · Say in the chat what is wrong, on which page and screen.");setTimeout(()=>n.remove(),15000)}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>{ok=true;go()},()=>{fb();go()});else{fb();go()}}
const TG="fred41277";
function repBtn(){const f=document.getElementById("ajf");if(!f)return false;if(document.getElementById("repbtn"))return true;f.insertAdjacentHTML("beforeend",` · <button type="button" class="lnk" id="repbtn" title="${T("Abre un chat de Telegram con EA5JNF y copia los datos de tu pantalla para pegarlos","Opens a Telegram chat with EA5JNF and copies your screen details to paste")}">${T("Avisar de un fallo","Report a problem")}</button>`);document.getElementById("repbtn").onclick=report;return true}
let n=0;(function tick(){const a=news(),b=repBtn();if(a&&b)return;if(++n<60)setTimeout(tick,500)})();
})();
/* 2.11.126: las páginas que tardan la primera vez (Mapa: el mapa del mundo proyectado; Sol: el mapa de balizas; DX: la
   lista) se preparan en los ratos libres después de cargar. Así la primera visita a cada página ya es rápida; las
   siguientes ya lo eran, porque se guarda lo calculado. Se hace de una en una y solo si no estás en esa página. */
(function warm(){const ric=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,300);
  const jobs=[()=>{if(typeof st!=="undefined"&&st.page!=="mapa"&&typeof drawMap==="function")drawMap()},
    ()=>{if(typeof bcnLand==="function"&&typeof d3!=="undefined"){const W=720,H=360;bcnLand(W,H,d3.geoEquirectangular().fitSize([W,H],{type:"Sphere"}))}},
    ()=>{try{if(window.ACRACB_grey&&Array.isArray(L.dx))L.dx.forEach(d=>{if(isFinite(d.lon)&&isFinite(d.lat))ACRACB_grey.short([d.lon,d.lat])})}catch(_){}},
    ()=>{if(typeof st!=="undefined"&&st.page!=="dx"&&typeof renderSide==="function")renderSide()}];
  let i=0;const step=()=>{if(i>=jobs.length)return;if(document.hidden)return setTimeout(step,2000);try{jobs[i]()}catch(_){}i++;ric(step)};
  setTimeout(()=>ric(step),3000)})();
