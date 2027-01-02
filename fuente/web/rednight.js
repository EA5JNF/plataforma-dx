/* 2.11.122: modo noche rojo como TEMA, no como filtro.
   Antes: una capa encima con backdrop-filter, que obliga a recalcular toda la pantalla en cada fotograma al desplazar.
   Ahora: al activarlo se convierte UNA vez cada color de las hojas de estilo a rojo según su luminosidad (como cambiar de
   tema claro a oscuro), y los colores que pone el código (bandas, mapa, insignias) se convierten solo cuando se dibujan.
   Las imágenes (banderas, mapas del Sol) llevan un filtro propio, que el navegador calcula una vez y no al desplazar.
   El tema claro se invierte (lo claro pasa a oscuro), para que el fondo sea siempre negro.
   Al quitarlo, todo vuelve exactamente a su color original. */
(function(){
const H=document.documentElement;
/* --- colores --- */
const cv=document.createElement("canvas").getContext("2d");
const MEMO=new Map();
function parse(c){try{cv.fillStyle="#000";cv.fillStyle=c;const v=cv.fillStyle;if(v[0]==="#")return [parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16),1];
  const m=v.match(/rgba?\(([^)]+)\)/);if(m){const p=m[1].split(",").map(Number);return [p[0],p[1],p[2],p[3]==null?1:p[3]]}}catch(_){}return null}
function toRed(c,inv){const k=(inv?"i":"d")+c;if(MEMO.has(k))return MEMO.get(k);let out=c;const p=parse(c);
  if(p){let L=(0.2126*p[0]+0.7152*p[1]+0.0722*p[2])/255;
    /* en el tema oscuro, un color vivo (azul o morado de una banda) tiene poca luminosidad y se apagaría: cuenta también
       su intensidad, para que lo que se veía brillante siga brillante */
    if(inv)L=1-L;else L=Math.max(L,0.8*Math.max(p[0],p[1],p[2])/255);const r=Math.round(255*Math.pow(L,0.9));out=p[3]<1?`rgba(${r},0,0,${+p[3].toFixed(3)})`:`rgb(${r},0,0)`}
  MEMO.set(k,out);return out}
