// 2.11.170: compatibilidad con navegadores antiguos o distintos (Safari de iPhone/iPad antiguos, Firefox ESR, navegadores
// integrados de apps). Se aplica al final de la construcción, sobre la web ya generada; no cambia nada en los navegadores modernos.
//  · JavaScript: se rebaja la sintaxis a ES2017 (?. ?? y similares) con esbuild.
//  · CSS: color-mix() lleva delante un color de respaldo; las consultas de contenedor tienen su equivalente por ancho de
//    pantalla cuando no existen; las reglas con :has() más importantes tienen su equivalente con clases (las pone compat-rt).
const fs = require("fs"), path = require("path");
let esbuild = null;
try { esbuild = require(path.join(__dirname, "..", "pub", "node_modules", "esbuild")); } catch (e) { console.log("esbuild no instalado: sin rebajar la sintaxis"); }
const TARGET = ["es2017"];

function lowerJS(code) {
  if (!esbuild) return code;
  return esbuild.transformSync(code, { loader: "js", target: TARGET, minifyWhitespace: true, legalComments: "none", charset: "utf8" }).code;
}

// --- CSS ---
function matchParen(s, i) { let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")") { d--; if (d === 0) return j; } } return -1; }
function splitTop(s) { const out = []; let d = 0, a = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === "(") d++; else if (c === ")") d--; else if (c === "," && d === 0) { out.push(s.slice(a, i)); a = i + 1; } } out.push(s.slice(a)); return out.map(x => x.trim()); }
// color-mix(in srgb, A p%, B) -> el color que más pesa; si es transparente y es un borde, la línea del tema
function mixFallback(val, prop) {
  let s = val, k;
  while ((k = s.indexOf("color-mix(")) >= 0) {
    const e = matchParen(s, k + 9); if (e < 0) break;
    const args = splitTop(s.slice(k + 10, e)); let A = args[1] || "", B = args[2] || "transparent";
    const pm = A.match(/^(.*?)\s+(\d+(?:\.\d+)?)%$/); let p = 50;
    if (pm) { A = pm[1]; p = +pm[2]; } else { const vm = A.match(/^(.*?)\s+var\([^)]*\)\)?$/); if (vm) { A = vm[1]; } }
    const bm = B.match(/^(.*?)\s+(\d+(?:\.\d+)?)%$/); if (bm) B = bm[1];
    let pick = p >= 50 ? A : B;
    if (/^transparent$/i.test(pick) && /border|outline|shadow/.test(prop) && p >= 15) pick = "var(--line)";
    s = s.slice(0, k) + pick + s.slice(e + 1);
  }
  return s;
}
function colorMixFallbacks(css) {
  // declaraciones "prop:valor" con color-mix: se pone antes la misma propiedad con el color de respaldo
  return css.replace(/([{;\s])(-?[a-z][a-z-]*)\s*:\s*([^;{}]*color-mix\((?:[^;{}])*?)(?=[;}])/g, (m, pre, prop, val) => {
    if (/^--/.test(prop)) return m;               // variables: se dejan (no se puede saber su uso)
    const fb = mixFallback(val, prop);
    if (fb === val || /color-mix/.test(fb)) return m;
    return `${pre}${prop}:${fb};${prop}:${val}`;
  });
}
const HAS = [
  [/:is\(div,section\):has\(>\s*\.sc\.scl\)/g, ".x-hsl"],
  [/:is\(div,section\)(?::not\(#zz\d\))*:has\(>\s*\.sc\)/g, ".x-hsc"],
  [/\.l-tags:not\(:has\(\.xtag\)\)/g, ".l-tags.x-notag"],
];
function hasFallbacks(css) {
  return css.replace(/([^{};]*:has\([^{}]*)\{([^{}]*)\}/g, (m, sel, body) => {
    let ns = sel; for (const [re, rep] of HAS) ns = ns.replace(re, rep);
    if (ns === sel || /:has\(/.test(ns)) return m;
    return `${m}${ns.trim()}{${body}}`;
  });
}
function containerFallbacks(css) {
  let out = "", i = 0;
  const re = /@container\s*([^{]+)\{/g; let m;
  while ((m = re.exec(css))) {
    const start = m.index, bodyStart = re.lastIndex; let d = 1, j = bodyStart;
    for (; j < css.length && d > 0; j++) { if (css[j] === "{") d++; else if (css[j] === "}") d--; }
    const body = css.slice(bodyStart, j - 1), cond = m[1].trim();
    // solo las consultas de las listas y tarjetas anchas (>= 560 px); las de piezas pequeñas no se pueden imitar con la pantalla
    const nums = [...cond.matchAll(/(min|max)-width:\s*(\d+)px/g)];
    let fb = "";
    if (nums.length && nums.every(n => +n[2] >= 560)) {
      const mq = cond.replace(/(min|max)-width:\s*(\d+)px/g, (x, a, n) => `${a}-width:${+n + 40}px`);
      fb = `@supports not (container-type:inline-size){@media ${mq}{${body}}}`;
    }
    out += css.slice(i, j) + fb; i = j; re.lastIndex = j;
  }
  return out + css.slice(i);
}
function cssCompat(css) { return containerFallbacks(hasFallbacks(colorMixFallbacks(css))); }

// --- polyfills y marcas para :has(), en el primer script de la página ---
const RT = `(function(){var A=Array.prototype;if(!A.flat)A.flat=function(d){d=d===undefined?1:+d;return d>0?A.reduce.call(this,function(a,v){return a.concat(Array.isArray(v)?v.flat(d-1):v)},[]):A.slice.call(this)};
if(!A.flatMap)A.flatMap=function(f,t){return A.map.call(this,f,t).flat()};
if(!Object.fromEntries)Object.fromEntries=function(it){var o={};for(var p of it)o[p[0]]=p[1];return o};
if(!String.prototype.matchAll)String.prototype.matchAll=function(re){var r=new RegExp(re.source,re.flags.indexOf("g")<0?re.flags+"g":re.flags),s=String(this),m,o=[];while((m=r.exec(s))){o.push(m);if(m[0]==="")r.lastIndex++}return o[Symbol.iterator]()};
if(!Promise.allSettled)Promise.allSettled=function(ps){return Promise.all(Array.from(ps,function(p){return Promise.resolve(p).then(function(v){return{status:"fulfilled",value:v}},function(e){return{status:"rejected",reason:e}})}))};
if(!window.globalThis)window.globalThis=window;
var has=false;try{has=CSS.supports("selector(:has(a))")}catch(e){}if(has)return;
document.documentElement.classList.add("nohas");var t=0;function mark(){t=0;var cs=document.querySelectorAll(".sc");for(var i=0;i<cs.length;i++){var c=cs[i],p=c.parentElement;if(!p)continue;if(!p.classList.contains("x-hsc"))p.classList.add("x-hsc");if(c.classList.contains("scl")&&!p.classList.contains("x-hsl"))p.classList.add("x-hsl")}
var ts=document.querySelectorAll(".scl>.l-tags");for(var k=0;k<ts.length;k++){var n=!ts[k].querySelector(".xtag");if(ts[k].classList.contains("x-notag")!==n)ts[k].classList.toggle("x-notag",n)}}
function later(){if(!t)t=setTimeout(mark,60)}document.addEventListener("DOMContentLoaded",function(){mark();try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].type==="childList"){later();return}}).observe(document.body,{childList:true,subtree:true})}catch(e){}})})();`;

function processHtml(html) {
  let first = true;
  html = html.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g, (m, attrs, code) => {
    attrs = attrs || "";
    if (/\bsrc=|type="(?!text\/javascript)/.test(attrs) || !code.trim()) return m;
    let c = code; try { c = lowerJS(code); } catch (e) { console.error("no se pudo rebajar un script en línea:", e.message); }
    if (first) { first = false; c = RT + "\n" + c; }
    return `<script${attrs}>${c}</script>`;
  });
  html = html.replace(/<style(\s[^>]*)?>([\s\S]*?)<\/style>/g, (m, attrs, css) => `<style${attrs || ""}>${cssCompat(css)}</style>`);
  // los scripts en línea han cambiado: se recalculan sus huellas en la política de seguridad (CSP), o el navegador no los ejecutaría
  const hashes = [];
  html.replace(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g, (m, attrs, code) => { attrs = attrs || ""; if (!/\bsrc=|type="(?!text\/javascript)/.test(attrs) && code.trim()) hashes.push("'sha256-" + require("crypto").createHash("sha256").update(code, "utf8").digest("base64") + "'"); return m; });
  html = html.replace(/(script-src 'self')((?:\s+'sha256-[^']+')*)/, (m, a) => a + " " + hashes.join(" "));
  return html;
}
module.exports = { lowerJS, cssCompat, processHtml, RT };
if (require.main === module) {
  const out = process.argv[2]; let n = 0;
  for (const f of ["index.html", "en.html"]) { const p = path.join(out, f); if (fs.existsSync(p)) { fs.writeFileSync(p, processHtml(fs.readFileSync(p, "utf8"))); n++; } }
  const lib = path.join(out, "lib");
  for (const f of fs.readdirSync(lib).filter(f => /^(app\d|hubs|geolbl)-(es|en)-[0-9a-f]{10}\.js$/.test(f))) { const p = path.join(lib, f); fs.writeFileSync(p, lowerJS(fs.readFileSync(p, "utf8"))); }
  // 2.11.172: seguridad: la página solo puede conectarse con los sitios que aparecen en su propio código (antes, con cualquiera por https).
  // Se calcula aquí, al final, para que una fuente nueva quede incluida sola.
  let all = ""; for (const f of fs.readdirSync(lib).filter(f => f.endsWith(".js"))) all += fs.readFileSync(path.join(lib, f), "utf8");
  for (const f of ["index.html", "en.html"]) { const p = path.join(out, f); if (fs.existsSync(p)) all += fs.readFileSync(p, "utf8"); }
  const hosts = [...new Set((all.match(/https:\/\/[a-zA-Z0-9.-]+\.[a-z]{2,}/g) || []).map(u => u.slice(8).toLowerCase()))].sort();
  for (const f of ["index.html", "en.html"]) { const p = path.join(out, f); if (!fs.existsSync(p)) continue; let h = fs.readFileSync(p, "utf8");
    h = h.replace(/connect-src 'self' https:;/, "connect-src 'self' " + hosts.map(x => "https://" + x).join(" ") + ";"); fs.writeFileSync(p, h); }
  console.log("compatibilidad aplicada a", n, "páginas;", hosts.length, "sitios permitidos");
}
