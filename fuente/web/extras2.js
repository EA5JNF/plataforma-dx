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
  ["N",()=>red(!document.documentElement.classList.contains("redn")),T("Modo noche rojo","Red night mode")],["F",()=>{if(window.ACRACB_fs)ACRACB_fs()},T("Pantalla completa","Full screen")],["P",()=>{if(window.ACRACB_kiosk)ACRACB_kiosk(true)},T("Pantalla del cuarto de radio","Shack display")],["?",()=>help(),T("Esta ayuda","This help")]];
function go(p){try{window.go?window.go(p):null}catch(_){}}
function help(){let d=document.getElementById("kbhelp");if(d){d.remove();return}d=document.createElement("div");d.id="kbhelp";d.className="kbhelp";d.setAttribute("role","dialog");
  d.innerHTML=`<b>${T("Atajos de teclado","Keyboard shortcuts")}</b><dl>${KEYS.map(([k,,t])=>`<dt><kbd>${k}</kbd></dt><dd>${t}</dd>`).join("")}</dl><button type="button" class="lnk" id="kbx">${T("Cerrar","Close")}</button>`;
  document.body.appendChild(d);document.getElementById("kbx").onclick=()=>d.remove()}
document.addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(e.key==="Escape"){const d=document.getElementById("kbhelp");if(d)d.remove();return}
  const k=KEYS.find(x=>x[0].toLowerCase()===String(e.key).toLowerCase());if(!k)return;e.preventDefault();k[1]()});
