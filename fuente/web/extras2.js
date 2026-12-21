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
/* 2.11.170: novedades cortas y sin tecnicismos: como mucho cuatro, en una línea cada una */
const NEWS=[["2.13.22",T("Novedades en el clúster","What's new in the cluster"),[
  T("«Oído cerca»: la estación ya la ha oído alguien a menos de 1.000 km de ti en los últimos 20 minutos (toca la etiqueta para ver quién, a qué distancia y con qué señal). «Camino abierto»: nadie cerca la ha anunciado, pero en esa banda se oyen ahora caminos como el tuyo hacia su zona.","«Heard nearby»: someone less than 1,000 km from you has heard the station in the last 20 minutes (tap the label to see who, how far and how strong). «Path open»: nobody nearby has spotted it, but paths like yours towards its area are being heard on that band now."),
  T("DX Marathon: en «Países y log», activa la casilla y el clúster marca con «Marathon» lo que te falta este año (entidad o zona CQ) y con «Marathon ×2» lo que vale doble. Sale de tu ADIF, que sigue solo en tu dispositivo; si ya lo tenías subido, súbelo otra vez para que se lean las fechas y las zonas.","DX Marathon: in «Countries and log», tick the box and the cluster marks with «Marathon» what you still need this year (entity or CQ zone) and with «Marathon ×2» what counts twice. It comes from your ADIF, which stays on your device only; if you had already uploaded it, upload it again so dates and zones are read."),
  T("«Solo skimmer · sin spot aún»: una DXpedición o una entidad que te falta que hasta ahora solo ha oído un skimmer del RBN, sin spot de ninguna persona. En los avisos y en el clúster.","«Skimmer only · no spot yet»: a DXpedition or an entity you need that so far only an RBN skimmer has heard, with no spot from anyone. In alerts and in the cluster."),
  T("Ideas inspiradas en DXContest.org (EA5WU), hechas a nuestra manera.","Ideas inspired by DXContest.org (EA5WU), done our own way.")]],
 ["2.13.21",T("Novedades","What's new"),[
  T("Si hay una llamarada o una tormenta de protones, «Ahora» y «Bandas» avisan de qué bandas y rumbos están tocados y hasta cuándo (NOAA D-RAP), y la previsión de esta hora ya lo descuenta.","If there is a solar flare or a proton storm, «Now» and «Bands» warn which bands and headings are affected and until when (NOAA D-RAP), and this hour's forecast already accounts for it."),
  T("«Bandas ahora» solo cuenta los spots oídos desde Europa: un QSO entre Japón y EE. UU. ya no hace parecer abierta una banda que aquí está cerrada.","«Bands now» only counts spots heard from Europe: a QSO between Japan and the US no longer makes a band look open when it is closed here."),
  T("Debajo de «Próximas 12 horas», con cuántas manchas solares se calcula la previsión y de dónde sale ese número.","Below «Next 12 hours», how many sunspots the forecast uses and where that number comes from."),
  T("Las activaciones de diplomas españoles (castillos, estaciones, monumentos, vértices, municipios…) se sitúan en su provincia: rumbo y distancia correctos.","Spanish award activations (castles, stations, monuments, geodetic points, municipalities…) are placed in their province: correct bearing and distance.")]],
 ["2.13.12",T("Novedades","What's new"),[
  T("La página del Resumen ya no se mueve sola en iPhone, iPad y Safari al actualizarse los datos.","The Summary page no longer moves by itself on iPhone, iPad and Safari when data refreshes."),
  T("Calendario de concursos más completo: 9A DX, Hungarian DX, EU DX, Portugal Day, Marconi, YU DX, Ukrainian DX, Holyland, SARTG RTTY, OK DX RTTY y Stew Perry. El UBA DX ya sale en su fecha.","Fuller contest calendar: 9A DX, Hungarian DX, EU DX, Portugal Day, Marconi, YU DX, Ukrainian DX, Holyland, SARTG RTTY, OK DX RTTY and Stew Perry. UBA DX now shows on its right date."),
  T("Aviso «Próximos concursos» desde tres días antes, con el día y la hora.","«Coming contests» notice from three days before, with day and time."),
  T("Resumen más claro: índice en una línea, «Actividad ›», rumbos y bandas explicados, y el día y la noche en el fondo de «Próximas 12 horas».","Clearer Summary: index on one line, «Activity ›», headings and bands explained, and day and night shown in the background of «Next 12 hours».")]],
 ["2.13.0",T("Novedades","What's new"),[
  T("Frecuencias con décima de kHz: 7.150.5, también al anunciar un spot.","Frequencies with tenths of a kHz: 7.150.5, also when posting a spot."),
  T("De un vistazo: toca un rumbo de la rosa para ver sus estaciones; el paso largo se distingue.","At a glance: tap a heading on the rose to see its stations; long path is marked."),
  T("Nueva casilla «Raras en el aire» y detalle de cada hora en «Próximas 12 horas».","New «Rare ones on air» tile, and details for each hour in «Next 12 hours».")]]];
