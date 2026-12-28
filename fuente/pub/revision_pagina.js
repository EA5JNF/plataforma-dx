// Revisión de una página ya cargada (2.11.313). Se ejecuta DENTRO del navegador; la usan matriz.js (motor de Chrome, con
// Playwright) y matriz_webkit.py (motor de Safari, con Selenium y WebKit). Recorre todas las páginas y pestañas y devuelve
// una lista de problemas: «PAGE+n» la página se sale de ancho, «OUT» un elemento se sale por la derecha, «CLIP» texto
// recortado sin aviso, «ELL» texto cortado con «…», «SOLAPE» dos textos que se pisan. Ignora lo que no se ve.
// Uso: el texto de este archivo es una función async; se llama con eval(texto)() y devuelve un array de cadenas.
(async function(){
const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const wait=ms=>new Promise(r=>setTimeout(r,ms));
const scrollAnc=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.overflowX!=="visible"||a.classList.contains("hscr"))return true}return false};
const inClosed=e=>!!e.closest("details:not([open]) > :not(summary)");
const nm=e=>e.tagName+"."+String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).split(" ")[0]+(e.id?"#"+e.id:"");
/* textos que se pisan: se mide cada línea de texto en pantalla, recortada por las cajas con desbordamiento oculto */
function solapes(root){const vw=innerWidth;
  const vis=e=>{for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a);
    if(s.display==="none"||s.visibility==="hidden"||s.visibility==="collapse"||+s.opacity===0)return false;if(a.hidden)return false}return !inClosed(e)};
  const fixedAnc=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement){const p=getComputedStyle(a).position;if(p==="fixed"||p==="sticky")return true}return false};
  const clipOf=e=>{const r={l:-1e9,t:-1e9,r:1e9,b:1e9};for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a);const q=a.getBoundingClientRect();
    if(q.width<=1&&q.height<=1)return null;/* solo para lectores de pantalla */
    if(s.overflowX!=="visible"||s.overflowY!=="visible"){if(s.overflowX!=="visible"){r.l=Math.max(r.l,q.left);r.r=Math.min(r.r,q.right)}if(s.overflowY!=="visible"){r.t=Math.max(r.t,q.top);r.b=Math.min(r.b,q.bottom)}}}return r};
  const B=[];const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){const t=n.textContent;if(!t||!t.trim())continue;const e=n.parentElement;if(!e||e.closest("script,style,noscript,svg,canvas,textarea,select,option,[aria-hidden=true],.leaflet-container"))continue;
    if(!vis(e))continue;const c=clipOf(e);if(!c)continue;const fx=fixedAnc(e);const rg=document.createRange();rg.selectNodeContents(n);
    for(const q of rg.getClientRects()){const l=Math.max(q.left,c.l),tp=Math.max(q.top,c.t),r=Math.min(q.right,c.r),b=Math.min(q.bottom,c.b);
      if(r-l<3||b-tp<3||r<0||l>vw)continue;
      /* la caja de la letra puede ser más alta que su línea (interlineado apretado) sin que se vea: se mide con el interlineado real */
      const cs=getComputedStyle(e),fs=parseFloat(cs.fontSize)||16,lh=cs.lineHeight==="normal"?fs*1.15:(parseFloat(cs.lineHeight)||fs*1.15);
      const sh=Math.max(Math.min(3,(b-tp)*.2),((b-tp)-lh)/2+1.5),sw=Math.min(2,(r-l)*.1);
      B.push({l:l+sw,t:tp+sh,r:r-sw,b:b-sh,e,x:t.trim().slice(0,28),fx})}}
  const G=64,grid=new Map(),out=[],seen=new Set();
  B.forEach((x,i)=>{const ks=[];for(let gx=Math.floor(x.l/G);gx<=Math.floor(x.r/G);gx++)for(let gy=Math.floor(x.t/G);gy<=Math.floor(x.b/G);gy++)ks.push(gx+","+gy);
    const cand=new Set();for(const k of ks){const L=grid.get(k);if(L)L.forEach(j=>cand.add(j))}
    for(const j of cand){const y=B[j];if(y.e===x.e||x.fx!==y.fx)continue;const iw=Math.min(x.r,y.r)-Math.max(x.l,y.l),ih=Math.min(x.b,y.b)-Math.max(x.t,y.t);if(iw<=1||ih<=1)continue;
      const a=iw*ih,ma=Math.min((x.r-x.l)*(x.b-x.t),(y.r-y.l)*(y.b-y.t));if(a<Math.max(12,ma*.15))continue;
      const k=[nm(x.e)+x.x,nm(y.e)+y.x].sort().join("|");if(seen.has(k))continue;seen.add(k);out.push("SOLAPE «"+x.x+"» ("+nm(x.e)+") / «"+y.x+"» ("+nm(y.e)+")")}
    for(const k of ks){const L=grid.get(k);if(L)L.push(i);else grid.set(k,[i])}});
  /* 2.12.4: botones repetidos en un mismo índice o grupo de pestañas (p. ej. «Ahora» dos veces) */
  root.querySelectorAll("nav,[role=group],[role=tablist],.seg,.ptabs,.eznav").forEach(g=>{const t=[...g.querySelectorAll(":scope>button,:scope>a")].filter(b=>b.offsetParent!==null||b.getClientRects().length).map(b=>b.textContent.replace(/\s+/g," ").trim()).filter(Boolean);
    const d=t.filter((x,i)=>t.indexOf(x)!==i);if(d.length)out.push("REPETIDO «"+[...new Set(d)].join("», «")+"» ("+nm(g)+")")});
  return out}