/* --- novedades para socios: lo último, en lenguaje llano, solo una vez por versión --- */
/* 2.11.170: novedades cortas y sin tecnicismos: como mucho cuatro, en una línea cada una */
const NEWS=[["2.19.23",T("Novedades","What's new"),[T("Tu indicativo, en la línea de la estación (en el móvil, en «Más»). Lo usan la hoja del día, el Cabrillo y los spots.","Your callsign, in the station line (on phones, under «More»). Used by the daily sheet, Cabrillo and spots.")]],
["2.19.21",T("Novedades","What's new"),[
  T("Examen: tus aciertos por tema, con un botón para practicar cada uno.","Exam: your score by topic, with a button to practise each one."),
  T("Hoja del día para imprimir o guardar en PDF, al final de Ahora › Resumen.","Daily sheet to print or save as PDF, at the end of Now › Summary."),
  T("Exportar Cabrillo rellena solo el concurso en el que estás.","Export Cabrillo fills in the contest you are in.")]],
 ["2.19.17",T("Novedades","What's new"),[
  T("DXpediciones: cada una lleva un enlace «Buscar en DX-World» para leer sus noticias en DX-World.net.","DXpeditions: each one has a «Search DX-World» link to read its news on DX-World.net.")]],
 ["2.19.15",T("Novedades","What's new"),[
  T("La plataforma comprueba la hora de tu dispositivo y te avisa si va más de 1 s adelantada o atrasada (importante en FT8, FT4 y FT2).","The platform checks your device clock and warns you if it is more than 1 s fast or slow (important for FT8, FT4 and FT2)."),
  T("Libro de guardia: ya puedes exportar en Cabrillo para enviar tu log a los concursos.","Logbook: you can now export in Cabrillo to send your log to contests.")]],
 ["2.19.14",T("Novedades","What's new"),[
  T("Las tarjetas que están dentro de una pestaña llevan arriba a la derecha «? Explicación»: al pulsarlo se ve cómo se lee cada dato.","Cards inside a tab now have «? Explanation» at the top right: press it to see how to read each figure.")]],
 ["2.19.13",T("Novedades","What's new"),[
  T("Nuevo modo FT2: elígelo en «Mi modo» y verás sus frecuencias (14.084, 7.052, 21.144…) y la previsión con su sensibilidad. El clúster, los avisos, anunciar spots y el libro de guardia ya lo reconocen.","New FT2 mode: choose it in «My mode» to see its frequencies (14.084, 7.052, 21.144…) and the forecast with its sensitivity. The cluster, alerts, spot posting and the logbook now recognise it.")]],
 ["2.19.12",T("Novedades","What's new"),[
  T("DX › QRP: «QRP en el aire ahora» solo muestra estaciones que se declaran QRP (en el indicativo o en el comentario); estar en una frecuencia QRP ya no basta.","DX › QRP: «QRP on the air now» only shows stations that declare QRP (in the callsign or the comment); being on a QRP frequency is no longer enough."),
  T("Los índices solares (Kp, A, rayos X, protones) usan los colores de la escala de la NOAA en toda la plataforma.","Solar indices (Kp, A, X-rays, protons) use the NOAA scale colours across the platform.")]],
 ["2.19.0",T("Novedades","What's new"),[
  T("Pantalla del cuarto de radio (en Vista o con la tecla P): para un monitor o una tele siempre encendidos, va pasando sola por Ahora, Mapa, DX, Concursos y Sol, a pantalla completa y sin que se apague.","Shack display (in View or with the P key): for a monitor or TV that is always on, it moves by itself through Now, Map, DX, Contests and Sun, full screen and without the screen turning off."),
  T("DX › Avisos › «Banda abierta hacia…»: elige bandas y zonas y te avisa cuando se abren de verdad, según lo que se está oyendo en el clúster y el Reverse Beacon.","DX › Alerts › «Band open to…»: choose bands and areas and it alerts you when they really open, based on what is being heard in the cluster and the Reverse Beacon.")]],
 ["2.18.15",T("Novedades","What's new"),[
  T("DX › QRP, mucho más completa: estaciones QRP en el aire ahora, la mejor hora de cada banda con tu potencia QRP, quién te oye y cuánto margen te quedaría, tus kilómetros por vatio y los próximos concursos QRP.","DX › QRP, far more complete: QRP stations on the air now, the best time for each band at your QRP power, who hears you and how much margin you would have, your kilometres per watt and the next QRP contests.")]],
 ["2.18.8",T("Novedades","What's new"),[
  T("La plataforma abre antes, sobre todo en el móvil, y al cambiar de página ya no da saltos.","The platform opens faster, above all on phones, and no longer jumps when you change page."),
  T("Libro de guardia: si el spot dice «UP 5» o «QSX», al apuntar se marca el split y se rellena tu frecuencia.","Logbook: if the spot says «UP 5» or «QSX», split is ticked and your frequency filled in when you log it."),
  T("Aprende › Examen: practica también con los 119 casos prácticos del temario y repasa los que falles.","Learn › Exam: also practise with the syllabus's 119 worked cases and review the ones you miss.")]],
 ["2.18.0",T("Novedades","What's new"),[
  T("Nueva sección Aprende: el temario del examen explicado tema a tema, los 19 temas, con ejemplos resueltos, tablas, trampas y resumen, junto con los términos, el alfabeto fonético, el código Q y el Morse, y el examen con práctica y simulacros en su propia pestaña.","New Learn section: the exam syllabus explained topic by topic, all 19 topics, with worked examples, tables, traps and summaries, together with radio terms, the phonetic alphabet, Q code and Morse, and the exam with practice and mock tests in its own tab.")]],
 ["2.17.3",T("Novedades","What's new"),[
  T("Examen: apuntes ampliados por bloques del temario, con tablas de bandas y potencias en España, pasos guiados y «Trampas del examen» en cada tema, y 546 preguntas propias revisadas contra la normativa vigente.","Exam: expanded notes by syllabus block, with tables of Spanish bands and power limits, guided steps and «Exam traps» in every topic, and 546 original questions checked against current regulations.")]],
 ["2.17.0",T("Novedades","What's new"),[
  T("Cómo funciona › Examen: estudia el temario con apuntes y gráficos propios, practica por temas y haz simulacros como el examen oficial (30 + 30 preguntas, 45 minutos por parte, apto con 15).","How it works › Exam: study the syllabus with our own notes and diagrams, practise by topic and take mock exams like the official one (30 + 30 questions, 45 minutes per part, pass with 15).")]],
 ["2.16.0",T("Novedades","What's new"),[
  T("Cómo funciona › Examen: para quien quiere sacarse la autorización de radioaficionado en España. Los pasos y el temario oficial resumido, con enlaces al Ministerio y al BOE.","How it works › Exam: for anyone who wants the Spanish amateur radio licence. The steps and the official syllabus in brief, with links to the Ministry and the BOE."),
  T("Cómo funciona › Aprende: términos de la radio, alfabeto fonético, código Q y Morse juntos.","How it works › Learn: radio terms, phonetic alphabet, Q code and Morse together."),
  T("Libro de guardia: arriba frecuencia (kHz) y hora UTC; la banda sale sola. Nuevos campos: frecuencia RX para el split e intercambio de concurso.","Logbook: frequency (kHz) and UTC time on top; the band follows. New fields: RX frequency for split and contest exchange."),
  T("Semáforo de bandas: ficha con barras por continente que llevan al clúster ya filtrado.","Band traffic light: a card with per-continent bars that open the cluster already filtered.")]],
 ["2.15.13",T("Novedades","What's new"),[
  T("Libro de guardia: «Entidades por banda» (✓ confirmada, • trabajada) y búsqueda también por país.","Logbook: «Entities by band» (✓ confirmed, • worked) and search by country too."),
  T("Clúster: «Filtros» y «Más» en una sola barra. «Qué hacer ahora»: tres a la vista y el resto en «Ver más». Mapa: la leyenda, plegada.","Cluster: «Filters» and «More» in a single bar. «What to do now»: three in view and the rest under «Show more». Map: the legend, folded.")]],
 ["2.15.12",T("Novedades","What's new"),[
  T("Libro de guardia más claro: arriba tus QSO en una lista (fecha, indicativo, banda, modo, RST y QSL; toca uno para ver todo, editar o borrar), debajo «Nuevo QSO» con indicativo, banda y modo, y el resto en «Todos los datos».","A clearer logbook: your QSOs on top in a list (date, callsign, band, mode, RST and QSL; tap one to see everything, edit or delete), then «New QSO» with callsign, band and mode, and the rest under «All details»."),
  T("Los mismos botones y selectores en toda la plataforma.","The same buttons and selectors across the platform.")]],
 ["2.15.9",T("Novedades","What's new"),[
  T("Más sencilla: en cada sección se ven primero los datos. Las explicaciones (cómo se lee, cómo se mide, leyendas) salen al pulsar «?» junto al título.","Simpler: each section shows the data first. The explanations (how to read it, how it is measured, legends) appear when you press «?» next to the title."),
  T("La tormenta geomagnética tiene el mismo color en toda la plataforma: amarillo para G1 y G2, rojo desde G3 (escala de la NOAA).","The geomagnetic storm has the same colour across the platform: yellow for G1 and G2, red from G3 (NOAA scale).")]],
 ["2.15.0",T("Novedades","What's new"),[
  T("Libro de guardia más completo: al escribir el indicativo te dice si ya lo trabajaste, si es entidad nueva o banda nueva, y si está confirmado.","A fuller logbook: as you type the callsign it tells you if you worked it before, if it is a new entity or a new band, and if it is confirmed."),
  T("«Más datos»: QTH, potencia, referencia POTA/SOTA/WWFF/IOTA (sale sola desde un spot), propagación, satélite (QO-100) y QSL. Filtros por banda, modo y confirmación, y se exporta lo filtrado.","«More»: QTH, power, POTA/SOTA/WWFF/IOTA reference (filled in from a spot), propagation, satellite (QO-100) and QSL. Filters by band, mode and confirmation, and the filtered list is exported.")]],
 ["2.14.0",T("Novedades","What's new"),[
  T("Libro de guardia, en «Países y log»: apunta tus QSO a mano o desde un spot del clúster con «Apuntar», y edítalos o bórralos cuando quieras.","Logbook, in «Countries & log»: log your QSOs by hand or from a cluster spot with «Log it», and edit or delete them whenever you like."),
  T("Importa el ADIF de QRZ sin duplicar (se completan las confirmaciones) y expórtalo en ADIF para subirlo a QRZ, LoTW o Club Log. Todo se queda solo en tu dispositivo.","Import your QRZ ADIF without duplicates (confirmations are filled in) and export it as ADIF to upload to QRZ, LoTW or Club Log. Everything stays only on your device.")]],
 ["2.13.60",T("Novedades","What's new"),[
  T("«Spots oídos desde»: toda la plataforma (clúster, «Qué hacer ahora», «Bandas ahora», rumbos, mapa, avisos y V-UHF) usa por defecto lo que se oye desde tu continente, el de tu locator.","«Spots heard from»: the whole platform (cluster, «What to do now», «Bands now», headings, map, alerts and V-UHF) uses by default what is heard from your continent, your locator's."),
  T("Con un toque, «Todo el mundo» u otro continente, para comparar lo que oyen allí con lo que oímos aquí. Cambia en todas las secciones a la vez y se recuerda.","With one tap, «Whole world» or another continent, to compare what they hear there with what we hear here. It changes in every section at once and is remembered.")]],
 ["2.13.58",T("Novedades","What's new"),[
  T("Nuevas bandas: 4 m, 23 cm y SHF (13 cm y superiores, con el QO-100), en el clúster, los filtros, el mapa, la búsqueda, V-UHF y tu log.","New bands: 4 m, 23 cm and SHF (13 cm and up, including QO-100), in the cluster, filters, map, search, V-UHF and your log."),
  T("Los botones de modo, banda y tipo del clúster responden al instante.","The cluster mode, band and type buttons respond instantly.")]],
 ["2.13.55",T("Novedades","What's new"),[
  T("Al anunciar un spot puedes elegir el modo; si vienes del botón de una estación, ya viene puesto.","When posting a spot you can choose the mode; if you come from a station's button, it is already set.")]],
 ["2.13.53",T("Novedades","What's new"),[
  T("En «DX» hay un solo bloque «Filtros»: continente, país, oído desde y antigüedad filtran ahora también la lista del clúster.","In «DX» there is a single «Filters» block: continent, country, heard from and age now also filter the cluster list."),
  T("El iPad y las tabletas se ven mejor: tarjetas iguales en «Ahora», pestañas que caben y el clúster sin cortes.","iPad and tablets look better: matching cards in «Now», tabs that fit and the cluster without cut-offs.")]],
 ["2.13.41",T("Novedades","What's new"),[
  T("QRP está ahora en «DX», como última pestaña.","QRP is now under «DX», as the last tab.")]],
 ["2.13.38",T("Novedades","What's new"),[
  T("«Bandas ahora» enseña al lado la previsión de cada banda: así ves si va mejor o peor de lo previsto.","«Bands now» shows each band's forecast alongside: so you can see if it is doing better or worse than expected."),
  T("Con «Todos los modos», la tabla hora a hora incluye 30 m, calculada como CW.","With «All modes», the hour-by-hour table includes 30 m, calculated as CW.")]],
 ["2.13.34",T("Novedades","What's new"),[
  T("La previsión ya no va una hora tarde en invierno (en Canarias eran dos): cada hora local lee los datos de su hora UTC.","The forecast no longer runs an hour late in winter (two in the Canary Islands): each local hour reads the data for its UTC hour."),
  T("Clúster: botón «Ordenar» para ver arriba las estaciones más probables o las más recientes, en lista y en tarjetas.","Cluster: «Sort» button to put the most likely or the newest stations first, in list and card views."),
  T("Bz se ve igual en toda la web: con un decimal y el mismo color.","Bz looks the same everywhere: one decimal and the same colour."),
  T("«Raras en el aire» muestra todas las DXpediciones con spots, y marca las que te faltan.","«Rare ones on air» shows every DXpedition with spots, and marks the ones you need.")]],
 ["2.13.33",T("Novedades","What's new"),[
  T("«Rumbo abierto» ahora avisa solo de lo que importa: la previsión da la estación casi cerrada, pero se oyen estaciones en tu mismo rumbo y a distancia parecida. Puede que llegue.","«Heading open» now only flags what matters: the forecast gives the station almost closed, but stations on your heading and at a similar distance are being heard. It may get through."),
  T("Si tu locator está en Canarias, las horas van en hora canaria.","If your locator is in the Canary Islands, times are shown in Canary time.")]],
 ["2.13.31",T("Previsión con muy pocas manchas","Forecast with very few sunspots"),[
  T("Las tablas de VOACAP llegaban solo hasta 20 manchas solares: por debajo, la previsión salía como si hubiera 20, demasiado optimista. Ahora hay también 0 y 10 manchas, para las 132 zonas, los 12 meses y las 24 horas.","The VOACAP tables only went down to 20 sunspots: below that, the forecast came out as if there were 20, too optimistic. There are now also 0 and 10 sunspots, for the 132 zones, the 12 months and the 24 hours."),
  T("Ejemplo, de Alicante al noreste de EE. UU. en diciembre a las 18 UTC: MUF de 15,75 MHz con 20 manchas, 14,25 con 10 y 12,75 con 0.","Example, from Alicante to the US northeast in December at 18 UTC: MUF 15.75 MHz with 20 sunspots, 14.25 with 10 and 12.75 with 0.")]],
 ["2.13.29",T("Novedades en el clúster","What's new in the cluster"),[
  T("Al desplegar una estación en la lista, sus datos van ordenados en cuatro bloques: «¿Llega?», «¿Hacia dónde apunto?», «¿Quién la anuncia?» y «Para trabajarla».","When you expand a station in the list, its data is arranged in four blocks: «Does it reach you?», «Where do I point?», «Who spotted it?» and «To work it»."),
  T("«Llega aquí»: a esa estación ya la ha oído alguien a menos de 1.000 km de ti en los últimos 20 minutos (abre la tarjeta y en «Desde aquí» verás quién, a qué distancia y con qué señal). «Rumbo abierto»: nadie cerca la ha anunciado, pero en esa banda se oyen ahora estaciones en tu mismo rumbo y a distancia parecida.","«Reaches you»: someone less than 1,000 km from you has heard that station in the last 20 minutes (open the card and «From here» shows who, how far and how strong). «Heading open»: nobody nearby has spotted it, but stations on your same heading and at a similar distance are being heard on that band now."),
  T("«Sin anunciar aún: llega el primero»: una DXpedición o una entidad que te falta ya está en el aire y la han oído los receptores automáticos, pero ninguna persona la ha anunciado todavía. En los avisos y en el clúster.","«Not spotted yet: be first»: a DXpedition or an entity you need is already on the air and automatic receivers have heard it, but no person has spotted it yet. In alerts and in the cluster.")]],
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
function repBtn(){const f=document.getElementById("ajf");if(!f)return false;if(document.getElementById("repbtn"))return true;f.insertAdjacentHTML("beforeend",`<button type="button" class="lnk" id="repbtn" title="${T("Abre un chat de Telegram con EA5JNF y copia los datos de tu pantalla para pegarlos","Opens a Telegram chat with EA5JNF and copies your screen details to paste")}">${T("Avisar de un fallo","Report a problem")}</button>`);document.getElementById("repbtn").onclick=report;return true}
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
/* 2.19.4: la gráfica del ciclo solar se dibuja al ancho real; si la ventana cambia mucho de ancho, se vuelve a dibujar */
(function(){let t=0;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>{try{const el=document.getElementById("cycle");if(el&&el.offsetParent&&typeof renderCycle==="function"&&Math.abs(el.clientWidth-(+el.dataset.cw||0))>60)renderCycle()}catch(e){}},300)})})();