const NAMED="white|black|red|green|blue|yellow|orange|gray|grey|silver|gold|navy|teal|lime|cyan|magenta|purple|pink|brown|maroon|olive|aqua|fuchsia|crimson|tomato|coral|salmon|khaki|violet|indigo|lightgray|lightgrey|darkgray|darkgrey|whitesmoke|gainsboro";
const TOK=new RegExp(`#[0-9a-fA-F]{3,8}\\b|rgba?\\([^()]*\\)|hsla?\\([^()]*\\)|\\b(?:${NAMED})\\b`,"g");
/* 2.11.139: cada texto de estilo se convierte una sola vez (muchos elementos comparten el mismo) */
const CMEMO=new Map();const conv=(v,inv)=>{const k=(inv?"i":"d")+v;let r=CMEMO.get(k);if(r===undefined){r=String(v).replace(TOK,m=>toRed(m,inv));if(CMEMO.size>20000)CMEMO.clear();CMEMO.set(k,r)}return r};
const hasCol=v=>{TOK.lastIndex=0;return TOK.test(v)};
const PROPS=/^(color|background|background-color|background-image|border|border-(top|right|bottom|left)(-color)?|border-color|outline|outline-color|box-shadow|text-shadow|fill|stroke|stop-color|flood-color|caret-color|text-decoration|text-decoration-color|column-rule-color|accent-color|-webkit-text-fill-color|-webkit-text-stroke-color)$/;
const inv=()=>H.getAttribute("data-theme")==="light";
/* --- hojas de estilo: una conversión por tema, guardada --- */
function splitSel(s){const out=[];let d=0,cur="";for(const ch of s){if(ch==="("||ch==="[")d++;else if(ch===")"||ch==="]")d--;if(ch===","&&d===0){out.push(cur);cur=""}else cur+=ch}out.push(cur);return out.map(x=>x.trim()).filter(Boolean)}
function selRed(sel){return splitSel(sel).map(x=>{if(/^:root\b/.test(x))return x.replace(/^:root/,"html.redn");if(/^html\b/.test(x))return x.replace(/^html/,"html.redn");return "html.redn "+x}).join(",")}
function rulesOf(list,iv,out){for(const r of list){try{
  /* cada regla convertida lleva una clase más que la original (html.redn): así gana a su original y conserva el orden
     entre reglas. Por eso también se copian las que usan variables (los valores ya son rojos por las variables) y se
     respeta la prioridad (!important) que tenía cada una. */
  if(r.type===1){let d="",lit=false;const st=r.style;for(let i=0;i<st.length;i++){const p=st[i],v=st.getPropertyValue(p);if(!v)continue;const cp=p.startsWith("--")||PROPS.test(p);if(!cp)continue;const hv=hasCol(v);if(!hv&&!/var\(/.test(v))continue;if(hv)lit=true;d+=`${p}:${hv?conv(v,iv):v}${st.getPropertyPriority(p)?" !important":""};`}if(!lit&&!/var\(/.test(d))d="";
    if(d&&!/redn/.test(r.selectorText))out.push(`${selRed(r.selectorText)}{${d}}`)}
  else if(r.type===4){const a=[];rulesOf(r.cssRules,iv,a);if(a.length)out.push(`@media ${r.media.mediaText}{${a.join("")}}`)}
  else if(r.type===12){const a=[];rulesOf(r.cssRules,iv,a);if(a.length)out.push(`@supports ${r.conditionText}{${a.join("")}}`)}
}catch(_){}}}
const CACHE={};
function sheet(){const iv=inv(),k=iv?"l":"d";if(!CACHE[k]){const out=[];for(const s of document.styleSheets){if(s.ownerNode&&s.ownerNode.id==="rednsty")continue;try{rulesOf(s.cssRules,iv,out)}catch(_){}}CACHE[k]=out.join("\n")}
  let el=document.getElementById("rednsty");if(!el){el=document.createElement("style");el.id="rednsty";document.head.appendChild(el)}
  if(el.textContent!==CACHE[k])el.textContent=CACHE[k]}
/* --- colores puestos por el código: atributo style y fill/stroke del SVG --- */
const ORIG=new WeakMap(),MINE=new WeakMap(),ATTR=["fill","stroke","stop-color","color"];
function fixEl(el,iv){if(el.tagName==="IMG"){redImg(el);return}/* 2.11.187: el logotipo trae su propia versión roja (common.css) */if(el.closest&&el.closest(".brlogo"))return;const o=ORIG.get(el)||{};let did=false;
  const sa=el.getAttribute&&el.getAttribute("style");
  if(sa&&hasCol(sa)&&sa!==(MINE.get(el)||{}).style){o.style=sa;const n=conv(sa,iv);el.setAttribute("style",n);(MINE.get(el)||MINE.set(el,{}).get(el)).style=n;did=true}
  for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&hasCol(v)&&v!==(MINE.get(el)||{})[a]){o[a]=v;const n=conv(v,iv);el.setAttribute(a,n);(MINE.get(el)||MINE.set(el,{}).get(el))[a]=n;did=true}}
  if(did){ORIG.set(el,o);el.setAttribute("data-rn","")}}
const SEL="[style],[fill],[stroke],[stop-color],font[color],img";
/* 2.11.132: imágenes. El filtro SVG no funciona en Safari del iPhone (las banderas salían a color), así que las imágenes
   propias (banderas y similares) se recolorean de verdad, píxel a píxel, a rojo según su luminosidad, una vez por imagen
   (se guarda). Las de otros sitios (fotos del Sol), que el navegador no deja leer, llevan el filtro más rojo posible. */
/* 2.11.148: además del original de cada imagen, se recuerda qué imagen roja corresponde a cada original:
   al salir del modo rojo, cualquier imagen que siga en rojo (aunque se haya vuelto a crear) recupera la suya */
const IMC0=new Map(),IMCR=new Map(),IORIG=new WeakMap(),IMINE=new WeakMap();
const IMC={has:k=>IMC0.has(k),get:k=>IMC0.get(k),set:(k,v)=>{IMC0.set(k,v);if(v&&v!=="x")IMCR.set(v,k);return IMC}};
function imgConv(img){const w=Math.min(img.naturalWidth||0,512),h=Math.round((img.naturalHeight||0)*(w/(img.naturalWidth||1)));if(!w||!h)return null;
  const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h),a=d.data;
  for(let i=0;i<a.length;i+=4){const L=(0.2126*a[i]+0.7152*a[i+1]+0.0722*a[i+2]);a[i]=Math.round(255*Math.pow(L/255,0.9));a[i+1]=0;a[i+2]=0}
  x.putImageData(d,0,0);return c.toDataURL("image/png")}
