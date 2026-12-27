/* Prueba de los botones del examen (Practicar, Simulacro, Mis resultados y «Practicar este tema»), pulsando como en un móvil. Uso: node prueba_examen.js */
const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch(require("./nav")());
for(const stored of [null,'"est"','"sim"']){const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("dialog",d=>d.accept());
await p.addInitScript(s=>{try{localStorage.setItem("acracb_tour","1");if(s)localStorage.setItem("acracb_extab",s)}catch(_){}},stored);await p.goto("http://127.0.0.1:8768/index.html");await p.waitForTimeout(12000);
await p.evaluate(()=>{go("aprende");selTab("aprende","f_exa",true)});await p.waitForTimeout(300);
const log=[];const tap=async sel=>{const el=await p.$(sel);if(!el){log.push("falta "+sel);return}await el.scrollIntoViewIfNeeded();await el.tap();await p.waitForTimeout(300)};
const on=async()=>p.evaluate(()=>{const b=document.querySelector('#exabox [data-extab][aria-pressed="true"]');return b?b.dataset.extab:"?"});
await tap('#exabox [data-extab="sim"]');log.push("sim:"+await on());
await tap('#exabox [data-exmodel],#exabox [data-exstart],#exabox .exgo1');log.push("start");
await tap('#exabox [data-extab="pra"]');log.push("pra:"+await on());
await tap('#exabox [data-exprgo]');log.push("q:"+await p.evaluate(()=>!!document.querySelector("#exabox [data-exopt]")));
await tap('#exabox [data-exopt]');log.push("resp:"+await p.evaluate(()=>!!document.querySelector("#exabox .exexp,#exabox .exok,#exabox .exko")||document.querySelector("#exabox").textContent.length));
await tap('#exabox [data-extab="res"]');log.push("res:"+await on());
await tap('#exabox [data-extab="pra"]');log.push("pra:"+await on());
await p.evaluate(()=>selTab("aprende","f_tem",true));await p.evaluate(()=>{const d=document.querySelector("#tembox details.exi");d.open=true});await tap('#tembox [data-expr]');log.push("desde temario:"+await on()+" visible:"+await p.evaluate(()=>!!document.getElementById("f_exa").offsetParent));
console.log(stored,log.join(" | "),"ERR:",errs.join(";"));await p.close()}await b.close()})().catch(e=>console.log("ERR",e.message));