/* ---------- 2.19.15: ¿va bien la hora de tu dispositivo? Para FT8, FT4 y FT2 tiene que estar a menos de 1 s de la hora real ----------
   Se compara con la hora del intermediario (Cloudflare): varias consultas y, de cada una, el margen en que puede estar la diferencia;
   la intersección de los márgenes da la estimación. Si el intermediario aún no da la hora en milisegundos, se usa la cabecera Date
   (resolución de 1 s), que con varias consultas espaciadas también acota la diferencia. Nada sale del dispositivo salvo la consulta. */
(function(){const T=(e,n)=>window.ACRACB_LANG==="en"?n:e;const W="https://acracb-dx.ea5jnf.workers.dev/hora";let busy=false,last=0;
  window.ACRACB_OFF=0;window.ACRACB_CLK=null;
  const fmt=ms=>(Math.abs(ms)/1000).toLocaleString(T("es-ES","en-GB"),{minimumFractionDigits:1,maximumFractionDigits:1});
  /* primero el intermediario (milisegundos); si no responde con la hora, la cabecera Date de la propia web (GitHub Pages, segundos) */
  let useW=true;
  async function sample(){if(useW){try{const t0=Date.now();const r=await fetch(W,{cache:"no-store",credentials:"omit"});const t1=Date.now();
      const j=JSON.parse(await r.text());if(j&&isFinite(j.t))return [+j.t-t1,+j.t-t0]}catch(e){}useW=false}
    const t0=Date.now();const r=await fetch("version.json?hora="+t0,{method:"HEAD",cache:"no-store",credentials:"omit"});/* HEAD: el service worker no la toca (nunca una respuesta guardada) */const t1=Date.now();
    const d=Date.parse(r.headers.get("Date")||"");if(!isFinite(d))throw 0;return [d-t1,d+1000-t0]}
  async function check(){if(busy||!navigator.onLine)return;busy=true;useW=true;try{let lo=-Infinity,hi=Infinity,n=0;
      for(let i=0;i<7;i++){try{const [a,b]=await sample();n++;if(b-a<5000){const nl=Math.max(lo,a),nh=Math.min(hi,b);if(nl<=nh){lo=nl;hi=nh}}}catch(e){}if(i<6)await new Promise(r=>setTimeout(r,230+i*37))}
      if(!n||!isFinite(lo)||!isFinite(hi))return;const off=(lo+hi)/2,unc=(hi-lo)/2;last=Date.now();
      window.ACRACB_CLK={off,unc,at:last};if(unc<600)window.ACRACB_OFF=Math.round(off);show(off,unc)}finally{busy=false}}
  function show(off,unc){const c=document.getElementById("cku");const bad=Math.abs(off)-unc>1000,good=Math.abs(off)+unc<=1000;
    const dir=off<0?T("adelantado","fast"):T("atrasado","slow");
    const txt=good?T(`Tu reloj va bien: diferencia de ${fmt(Math.abs(off))} s (margen ±${fmt(Math.max(100,unc))} s).`,`Your clock is fine: ${fmt(Math.abs(off))} s difference (±${fmt(Math.max(100,unc))} s).`):
      bad?T(`Tu reloj va ${fmt(off)} s ${dir}. La hora UTC de arriba ya está corregida.`,`Your clock is ${fmt(off)} s ${dir}. The UTC time above is already corrected.`):
      T(`No se ha podido medir con precisión la hora de tu dispositivo (diferencia de ${fmt(off)} s, margen ±${fmt(unc)} s).`,`Your device clock could not be measured precisely (${fmt(off)} s difference, ±${fmt(unc)} s).`);
    if(c)c.title=txt;
    let w=document.getElementById("ckwarn");
    if(!bad){if(w)w.remove();return}
    if(!w){w=document.createElement("div");w.id="ckwarn";w.className="ckwarn";w.setAttribute("role","status");const sl=document.querySelector("header.top .sline"),h=sl||document.querySelector("header.top")||document.querySelector("header");if(!h)return;h.insertAdjacentElement("afterend",w)}
    w.innerHTML=`<b>${T("La hora de tu dispositivo no es exacta","Your device clock is off")}</b> <span>${T(`Va ${fmt(off)} s ${dir}. FT8, FT4 y FT2 necesitan menos de 1 s de diferencia: activa «Ajustar la hora automáticamente» en tu dispositivo (o un programa de hora por internet en el ordenador). La hora UTC de la plataforma ya está corregida.`,`It is ${fmt(off)} s ${dir}. FT8, FT4 and FT2 need less than 1 s of difference: turn on automatic time on your device (or an internet time program on your computer). The platform's UTC time is already corrected.`)}</span><button type="button" class="ckwx" aria-label="${T("Cerrar","Close")}">×</button>`;
    w.querySelector(".ckwx").onclick=()=>w.remove()}
  const go=()=>setTimeout(check,4000);if(document.readyState==="complete")go();else addEventListener("load",go,{once:true});
  setInterval(()=>{if(!document.hidden)check()},30*60e3);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-last>30*60e3)check()});
})();


