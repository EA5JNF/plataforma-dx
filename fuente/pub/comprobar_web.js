// Comprobación de la web PUBLICADA (2.11.317), con sus datos reales. La lanza publicar.sh después de subir.
// Uso:  node comprobar_web.js 2.11.317        (la versión que se acaba de publicar)
// 1) Espera (hasta 12 min) a que GitHub Pages sirva esa versión en version.json.
// 2) Abre la web en español y en inglés (móvil y ordenador) y comprueba: sin errores de JavaScript, la versión del pie es la nueva,
//    hay spots del clúster, los datos se actualizaron hace menos de 45 min y llegan los datos del Sol (SFI y Kp).
// Sale con código 1 y explica qué falla si algo no está bien.
const {chromium}=require("playwright");
const BASE=(process.env.BASE_WEB||"https://ea5jnf.github.io/plataforma-dx").replace(/\/$/,"");
const want=process.argv[2];if(!want){console.log("Uso: node comprobar_web.js VERSIÓN");process.exit(2)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{let v="",t0=Date.now();
 while(Date.now()-t0<12*60e3){try{v=JSON.parse(require("child_process").execSync(`curl -s --max-time 20 "${BASE}/version.json?t=${Date.now()}"`,{encoding:"utf8"})).v}catch(e){v="?"}if(v===want)break;await sleep(20000)}
 if(v!==want){console.log(`AVISO: tras 12 min GitHub Pages sigue sirviendo la versión ${v}, no la ${want}. Vuelve a comprobarlo más tarde con: node comprobar_web.js ${want}`);process.exit(1)}
 console.log(`GitHub Pages ya sirve la ${want} (${Math.round((Date.now()-t0)/1000)} s).`);
 const b=await chromium.launch(require("./nav")());const fallos=[];
 for(const [nm,w,h,mob,lang] of [["móvil",390,844,1,"index"],["ordenador",1366,900,0,"index"],["móvil EN",390,844,1,"en"]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:!!mob,hasTouch:!!mob});await c.addInitScript(()=>{try{localStorage.setItem("acracb_tour","1")}catch(e){}});
  const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message.slice(0,140)));
  try{await p.goto(`${BASE}/${lang}.html?t=${Date.now()}`,{timeout:60000});await p.waitForTimeout(15000);
   const r=await p.evaluate(want=>{const out=[];let D=null;try{D=(typeof L!=="undefined")?L:null}catch(e){}/* L: los datos de la plataforma (variable global de la página) */
    const pie=document.body.innerText.includes(want);if(!pie)out.push("el pie no muestra la versión "+want);
    /* 2.13.13: calendario de concursos: cada concurso, en los próximos 6 años, cae en sábado y en su mes; los de «fin de semana
       completo» tienen también el domingo en ese mes; ninguno se queda sin fecha. Así un error como el del UBA DX salta solo */
    try{const cy=new Date().getUTCFullYear();const bad=[];for(const c of CAL)for(let y=cy;y<cy+6;y++){const s=calDate(y,c[2],c[3],c[8]);
      if(!s){bad.push(c[0]+" "+y+": sin fecha");continue}if(s.getUTCDay()!==6||s.getUTCMonth()!==c[2]-1)bad.push(c[0]+" "+y+": "+s.toISOString().slice(0,10)+" no es sábado del mes "+c[2]);
      else if(c[8]!=="s"&&new Date(+s+864e5).getUTCMonth()!==c[2]-1)bad.push(c[0]+" "+y+": el domingo cae fuera del mes");
      if(c[5]!==2&&!/\d{1,2}:\d{2}.*(dom|sun|sáb|sat)/i.test(String(c[4])))bad.push(c[0]+": horario sin día de fin ("+c[4]+")")}
      if(bad.length)out.push("calendario de concursos: "+[...new Set(bad)].slice(0,4).join(" · "))}catch(e){out.push("no se pudo revisar el calendario de concursos: "+e.message)}
    if(!D)return out.concat("no hay datos cargados");
    const n=(D.spots||[]).length;if(!n)out.push("el clúster no tiene spots");
    const age=D.updatedUTC?(Date.now()-Date.parse(D.updatedUTC))/60000:1e9;if(age>45)out.push("los datos tienen "+Math.round(age)+" min (más de 45)");
    if(!(parseFloat(D.sfi)>0))out.push("no llega el flujo solar (SFI)");if(D.kp===undefined||D.kp===null||D.kp==="")out.push("no llega el Kp");
    return out.concat([`ok: ${n} spots, datos de hace ${Math.round(age)} min, SFI ${D.sfi}, Kp ${D.kp}`])},want);
   const ok=r.filter(x=>!x.startsWith("ok:"));if(errs.length)ok.push("errores de JavaScript: "+errs.slice(0,3).join(" ; "));
   console.log(`${ok.length?"MAL ":"bien"} ${nm}: ${ok.length?ok.join(" · "):r.find(x=>x.startsWith("ok:")).slice(4)}`);if(ok.length)fallos.push(nm)}
  catch(e){console.log(`MAL  ${nm}: no carga (${String(e.message).slice(0,120)})`);fallos.push(nm)}await c.close()}
 await b.close();if(fallos.length){console.log("AVISO: la web publicada tiene problemas en: "+fallos.join(", "));process.exit(1)}console.log("La web publicada está bien.")})();