function redImg(img){const src=img.getAttribute("src")||"";if(!src||src===IMINE.get(img))return;
  const go=()=>{try{if(IMC.has(src)){const v=IMC.get(src);if(v==="x"){img.setAttribute("data-rnx","");return}IORIG.set(img,src);IMINE.set(img,v);img.setAttribute("src",v);img.setAttribute("data-rn","");return}
    /* 2.11.139: si no estaba preparada, mientras se convierte lleva el filtro rojo; la conversión va en otro turno */
    img.setAttribute("data-rnx","");setTimeout(()=>{try{if(!ON||(img.getAttribute("src")||"")!==src)return;const v=imgConv(img);if(!v)return;IMC.set(src,v);IORIG.set(img,src);IMINE.set(img,v);img.setAttribute("src",v);img.setAttribute("data-rn","");img.removeAttribute("data-rnx")}catch(e){IMC.set(src,"x")}},0)}
   catch(e){IMC.set(src,"x");img.setAttribute("data-rnx","")}};
  if(img.complete&&img.naturalWidth)go();else img.addEventListener("load",go,{once:true})}
function fixTree(root,iv){if(root.nodeType!==1)return;if(root.matches&&root.matches(SEL))fixEl(root,iv);root.querySelectorAll&&root.querySelectorAll(SEL).forEach(e=>fixEl(e,iv))}
function restoreSoon(){/* las imágenes, primero y de golpe (son pocas): la bandera nunca se queda roja */imgSweep();const L=[...document.querySelectorAll("[data-rn]")];let i=0;const step=()=>{if(H.classList.contains("redn"))return;const t0=performance.now();while(i<L.length&&performance.now()-t0<6)restoreEl(L[i++]);if(i<L.length)setTimeout(step,0);else setTimeout(()=>{if(!H.classList.contains("redn"))imgSweep()},1500)};step()}
function restoreEl(el){if(el.hasAttribute("data-rnx")&&el.tagName==="IMG"){el.removeAttribute("data-rnx");if(!el.hasAttribute("data-rn"))return}
  if(el.tagName==="IMG"){const o=IORIG.get(el);if(o&&el.getAttribute("src")===IMINE.get(el))el.setAttribute("src",o);IORIG.delete(el);IMINE.delete(el);el.removeAttribute("data-rn");return}const o=ORIG.get(el);if(o){const m=MINE.get(el)||{};
  if(o.style!=null&&el.getAttribute("style")===m.style)el.setAttribute("style",o.style);
  for(const a of ATTR)if(o[a]!=null&&el.getAttribute(a)===m[a])el.setAttribute(a,o[a])}
  ORIG.delete(el);MINE.delete(el);el.removeAttribute("data-rn")}
function imgSweep(){document.querySelectorAll("img").forEach(im=>{const v=im.getAttribute("src");if(v&&IMCR.has(v)){im.setAttribute("src",IMCR.get(v));IORIG.delete(im);IMINE.delete(im)}im.removeAttribute("data-rn");im.removeAttribute("data-rnx")})}
function restore(){document.querySelectorAll("img[data-rnx],[data-rn]").forEach(restoreEl);imgSweep()}
let OBS=null,Q=new Set(),QT=0;
function flush(){QT=0;const iv=inv();for(const n of Q)if(n.isConnected)fixTree(n,iv);Q.clear()}
function watch(on){if(OBS){OBS.disconnect();OBS=null}if(!on)return;
  OBS=new MutationObserver(ms=>{for(const m of ms){if(m.type==="childList")m.addedNodes.forEach(n=>{if(n.nodeType===1)Q.add(n)});else if(m.target.nodeType===1)Q.add(m.target)}
    if(!QT)QT=requestAnimationFrame(flush)});
  OBS.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["style","fill","stroke","stop-color","src"]})}