/* ---------- 2.19.21: hoja del día para imprimir o guardar en PDF ----------
   Una página limpia para la mesa de radio: índices, mejor banda hora a hora (24 h) con las zonas abiertas y los concursos de
   los próximos 7 días. Se arma con lo que ya calcula la plataforma y se imprime con el diálogo del navegador (que también
   guarda en PDF). No se envía nada a ningún sitio. */
(function(){const T=(e,n)=>window.ACRACB_LANG==="en"?n:e;const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const TZ=()=>window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid",LC=()=>T("es-ES","en-GB");
  function sheet(){const now=new Date();let call="",loc="",md="",pw="";try{call=(localStorage.getItem("acracb_mycall")||"").toUpperCase()}catch(e){}
    try{loc=($("loc")&&$("loc").value||"").toUpperCase();const ms=$("modesel");md=ms&&ms.selectedOptions[0]?ms.selectedOptions[0].textContent:"";const q=$("eq");pw=q&&q.selectedOptions[0]?q.selectedOptions[0].textContent.split("·")[0].trim():""}catch(e){}
    const day=now.toLocaleDateString(LC(),{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:TZ()});
    let lh=12;try{lh=localNow()}catch(e){}
    const rows=[];for(let k=0;k<24;k++){const h=(lh+k)%24;let e=null;try{e=easyAt(h)}catch(_){}const utc=new Date(+now+k*36e5);const uh=String(utc.getUTCHours()).padStart(2,"0");
      const zs=e?e.ts.slice(0,4).map(x=>x.t&&x.t.name).filter(Boolean).join(", "):"";rows.push(`<tr><td>${String(h).padStart(2,"0")}:00</td><td>${uh}:00</td><td><b>${e?E(BANDS[e.b]):"—"}</b></td><td>${e?e.ts.length:0}</td><td>${E(zs)}</td></tr>`)}
    let idx="";try{const S=(typeof L!=="undefined"&&L)||{};const sp=S.space||{};const bits=[];if(S.sfi!=null)bits.push("SFI "+S.sfi);if(sp.ssn!=null)bits.push("SSN "+sp.ssn);if(S.kp!=null)bits.push("Kp "+S.kp);if(sp.a!=null)bits.push("A "+Math.round(sp.a));if(sp.xray)bits.push(T("Rayos X ","X-rays ")+sp.xray);if(S.wind!=null)bits.push(T("Viento ","Wind ")+S.wind+" km/s");idx=bits.join(" · ")}catch(e){}
    let cts="";try{const l=CAL.map(c=>({c,d:calNext(c)})).filter(x=>x.d&&x.d.st-now<7*864e5).sort((a,b)=>a.d.st-b.d.st).slice(0,14);
      cts=l.length?`<table><thead><tr><th>${T("Concurso","Contest")}</th><th>${T("Modo","Mode")}</th><th>${T("Empieza (hora local)","Starts (local time)")}</th><th>UTC</th></tr></thead><tbody>${l.map(x=>{const st=x.d.st;const on=st<=now;return `<tr><td>${E(x.c[0])}</td><td>${E(x.c[1])}</td><td>${on?T("en curso","running"):E(st.toLocaleString(LC(),{weekday:"short",day:"numeric",hour:"2-digit",minute:"2-digit",timeZone:TZ()}))}</td><td>${on?"":st.toISOString().slice(5,16).replace("T"," ")}</td></tr>`}).join("")}</tbody></table>`:`<p>${T("Ninguno en los próximos 7 días.","None in the next 7 days.")}</p>`}catch(e){}
    const nd=window.ACRACB_hubFail&&ACRACB_hubFail();
    return `<div class="prs"><h1>${T("Hoja del día","Daily sheet")} · ${E(day)}</h1><p class="prsm">${[call,loc,md,pw].filter(Boolean).map(E).join(" · ")}</p>${idx?`<p class="prsi">${E(idx)}</p>`:""}
      <h2>${T("Mejor banda hora a hora (próximas 24 h)","Best band hour by hour (next 24 h)")}</h2>${nd?`<p>${T("Sin datos de propagación: no se ha podido descargar la previsión.","No propagation data: the forecast could not be downloaded.")}</p>`:`<table><thead><tr><th>${T("Hora local","Local")}</th><th>UTC</th><th>${T("Banda","Band")}</th><th>${T("Zonas","Zones")}</th><th>${T("Principales zonas abiertas","Main open zones")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`}
      <h2>${T("Concursos de los próximos 7 días","Contests in the next 7 days")}</h2>${cts}
      <p class="prsf">${T("Previsión orientativa calculada por la Plataforma DX de ACRACB (VOACAP y datos de NOAA, GFZ y SILSO). Generada el","Indicative forecast worked out by the ACRACB DX Platform (VOACAP and data from NOAA, GFZ and SILSO). Generated on")} ${E(now.toLocaleString(LC(),{timeZone:TZ()}))} · ea5jnf.github.io/plataforma-dx</p></div>`}
  function doPrint(){let d=document.getElementById("prsheet");if(!d){d=document.createElement("div");d.id="prsheet";document.body.appendChild(d)}d.innerHTML=sheet();document.documentElement.classList.add("prsheet-on");
    const done=()=>{document.documentElement.classList.remove("prsheet-on");removeEventListener("afterprint",done)};addEventListener("afterprint",done);setTimeout(()=>{try{window.print()}catch(e){}setTimeout(done,1500)},60)}
  window.ACRACB_printSheet=doPrint;
  document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-prsheet]");if(b){e.preventDefault();doPrint()}});
  /* el botón, al final de Ahora › Resumen */
  function addBtn(){const d=document.getElementById("f_easy");if(!d||document.getElementById("prsbtn"))return;const p=document.createElement("p");p.className="prsbw";p.innerHTML=`<button type="button" class="btn" id="prsbtn" data-prsheet title="${T("Imprimir o guardar en PDF","Print or save as PDF")}">${T("Imprimir hoja del día","Print daily sheet")}</button>`;d.appendChild(p)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addBtn);else addBtn();
})();