/* filas de prueba «difíciles» (muchas etiquetas, comentario largo, varios publicadores): se añaden al principio de cada lista
   de estaciones de la pestaña, hechas con la misma función que las filas reales, para que la prueba no dependa de los datos del día */
const FX=[["OE100OEVSV","7.1205",7,"65",18,"M0PPF",['<span class="xtag xr">Indicativo especial</span>']], /* casos reales que se escapaban (2.11.317) */["EA5ZZT","144.3005",13,"40",2,"KR4OKX",['<span class="nwb">NUEVO</span>','<span class="nsb">en 2 clústeres</span>','<span class="xtag">POTA US-12345</span>','<span class="tag qslt">LoTW</span>','<span class="l-ct">59 IN ASHEBORO NC, thanks for the QSO and 73 from the park</span>']],
 ["VK9ZZX","21.074",15,"77",4,"I3LTT +1",['<span class="nwb">NUEVO</span>','<span class="l-ct">5/9 73</span>']],
 ["KH6ZZZ","7.148",7,"3",9,"VE2YOW +2",['<span class="tag qslt">LoTW</span>','<span class="xtag">POTA US-1111</span>','<span class="xtag">WWFF KFF-0001</span>','<span class="l-ct">2 parks 3 ops</span>']]];
function fixtures(sec){sec.querySelectorAll("table.btab .note").forEach((n,i)=>{if(i<3&&!n.querySelector(".agr"))n.insertAdjacentHTML("beforeend",' · <span class="agr ok zzfx">oída 21.150 10:32, 18.110 10:35</span>')}); /* balizas oídas (2.11.318) */if(!window.ACRACB_card)return;const seen=new Set();sec.querySelectorAll(".sc.scl").forEach(r=>{const c=r.parentElement;if(!c||seen.has(c)||c.querySelector(":scope>.zzfx"))return;seen.add(c);
  const h=FX.map(([call,f,band,p,a,by,tags])=>{try{return ACRACB_card({call,f,band,mode:"SSB",p,a,by,tags,t:null,geo:null,oh:{t:"",b:band,call,mode:"SSB"}})}catch(e){return ""}}).join("");
  const t=document.createElement("template");t.innerHTML=h;[...t.content.children].forEach(x=>x.classList.add("zzfx"));const first=c.querySelector(":scope>.sc.scl");c.insertBefore(t.content,first)})}
