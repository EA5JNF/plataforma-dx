// Matriz de pruebas visuales (2.11.313), motor de Chrome (también Edge, Brave, Opera, Samsung Internet y la vista web de Android).
// Uso:  node matriz.js rapida      → la que pasa publicar.sh antes de subir (unos minutos)
//       node matriz.js completa    → todas las pantallas × letra 100/150/200 % y cada ajuste por separado
// Cada combinación carga la página desde localhost (sin internet) y ejecuta revision_pagina.js en todas las páginas y pestañas.
// Sale con código 1 si encuentra errores de JavaScript, solapes, textos cortados o elementos fuera de la pantalla.
// Ver PERMITIDOS más abajo para lo que se acepta a propósito.
const {chromium}=require("playwright");const fs=require("fs");const path=require("path");
/* BASE: dónde está la plataforma. Por defecto la copia local (antes de publicar); BASE=https://ea5jnf.github.io/plataforma-dx revisa la web publicada, con sus datos reales */
const BASE=(process.env.BASE||"http://localhost:8768").replace(/\/$/,"");const LOCAL=/localhost/.test(BASE);const JSX=process.env.JS_EXTRA?fs.readFileSync(process.env.JS_EXTRA,"utf8"):""; /* JS de prueba sobre la web publicada */const EXTRA=process.env.CSS_EXTRA?fs.readFileSync(process.env.CSS_EXTRA,"utf8"):""; // CSS de prueba (para ensayar un arreglo sobre la web publicada)
const REV=fs.readFileSync(path.join(__dirname,"revision_pagina.js"),"utf8");
// Pantallas: nombre, ancho, alto, densidad, móvil/táctil, agente de usuario (para que la página se crea en ese sistema)
const UA={
 android:"Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
 androidTab:"Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
 win:"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
 mac:"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
 linux:"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
 tv:"Mozilla/5.0 (Linux; Android 12; BRAVIA 4K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"};
const DEV=[["m360",360,740,2,1,UA.android],["m390",390,844,3,1,UA.android],["tabV",820,1180,2,1,UA.androidTab],["tabH",1180,820,2,1,UA.androidTab],
 ["lap",1366,768,1,0,UA.win],["desk",1920,1080,1,0,UA.mac],["2k",2560,1440,1,0,UA.linux],["tv720",1280,720,1,0,UA.tv],["tv4k",3840,2160,1,0,UA.tv],["tv8k",7680,4320,1,0,UA.tv]];
// Ajustes que se prueban uno a uno sobre la configuración por defecto (compacta + lista, tema claro, español, letra 100 %)
const VAR={base:{},oscuro:{scheme:"dark"},contraste:{ls:{acracb_hc:"1"}},rojo:{ls:{acracb_red:"1"},scheme:"dark"},completa:{ls:{acracb_view:"full"}},
 tarjetas:{ls:{acracb_list:"0"}},completaTarjetas:{ls:{acracb_view:"full",acracb_list:"0"}},ingles:{lang:"en"},letra150:{zoom:1.5},letra200:{zoom:2}};
// Lo que se acepta a propósito: el país en las filas del clúster del móvil va solo con la bandera (el nombre está en el título)
const PERMITIDOS=[/^CLIP SPAN\.l-cty /];
function plan(modo){const P=[];const D=n=>DEV.find(d=>d[0]===n);
 if(modo==="completa"){for(const d of DEV)for(const z of [1,1.5,2])P.push([d,{zoom:z},"letra"+z*100]);
  for(const n of ["m360","m390","tabV","tabH","lap","desk"])for(const [k,v] of Object.entries(VAR))if(!/^base$|^letra/.test(k))P.push([D(n),v,k]);
  for(const n of ["m390","tabV","desk"])P.push([D(n),{lang:"en",zoom:1.5,scheme:"dark"},"ingles+oscuro+letra150"]);}
 else{for(const n of ["m360","m390","tabV","desk"])for(const k of ["base","letra150"])P.push([D(n),VAR[k],k]);
  for(const n of ["m390","tabV"])for(const k of ["oscuro","tarjetas","completa","ingles","letra200"])P.push([D(n),VAR[k],k]);
  P.push([D("desk"),VAR.ingles,"ingles"]);P.push([D("tv720"),VAR.letra150,"letra150"]);}
 return P}
(async()=>{const modo=process.argv[2]||"rapida";const b=await chromium.launch(require("./nav")());let P=plan(modo);if(process.env.SOLO){const f=process.env.SOLO.split(",");P=P.filter(([d,,e])=>f.some(x=>x===d[0]||x===d[0]+":"+e))}let malos=0;const rep=[];
 for(const [[nm,w,h,dpr,mob,ua],v,etq] of P){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:!!mob,hasTouch:!!mob,userAgent:ua,colorScheme:v.scheme||"light"});
  const ls=Object.assign({acracb_tour:"1",acracb_zoom:String(v.zoom||1)},v.ls||{});await c.addInitScript(ls=>{try{for(const k in ls)localStorage.setItem(k,ls[k])}catch(e){}},ls);
  const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));if(LOCAL)await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  let r=[];try{await p.goto(`${BASE}/${v.lang==="en"?"en":"index"}.html`,{timeout:60000});await p.waitForTimeout(4000);if(EXTRA)await p.addStyleTag({content:EXTRA});if(JSX){await p.evaluate(JSX);await p.evaluate(()=>{try{ACRACB_ezviz()}catch(e){}});await p.waitForTimeout(1500)}r=await p.evaluate(REV+"()")}catch(e){r=["FALLO DE LA PRUEBA: "+String(e.message).slice(0,160)]}
  r=r.map(x=>{const [pg,rest]=x.split(/: (.*)/s);const k=rest.split(" | ").filter(i=>!PERMITIDOS.some(re=>re.test(i)));return k.length?pg+": "+k.join(" | "):null}).filter(Boolean);
  const ok=!r.length&&!errs.length;if(!ok)malos++;const line=`${ok?"bien":"MAL "} ${nm} ${w}×${h} · ${etq}${r.length?"\n    "+r.join("\n    "):""}${errs.length?"\n    ERROR JS: "+errs.slice(0,3).join(" ; "):""}`;rep.push(line);console.log(line);await c.close()}
 await b.close();const fin=`\nChrome (${modo}): ${P.length-malos} de ${P.length} combinaciones sin problemas.`;console.log(fin);fs.writeFileSync(`/tmp/matriz_${LOCAL?"":"web_"}${modo}.txt`,rep.join("\n")+fin);process.exit(malos?1:0)})();