/* --- aplicar y quitar --- */
let ON=false;
/* la barra de Safari y la de estado toman el color de theme-color: en rojo, negro */
function meta(on){const m=document.querySelector('meta[name="theme-color"]');if(!m)return;const prev=m.getAttribute("content");try{if(meta.st!==undefined&&meta.st!==on)setTimeout(()=>{try{const y=window.scrollY;window.scrollTo(window.scrollX,y>0?y-1:y+1);requestAnimationFrame(()=>window.scrollTo(window.scrollX,y))}catch(_){}},30);meta.st=on}catch(_){}if(on){if(m.dataset.rn==null)m.dataset.rn=m.getAttribute("content")||"";m.setAttribute("content","#000000")}else if(m.dataset.rn!=null){m.setAttribute("content",m.dataset.rn);delete m.dataset.rn}}
function apply(){const on=H.classList.contains("redn");meta(on);try{window.ACRACB_repaintTop&&ACRACB_repaintTop()}catch(_){}if(on){try{localStorage.setItem("acracb_rn_used","1")}catch(_){}sheet();if(!ON||apply.iv!==inv()){if(ON)restore();fixTree(document.body,inv());apply.iv=inv()}watch(true)}
  else if(ON){watch(false);/* 2.11.139: al salir, los colores originales se devuelven a trozos (salir del rojo no necesita ser de golpe) */restoreSoon();const el=document.getElementById("rednsty");if(el)el.textContent="";
    /* al quitarlo, los colores de banda vuelven a leerse del tema y se repinta (por si quedó alguno convertido) */
    setTimeout(()=>{try{const cs=getComputedStyle(H);const v=["--b160","--b80","--b40","--b20","--b17","--b15","--b12","--b10","--b60","--b30","--b6","--b2","--b70","--b4","--b23","--bshf"].map(x=>cs.getPropertyValue(x).trim());if(typeof BC!=="undefined"&&v[0])BC.splice(0,BC.length,...v);if(typeof renderTop==="function")renderTop();if(typeof renderPage==="function")renderPage()}catch(_){}},0)}ON=on}
function defs(){if(document.getElementById("rnsvg"))return;document.body.insertAdjacentHTML("beforeend",'<svg id="rnsvg" width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><filter id="rnimg" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter></svg>')}
/* 2.11.139: lo que el modo rojo necesita (hojas convertidas de los dos temas, colores de cada elemento e imágenes)
   se prepara antes, a trozos de 6 ms en ratos libres: al pulsar el botón solo queda aplicarlo */
let PG=0;function prep(){const g=++PG;let ki=0,si=0,ri=0,out=[],SS=null,els=null,ei=0,ims=null,ii=0;
  const step=()=>{if(g!==PG)return;const t0=performance.now();const over=()=>performance.now()-t0>6;
    while(ki<2){const iv=ki===1,k=iv?"l":"d";if(CACHE[k]){ki++;SS=null;si=0;ri=0;out=[];continue}
      if(!SS)SS=[...document.styleSheets].filter(x=>!(x.ownerNode&&x.ownerNode.id==="rednsty"));
      if(si>=SS.length){CACHE[k]=out.join("\n");ki++;SS=null;si=0;ri=0;out=[];continue}
      let R=null;try{R=SS[si].cssRules}catch(_){}if(!R||ri>=R.length){si++;ri=0;continue}
      rulesOf([R[ri++]],iv,out);if(over())return setTimeout(step,0)}
    if(!els)els=[...document.querySelectorAll(SEL)];const iv=inv();
    while(ei<els.length){const el=els[ei++];if(el.tagName!=="IMG"){const sa=el.getAttribute("style");if(sa&&hasCol(sa))conv(sa,iv);for(const a of ATTR){const v=el.getAttribute(a);if(v&&hasCol(v))conv(v,iv)}}if(over())return setTimeout(step,0)}
    if(!ims)ims=[...document.images];
    while(ii<ims.length){const im=ims[ii++];const src=im.getAttribute("src")||"";if(!src||IMC.has(src)||!im.complete||src===IMINE.get(im))continue;try{const v=imgConv(im);if(v)IMC.set(src,v)}catch(_){IMC.set(src,"x")}return setTimeout(step,0)}};
  setTimeout(step,0)}
/* 2.11.234: la preparación en segundo plano solo se hace si alguna vez has usado el modo rojo (ahorra batería) */
const USED=()=>{try{return localStorage.getItem("acracb_rn_used")==="1"}catch(_){return false}};
const prepSoon=()=>{if(!USED())return;const f=()=>{if(!ON)prep()};if(window.requestIdleCallback)requestIdleCallback(f,{timeout:3000});else setTimeout(f,1500)};
function boot(){if(!document.body)return setTimeout(boot,30);defs();apply();setTimeout(prepSoon,2500);setInterval(()=>{if(!document.hidden&&!ON)prepSoon()},600000);
  new MutationObserver(()=>{if(H.classList.contains("redn")!==ON||(ON&&apply.iv!==inv()))apply()}).observe(H,{attributes:true,attributeFilter:["class","data-theme"]})}
/* las hojas de estilo cambian poco, pero si llega una nueva (p. ej. tras actualizar), se vuelve a convertir */
/* para el cambio de tema: devolver los colores originales antes de sustituirlos (se vuelven a convertir en seguida) */
window.ACRACB_redRestore=()=>{if(ON){restore();apply.iv=null}};
window.ACRACB_redRefresh=()=>{for(const k in CACHE)delete CACHE[k];if(ON)sheet();else prepSoon()};
boot();
})();