const out=[];let hdone=false;const pages=[...document.querySelectorAll("section.page[data-pg]")].map(s=>s.dataset.pg);
for(const pg of pages){try{go(pg)}catch(e){}await raf();const sec=document.querySelector(`section.page[data-pg="${pg}"]`);if(!sec)continue;
  const tabs=[...sec.querySelectorAll("details.fold[data-tab]")].map(d=>d.id);
  for(const t of (tabs.length?tabs:[null])){if(t){try{selTab(pg,t,true)}catch(e){}const d=document.getElementById(t);if(d)d.open=true}await raf();await wait(60);
    (t?document.getElementById(t):sec).querySelectorAll("details:not([open])").forEach(d=>{if(!d.closest("#srf"))d.open=true});fixtures(t?document.getElementById(t):sec);await raf();await wait(40);
    const de=document.documentElement,W=de.clientWidth;const iss=[];if(de.scrollWidth>W+1)iss.push("PAGE+"+(de.scrollWidth-W));
    const vis=[...document.querySelectorAll("header *, .nav *, section.page:not([hidden]) *")].filter(e=>e.offsetParent!==null&&!e.closest("svg"));
    for(const e of vis){const r=e.getBoundingClientRect();if(r.width&&r.right>W+1&&!scrollAnc(e)){iss.push("OUT "+nm(e)+" +"+Math.round(r.right-W));if(iss.length>6)break}}
    for(const e of vis){if(!e.childNodes.length||inClosed(e))continue;if(e.clientWidth<=1&&e.clientHeight<=1)continue;const s=getComputedStyle(e);
      if((s.overflowX==="hidden"||s.overflow==="hidden")&&s.textOverflow!=="ellipsis"&&e.scrollWidth>e.clientWidth+2&&!e.classList.contains("hscr")&&e.tagName!=="DETAILS"&&!e.querySelector("svg,canvas")){
        const tx=[...e.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join("").trim();if(tx)iss.push("CLIP "+nm(e)+" «"+tx.slice(0,30)+"»")}}
    for(const e of vis){if(inClosed(e))continue;const s=getComputedStyle(e);if(s.textOverflow==="ellipsis"&&e.scrollWidth>e.clientWidth+2){const tx=(e.textContent||"").trim();if(tx)iss.push("ELL "+nm(e)+" «"+tx.slice(0,30)+"»")}}
    /* 2.18.7: «DESBORDA»: texto que se sale de su caja visible (fondo o borde) sin estar recortado; con letra grande era lo que fallaba
       (p. ej. «Próximas horas»: la cifra se salía de su etiqueta y pisaba la siguiente) */
    {const boxed=e=>{const s=getComputedStyle(e);return (s.backgroundColor&&s.backgroundColor!=="rgba(0, 0, 0, 0)"&&s.backgroundColor!=="transparent")||parseFloat(s.borderLeftWidth)>0||parseFloat(s.borderRightWidth)>0};
     const tw=document.createTreeWalker(sec,NodeFilter.SHOW_TEXT);let tn,nd=0;const seenB=new Set();
     while((tn=tw.nextNode())&&nd<6){if(!tn.textContent.trim())continue;const pe=tn.parentElement;if(!pe||pe.offsetParent===null||inClosed(pe)||pe.closest("svg,select,option,textarea,.leaflet-container,[aria-hidden=true]"))continue;
      let bx=null;for(let a=pe;a&&a!==sec;a=a.parentElement){const cs=getComputedStyle(a);if(cs.overflowX!=="visible"||a.classList.contains("hscr")){bx=null;break}if(cs.display==="inline"){continue}if(boxed(a)){bx=a;break}}
      if(!bx||seenB.has(bx))continue;const br=bx.getBoundingClientRect();if(br.width<8)continue;const rg=document.createRange();rg.selectNodeContents(tn);
      for(const q of rg.getClientRects()){if(q.width<2)continue;if(q.right>br.right+2||q.left<br.left-2){seenB.add(bx);nd++;iss.push("DESBORDA "+nm(bx)+" «"+tn.textContent.trim().slice(0,24)+"» +"+Math.round(Math.max(q.right-br.right,br.left-q.left)));break}}}}
    iss.push(...solapes(sec));if(!hdone){hdone=true;const hd=document.querySelector("header");if(hd)iss.push(...solapes(hd))}
    if(iss.length)out.push(pg+(t?"/"+t:"")+": "+[...new Set(iss)].slice(0,8).join(" | "))}}
return out})
