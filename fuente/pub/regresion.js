// Pruebas de regresión de fallos ya arreglados (2.11.244–2.11.251). Sin internet: todo sale de localhost.
// Uso: python3 gzs.py web/out 8768 &   y luego   cd pub && node regresion.js
// Sale con código 1 si algo falla.
const {chromium}=require("playwright");
(async()=>{const b=await chromium.launch(require("./nav")());const fallos=[],ok=[];
  const chk=(n,c,d)=>{(c?ok:fallos).push(n+(c?"":"  →  "+JSON.stringify(d)))};
  const abre=async(lang,o={})=>{const c=await b.newContext(Object.assign({viewport:{width:1366,height:900}},o.ctx||{}));
    await c.addInitScript(ls=>{try{localStorage.setItem("acracb_tour","1");for(const k in ls)localStorage.setItem(k,ls[k])}catch(e){}},o.ls||{});
    const p=await c.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
    if(o.dark!=null)await p.emulateMedia({colorScheme:o.dark?"dark":"light"});
    await p.goto(`http://localhost:8768/${lang}.html`);await p.waitForTimeout(3500);return {c,p,errs}};
  for(const lang of ["index","en"]){
    // 1) sin errores al abrir
    {const {c,p,errs}=await abre(lang);chk(lang+": sin errores al abrir",!errs.length,errs);
      // 2) aviso rojo: sale con datos viejos y se quita en cuanto llegan datos nuevos (2.11.249)
      const r=await p.evaluate(async()=>{const W=t=>new Promise(z=>setTimeout(z,t));const n=JSON.parse(JSON.stringify(L));n.spotsUTC=new Date(Date.now()-45*6e4).toISOString();n.updatedUTC=new Date().toISOString();n.upd=Object.assign({},n.upd||{},{ok:5,tot:5});applyLive(n);await W(800);const a=!!document.getElementById("stalebn");
        const m=JSON.parse(JSON.stringify(L));m.spotsUTC=new Date().toISOString();m.updatedUTC=new Date(Date.now()+1000).toISOString();applyLive(m);await W(800);return [a,!!document.getElementById("stalebn")]});
      chk(lang+": aviso rojo aparece y se quita al llegar datos nuevos",r[0]&&!r[1],r);
      // 3) distintivos de diplomas españoles (2.11.244)
      const t=await p.evaluate(()=>window.ACRACB_earefList("DCE: CA-111 WCA: EA-000111 DMVE: MVA-0356 DME: 03014 POTA EA-0123","EA5RKB").map(x=>x.p+" "+x.r+(x.pv?" "+x.pv:"")));
      chk(lang+": referencias de diplomas",JSON.stringify(t)===JSON.stringify(["DCE CA-111 Alicante","WCA EA-000111","DMVE MVA-0356 Alicante","DME 03014 Alicante"]),t);
      // 4) verticales Diamond en «2 m · 70 cm» con su ganancia (2.11.250)
      const d=await p.evaluate(()=>{const v=document.getElementById("vant");const n=v.querySelectorAll("optgroup[data-dia] option").length;v.value="v.x510";const g=[vhfEIRPgain(11),vhfEIRPgain(12)];return [n,g]});
      chk(lang+": verticales Diamond",d[0]===12,d);
      await c.close()}
    // 4b) «Mis spots» vuelve detrás de «Anunciar spot» si la búsqueda se redibuja en otro orden (2.11.252)
    {const {c,p}=await abre(lang,{ctx:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}});await p.evaluate(()=>go("dx"));await p.waitForTimeout(1500);
      const r=await p.evaluate(async()=>{const r=document.querySelector("#srch .srrow"),o=document.getElementById("spopen"),m=document.getElementById("spmy");if(!o||!m)return "sin botones";r.appendChild(m);r.appendChild(o);await new Promise(z=>setTimeout(z,4600));
        const a=document.getElementById("spopen").getBoundingClientRect(),b=document.getElementById("spmy").getBoundingClientRect();return document.getElementById("spopen").nextElementSibling===document.getElementById("spmy")&&Math.abs(a.top-b.top)<4});
      chk(lang+": «Mis spots» junto a «Anunciar spot» en el móvil",r===true,r);await c.close()}
    // 4c) un solo bloque «Tus ajustes en otros aparatos» con código y archivo (2.11.253)
    {const {c,p}=await abre(lang);const r=await p.evaluate(()=>{const w=document.getElementById("syncw");return !!w&&!!w.querySelector("#ajexp")&&!!w.querySelector("#ajimp")&&!document.querySelector("#ajf #ajexp")});
      chk(lang+": un solo bloque de ajustes en otros aparatos",r===true,r);await c.close()}
    // 4d) sin elegir nada: vista compacta y en lista (2.11.255); quien eligió tarjetas, tarjetas
    {const {c,p}=await abre(lang);const r=await p.evaluate(()=>[document.documentElement.classList.contains("vc"),document.documentElement.classList.contains("vl")]);chk(lang+": compacta y lista por defecto",r[0]&&r[1],r);await c.close()}
    {const {c,p}=await abre(lang,{ls:{acracb_view:"full",acracb_list:""}});const r=await p.evaluate(()=>[document.documentElement.classList.contains("vc"),document.documentElement.classList.contains("vl")]);chk(lang+": se respeta completa y tarjetas si se eligió",!r[0]&&!r[1],r);await c.close()}
    // 4e) la costa de Alicante, Valencia y Baleares es Europa (2.11.255)
    {const {c,p}=await abre(lang);const r=await p.evaluate(()=>[ACRACB_cont([-0.49,38.35]),ACRACB_cont([2.65,39.57]),ACRACB_cont([3.06,36.75])]);chk(lang+": continente de Alicante, Palma y Argel",r.join()==="EU,EU,AF",r);await c.close()}
    // 5) con «Varias antenas» guardado, el panel de la estación no se abre solo (2.11.250)
    {const {c,p}=await abre(lang,{ls:{c_antsel:"mix",acracb_antmix:"vq",acracb_vant:"none"}});const r=await p.evaluate(()=>[document.getElementById("antsel").value,document.getElementById("stpanel").hidden]);
      chk(lang+": panel de la estación cerrado al abrir con varias antenas",r[1]===true,r);await c.close()}
    // 6) el tema sigue al del aparato aunque llegue un cambio a mano copiado de otro aparato (2.11.248)
    {const {c,p}=await abre(lang,{dark:true,ls:{acracb_theme_manual:JSON.stringify({t:"light",dev:"dark"})}});
      chk(lang+": tema oscuro del aparato",(await p.evaluate(()=>document.documentElement.getAttribute("data-theme")))==="dark");await c.close()}
  }
  console.log(ok.map(x=>"bien   "+x).join("\n"));if(fallos.length)console.log(fallos.map(x=>"FALLA  "+x).join("\n"));
  await b.close();process.exit(fallos.length?1:0)})();
