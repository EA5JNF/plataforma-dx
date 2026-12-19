// Matriz de pruebas visuales (2.11.315), motor de Firefox (Gecko): Firefox, Zen, LibreWolf, Tor Browser y Firefox de Android.
// Usa el Firefox normal (sin parchear) controlado con puppeteer-core por WebDriver BiDi, sin geckodriver.
// Uso:  node matriz_firefox.js rapida|completa      (Firefox en $FIREFOX o /opt/firefox/firefox)
// Ejecuta la misma revisión que matriz.js y matriz_webkit.py (revision_pagina.js) en todas las páginas y pestañas.
// Si no hay Firefox en el equipo, avisa y sale sin error (no impide publicar desde un equipo sin él).
const fs=require("fs");const path=require("path");
const FF=process.env.FIREFOX||"/opt/firefox/firefox";
if(!fs.existsSync(FF)){console.log("Firefox no está instalado en este equipo: se omite la prueba con el motor de Firefox.");process.exit(0)}
let pup;try{pup=require("puppeteer-core")}catch(e){console.log("Falta puppeteer-core (npm i puppeteer-core): se omite la prueba con el motor de Firefox.");process.exit(0)}
const BASE=(process.env.BASE||"http://localhost:8768").replace(/\/$/,"");/* ver matriz.js */
const REV=fs.readFileSync(path.join(__dirname,"revision_pagina.js"),"utf8");
const UA={android:"Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0",tab:"Mozilla/5.0 (Android 14; Tablet; rv:133.0) Gecko/133.0 Firefox/133.0"};
// nombre, ancho, alto, densidad, agente (solo en móvil y tableta; en escritorio, el de este Firefox)
const DEV=[["m360",360,740,2,UA.android],["m390",390,844,3,UA.android],["tabV",820,1180,2,UA.tab],["tabH",1180,820,2,UA.tab],
 ["lap",1366,768,1,null],["desk",1920,1080,1,null],["2k",2560,1440,1,null],["tv720",1280,720,1,null]];
const VAR={base:{},oscuro:{dark:1},contraste:{ls:{acracb_hc:"1"}},rojo:{ls:{acracb_red:"1"},dark:1},completa:{ls:{acracb_view:"full"}},
 tarjetas:{ls:{acracb_list:"0"}},ingles:{lang:"en"},letra150:{zoom:1.5},letra200:{zoom:2}};
const PERMITIDOS=[/^CLIP SPAN\.l-cty /];/* el país en las filas del clúster del móvil va solo con la bandera (el nombre, escrito debajo) */
function plan(modo){const P=[];const D=n=>DEV.find(d=>d[0]===n);
 if(modo==="completa"){for(const d of DEV)for(const k of ["base","letra150","letra200"])P.push([d,VAR[k],k]);
  for(const n of ["m390","tabV","lap","desk"])for(const k of ["oscuro","contraste","rojo","completa","tarjetas","ingles"])P.push([D(n),VAR[k],k])}
 else{for(const n of ["m390","tabV","lap","desk"])P.push([D(n),VAR.base,"base"]);P.push([D("desk"),VAR.letra150,"letra150"]);P.push([D("m390"),VAR.letra150,"letra150"]);P.push([D("desk"),VAR.oscuro,"oscuro"])}
 if(process.env.SOLO){const f=process.env.SOLO.split(",");return P.filter(([d,,e])=>f.some(x=>x===d[0]||x===d[0]+":"+e))}return P}
(async()=>{const modo=process.argv[2]||"rapida";const P=plan(modo);let malos=0;const rep=[];
 for(const [[nm,w,h,dpr,ua],v,etq] of P){let r=[],errs=[];let b;
  try{b=await pup.launch({browser:"firefox",executablePath:FF,headless:true,args:[`--width=${w}`,`--height=${h}`]});const p=await b.newPage();
   await p.setViewport({width:w,height:h,deviceScaleFactor:dpr});if(ua)await p.setUserAgent(ua).catch(()=>{});
   /* solo cuentan los errores de código: los avisos de red de Firefox (fuente bloqueada o caída) no son fallos de la página */
   const RED=/origen cruzado|Cross-Origin|CORS|NetworkError|Failed to fetch|NS_ERROR|NS_BINDING|Load failed|ERR_|net::|fetch|Solicitud .* bloqueada/i;
   p.on("pageerror",e=>{const m=String(e.message||e);if(!RED.test(m))errs.push(m.slice(0,140))});
   const ls=Object.assign({acracb_tour:"1",acracb_zoom:String(v.zoom||1)},v.ls||{});
   await p.evaluateOnNewDocument((ls,dark)=>{try{for(const k in ls)localStorage.setItem(k,ls[k]);
     if(dark)localStorage.setItem("acracb_thman",JSON.stringify({t:"dark",dev:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}))}catch(e){}},ls,!!v.dark);
   await p.goto(`${BASE}/${v.lang==="en"?"en":"index"}.html`,{waitUntil:"load",timeout:60000});await new Promise(r=>setTimeout(r,4000));
   r=await p.evaluate(REV+"()")}catch(e){r=["FALLO DE LA PRUEBA: "+String(e.message).slice(0,160)]}finally{if(b)await b.close().catch(()=>{})}
  r=r.map(x=>{const i=x.indexOf(": ");if(i<0)return x;const k=x.slice(i+2).split(" | ").filter(s=>!PERMITIDOS.some(re=>re.test(s)));return k.length?x.slice(0,i)+": "+k.join(" | "):null}).filter(Boolean);
  const ok=!r.length&&!errs.length;if(!ok)malos++;const line=`${ok?"bien":"MAL "} ${nm} ${w}×${h} · ${etq}${r.length?"\n    "+r.join("\n    "):""}${errs.length?"\n    ERROR JS: "+errs.slice(0,3).join(" ; "):""}`;rep.push(line);console.log(line)}
 const fin=`\nFirefox (${modo}): ${P.length-malos} de ${P.length} combinaciones sin problemas.`;console.log(fin);fs.writeFileSync(`/tmp/matriz_firefox_${modo}.txt`,rep.join("\n")+fin);process.exit(malos?1:0)})();