function news(){const v=NEWS[0][0];if(S.get("acracb_news")===v)return true;if(document.getElementById("newsbox"))return true;
  const anchor=document.querySelector(".updrow");if(!anchor)return false;const d=document.createElement("div");d.id="newsbox";d.className="card newsbox";
  d.innerHTML=`<div class="nbh"><b>${NEWS[0][1]}</b><button type="button" class="lnk" id="nbx">${T("Entendido","Got it")}</button></div><ul>${NEWS[0][2].map(x=>`<li>${x}</li>`).join("")}</ul>`;
  anchor.before(d);document.getElementById("nbx").onclick=()=>{S.set("acracb_news",v);d.remove()};return true}
/* --- 2.11.180: navegador y sistema en palabras (para «Avisar de un fallo» y los avisos de errores) --- */
function envInfo(){const u=navigator.userAgent||"";let b="?",o="?",m;
  if((m=u.match(/Edg(?:A|iOS)?\/(\d+)/)))b="Edge "+m[1];else if((m=u.match(/SamsungBrowser\/(\d+)/)))b="Samsung Internet "+m[1];
  else if((m=u.match(/(?:Firefox|FxiOS)\/(\d+)/)))b="Firefox "+m[1];else if((m=u.match(/OPR\/(\d+)/)))b="Opera "+m[1];
  else if((m=u.match(/(?:CriOS|Chrome)\/(\d+)/)))b="Chrome "+m[1];else if((m=u.match(/Version\/([\d.]+).*Safari/)))b="Safari "+m[1];
  if((m=u.match(/(iPhone|iPad|iPod).*? OS ([\d_]+)/)))o=(m[1]==="iPad"?"iPadOS ":"iOS ")+m[2].replace(/_/g,".");else if((m=u.match(/Android ([\d.]+)/)))o="Android "+m[1];
  else if(/Windows NT 10/.test(u))o="Windows 10/11";else if((m=u.match(/Windows NT ([\d.]+)/)))o="Windows NT "+m[1];else if((m=u.match(/Mac OS X ([\d_]+)/)))o=(navigator.maxTouchPoints>1?"iPadOS (escritorio) ":"macOS ")+m[1].replace(/_/g,".");
  else if(/CrOS/.test(u))o="ChromeOS";else if(/Linux/.test(u))o="Linux";
  if(/FBAN|FBAV|Instagram|Telegram|WhatsApp|Line\//.test(u))b+=T(" (dentro de una app)"," (inside an app)");
  let pwa=false;try{pwa=navigator.standalone||matchMedia("(display-mode: standalone)").matches}catch(_){}
  return b+" · "+o+(pwa?T(" · app instalada"," · installed app"):"")}
window.ACRACB_env=envInfo;
/* --- 2.11.180: aviso automático y anónimo de errores: solo el texto del error, la versión, la sección, el navegador y el sistema
   (nada de indicativo, locator ni ajustes). Como mucho 5 por visita y sin repetir. Los últimos se guardan también en el
   dispositivo para añadirlos a «Avisar de un fallo». --- */
(function(){const RELAY="https://acracb-dx.ea5jnf.workers.dev",seen=new Set();let n=0;
  const ver=()=>(((document.querySelector(".foot")||{}).textContent||"").match(/\d+\.\d+\.\d+/)||[""])[0];
  const clean=x=>String(x||"").replace(/https?:\/\/[^\s)]+\/([^\s/)?#]+)(\?[^\s)]*)?/g,"$1").slice(0,300);
  function send(msg,src,line){msg=clean(msg);if(!msg||/^Script error\.?$/i.test(msg)||/ResizeObserver loop/.test(msg))return;const k=msg+"|"+src+"|"+line;if(seen.has(k)||n>=5)return;seen.add(k);n++;
    const pg=((document.querySelector("section.page.on")||{}).dataset||{}).pg||"";
    const d={v:ver(),pg,msg,src:clean(src),line:+line||0,env:envInfo(),lang:EN()?"en":"es"};
    try{const a=JSON.parse(S.get("acracb_errs")||"[]");a.push(Object.assign({t:Date.now()},d));S.set("acracb_errs",JSON.stringify(a.slice(-5)))}catch(_){}
    try{fetch(RELAY+"/error",{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify(d),keepalive:true,credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"}).catch(()=>{try{window.ACRACB_gas&&ACRACB_gas("/error",JSON.stringify(d)).catch(()=>{})}catch(_){}})}catch(_){}}
  addEventListener("error",e=>{if(e&&e.message)send(e.message,e.filename,e.lineno)});
  addEventListener("unhandledrejection",e=>{const r=e&&e.reason;if(r&&(r.name==="AbortError"||/Failed to fetch|NetworkError|Load failed|network/i.test(String(r.message||r))))return;send("rechazo: "+(r&&r.message||r),(r&&r.stack||"").split("\n")[1]||"",0)});
  window.ACRACB_errs=()=>{try{return JSON.parse(S.get("acracb_errs")||"[]")}catch(_){return []}};
  window.ACRACB_reportErr=m=>send(m,"aviso",0)})();
/* --- avisar de un fallo: abre el correo con la versión, la pantalla y la página ya puestas --- */
function report(){const v=(document.querySelector(".foot")||{}).textContent||"";const ver=(v.match(/\d+\.\d+\.\d+/)||[""])[0];
  const pg=(document.querySelector("section.page.on")||{}).dataset||{};const body=[T("Describe el fallo:","Describe the problem:"),"","",T("— Datos para el desarrollo —","— Details for the developer —"),"Versión: "+ver,"Página: "+(pg.pg||""),"Pantalla: "+innerWidth+"×"+innerHeight,"Idioma: "+(EN()?"en":"es"),"Tema: "+document.documentElement.getAttribute("data-theme"),"Navegador: "+envInfo(),"Vista: "+(document.documentElement.classList.contains("vl")?"lista":document.documentElement.classList.contains("vc")?"compacta":"completa")+(document.documentElement.classList.contains("redn")?" · modo rojo":""),...(window.ACRACB_errs?ACRACB_errs().slice(-3).map(x=>"Error: "+x.msg+(x.src?" ("+x.src+":"+x.line+")":"")):[]),"Agente: "+navigator.userAgent,"",T("Si puedes, envía también una captura de pantalla.","If you can, send a screenshot too.")].join("\n");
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
/* 2.11.269: en la primera apertura esto competía con lo que estás mirando: ahora espera a que el aparato esté libre de
   verdad (sin plazo que lo fuerce) y a que lleves un rato sin tocar ni desplazar la pantalla */
(function warm(){let lastU=0;["pointerdown","touchstart","wheel","scroll","keydown"].forEach(e=>addEventListener(e,()=>{lastU=performance.now()},{passive:true,capture:true}));
  const ric=f=>{const g=()=>{if(performance.now()-lastU<2000)return setTimeout(g,1500);f()};return window.requestIdleCallback?requestIdleCallback(g,{timeout:20000}):setTimeout(g,600)};
  const jobs=[()=>{if(typeof st!=="undefined"&&st.page!=="mapa"&&typeof drawMap==="function")drawMap()},
    ()=>{if(typeof bcnLand==="function"&&typeof d3!=="undefined"){const W=720,H=360;bcnLand(W,H,d3.geoEquirectangular().fitSize([W,H],{type:"Sphere"}))}},
    ()=>{try{if(window.ACRACB_grey&&Array.isArray(L.dx))L.dx.forEach(d=>{if(isFinite(d.lon)&&isFinite(d.lat))ACRACB_grey.short([d.lon,d.lat])})}catch(_){}},
    ()=>{if(typeof st!=="undefined"&&st.page!=="dx"&&typeof renderSide==="function")renderSide()}];
  let i=0;const step=()=>{if(i>=jobs.length)return;if(document.hidden)return setTimeout(step,2000);try{jobs[i]()}catch(_){}i++;ric(step)};
  setTimeout(()=>ric(step),6000)})();
