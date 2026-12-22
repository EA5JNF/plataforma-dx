const {chromium}=require("playwright");
const ES=/\b(de la|del|los|las|para|con|sin|ahora|hoy|también|según|más|está|están|banda|bandas|previsión|señal|rumbo|estación|estaciones|desplieg|pulsa|toca|abre|ver todos|ningún|ninguna|aquí|hacia|cerca|lejos|manchas|mañana|noche|día)\b/i;
(async()=>{const b=await chromium.launch(require("./nav")());const out={};
for(const [lang,w,h] of [["en.html",1400,900],["index.html",390,844],["en.html",390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:w<500,hasTouch:w<500});const errs=[];p.on("pageerror",e=>errs.push(String(e).slice(0,160)));p.on("console",m=>{if(m.type()==="error"&&!/Failed to load resource|net::|403|ERR_/.test(m.text()))errs.push("console: "+m.text().slice(0,160))});
 await p.goto("http://127.0.0.1:8768/"+lang);await p.waitForTimeout(15000);
 const pages=await p.evaluate(()=>[...document.querySelectorAll("[data-pg]")].map(x=>x.dataset.pg).filter((v,i,a)=>a.indexOf(v)===i));
 const res=[];
 for(const pg of pages){await p.evaluate(pg=>go(pg),pg);await p.waitForTimeout(1500);
  const tabs=await p.evaluate(()=>{const pg=document.querySelector(".page.on");return [...pg.querySelectorAll("details.card[id^=f_],section[id^=f_],[id^=f_]")].map(x=>x.id).filter((v,i,a)=>v&&a.indexOf(v)===i)});
  for(const t of tabs){try{await p.evaluate(([pg,t])=>{try{selTab(pg,t,true)}catch(e){};const d=document.getElementById(t);if(d&&d.tagName==="DETAILS")d.open=true},[pg,t]);await p.waitForTimeout(700)}catch(e){}}
  const r=await p.evaluate(([isEn,esSrc])=>{const ES=new RegExp(esSrc,"i");const pg=document.querySelector(".page.on");const bad=[],emp=[],ovf=[];
    const walker=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode())){const t=n.textContent.trim();if(t.length<4)continue;const el=n.parentElement;if(!el||!el.getClientRects().length||el.closest("script,style,.cs,code,.l-cmt,.ldv,.cmt"))continue;
      if(isEn&&ES.test(t)&&!/[A-Z0-9]{3,}/.test(t.slice(0,6)))bad.push(t.slice(0,80))}
    for(const x of pg.querySelectorAll("button,a")){if(!x.getClientRects().length)continue;if(!(x.textContent.trim()||x.getAttribute("aria-label")||x.title))emp.push((x.className||x.tagName).toString().slice(0,30))}
    for(const x of pg.querySelectorAll("*")){const r=x.getBoundingClientRect();if(r.width>0&&r.right>innerWidth+2&&getComputedStyle(x).position!=="fixed"&&!x.closest(".hscroll,[style*=overflow],table,.tbl,canvas,svg,pre"))ovf.push((x.id||x.className||x.tagName).toString().slice(0,30))}
    return {pg:pg.dataset.pg,bad:[...new Set(bad)].slice(0,8),emp:[...new Set(emp)].slice(0,5),ovf:[...new Set(ovf)].slice(0,5)}},[lang.startsWith("en"),ES.source]);
  res.push(r)}
 console.log("=== "+lang+" "+w+"px · errores JS:",JSON.stringify([...new Set(errs)].slice(0,8)));
 for(const r of res)if(r.bad.length||r.emp.length||r.ovf.length)console.log(JSON.stringify(r));
 await p.close()}
await b.close()})();
