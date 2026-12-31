/* ---- ACRACB 2.14.0: libro de guardia ----
   Tus QSO, uno a uno, guardados solo en este dispositivo (base de datos del navegador, IndexedDB: cabe un log de QRZ entero).
   Se apuntan a mano o desde un spot del clúster («Apuntar»), se editan y se borran, se importa el ADIF de QRZ (u otro programa)
   uniendo sin duplicar, y se exporta en ADIF para subirlo a QRZ, LoTW o Club Log. De aquí sale «Mi log» (entidades y bandas
   trabajadas y confirmadas), así que ★ y «te falta» siguen funcionando igual en toda la plataforma.
   Repetido = mismo indicativo, banda y modo con menos de 3 minutos de diferencia: se guarda una vez y se completa con lo nuevo
   (por ejemplo, la confirmación de QRZ o LoTW). Nada sale del dispositivo. */
(function(){
"use strict";
if(window.__hkLibro)return;window.__hkLibro=1;
const EN=()=>window.ACRACB_LANG==="en",T=(es,en)=>EN()?en:es;
const $=id=>document.getElementById(id);
const e2=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fk=n=>Number(n||0).toLocaleString(EN()?"en-GB":"es-ES");
const KF="acracb_libro_imp",KB="acracb_libro_base",KX="acracb_libro_exp",DBN="acracb_libro",ST="qso",TOL=30*60e3,PG=50;
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};

/* ---------- base de datos ---------- */
let dbp=null,NOIDB=false;
function db(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{let r;try{r=indexedDB.open(DBN,2)}catch(e){NOIDB=true;return rej(e)}
  r.onupgradeneeded=ev=>{const d=r.result;let s;if(!d.objectStoreNames.contains(ST)){s=d.createObjectStore(ST,{keyPath:"id",autoIncrement:true});s.createIndex("ts","ts");s.createIndex("k","k");s.createIndex("tsc",["ts","c"])}else s=r.transaction.objectStore(ST);
    /* 2.14.1: banda, modo y confirmación en el índice, para filtrar al momento; los QSO ya guardados se completan aquí */
    if(!s.indexNames.contains("lite"))s.createIndex("lite",["ts","c","bk","mk","cf"]);
    if((ev.oldVersion||0)>=1&&(ev.oldVersion||0)<2){const q=s.openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return;const v=c.value;try{c.update(liteOf(v))}catch(e){}c.continue()}}};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{try{d.close()}catch(_){}dbp=null};res(d)};r.onerror=()=>{NOIDB=true;rej(r.error)};/* otra pestaña con la versión anterior abierta: se espera a que la suelte, como mucho 15 s */r.onblocked=()=>{setTimeout(()=>rej(new Error("blocked")),15e3)}});
  dbp.catch(()=>{dbp=null});return dbp}
const P=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
/* si el navegador no termina una escritura en 30 s, se cancela y se avisa (nunca se queda en «Guardando…») */
const done=t=>new Promise((res,rej)=>{const w=setTimeout(()=>{try{t.abort()}catch(e){}rej(new Error("timeout"))},30e3);t.oncomplete=()=>{clearTimeout(w);res()};t.onerror=()=>{clearTimeout(w);rej(t.error)};t.onabort=()=>{clearTimeout(w);rej(t.error||new Error("abort"))}});
async function os(mode){const d=await db();const t=d.transaction(ST,mode);return {t,s:t.objectStore(ST)}}
async function count(){try{const {s}=await os("readonly");return await P(s.count())}catch(e){return 0}}
async function each(fn,idx,dir){const {t,s}=await os("readonly");const src=idx?s.index(idx):s;await new Promise((res,rej)=>{const q=src.openCursor(null,dir||"next");
  q.onsuccess=()=>{const c=q.result;if(!c)return res();if(fn(c.value)===false)return res();c.continue()};q.onerror=()=>rej(q.error)});return t}

function liteOf(r){r.c=callOf(r.f);r.bk=bandKey(r.f)||"";r.mk=modeKey(r.f)||"";r.cf=confOf(r.f)?1:0;return r}
const mkRec=(f,ts,id)=>{const r={k:keyOf(f),ts,f};if(id!=null)r.id=id;return liteOf(r)};
/* índice ligero en memoria (id, fecha, indicativo), del más reciente al más antiguo: buscar y pasar página sin leer cada QSO entero */
let MEM=null,MEMP=null;
function memBuild(){if(MEM)return Promise.resolve(MEM);if(MEMP)return MEMP;MEMP=(async()=>{const {s}=await os("readonly");const a=[];
  await new Promise((res,rej)=>{const q=s.index("lite").openKeyCursor(null,"prev");q.onsuccess=()=>{const c=q.result;if(!c)return res();const k=c.key;a.push({id:c.primaryKey,ts:k[0],c:k[1],bk:k[2],mk:k[3],cf:k[4]});c.continue()};q.onerror=()=>rej(q.error)});
  MEM=a;MEMP=null;return a})();MEMP.catch(()=>{MEMP=null});return MEMP}
function memPut(e){if(!MEM)return;e={id:e.id,ts:e.ts,c:e.c,bk:e.bk,mk:e.mk,cf:e.cf};const i0=MEM.findIndex(x=>x.id===e.id);if(i0>=0)MEM.splice(i0,1);let i=MEM.findIndex(x=>x.ts<e.ts||(x.ts===e.ts&&x.id<e.id));if(i<0)i=MEM.length;MEM.splice(i,0,e)}
function memDel(id){if(!MEM)return;const i=MEM.findIndex(x=>x.id===id);if(i>=0)MEM.splice(i,1)}

/* ---------- campos ADIF ---------- */
const BK=()=>typeof BKEY!=="undefined"?BKEY:["160M","80M","40M","20M","17M","15M","12M","10M","60M","30M","6M","2M","70CM","4M","23CM","SHF"];
const ORD=[0,1,8,2,9,3,4,5,6,7,10,13,11,12,14,15];
const BNAME=i=>typeof BANDS!=="undefined"&&BANDS[i]?String(BANDS[i]).replace(/\u00a0/g," "):BK()[i];
/* tramos de SHF atribuidos en España → nombre de banda ADIF */
const SHFB=[[2300,2450,"13cm"],[5725,5850,"6cm"],[10000,10500,"3cm"],[24000,24250,"1.25cm"],[47000,47200,"6mm"],[76000,81000,"4mm"],[134000,141000,"2mm"],[241000,250000,"1mm"]];
function bIdx(mhz){try{if(typeof bandOfMHz==="function"){const i=bandOfMHz(mhz);return i==null?null:i}}catch(e){}return null}
/* banda de la plataforma (clave de BKEY: «20M», «SHF»…) de un registro ADIF */
function bandKey(f){let b=String(f.BAND||"").toUpperCase().trim();if(!b&&f.FREQ){const i=bIdx(+f.FREQ);b=i!=null?BK()[i]:""}
  if(/^(13|6|3|1\.25)CM$|^[\d.]+MM$/.test(b))b="SHF";return BK().includes(b)?b:""}
const MODEL=[["SSB","SSB"],["CW","CW"],["FT8","FT8"],["FT4","MFSK","FT4"],["FT2","MFSK","FT2"],["RTTY","RTTY"],["PSK31","PSK","PSK31"],["JT65","JT65"],["JS8","MFSK","JS8"],["Q65","MFSK","Q65"],["MSK144","MSK144"],["FM","FM"],["AM","AM"],["SSTV","SSTV"]];
function modeKey(f){let m=String(f.SUBMODE||f.MODE||"").toUpperCase().trim();if(m==="USB"||m==="LSB")m="SSB";return m}
function tsOf(f){const d=String(f.QSO_DATE||"").replace(/\D/g,""),t=String(f.TIME_ON||"").replace(/\D/g,"");if(d.length!==8)return 0;
  const v=Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8),+(t.slice(0,2)||0),+(t.slice(2,4)||0),+(t.slice(4,6)||0));return isFinite(v)?v:0}
const callOf=f=>String(f.CALL||"").toUpperCase().trim();
const keyOf=f=>callOf(f)+"|"+bandKey(f)+"|"+modeKey(f);
function dxOf(f){let dx=+f.DXCC||0;try{if(!dx&&f.COUNTRY&&typeof aliasMap==="function"&&typeof normN==="function")dx=aliasMap()[normN(f.COUNTRY)]||0}catch(e){}
  try{if(!dx&&typeof callEnt==="function"){const c=callEnt(callOf(f));if(c&&c.dxcc)dx=c.dxcc}}catch(e){}return dx}
const confOf=f=>String(f.APP_QRZLOG_STATUS||"").toUpperCase()==="C"||String(f.LOTW_QSL_RCVD||"").toUpperCase()==="Y"||String(f.QSL_RCVD||"").toUpperCase()==="Y";
/* lee un ADIF: campos en mayúsculas. QRZ cuenta la longitud en bytes (UTF-8: «é» son 2) y otros programas en letras:
   se lee por letras y el valor se corta donde empieza la etiqueta siguiente, así valen los dos */
function parse(txt){const out=[];const h=txt.search(/<eoh>/i);if(h>=0)txt=txt.slice(h+5);
  for(const r of txt.split(/<eor>/i)){const f={};const re=/<([A-Za-z0-9_]+):(\d+)(?::[A-Za-z])?>/g;let m;
    while((m=re.exec(r))){const k=m[1].toUpperCase(),len=+m[2];let v=r.substr(m.index+m[0].length,len);const cut=v.indexOf("<");if(cut>=0)v=v.slice(0,cut);v=v.trim();if(v)f[k]=v}
    if(callOf(f)&&bandKey(f))out.push(f)}
  return out}
/* ADIF de salida en UTF-8, con la longitud en bytes como el de QRZ (así se conservan las tildes: «José», «Móstoles») */
const asc=s=>String(s==null?"":s).replace(/[\u0000-\u001f\u007f<>]/g," ").trim();const blen=s=>new TextEncoder().encode(s).length;
function adifRec(f){const ks=Object.keys(f).filter(k=>/^[A-Z0-9_]+$/.test(k)&&f[k]!=null&&String(f[k])!=="");
  const first=["CALL","QSO_DATE","TIME_ON","BAND","FREQ","MODE","SUBMODE","RST_SENT","RST_RCVD"];ks.sort((a,b)=>{const ia=first.indexOf(a),ib=first.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b)});
  return ks.map(k=>{const v=asc(f[k]);return v?`<${k}:${blen(v)}>${v} `:""}).join("")+"<EOR>\n"}

/* ---------- resumen para «Mi log» (mismo formato de siempre: entidad → banda → C/W) ---------- */
function addSum(S,f){const band=bandKey(f),dx=dxOf(f);if(!band||!dx)return;S.n++;const c=confOf(f);if(c)S.c++;
  const e=S.e[dx]=S.e[dx]||{};if(c||!e[band])e[band]=c?"C":(e[band]||"W")}
function mergeSum(a,b){const S={e:{},n:(a.n||0)+(b.n||0),c:(a.c||0)+(b.c||0),date:new Date().toISOString()};
  for(const X of [a,b])for(const [dx,v] of Object.entries(X.e||{})){const e=S.e[dx]=S.e[dx]||{};for(const [bd,st] of Object.entries(v))if(st==="C"||!e[bd])e[bd]=st}return S}
let NQ=0;window.ACRACB_libroN=0;
async function resum(){const S={e:{},n:0,c:0,date:new Date().toISOString()};let n=0;await each(r=>{n++;addSum(S,r.f)});NQ=n;window.ACRACB_libroN=n;
  let base=null;if(!ls.get(KF)){try{base=JSON.parse(ls.get(KB)||"null")}catch(e){}}
  const R=base&&base.e?mergeSum(base,S):S;const has=n||(base&&base.e);
  try{if(has){LOG=R;ls.set("db_owner/log",JSON.stringify(R))}else if(ls.get(KF)){LOG=null;ls.set("db_owner/log","")}}catch(e){}
  try{CACHE.clear();refresh()}catch(e){}sumTxt()}
async function addOne(f){if(!LOG||!LOG.e){return resum()}try{addSum(LOG,f);LOG.date=new Date().toISOString();ls.set("db_owner/log",JSON.stringify(LOG))}catch(e){return resum()}
  NQ++;window.ACRACB_libroN=NQ;try{CACHE.clear();refresh()}catch(e){}sumTxt()}
/* la primera vez que se apunta algo a mano sin haber importado nunca al libro, el resumen que ya había (el ADIF antiguo) se guarda aparte para no perderlo */
function keepBase(){if(ls.get(KF)||ls.get(KB))return;const o=ls.get("db_owner/log");if(o)ls.set(KB,o)}

/* ---------- importar, uniendo sin duplicar ---------- */
const QSLK=/QSL|LOTW|EQSL|APP_QRZLOG|CLUBLOG|HRDLOG/;
function merge(o,n){let ch=false;const f=Object.assign({},o);for(const [k,v] of Object.entries(n)){if(v==null||v==="")continue;const ov=f[k];
    if(ov==null||ov===""){f[k]=v;ch=true}else if(QSLK.test(k)&&ov!==v){const good=x=>/^[YC]$/i.test(String(x));if(!(good(ov)&&!good(v))){f[k]=v;ch=true}}}
  return ch?f:null}
async function importTxt(txt,stEl){const recs=parse(txt);if(!recs.length)return {n:0,add:0,mrg:0,same:0};
  const idx=new Map();await each(r=>{const a=idx.get(r.k)||[];a.push({id:r.id,ts:r.ts,f:r.f,old:1});idx.set(r.k,a)});
  /* primero se decide todo en memoria (también los repetidos dentro del mismo archivo) y luego se escribe de una vez */
  let add=0,mrg=0;const upd=new Map(),nw=[],seen=new Set();
  const used=new Set();
  for(const f of recs){const k=keyOf(f),ts=tsOf(f),a=idx.get(k)||[];let hit=null,bd=1e15;
    for(const x of a){const dd=Math.abs(x.ts-ts);if(x.old?(dd<TOL&&!(used.has(x.id)&&dd>=60e3)):dd<60e3){if(dd<bd){bd=dd;hit=x}}}if(hit&&hit.old)used.add(hit.id);
    if(hit){const nf=merge(hit.f,f);if(nf){hit.f=nf;if(hit.id!=null){if(!upd.has(hit.id))mrg++;upd.set(hit.id,hit)}else if(hit.rec)hit.rec.f=nf}else if(hit.id!=null)seen.add(hit.id)}
    else{const rec={k,ts,f};nw.push(rec);a.push({id:null,ts,f,rec});idx.set(k,a);add++}}
  if(stEl)stEl.textContent=T(`Guardando ${fk(add+mrg)} QSO…`,`Saving ${fk(add+mrg)} QSOs…`);
  const {t,s}=await os("readwrite");for(const h of upd.values())s.put(mkRec(h.f,h.ts,h.id));for(const r of nw)s.add(mkRec(r.f,r.ts));
  await done(t);MEM=null;keepSafe();ls.set(KF,"1");ls.set(KB,null);await resum();let same=0;for(const id of seen)if(!upd.has(id))same++;return {n:recs.length,add,mrg,same}}
const impMsg=r=>!r.n?T("No he encontrado QSO en ese archivo. ¿Es un ADIF?","No QSOs found in that file. Is it an ADIF?"):
  T(`Libro de guardia: ${fk(r.add)} ${r.add===1?"QSO nuevo":"QSO nuevos"}`,`Logbook: ${fk(r.add)} new ${r.add===1?"QSO":"QSOs"}`)+(r.mrg?T(`, ${fk(r.mrg)} ${r.mrg===1?"completado":"completados"} (confirmaciones u otros datos)`,`, ${fk(r.mrg)} updated (confirmations or other data)`):"")+(r.same?T(`, ${fk(r.same)} ya ${r.same===1?"estaba":"estaban"}`,`, ${fk(r.same)} already there`):"")+".";
/* el botón de siempre («Elegir archivo ADIF», en «Mi log») también llena el libro */
/* 2.18.15: recorrido de solo lectura para QRP › kilómetros por vatio (todo en el dispositivo) */
window.ACRACB_libroEach=async fn=>{await each(r=>{try{fn(r.f||{},r.ts)}catch(_){}})};
window.ACRACB_libroImport=async txt=>{try{const r=await importTxt(txt);window.ADIFMSG=impMsg(r)+(r.n?T(" Guardado solo en este dispositivo: nadie más lo ve."," Stored only on this device: nobody else sees it."):"");const a=$("adifst");if(a)a.textContent=window.ADIFMSG;list()}catch(e){}};

/* ---------- formulario ---------- */
let EDIT=null,PAGE=0,Q="";
const z2=n=>String(n).padStart(2,"0");
function nowF(){const d=new Date();return {d:`${d.getUTCFullYear()}-${z2(d.getUTCMonth()+1)}-${z2(d.getUTCDate())}`,t:`${z2(d.getUTCHours())}:${z2(d.getUTCMinutes())}`}}
const PROPS=[["ES","E esporádica","Sporadic E"],["TR","Tropo","Tropo"],["F2","F2","F2"],["TEP","TEP (transecuatorial)","TEP (trans-equatorial)"],["MS","Meteor scatter","Meteor scatter"],["EME","Rebote lunar (EME)","Moonbounce (EME)"],["SAT","Satélite","Satellite"],["AUR","Aurora","Aurora"],["FAI","FAI","FAI"],["RS","Rain scatter","Rain scatter"],["RPT","Repetidor","Repeater"]];
const REFK={POTA:"POTA_REF",SOTA:"SOTA_REF",WWFF:"WWFF_REF",IOTA:"IOTA"};
const MORE=["FREQ_RX","BAND_RX","STX_STRING","SRX_STRING","QTH","TIME_OFF","TX_PWR","POTA_REF","SOTA_REF","WWFF_REF","IOTA","SIG","SIG_INFO","PROP_MODE","SAT_NAME","QSL_VIA"];
const PHONE=/^(SSB|FM|AM)$/,CWL=/^(CW|RTTY|PSK31)$/;
function rstDef(m){return PHONE.test(m)?"59":CWL.test(m)?"599":""}
/* 2.15.39: en los campos del libro, la frecuencia siempre en kHz */
function fKz(mhz){mhz=+mhz;return isFinite(mhz)&&mhz>0?String(+(mhz*1000).toFixed(1)):""}
function fShowK(mhz){mhz=+mhz;const v=mhz<1000?mhz.toFixed(4):String(+mhz.toFixed(6));try{if(typeof fShow==="function")return fShow(v)}catch(e){}return v}
/* frecuencia escrita → MHz. «14.205», «14205», «7,1» o «1.296.200» (kHz); «1296.2» o «10368.2» se entienden en MHz si en kHz no caen en ninguna banda */
function fqMHz(v){let k=NaN;try{k=typeof fParse==="function"?fParse(v):NaN}catch(e){}if(!isFinite(k)||k<=0){const n=parseFloat(String(v).replace(",","."));if(!isFinite(n)||n<=0)return null;k=n<1000?n*1000:n}
  const m=k/1000;if(bIdx(m)!=null)return m;if(bIdx(k)!=null)return k;return m}
function formHTML(){const bo=ORD.map(i=>`<option value="${i}">${e2(BNAME(i))}</option>`).join(""),mo=MODEL.map(m=>`<option value="${m[0]}">${m[0]}</option>`).join("");
  /* 2.15.12: arriba lo justo (indicativo, banda, modo y «Apuntar»); todo lo demás en «Todos los datos» */
  return `<form class="spfrm lbfrm3" id="lbf" novalidate autocomplete="off">
  <div class="lbr1"><label class="lbcall">${T("Indicativo","Callsign")}<input id="lbcall" maxlength="20" spellcheck="false" autocapitalize="characters" required placeholder="EA1ABC"></label>
  <label class="lbsm lbfqw">${T("Frecuencia (kHz)","Frequency (kHz)")}<input id="lbfq" inputmode="decimal" placeholder="14205" spellcheck="false"><small class="lbbn" id="lbbn" aria-live="polite"></small></label>
  <label class="lbsm">${T("Modo","Mode")}<select id="lbm">${mo}</select></label>
  <label class="lbsm lbtw">${T("Hora (UTC)","Time (UTC)")}<span class="lbtn"><input id="lbt" inputmode="numeric" maxlength="5" placeholder="HH:MM" spellcheck="false" data-auto="1"><button type="button" class="btn" id="lbnow">${T("Ahora","Now")}</button></span></label>
  <div class="lbact"><button type="submit" class="btn lbsave" id="lbsave">${T("Apuntar QSO","Log QSO")}</button><button type="button" class="btn" id="lbcan" hidden>${T("Cancelar","Cancel")}</button></div></div>
  <p class="lbwb" id="lbwb" aria-live="polite"></p>
  <details class="lbmore lbfold" id="lbmore"><summary><b>${T("Todos los datos","All details")}</b> <span class="lbms" id="lbms"></span></summary><div class="lbmg">
   <label>${T("Fecha (UTC)","Date (UTC)")}<input id="lbd" type="date" data-auto="1"></label>
   <label>${T("Banda","Band")}<select id="lbb">${bo}</select></label>
   <div class="lbspl"><label class="lbck"><input type="checkbox" id="lbspk"> ${T("Split: le llamé en otra frecuencia","Split: I called on another frequency")}</label>
    <div class="lbspb" id="lbspb" hidden><label>${T("Frecuencia en la que transmitiste tú (kHz)","Frequency you transmitted on (kHz)")}<input id="lbfr" inputmode="decimal" placeholder="14210" spellcheck="false"></label>
    <p class="note">${T("En split el DX transmite en una frecuencia y escucha en otra. En «Frecuencia» va la del DX, donde le oías; aquí, la tuya, donde le llamaste. Ejemplo: el DX está en 14205 y pide «up 5»: aquí pones 14210.","In split the DX transmits on one frequency and listens on another. «Frequency» is the DX's, where you heard it; this one is yours, where you called. Example: the DX is on 14205 and asks «up 5»: enter 14210 here.")}</p></div></div>
   <label>${T("RST enviado","RST sent")}<input id="lbrs" maxlength="6" inputmode="numeric" data-auto="1"></label>
   <label>${T("RST recibido","RST rcvd")}<input id="lbrr" maxlength="6" inputmode="numeric" data-auto="1"></label>
   <label>${T("Nombre","Name")}<input id="lbn" maxlength="40" class="lbnc"></label>
   <label>${T("Locator","Locator")}<input id="lbg" maxlength="8" spellcheck="false"></label>
   <label>QTH<input id="lbqth" maxlength="60" class="lbnc"></label>
   <label>${T("Intercambio enviado","Exchange sent")}<input id="lbxs" maxlength="30" spellcheck="false" class="lbnc"></label>
   <label>${T("Intercambio recibido","Exchange rcvd")}<input id="lbxr" maxlength="30" spellcheck="false" class="lbnc"></label>
   <label>${T("Hora fin (UTC)","End time (UTC)")}<input id="lbto" inputmode="numeric" maxlength="5" placeholder="HH:MM" spellcheck="false"></label>
   <label>${T("Potencia (W)","Power (W)")}<input id="lbpw" inputmode="decimal" maxlength="7" spellcheck="false"></label>
   <label>${T("Referencia","Reference")}<select id="lbrt"><option value="">—</option><option>POTA</option><option>SOTA</option><option>WWFF</option><option>IOTA</option><option>WWBOTA</option><option value="SIG">${T("Otra","Other")}</option></select></label>
   <label>${T("Código","Code")}<input id="lbrf" maxlength="40" spellcheck="false" placeholder="EA-0123"></label>
   <label>${T("Propagación","Propagation")}<select id="lbpm"><option value="">—</option>${PROPS.map(x=>`<option value="${x[0]}">${e2(T(x[1],x[2]))}</option>`).join("")}</select></label>
   <label>${T("Satélite","Satellite")}<input id="lbsat" maxlength="20" spellcheck="false" placeholder="QO-100"></label>
   <label>${T("QSL vía","QSL via")}<input id="lbvia" maxlength="30" spellcheck="false" class="lbnc" placeholder="bureau"></label>
   <label class="lbcom">${T("Notas","Notes")}<input id="lbc" maxlength="120" class="lbnc"></label>
   <label class="lbck"><input type="checkbox" id="lbqs"> ${T("QSL enviada","QSL sent")}</label>
   <label class="lbck"><input type="checkbox" id="lbqr"> ${T("QSL recibida (papel)","QSL received (paper)")}</label>
  </div></details>
  </form><p class="note lbmsg" id="lbmsg" role="status" aria-live="polite"></p>`}
/* resumen de «Todos los datos»: lo que se va a guardar sin abrirlo */
/* 2.15.39: la banda sale sola de la frecuencia, debajo del campo */
function bnShow(){const el=$("lbbn");if(!el)return;const v=$("lbfq").value.trim();if(!v){el.textContent="";return}const m=fqMHz(v),bi=m?bIdx(m):null;el.textContent=bi!=null?BNAME(bi):T("fuera de banda","out of band");el.classList.toggle("lbbad",bi==null)}
function spShow(on){const k=$("lbspk"),b=$("lbspb");if(!k||!b)return;k.checked=!!on;b.hidden=!on}
function msSum(){const el=$("lbms");if(!el)return;const d=$("lbd").value,t=$("lbt").value.trim(),rs=$("lbrs").value.trim(),rr=$("lbrr").value.trim(),fq=$("lbfq").value.trim();let ds="";
  try{if(/^\d{4}-\d{2}-\d{2}$/.test(d))ds=new Date(d+"T00:00:00Z").toLocaleDateString(EN()?"en-GB":"es-ES",{day:"numeric",month:"short",timeZone:"UTC"})}catch(e){}
  el.textContent=[[ds,t?t+" UTC":""].filter(Boolean).join(" "),(()=>{if(!fq)return "";const m=fqMHz(fq);return m?(m<1000?String(+(m*1000).toFixed(2))+" kHz":String(+m.toFixed(3))+" MHz"):""})(),(()=>{const r=$("lbfr")&&$("lbfr").value.trim();const m=r?fqMHz(r):null;return m&&$("lbspk").checked?"split TX "+(m<1000?String(+(m*1000).toFixed(2))+" kHz":String(+m.toFixed(3))+" MHz"):""})(),(rs||rr)?(rs||"–")+"/"+(rr||"–"):""].filter(Boolean).join(" · ")}
function setNow(force){const n=nowF();for(const [id,v] of [["lbd",n.d],["lbt",n.t]]){const el=$(id);if(el&&(force||el.dataset.auto==="1")){el.value=v;if(force)el.dataset.auto="1"}}msSum()}
function setRst(){const m=$("lbm").value,d=rstDef(m);for(const id of ["lbrs","lbrr"]){const el=$(id);if(el.dataset.auto==="1")el.value=d;el.placeholder=d||(m==="CW"?"599":"-10")}msSum()}
function selMode(v){const s=$("lbm");v=String(v||"").toUpperCase();if(v==="USB"||v==="LSB")v="SSB";if(!v)return;if(![...s.options].some(o=>o.value===v)){const o=document.createElement("option");o.value=v;o.textContent=v;s.appendChild(o)}s.value=v}
function msg(t,bad){const m=$("lbmsg");if(m){m.textContent=t;m.classList.toggle("lbbad",!!bad)}}
function clearForm(){EDIT=null;FORCE=null;OLDF=null;const f=$("lbf");if(!f)return;spShow(false);for(const id of ["lbcall","lbfq","lbfr","lbxs","lbxr","lbn","lbg","lbc","lbqth","lbto","lbpw","lbrt","lbrf","lbpm","lbsat","lbvia"])$(id).value="";try{bnShow()}catch(_){}$("lbqs").checked=false;$("lbqr").checked=false;$("lbmore").open=false;wbSet("");for(const id of ["lbrs","lbrr","lbd","lbt"])$(id).dataset.auto="1";
  $("lbsave").textContent=T("Apuntar QSO","Log QSO");$("lbcan").hidden=true;setNow(true);setRst()}
function fill(o){/* o: {call,b,mode,mhz,rt,rf} */const f=$("lbf");if(!f)return;clearForm();$("lbcall").value=String(o.call||"").toUpperCase();
  if(o.b!=null&&o.b!==""&&BK()[+o.b])$("lbb").value=String(+o.b);if(o.mhz)$("lbfq").value=fKz(o.mhz);if(o.mode)selMode(o.mode);setRst();
  if(o.rt){$("lbrt").value=o.rt;$("lbrf").value=o.rf||"";$("lbmore").open=true}
  /* QO-100: bajada en 10489,5–10490 MHz */if(o.mhz>=10489.4&&o.mhz<=10490.1){$("lbpm").value="SAT";$("lbsat").value="QO-100";$("lbmore").open=true}
  wbSoon()}
function readForm(){const call=$("lbcall").value.toUpperCase().replace(/\s+/g,"");
  if(!/^[A-Z0-9/]{3,20}$/.test(call)||!/\d/.test(call)||!/[A-Z]/.test(call))return {err:T("Escribe un indicativo válido.","Enter a valid callsign.")};
  if($("lbd").dataset.auto==="1"&&$("lbt").dataset.auto==="1"&&!EDIT)setNow(true);
  const d=$("lbd").value,tm=$("lbt").value.trim().match(/^(\d{1,2})[:.h]?(\d{2})$/),t=tm&&+tm[1]<24&&+tm[2]<60?z2(+tm[1])+":"+tm[2]:"";if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!t)return {err:T("Pon la fecha y la hora UTC (hora en 24 h, por ejemplo 18:05).","Enter the UTC date and time (24-hour time, for example 18:05).")};
  const ts=Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),+t.slice(0,2),+t.slice(3,5));if(!isFinite(ts))return {err:T("Fecha u hora no válidas.","Invalid date or time.")};
  if(ts>Date.now()+10*60e3)return {err:T("La fecha y hora están en el futuro: revisa que sean UTC.","The date and time are in the future: check they are UTC.")};
  const b=+$("lbb").value;let mhz=null;const fv=$("lbfq").value.trim();
  if(fv){mhz=fqMHz(fv);
    if(mhz==null)return {err:T("No entiendo la frecuencia. Ejemplo: 14.205 o 14205.","Frequency not understood. Example: 14.205 or 14205.")};
    const bi=bIdx(mhz);if(bi==null)return {err:T("Esa frecuencia no está en ninguna banda de radioaficionado de la plataforma.","That frequency is not in any amateur band on the platform.")};
    if(bi!==b)return {err:T(`La frecuencia es de ${BNAME(bi)}, no de ${BNAME(b)}.`,`That frequency is on ${BNAME(bi)}, not ${BNAME(b)}.`)}}
  let band=BK()[b].toLowerCase();if(BK()[b]==="SHF"){const r=mhz&&SHFB.find(x=>mhz>=x[0]&&mhz<=x[1]);if(!r)return {err:T("En SHF hace falta la frecuencia (por ejemplo 10368.200).","SHF needs the frequency (for example 10368.200).")};band=r[2]}
  const ml=MODEL.find(m=>m[0]===$("lbm").value),mode=ml?ml[1]:$("lbm").value,sub=ml&&ml[2]?ml[2]:"";
  const f={CALL:call,QSO_DATE:d.replace(/-/g,""),TIME_ON:t.replace(":","").slice(0,4),BAND:band,MODE:mode};if(sub)f.SUBMODE=sub;
  if(mhz)f.FREQ=String(+mhz.toFixed(6));
  const put=(k,id,up)=>{let v=$(id).value.trim();if(up)v=v.toUpperCase();if(v)f[k]=v};put("RST_SENT","lbrs");put("RST_RCVD","lbrr");put("NAME","lbn");put("GRIDSQUARE","lbg",true);put("COMMENT","lbc");
  if(f.GRIDSQUARE&&!/^[A-R]{2}\d{2}([A-X]{2}(\d{2})?)?$/.test(f.GRIDSQUARE))return {err:T("El locator no es válido (ejemplo: IM98PP).","Invalid locator (example: IM98PP).")};
  put("QTH","lbqth");put("STX_STRING","lbxs");put("SRX_STRING","lbxr");{/* 2.18.4: split claro. ADIF: FREQ es donde transmite quien anota y FREQ_RX donde recibe. «Frecuencia» es la del DX (donde le oías = tu RX); el campo de split es la tuya de TX */
   const rv=$("lbspk").checked?$("lbfr").value.trim():"";if(rv){const rm=fqMHz(rv);if(rm==null)return {err:T("No entiendo tu frecuencia de transmisión. Ejemplo: 14210.","Your transmit frequency was not understood. Example: 14210.")};const rb=bIdx(rm);if(rb==null)return {err:T("Tu frecuencia de transmisión no está en ninguna banda de radioaficionado.","Your transmit frequency is not in any amateur band.")};
    if(mhz){f.FREQ_RX=String(+mhz.toFixed(6));f.BAND_RX=band}f.FREQ=String(+rm.toFixed(6));try{const bk=BK()[rb];if(bk&&bk!=="SHF")f.BAND=bk.toLowerCase()}catch(_){}}}const to=$("lbto").value.trim();if(to){const m=to.match(/^(\d{1,2})[:.h]?(\d{2})$/);if(!m||+m[1]>23||+m[2]>59)return {err:T("La hora de fin no es válida (24 h, por ejemplo 18:20).","Invalid end time (24-hour, for example 18:20).")};f.TIME_OFF=z2(+m[1])+m[2]}
  const pw=$("lbpw").value.trim().replace(",",".");if(pw){if(!/^\d+(\.\d+)?$/.test(pw)||+pw<=0||+pw>2000)return {err:T("La potencia va en vatios (por ejemplo 100).","Power goes in watts (for example 100).")};f.TX_PWR=String(+pw)}
  const rt=$("lbrt").value,rf=$("lbrf").value.trim().toUpperCase();if(rf){if(!rt)return {err:T("Elige qué tipo de referencia es (POTA, SOTA…).","Choose the reference type (POTA, SOTA…).")};if(REFK[rt])f[REFK[rt]]=rf;else{if(rt!=="SIG")f.SIG=rt;f.SIG_INFO=rf}}
  const pm=$("lbpm").value;if(pm)f.PROP_MODE=pm;put("SAT_NAME","lbsat",true);if(f.SAT_NAME&&!f.PROP_MODE)f.PROP_MODE="SAT";put("QSL_VIA","lbvia");
  return {f,ts}}
let ADDED=null,FORCE=null,OLDF=null;async function save(ev){ev.preventDefault();ADDED=null;const r=readForm();if(r.err){msg(r.err,true);FORCE=null;return}const f=r.f;
  const qsl=(k,on,old)=>{if(on)f[k]="Y";else if(old&&String(old[k]||"").toUpperCase()==="Y")f[k]="N";else if(old&&old[k])f[k]=old[k]};
  try{if(EDIT){const {t,s}=await os("readwrite");const old=await P(s.get(EDIT));const keep=Object.assign({},old?old.f:{});
      qsl("QSL_SENT",$("lbqs").checked,keep);qsl("QSL_RCVD",$("lbqr").checked,keep);
      for(const k of ["FREQ","SUBMODE","RST_SENT","RST_RCVD","NAME","GRIDSQUARE","COMMENT","QSL_SENT","QSL_RCVD",...MORE])delete keep[k];const nf=Object.assign(keep,f);
      if(old&&callOf(old.f)!==callOf(nf)){delete nf.DXCC;delete nf.COUNTRY}if(!nf.DXCC){const dx=dxOf(nf);if(dx)nf.DXCC=String(dx)}
      const rec=mkRec(nf,r.ts,EDIT);s.put(rec);await done(t);memPut(rec);msg(T(`Cambios guardados en ${callOf(nf)}.`,`Changes saved for ${callOf(nf)}.`))}
    else{qsl("QSL_SENT",$("lbqs").checked,null);qsl("QSL_RCVD",$("lbqr").checked,null);const dx=dxOf(f);if(dx)f.DXCC=String(dx);let my="";try{my=(localStorage.getItem("acracb_mycall")||"").toUpperCase().trim()}catch(e){}
      if(/^[A-Z0-9/]{3,20}$/.test(my))f.STATION_CALLSIGN=my;try{const l=($("loc")&&$("loc").value||"").toUpperCase().trim();if(/^[A-R]{2}\d{2}([A-X]{2}(\d{2})?)?$/.test(l))f.MY_GRIDSQUARE=l}catch(e){}
      /* repetido, como en QRZ: mismo indicativo, banda y modo a menos de 30 minutos. Un segundo toque lo apunta igualmente */
      const k=keyOf(f),sig=k+"|"+r.ts;const {s:s0}=await os("readonly");const same=await P(s0.index("k").getAll(k));const dup=same.find(x=>Math.abs(x.ts-r.ts)<TOL);
      if(dup&&FORCE!==sig){FORCE=sig;const dd=new Date(dup.ts);$("lbsave").textContent=T("Apuntar igualmente","Log it anyway");
        msg(T(`${callOf(f)} ya está apuntado en ${BNAME(+$("lbb").value)} ${$("lbm").value} a las ${z2(dd.getUTCHours())}:${z2(dd.getUTCMinutes())} UTC. Si es otro QSO, pulsa «Apuntar igualmente».`,`${callOf(f)} is already logged on ${BNAME(+$("lbb").value)} ${$("lbm").value} at ${z2(dd.getUTCHours())}:${z2(dd.getUTCMinutes())} UTC. If it is another QSO, press «Log it anyway».`),true);return}
      FORCE=null;keepBase();const {t,s}=await os("readwrite");const rec=mkRec(f,r.ts);const aq=s.add(rec);await done(t);rec.id=aq.result;memPut(rec);ADDED=f;keepSafe();
      msg(T(`Apuntado: ${callOf(f)}, ${BNAME(+$("lbb").value)} ${$("lbm").value}, ${f.TIME_ON.slice(0,2)}:${f.TIME_ON.slice(2)} UTC.`,`Logged: ${callOf(f)}, ${BNAME(+$("lbb").value)} ${$("lbm").value}, ${f.TIME_ON.slice(0,2)}:${f.TIME_ON.slice(2)} UTC.`))}
    const wasEdit=!!EDIT,keepB=$("lbb").value,keepM=$("lbm").value,keepF=EDIT?"":$("lbfq").value;clearForm();$("lbb").value=keepB;selMode(keepM);$("lbfq").value=keepF;setRst();
    PAGE=0;if(ADDED&&!wasEdit)await addOne(ADDED);else await resum();await list();try{$("lbcall").focus({preventScroll:true})}catch(e){}}
  catch(e){msg(T("No se pudo guardar en este navegador (¿modo privado sin espacio?).","Could not save in this browser (private mode with no storage?)."),true)}}
async function edit(id){const {s}=await os("readonly");const r=await P(s.get(id));if(!r)return;clearForm();EDIT=id;const f=r.f;
  $("lbcall").value=callOf(f);const d=new Date(r.ts||Date.now());$("lbd").value=`${d.getUTCFullYear()}-${z2(d.getUTCMonth()+1)}-${z2(d.getUTCDate())}`;$("lbt").value=`${z2(d.getUTCHours())}:${z2(d.getUTCMinutes())}`;
  for(const id2 of ["lbd","lbt","lbrs","lbrr"])$(id2).dataset.auto="0";
  const bk=bandKey(f),bi=BK().indexOf(bk);if(bi>=0)$("lbb").value=String(bi);$("lbfq").value=f.FREQ_RX?fKz(+f.FREQ_RX):f.FREQ?fKz(+f.FREQ):"";if(f.FREQ_RX&&f.BAND_RX){const bi2=BK().indexOf(String(f.BAND_RX).toUpperCase());if(bi2>=0)$("lbb").value=String(bi2)}selMode(f.SUBMODE&&MODEL.some(m=>m[0]===String(f.SUBMODE).toUpperCase())?f.SUBMODE:f.MODE);
  $("lbrs").value=f.RST_SENT||"";$("lbrr").value=f.RST_RCVD||"";$("lbn").value=f.NAME||"";$("lbg").value=f.GRIDSQUARE||"";$("lbc").value=f.COMMENT||"";
  $("lbqth").value=f.QTH||"";$("lbfr").value=f.FREQ_RX&&f.FREQ?fKz(+f.FREQ):"";spShow(!!(f.FREQ_RX&&f.FREQ));$("lbxs").value=f.STX_STRING||"";$("lbxr").value=f.SRX_STRING||"";try{bnShow()}catch(_){}$("lbto").value=f.TIME_OFF?String(f.TIME_OFF).slice(0,2)+":"+String(f.TIME_OFF).slice(2,4):"";$("lbpw").value=f.TX_PWR||"";
  const rk=Object.keys(REFK).find(x=>f[REFK[x]]);if(rk){$("lbrt").value=rk;$("lbrf").value=f[REFK[rk]]}else if(f.SIG_INFO){const sg=String(f.SIG||"").toUpperCase();$("lbrt").value=sg==="WWBOTA"?"WWBOTA":"SIG";$("lbrf").value=f.SIG_INFO}
  $("lbpm").value=PROPS.some(x=>x[0]===String(f.PROP_MODE||"").toUpperCase())?String(f.PROP_MODE).toUpperCase():"";$("lbsat").value=f.SAT_NAME||"";$("lbvia").value=f.QSL_VIA||"";
  $("lbqs").checked=String(f.QSL_SENT||"").toUpperCase()==="Y";$("lbqr").checked=String(f.QSL_RCVD||"").toUpperCase()==="Y";
  $("lbmore").open=true;msSum();
  $("lbsave").textContent=T("Guardar cambios","Save changes");$("lbcan").hidden=false;
  msg(confOf(f)?T(`Editando ${callOf(f)}. Está confirmado (${cfBy(f).join(", ")}): si cambias indicativo, banda, modo, fecha u hora, puede dejar de coincidir con el del otro.`,`Editing ${callOf(f)}. It is confirmed (${cfBy(f).join(", ")}): if you change callsign, band, mode, date or time, it may no longer match the other station's.`):
    T(`Editando ${callOf(f)}. Cambia lo que quieras y pulsa «Guardar cambios».`,`Editing ${callOf(f)}. Change what you need and press «Save changes».`));wbSoon();
  try{$("lbf").scrollIntoView({block:"nearest",behavior:"smooth"});$("lbcall").focus({preventScroll:true})}catch(e){}}
async function del(id){const {t,s}=await os("readwrite");s.delete(id);await done(t);memDel(id);if(EDIT===id)clearForm();await resum();await list()}

/* de dónde viene la confirmación */
function cfBy(f){const u=k=>String(f[k]||"").toUpperCase(),o=[];if(u("APP_QRZLOG_STATUS")==="C")o.push("QRZ");if(u("LOTW_QSL_RCVD")==="Y")o.push("LoTW");if(u("QSL_RCVD")==="Y")o.push("QSL");if(u("EQSL_QSL_RCVD")==="Y")o.push("eQSL");return o}
/* ---------- «ya trabajado» al escribir el indicativo ---------- */
function wbSet(h){const el=$("lbwb");if(el){el.innerHTML=h;el.hidden=!h}}
let WBT=0;function wbSoon(){clearTimeout(WBT);WBT=setTimeout(()=>{wb().catch(()=>{})},250)}
async function wb(){const el=$("lbwb");if(!el)return;const call=$("lbcall").value.toUpperCase().replace(/\s+/g,"");if(call.length<3||!/\d/.test(call)){wbSet("");return}
  const b=+$("lbb").value,bk=BK()[b],bn=BNAME(b);const parts=[];
  let dx=0,nm="";try{const c=callEnt(call);if(c&&c.dxcc){dx=c.dxcc;nm=c.name||""}}catch(e){}
  if(dx){const e=(typeof LOG!=="undefined"&&LOG&&LOG.e&&LOG.e[dx])||null;
    if(!e)parts.push(`<b class="lbnew">${T("Entidad nueva","New entity")}</b>: ${e2(nm)}`);
    else if(!e[bk])parts.push(`<b class="lbnew">${T("Banda nueva","New band")}</b>: ${e2(nm)} ${T("en","on")} ${e2(bn)}`+(Object.values(e).includes("C")?T(" (ya confirmada en otras bandas)"," (already confirmed on other bands)"):""));
    else parts.push(e[bk]==="C"?T(`${e2(nm)} ya confirmada en ${e2(bn)}`,`${e2(nm)} already confirmed on ${e2(bn)}`):T(`${e2(nm)} trabajada en ${e2(bn)}, sin confirmar`,`${e2(nm)} worked on ${e2(bn)}, not confirmed`))}
  try{const M=await memBuild();const mine=M.filter(x=>x.c===call&&x.id!==EDIT);if(call!==$("lbcall").value.toUpperCase().replace(/\s+/g,""))return;
    if(mine.length){const last=mine[0],d=new Date(last.ts),loc=EN()?"en-GB":"es-ES";const lb=BK().indexOf(last.bk);
      parts.push(T(`Ya trabajado ${mine.length===1?"1 vez":mine.length+" veces"}`,`Worked ${mine.length===1?"once":mine.length+" times"} before`)+`: ${T("último","last")} ${e2(d.toLocaleDateString(loc,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}))}, ${e2(lb>=0?BNAME(lb):last.bk)} ${e2(last.mk)}`+(mine.some(x=>x.cf)?` · ${T("confirmado","confirmed")}`:""));
      const sb=mine.filter(x=>x.bk===bk&&x.mk===modeKey({MODE:(MODEL.find(m=>m[0]===$("lbm").value)||[])[1]||$("lbm").value,SUBMODE:(MODEL.find(m=>m[0]===$("lbm").value)||[])[2]||""}));if(sb.length)parts.push(T(`ya en ${e2(bn)} ${e2($("lbm").value)}`,`already on ${e2(bn)} ${e2($("lbm").value)}`))}
    else if(dx)parts.push(T("primer QSO con esta estación","first QSO with this station"))}catch(e){}
  wbSet(parts.join(" · "))}
/* ---------- que el navegador no lo borre, y copias ---------- */
let PERS=null;async function keepSafe(){try{if(navigator.storage&&navigator.storage.persisted){PERS=await navigator.storage.persisted();if(!PERS&&navigator.storage.persist)PERS=await navigator.storage.persist()}}catch(e){}safeTxt()}
function safeTxt(){const el=$("lbsafe");if(!el)return;const io=$("lbios");if(!NQ){el.innerHTML="";if(io)io.textContent=T("importar · exportar","import · export");return}const x=+ls.get(KX)||0,days=x?Math.floor((Date.now()-x)/864e5):null;
  const bk=x?(days<1?T("hoy","today"):T(`hace ${days} ${days===1?"día":"días"}`,`${days} ${days===1?"day":"days"} ago`)):"";
  const old=!x||days>30;
  el.innerHTML=(PERS?T("Protegido: el navegador no lo borrará para liberar espacio. ","Protected: the browser will not delete it to free up space. "):
    T("El navegador puede borrar los datos de una web que no usas en un tiempo (Safari, tras 7 días sin abrirla; en iPhone y iPad no pasa si añades la plataforma a la pantalla de inicio). ","The browser may delete a website's data if you do not use it for a while (Safari, after 7 days without opening it; on iPhone and iPad this does not happen if you add the platform to the home screen). "))+
    `<span class="${old?"lbold":""}">${x?T(`Última copia en ADIF: ${bk}.`,`Last ADIF backup: ${bk}.`):T("Aún no has exportado ninguna copia: pulsa «Exportar ADIF» y guárdala.","You have not exported a backup yet: press «Export ADIF» and keep it.")}</span>`;if(io){io.className="lbms"+(old?" lbold":"");io.textContent=x?T(`última copia ${bk}`,`last backup ${bk}`):T("sin copia todavía","no backup yet")}}

/* ---------- lista ---------- */
function rowHTML(r){const f=r.f,d=new Date(r.ts||0),loc=EN()?"en-GB":"es-ES";
  const dd=r.ts?d.toLocaleDateString(loc,{day:"numeric",month:"short",year:"2-digit",timeZone:"UTC"}):"—",hh=r.ts?z2(d.getUTCHours())+":"+z2(d.getUTCMinutes()):"";
  const bk=bandKey(f),bi=BK().indexOf(bk),bn=bk==="SHF"&&f.BAND?String(f.BAND).toLowerCase().replace(/(\d)(c?m)$/,"$1 $2"):bi>=0?BNAME(bi):bk;
  const m=String(f.SUBMODE||f.MODE||"").toUpperCase(),rst=(f.RST_SENT||f.RST_RCVD)?`${e2(f.RST_SENT||"–")}/${e2(f.RST_RCVD||"–")}`:"";
  const fq=(f.FREQ_RX||f.FREQ)?fShowK(+(f.FREQ_RX||f.FREQ))+" MHz"+(f.FREQ_RX&&f.FREQ?T(" · split: tú en "," · split: you on ")+fShowK(+f.FREQ)+" MHz":""):"",cb=cfBy(f),cf=confOf(f);let ent="";try{const dx=dxOf(f);if(dx&&typeof dxName==="function")ent=dxName(dx)||""}catch(e){}
  const ref=f.POTA_REF?"POTA "+f.POTA_REF:f.SOTA_REF?"SOTA "+f.SOTA_REF:f.WWFF_REF?"WWFF "+f.WWFF_REF:f.IOTA?"IOTA "+f.IOTA:f.SIG_INFO?((f.SIG?f.SIG+" ":"")+f.SIG_INFO):"";
  const pr=f.SAT_NAME?T("vía ","via ")+f.SAT_NAME:f.PROP_MODE&&PROPS.find(x=>x[0]===String(f.PROP_MODE).toUpperCase())?T(...PROPS.find(x=>x[0]===String(f.PROP_MODE).toUpperCase()).slice(1)):"";
  const it=(k,v)=>v?`<span><i>${k}</i> ${e2(v)}</span>`:"";
  const cft=cf?T("Confirmado","Confirmed")+" ("+cb.filter(x=>x!=="eQSL").join(", ")+")":cb.length?"eQSL":T("Sin confirmar","Not confirmed");
  return `<details class="lbr3" data-id="${r.id}"><summary><span class="lbdt">${e2(dd)} <b>${e2(hh)}</b></span><b class="lbcs">${e2(callOf(f))}</b><span class="lbbd">${e2(bn)}</span><span class="lbmd">${e2(m)}</span><span class="lbrst">${rst}</span><span class="lbok${cf?" y":""}" title="${e2(cft)}" aria-label="${e2(cft)}">${cf?"✓":""}</span></summary>`+
    `<div class="lbdet">${it(T("Entidad","Entity"),ent)}${it(T("Frecuencia","Frequency"),fq)}${it(T("Nombre","Name"),f.NAME)}${it("QTH",f.QTH)}${it("Locator",f.GRIDSQUARE)}${it(T("Referencia","Reference"),ref)}${it(T("Propagación","Propagation"),pr)}${it(T("Potencia","Power"),f.TX_PWR?f.TX_PWR+" W":"")}${it("QSL",cft)}${it(T("Notas","Notes"),f.COMMENT)}`+
    `<span class="lbbt"><button type="button" class="btn" data-lbe="${r.id}" aria-label="${T("Editar","Edit")} ${e2(callOf(f))}">${T("Editar","Edit")}</button><button type="button" class="btn lbdel" data-lbd="${r.id}" aria-label="${T("Borrar","Delete")} ${e2(callOf(f))}">${T("Borrar","Delete")}</button></span></div></details>`}
let FB="",FM="",FS="";const filt=()=>!!(Q.trim()||FB||FM||FS);
/* 2.15.13: buscar también por entidad («japón», «canarias»): indicativo → entidad, guardado en memoria */
const NRM=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim();
const CE=new Map();function entOfCall(c){if(!CE.has(c)){let d=0;try{const r=callEnt(c);d=r&&r.dxcc||0}catch(e){}CE.set(c,String(d))}return CE.get(c)}
let EQK="",EQS=null;function entIds(raw){const n=NRM(raw);if(n.length<3||/\d/.test(n))return null;if(n===EQK)return EQS;EQK=n;EQS=null;
  try{const D=typeof DXDg==="function"?DXDg().d:null;if(D){const o=new Set();for(const k of Object.keys(D)){let nm="";try{nm=typeof dxName==="function"?dxName(+k):""}catch(e){}if(NRM(nm).includes(n)||NRM(D[k]&&D[k][1]).includes(n))o.add(String(k))}if(o.size)EQS=o}}catch(e){}return EQS}
function sel(M){const q=Q.toUpperCase().replace(/\s+/g,""),es=entIds(Q);return M.filter(x=>(!q||(x.c||"").includes(q)||(es&&es.has(entOfCall(x.c))))&&(!FB||x.bk===FB)&&(!FM||x.mk===FM)&&(!FS||(FS==="c"?x.cf:!x.cf)))}
let LQ=0;async function list(){const box=$("lblist");if(!box)return;const my=++LQ;const rows=[];let tot=0;const q=Q.toUpperCase().replace(/\s+/g,"");const from=PAGE*PG;
  try{const M=await memBuild();const hit=filt()?sel(M):M;tot=hit.length;const ids=hit.slice(from,from+PG).map(x=>x.id);
    if(ids.length){const {s}=await os("readonly");const got=await Promise.all(ids.map(id=>P(s.get(id))));got.forEach(r=>{if(r)rows.push(r)})}}catch(e){box.innerHTML=`<p class="note">${T("Este navegador no deja guardar el libro de guardia (quizá el modo privado). Prueba en una ventana normal.","This browser does not allow saving the logbook (maybe private mode). Try a normal window.")}</p>`;return}
  if(my!==LQ)return;
  const pages=Math.max(1,Math.ceil(tot/PG));if(PAGE>=pages&&PAGE>0){PAGE=pages-1;return list()}
  let st="";try{if(!filt()&&typeof LOG!=="undefined"&&LOG&&LOG.e){const E=Object.values(LOG.e),cf=E.filter(v=>Object.values(v).includes("C")).length;st=T(` · ${fk(E.length)} entidades, ${fk(cf)} confirmadas`,` · ${fk(E.length)} entities, ${fk(cf)} confirmed`)}}catch(e){}
  const lb=$("libro");if(lb)lb.classList.toggle("lbempty",!NQ);const cn=$("lbn3");if(cn)cn.textContent=NQ?(filt()?T(`${fk(tot)} de ${fk(NQ)}`,`${fk(tot)} of ${fk(NQ)}`):fk(NQ)+st.replace(/^ · /," · ")):"";
  const head=tot?`<div class="lbr3 lbhd" aria-hidden="true"><span class="lbdt">${T("Fecha · UTC","Date · UTC")}</span><span class="lbcs">${T("Indicativo","Callsign")}</span><span class="lbbd">${T("Banda","Band")}</span><span class="lbmd">${T("Modo","Mode")}</span><span class="lbrst">RST</span><span class="lbok">QSL</span></div>`:
    `<p class="note lbnone">${filt()?T("Ningún QSO con este filtro.","No QSOs with this filter."):T("Todavía no hay QSO. Apunta el primero abajo o pulsa «Apuntar» en un spot del clúster.","No QSOs yet. Log the first one below or press «Log» on a cluster spot.")}</p>`;
  const pg=pages>1?`<div class="lbpg"><button type="button" class="btn" data-lbp="-1" ${PAGE?"":"disabled"}>${T("Más recientes","Newer")}</button><span>${T(`Página ${PAGE+1} de ${pages}`,`Page ${PAGE+1} of ${pages}`)}</span><button type="button" class="btn" data-lbp="1" ${PAGE<pages-1?"":"disabled"}>${T("Anteriores","Older")}</button></div>`:"";
  box.innerHTML=head+`<div class="lbrows3">${rows.map(rowHTML).join("")}</div>`+pg;const ex=$("lbexp");if(ex)ex.textContent=filt()&&tot?T(`Exportar ADIF (${fk(tot)})`,`Export ADIF (${fk(tot)})`):T("Exportar ADIF","Export ADIF");safeTxt();try{dxTab();iosTip();if(tot)bmStart()}catch(e){}}

/* ---------- exportar y borrar todo ---------- */
async function exportADIF(){const parts=[];let n=0;const d=new Date(),ver="";
  parts.push(`ACRACB Plataforma DX - libro de guardia\n<ADIF_VER:5>3.1.4 <PROGRAMID:6>ACRACB ${ver?`<PROGRAMVERSION:${blen(asc(ver))}>${asc(ver)} `:""}<CREATED_TIMESTAMP:15>${d.getUTCFullYear()}${z2(d.getUTCMonth()+1)}${z2(d.getUTCDate())} ${z2(d.getUTCHours())}${z2(d.getUTCMinutes())}${z2(d.getUTCSeconds())} <EOH>\n`);
  if(filt()){const ids=sel(await memBuild()).slice().reverse().map(x=>x.id);const {s}=await os("readonly");for(let i=0;i<ids.length;i+=500){const got=await Promise.all(ids.slice(i,i+500).map(id=>P(s.get(id))));got.forEach(r=>{if(r){parts.push(adifRec(r.f));n++}})}}
  else await each(r=>{parts.push(adifRec(r.f));n++},"ts","next");if(!n){msg(T("El libro de guardia está vacío: no hay nada que exportar.","The logbook is empty: nothing to export."),true);return}
  let my="";try{my=(localStorage.getItem("acracb_mycall")||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}catch(e){}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(parts,{type:"text/plain;charset=utf-8"}));a.download=`libro${my?"_"+my:""}_${d.getUTCFullYear()}${z2(d.getUTCMonth()+1)}${z2(d.getUTCDate())}.adi`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  if(!filt())ls.set(KX,String(Date.now()));safeTxt();
  msg(T(`Exportados ${fk(n)} QSO en ADIF${filt()?" (los del filtro)":""}. Súbelo a QRZ (Logbook → Settings → Import), LoTW o Club Log.`,`Exported ${fk(n)} ${n===1?"QSO":"QSOs"} as ADIF${filt()?" (the filtered ones)":""}. Upload it to QRZ (Logbook → Settings → Import), LoTW or Club Log.`))}
/* ---------- 2.19.15: exportar en Cabrillo 3.0, el formato que piden los concursos para enviar el log ---------- */
const CABC=["CQ-WW-CW","CQ-WW-SSB","CQ-WW-RTTY","CQ-WPX-CW","CQ-WPX-SSB","CQ-WPX-RTTY","CQ-160-CW","CQ-160-SSB","ARRL-DX-CW","ARRL-DX-SSB","IARU-HF"];
function cabHTML(){const g=k=>ls.get("acracb_cab_"+k)||"";const now=new Date(),from=new Date(now.getTime()-48*3600e3);const dI=d=>d.toISOString().slice(0,10),tI=d=>d.toISOString().slice(11,16);
  const op=(id,opts,v)=>`<select id="${id}">${opts.map(([k,l])=>`<option value="${k}"${k===v?" selected":""}>${l}</option>`).join("")}</select>`;
  return `<div class="lbcabf" id="lbcabf" hidden><p class="note">${T("Elige el concurso y las horas (UTC) que duró: se exportan los QSO de ese intervalo. Revisa que cada QSO tenga apuntado el intercambio enviado y el recibido.","Choose the contest and its hours (UTC): the QSOs in that interval are exported. Check that each QSO has the sent and received exchange logged.")}</p><p class="note" id="lbcabn"></p><div class="lbcabg">`+
   `<label>${T("Concurso (nombre Cabrillo)","Contest (Cabrillo name)")}<input id="lbcc" list="lbccl" autocomplete="off" spellcheck="false" value="${e2(g("c"))}" placeholder="CQ-WW-SSB"><datalist id="lbccl">${CABC.map(c=>`<option value="${c}">`).join("")}</datalist></label>`+
   `<label>${T("Fecha de inicio (UTC)","Start date (UTC)")}<input type="date" id="lbcd1" value="${dI(from)}"></label><label>${T("Hora de inicio (UTC)","Start time (UTC)")}<input type="time" id="lbct1" value="${tI(from)}"></label>`+
   `<label>${T("Fecha de fin (UTC)","End date (UTC)")}<input type="date" id="lbcd2" value="${dI(now)}"></label><label>${T("Hora de fin (UTC)","End time (UTC)")}<input type="time" id="lbct2" value="${tI(now)}"></label>`+
   `<label>${T("Operador","Operator")}${op("lbcop",[["SINGLE-OP",T("Uno solo","Single op")],["MULTI-OP",T("Varios","Multi op")],["CHECKLOG",T("Solo comprobación (checklog)","Checklog")]],g("op")||"SINGLE-OP")}</label>`+
   `<label>${T("Asistido","Assisted")}${op("lbcas",[["NON-ASSISTED",T("No (sin clúster)","No (no cluster)")],["ASSISTED",T("Sí (con clúster)","Yes (with cluster)")]],g("as")||"NON-ASSISTED")}</label>`+
   `<label>${T("Potencia","Power")}${op("lbcpw",[["",T("Según tu estación","From your station")],["QRP","QRP"],["LOW","LOW"],["HIGH","HIGH"]],g("pw"))}</label>`+
   `<label>${T("Nombre (opcional)","Name (optional)")}<input id="lbcnm" autocomplete="name" value="${e2(g("nm"))}"></label>`+
   `<label>${T("Correo (opcional)","Email (optional)")}<input id="lbcem" type="email" autocomplete="email" value="${e2(g("em"))}"></label>`+
   `</div><div class="lbiobt"><button type="button" class="btn" id="lbcgo">${T("Descargar el archivo Cabrillo","Download the Cabrillo file")}</button></div></div>`}
/* 2.19.21: si estás en Modo Concursos con un concurso elegido, se rellenan su nombre Cabrillo y sus fechas y horas (en curso o el último, hasta 10 días) */
const CABID={cqww:"CQ-WW-",wpx:"CQ-WPX-",arrl:"ARRL-DX-",cq160:"CQ-160-",wae:"DARC-WAEDC-",iaru:"IARU-HF",arrl10:"ARRL-10",arrl160:"ARRL-160",iota:"RSGB-IOTA",wwdigi:"WW-DIGI",rdxc:"RDXC",spdx:"SPDX"};
function cabPrefill(){try{{const now=new Date(),from=new Date(now.getTime()-48*3600e3);$("lbcd1").value=from.toISOString().slice(0,10);$("lbct1").value=from.toISOString().slice(11,16);$("lbcd2").value=now.toISOString().slice(0,10);$("lbct2").value=now.toISOString().slice(11,16);const n=$("lbcabn");if(n)n.textContent=""}const inC=(typeof st!=="undefined"&&st.mode==="contest")||document.body.classList.contains("contest");const cs=$("contest");let plan=cs&&cs.value;if(!plan){try{plan=store.get("contest")}catch(_){}}
  if(!plan||!(inC||(window.ACRACB_ctNow&&window.ACRACB_ctNow().some(x=>x.plan===plan))))return;
  let id=CABID[plan];const mm=String(($("modesel")&&$("modesel").value)||"").toLowerCase();const mt=mm==="cw"?"CW":mm==="rtty"?"RTTY":"SSB";
  if(id&&id.endsWith("-"))id+=mt;const box=$("lbcc");if(id&&box&&!box.dataset.user){box.value=id}
  const w=window.ACRACB_ctWin&&window.ACRACB_ctWin(plan);if(w){const d=x=>x.toISOString().slice(0,10),t=x=>x.toISOString().slice(11,16);const en=new Date(Math.min(+w.en-6e4,Date.now()));
    $("lbcd1").value=d(w.st);$("lbct1").value=t(w.st);$("lbcd2").value=d(en);$("lbct2").value=t(en);
    const n=$("lbcabn");if(n)n.textContent=T(`Rellenado con ${w.name}: comprueba que el nombre Cabrillo es el que piden sus bases.`,`Filled in with ${w.name}: check that the Cabrillo name is the one its rules ask for.`)}
  else{const n=$("lbcabn");if(n)n.textContent=id?T("Nombre del concurso rellenado; no se ha celebrado en los últimos 10 días, así que elige tú las fechas.","Contest name filled in; it has not been held in the last 10 days, so choose the dates yourself."):""}}catch(e){}}
function cabMode(f){const m=String(f.MODE||"").toUpperCase(),sm=String(f.SUBMODE||"").toUpperCase();if(m==="CW")return "CW";if(/^(SSB|USB|LSB|AM)$/.test(m)||/^(USB|LSB)$/.test(sm))return "PH";if(m==="FM")return "FM";if(m==="RTTY")return "RY";return "DG"}
const CABV={"6m":"50","4m":"70","2m":"144","1.25m":"222","70cm":"432","33cm":"902","23cm":"1.2G","13cm":"2.3G","9cm":"3.4G","6cm":"5.7G","3cm":"10G"};
const CABE={"160m":1800,"80m":3500,"60m":5300,"40m":7000,"30m":10100,"20m":14000,"17m":18068,"15m":21000,"12m":24890,"10m":28000};
function cabFreq(f){const mhz=+f.FREQ,b=String(f.BAND||"").toLowerCase();if(CABV[b])return CABV[b];if(isFinite(mhz)&&mhz>0){if(mhz>=50){for(const [k,v] of [[50,"50"],[70,"70"],[144,"144"],[222,"222"],[420,"432"],[902,"902"],[1240,"1.2G"]])if(mhz>=k&&mhz<k*1.2)return v}return String(Math.round(mhz*1000))}
  return CABE[b]?String(CABE[b]):""}
async function exportCab(){const v=id=>($(id)&&$(id).value||"").trim();const C=v("lbcc").toUpperCase().replace(/\s+/g,"-");
  if(!C){msg(T("Escribe el nombre del concurso tal como lo pide en sus bases (por ejemplo CQ-WW-SSB).","Type the contest name as its rules ask (for example CQ-WW-SSB)."),true);$("lbcc").focus();return}
  const t1=Date.parse(v("lbcd1")+"T"+(v("lbct1")||"00:00")+":00Z"),t2=Date.parse(v("lbcd2")+"T"+(v("lbct2")||"23:59")+":59Z");
  if(!isFinite(t1)||!isFinite(t2)||t2<=t1){msg(T("Revisa las fechas: el fin tiene que ser posterior al inicio.","Check the dates: the end must be after the start."),true);return}
  const qs=[];await each(r=>{if(r.ts>=t1&&r.ts<=t2)qs.push(r.f)},"ts","next");
  if(!qs.length){msg(T("No hay QSO apuntados en ese intervalo.","There are no QSOs logged in that interval."),true);return}
  let my="";try{my=(localStorage.getItem("acracb_mycall")||"").toUpperCase().trim()}catch(e){}my=my||String(qs[0].STATION_CALLSIGN||"").toUpperCase();
  if(!/^[A-Z0-9/]{3,20}$/.test(my)){msg(T("Falta tu indicativo: ponlo en tu estación antes de exportar.","Your callsign is missing: set it in your station before exporting."),true);return}
  const W=+($("eq")&&$("eq").value)||0,pw=v("lbcpw")||(W&&W<=5?"QRP":W&&W<=100?"LOW":W?"HIGH":"LOW");
  const ms=new Set(qs.map(cabMode)),bs=new Set(qs.map(f=>String(f.BAND||"").toLowerCase()).filter(Boolean));
  const mode=ms.size>1?"MIXED":({CW:"CW",PH:"SSB",FM:"FM",RY:"RTTY",DG:"DIGI"})[[...ms][0]];
  const band=bs.size===1?(CABV[[...bs][0]]?({"50":"6M","70":"4M","144":"2M","222":"222","432":"432","902":"902","1.2G":"1.2G"})[CABV[[...bs][0]]]||"ALL":[...bs][0].toUpperCase()):"ALL";
  for(const [k,id] of [["c","lbcc"],["op","lbcop"],["as","lbcas"],["pw","lbcpw"],["nm","lbcnm"],["em","lbcem"]])ls.set("acracb_cab_"+k,id==="lbcc"?C:v(id)||null);
  let loc="";try{loc=($("loc")&&$("loc").value||"").toUpperCase().trim()}catch(e){}
  const H=["START-OF-LOG: 3.0",`CALLSIGN: ${my}`,`CONTEST: ${C}`,`CATEGORY-OPERATOR: ${v("lbcop")||"SINGLE-OP"}`,`CATEGORY-ASSISTED: ${v("lbcas")||"NON-ASSISTED"}`,`CATEGORY-BAND: ${band}`,`CATEGORY-MODE: ${mode}`,`CATEGORY-POWER: ${pw}`,"CATEGORY-TRANSMITTER: ONE"];
  if(/^[A-R]{2}\d{2}([A-X]{2})?/.test(loc))H.push(`GRID-LOCATOR: ${loc.slice(0,6)}`);H.push("CREATED-BY: ACRACB Plataforma DX");
  const nm=asc(v("lbcnm")),em=asc(v("lbcem"));if(nm)H.push(`NAME: ${nm}`);if(em)H.push(`EMAIL: ${em}`);H.push(`OPERATORS: ${my}`);
  let sinX=0,sinF=0;const P_=(x,n)=>String(x).padEnd(n," ");
  const L=qs.map(f=>{const m=cabMode(f),d=String(f.QSO_DATE||""),t=String(f.TIME_ON||"").padEnd(4,"0");const fr=cabFreq(f);if(!fr)sinF++;
    const def=m==="PH"||m==="FM"?"59":"599";const xs=asc(String(f.STX_STRING||f.STX||"")).trim(),xr=asc(String(f.SRX_STRING||f.SRX||"")).trim();if(!xr)sinX++;
    const sc=String(f.STATION_CALLSIGN||my).toUpperCase();
    return `QSO: ${P_(fr||"0",5)} ${m} ${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)} ${t.slice(0,4)} ${P_(sc,13)} ${P_(asc(String(f.RST_SENT||def)),3)} ${P_(xs,6)} ${P_(callOf(f),13)} ${P_(asc(String(f.RST_RCVD||def)),3)} ${xr}`.trimEnd()});
  const txt=H.concat(L,["END-OF-LOG:",""]).join("\r\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"text/plain;charset=utf-8"}));a.download=`${my.replace(/\//g,"-")}_${C}.log`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  msg(T(`Exportados ${fk(L.length)} QSO en Cabrillo para ${C}.`,`Exported ${fk(L.length)} ${L.length===1?"QSO":"QSOs"} as Cabrillo for ${C}.`)+(sinX?T(` Atención: ${fk(sinX)} sin intercambio recibido; apúntalo antes de enviar el log.`,` Warning: ${fk(sinX)} without received exchange; log it before sending.`):"")+(sinF?T(` ${fk(sinF)} sin frecuencia ni banda.`,` ${fk(sinF)} without frequency or band.`):""),!!(sinX||sinF))}
async function clearAll(){const {t,s}=await os("readwrite");s.clear();await done(t);MEM=[];ls.set(KF,"1");ls.set(KB,null);clearForm();PAGE=0;await resum();await list();
  msg(T("Libro de guardia borrado de este dispositivo.","Logbook deleted from this device."))}

/* ---------- tarjeta ---------- */
function sumTxt(){const s=$("s_libro");if(s)s.textContent=NQ?T(`${fk(NQ)} QSO`,`${fk(NQ)} ${NQ===1?"QSO":"QSOs"}`):T("Apunta tus QSO","Log your QSOs")}
/* 2.15.13: entidades por banda, como en QRZ: ✓ confirmada, • trabajada sin confirmar */
function dxTab(){const S=$("lbdxs"),B=$("lbdx");let E={};try{E=(typeof LOG!=="undefined"&&LOG&&LOG.e)||{}}catch(e){}
  const ids=Object.keys(E);const cf=ids.filter(k=>Object.values(E[k]).includes("C")).length;
  if(S)S.textContent=ids.length?T(`${fk(ids.length)} trabajadas · ${fk(cf)} confirmadas`,`${fk(ids.length)} worked · ${fk(cf)} confirmed`):T("todavía ninguna","none yet");
  const dd=$("lbdxf");if(dd)dd.hidden=!ids.length;if(!B||!dd||!dd.open||!ids.length)return;
  const cols=ORD.filter(i=>ids.some(k=>E[k][BK()[i]]));const nm=k=>{try{return dxName(+k)||k}catch(e){return k}};
  const rows=ids.map(k=>[k,nm(k)]).sort((a,b)=>a[1].localeCompare(b[1],EN()?"en":"es"));
  const tot=cols.map(i=>{const b=BK()[i];let w=0,c=0;for(const k of ids){const v=E[k][b];if(v){w++;if(v==="C")c++}}return [w,c]});
  B.innerHTML=`<table class="lbdxt"><thead><tr><th scope="col">${T("Entidad","Entity")}</th>${cols.map(i=>`<th scope="col">${e2(BNAME(i))}</th>`).join("")}</tr>`+
    `<tr class="lbdxtot"><th scope="row">${T("Total","Total")}</th>${tot.map(([w,c])=>`<td title="${T(`${w} trabajadas, ${c} confirmadas`,`${w} worked, ${c} confirmed`)}"><b>${c}</b>/${w}</td>`).join("")}</tr></thead><tbody>`+
    rows.map(([k,n])=>`<tr><th scope="row">${e2(n)}</th>${cols.map(i=>{const v=E[k][BK()[i]];return v==="C"?`<td class="y" title="${T("Confirmada","Confirmed")}">✓</td>`:v?`<td class="w" title="${T("Trabajada, sin confirmar","Worked, not confirmed")}">•</td>`:"<td></td>"}).join("")}</tr>`).join("")+`</tbody></table>`+
    `<p class="note lbdxn">${T("✓ confirmada · • trabajada sin confirmar · total: confirmadas/trabajadas","✓ confirmed · • worked, not confirmed · total: confirmed/worked")}</p>`}
/* 2.15.13: en iPhone y iPad, Safari puede borrar los datos de una web que no se abre en 7 días; desde la pantalla de inicio no */
function iosTip(){const el=$("lbios3");if(!el)return;let off=false;try{off=localStorage.getItem("acracb_lbios")==="1"}catch(e){}
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),sa=navigator.standalone===true||(window.matchMedia&&matchMedia("(display-mode: standalone)").matches);
  const on=!!(NQ&&ios&&!sa&&!off&&!PERS);el.hidden=!on;if(!on){el.innerHTML="";return}if(el.dataset.ok)return;el.dataset.ok="1";
  el.innerHTML=`<span>${T("Para que Safari no borre tu libro de guardia, añade la plataforma a la pantalla de inicio: botón Compartir › «Añadir a pantalla de inicio».","So Safari does not delete your logbook, add the platform to your home screen: Share button › «Add to Home Screen».")}</span><button type="button" class="btn" id="lbiosok">${T("Entendido","Got it")}</button>`;
  $("lbiosok").onclick=()=>{try{localStorage.setItem("acracb_lbios","1")}catch(e){}el.hidden=true}}
function render(){const box=$("libro");if(!box||box.dataset.ok)return;box.dataset.ok="1";
  box.classList.add("lb3");
  box.innerHTML=`<p class="lbios3" id="lbios3" hidden></p><p class="xpl note">${T("Tus QSO, guardados solo en este dispositivo. Apunta a mano o desde un spot del clúster, importa el ADIF de QRZ sin duplicar y expórtalo cuando quieras subirlo a QRZ, LoTW o Club Log. De aquí salen «Mi log», las ★ y «te falta».","Your QSOs, stored only on this device. Log by hand or from a cluster spot, import your QRZ ADIF without duplicates and export it whenever you want to upload to QRZ, LoTW or Club Log. «My log», the ★ and «you need it» come from here.")}</p>`+
    `<section class="lbsec lbls" aria-label="${T("QSO apuntados","Logged QSOs")}"><div class="lbtop"><h3>QSO <span class="lbn3" id="lbn3"></span></h3><input id="lbq" type="search" spellcheck="false" autocapitalize="characters" placeholder="${T("Indicativo o país","Callsign or country")}" aria-label="${T("Buscar por indicativo o país","Search by callsign or country")}">`+
    `<select id="lbfb" aria-label="${T("Banda","Band")}"><option value="">${T("Banda","Band")}</option>${ORD.map(i=>`<option value="${BK()[i]}">${e2(BNAME(i))}</option>`).join("")}</select>`+
    `<select id="lbfm" aria-label="${T("Modo","Mode")}"><option value="">${T("Modo","Mode")}</option>${MODEL.map(m=>`<option>${m[0]}</option>`).join("")}</select>`+
    `<select id="lbfs" aria-label="QSL"><option value="">${"QSL"}</option><option value="c">${T("Confirmados","Confirmed")}</option><option value="n">${T("Sin confirmar","Not confirmed")}</option></select></div>`+
    `<div id="lblist" class="lblist"></div>`+
    `<details class="lbfold lbdxf" id="lbdxf"><summary><b>${T("Entidades por banda","Entities by band")}</b> <span class="lbms" id="lbdxs"></span></summary><div id="lbdx" class="lbdx"></div></details></section>`+
    `<section class="lbsec lbnew3" aria-label="${T("Nuevo QSO","New QSO")}"><h3>${T("Nuevo QSO","New QSO")}</h3>`+formHTML()+`</section>`+
    `<details class="lbfold lbio"><summary><b>${T("ADIF y copia","ADIF and backup")}</b> <span class="lbms" id="lbios">${T("importar · exportar","import · export")}</span></summary><div class="lbiob">`+
    `<div class="lbiobt"><label class="btn filebtn">${T("Importar ADIF","Import ADIF")}<input type="file" id="lbimp" class="vhide" accept=".adi,.adif,.txt,text/plain"></label><button type="button" class="btn" id="lbexp">${T("Exportar ADIF","Export ADIF")}</button><button type="button" class="btn" id="lbcab" aria-expanded="false" aria-controls="lbcabf">${T("Exportar Cabrillo (concursos)","Export Cabrillo (contests)")}</button></div>`+cabHTML()+
    `<p class="note lbsafe" id="lbsafe"></p><p class="lbfoot"><button type="button" class="lnk lbdel" id="lbclr">${T("Borrar todo el libro de guardia","Delete the whole logbook")}</button></p></div></details>`;
  clearForm();
  $("lbf").addEventListener("submit",save);
  $("lbnow").onclick=()=>setNow(true);$("lbcan").onclick=()=>{clearForm();msg("")};
  $("lbm").onchange=setRst;
  for(const id of ["lbd","lbt","lbrs","lbrr"])$(id).addEventListener("input",e=>{e.target.dataset.auto="0"});for(const id of ["lbd","lbt","lbrs","lbrr","lbfq","lbfr"])$(id).addEventListener("input",msSum);$("lbspk").addEventListener("change",e=>{spShow(e.target.checked);if(e.target.checked)try{$("lbfr").focus()}catch(_){}msSum()});
  $("lbfq").addEventListener("input",()=>{bnShow();const v=$("lbfq").value.trim();if(!v)return;const m=fqMHz(v);const bi=m?bIdx(m):null;if(bi!=null&&$("lbb").value!==String(bi)){$("lbb").value=String(bi);wbSoon()}});
  $("lbcall").addEventListener("input",()=>{const el=$("lbcall"),p=el.selectionStart,v=el.value.toUpperCase();if(v!==el.value){el.value=v;try{el.setSelectionRange(p,p)}catch(e){}}});
  let qt=0;$("lbq").addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(()=>{Q=$("lbq").value;PAGE=0;list()},200)});
  $("lbfb").onchange=()=>{FB=$("lbfb").value;PAGE=0;list()};$("lbfm").onchange=()=>{FM=$("lbfm").value;PAGE=0;list()};$("lbfs").onchange=()=>{FS=$("lbfs").value;PAGE=0;list()};
  /* tras el aviso de repetido, cualquier cambio vuelve al botón normal */
  $("lbf").addEventListener("input",ev=>{if(FORCE&&ev.target.id!=="lbq"){FORCE=null;$("lbsave").textContent=EDIT?T("Guardar cambios","Save changes"):T("Apuntar QSO","Log QSO")}});
  $("lbcall").addEventListener("input",wbSoon);$("lbb").addEventListener("change",wbSoon);$("lbm").addEventListener("change",wbSoon);
  try{if(navigator.storage&&navigator.storage.persisted)navigator.storage.persisted().then(v=>{PERS=v;safeTxt()})}catch(e){}
  $("lbdxf").addEventListener("toggle",()=>{if($("lbdxf").open)dxTab()});
  $("lbcab").onclick=()=>{const f=$("lbcabf"),o=f.hidden;f.hidden=!o;$("lbcab").setAttribute("aria-expanded",String(o));if(o){cabPrefill();$("lbcc").focus()}};$("lbcc").addEventListener("input",()=>{$("lbcc").dataset.user="1"});$("lbcgo").onclick=()=>{exportCab().catch(()=>msg(T("No se pudo exportar.","Could not export."),true))};
  $("lbexp").onclick=()=>{msg(T("Exportando…","Exporting…"));exportADIF().catch(()=>msg(T("No se pudo exportar.","Could not export."),true))};
  $("lbimp").onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;if(f.size>150e6){msg(T("Ese archivo pasa de 150 MB: no parece un log ADIF.","That file is over 150 MB: it does not look like an ADIF log."),true);return}
    msg(T("Leyendo…","Reading…"));try{const r=await importTxt(await f.text(),$("lbmsg"));msg(impMsg(r),!r.n);PAGE=0;await list()}catch(err){MEM=null;msg(err&&/timeout|blocked/.test(err.message)?T("El navegador no ha terminado de guardar. No se ha importado nada: vuelve a intentarlo (si tienes la plataforma abierta en otra pestaña, ciérrala).","The browser did not finish saving. Nothing was imported: try again (if the platform is open in another tab, close it)."):T("No se pudo leer el archivo.","Could not read the file."),true)}};
  box.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!box.contains(b))return;
    if(b.dataset.lbe){edit(+b.dataset.lbe)}
    else if(b.dataset.lbp){PAGE=Math.max(0,PAGE+ +b.dataset.lbp);list().then(()=>{try{$("lblist").scrollIntoView({block:"start",behavior:"smooth"})}catch(e){}})}
    else if(b.dataset.lbd||b.id==="lbclr"){/* dos pasos: el primer toque pregunta, el segundo borra (sin ventanas del navegador) */
      if(b.dataset.sure!=="1"){b.dataset.sure="1";b.dataset.txt=b.textContent;b.textContent=b.id==="lbclr"?T(`¿Seguro? Pulsa otra vez para borrar ${fk(NQ)} QSO (no se puede deshacer; exporta antes si quieres una copia)`,`Sure? Press again to delete ${fk(NQ)} ${NQ===1?"QSO":"QSOs"} (cannot be undone; export first if you want a copy)`):T("¿Borrar? Pulsa otra vez","Delete? Press again");b.classList.add("lbsure");
        setTimeout(()=>{if(b.isConnected&&b.dataset.sure==="1"){b.dataset.sure="";b.textContent=b.dataset.txt;b.classList.remove("lbsure")}},5000);return}
      if(b.id==="lbclr")clearAll();else del(+b.dataset.lbd)}});
  /* banda y modo de partida: los del último QSO (antes salía siempre 160 m) */
  bmStart();
  list()}
let BMS=false;function bmStart(){if(BMS)return;memBuild().then(M=>{const x=M&&M[0];if(!x||EDIT||$("lbcall").value)return;BMS=true;const i=BK().indexOf(x.bk);if(i>=0&&[...$("lbb").options].some(o=>o.value===String(i)))$("lbb").value=String(i);if(x.mk)selMode(x.mk);setRst()}).catch(()=>{})}
function onOpen(){render()}
/* «Apuntar» en un spot: abre el libro con indicativo, banda, frecuencia y modo ya puestos */
function fromSpot(call,b,mode){let mhz=null,rt="",rf="",txk=null,sptx="";try{const S=(typeof L!=="undefined"&&L.spots)||[];let best=null;for(const s of S){if(String(s.call||"").toUpperCase()!==call)continue;if(b!==""&&b!=null&&s.band!==+b)continue;if(!best||(s.t||"")>(best.t||""))best=s}
    if(best){mhz=typeof toMHzB==="function"?toMHzB(best.f):null;const mr=String(best.c||"").match(/\b(POTA|SOTA|WWFF|IOTA|WWBOTA)\s+([A-Z0-9][A-Z0-9\/-]{2,})/i);if(mr){rt=mr[1].toUpperCase();rf=mr[2].toUpperCase()}if(mode==null||mode==="")mode=typeof spotMode==="function"?spotMode(best):"";
    /* 2.18.8: si el spot dice que el DX está en split («UP 5», «UP 5-10», «QSX 14.210», «DOWN 2»), se marca la casilla y se rellena tu frecuencia de transmisión */
    try{const cc=String(best.c||"")+(best.ce?" "+best.ce:"");const dk=mhz?mhz*1000:null;const sp=window.ACRACB_split?ACRACB_split(cc):null;
     if(sp&&sp.abs){txk=+(parseFloat(sp.abs)*1000).toFixed(1);sptx="QSX "+sp.abs}
     else if(sp&&sp.rel&&dk){txk=+(dk+parseFloat(sp.rel)).toFixed(1);sptx="UP "+sp.rel+(sp.rel2?"–"+sp.rel2:"")}
     else{const dm=cc.match(/\bDOWN\s*(\d+(?:[.,]\d)?)\b/i);if(dm&&dk){const v=parseFloat(dm[1].replace(",","."));if(v>0&&v<=60){txk=+(dk-v).toFixed(1);sptx="DOWN "+dm[1]}}}
     if(txk!=null&&!(txk>100&&txk<500000))txk=null}catch(_){}}}catch(e){}
  const MM={ssb:"SSB",cw:"CW",ft8:"FT8",ft4:"FT4",ft2:"FT2",rtty:"RTTY",psk:"PSK31",jt65:"JT65",js8:"JS8",fm:"FM",am:"AM",sstv:"SSTV",q65:"Q65",msk144:"MSK144"};
  let m=String(mode||"").toLowerCase();m=MM[m]||String(mode||"").toUpperCase();if(m==="OTRO"||m==="MSEME")m="";
  try{go("fichas");selTab("fichas","f_libro",true)}catch(e){}const d=$("f_libro");if(d)d.open=true;render();
  if(b===""||b==null){const bi=mhz?bIdx(mhz):null;b=bi==null?"":bi}
  fill({call,b,mode:m,mhz,rt,rf});if(txk!=null){try{spShow(true);$("lbfr").value=String(txk);const mo=$("lbmore");if(mo)mo.open=true;msSum()}catch(_){}}
  msg(T(`Revisa los datos de ${call} y pulsa «Apuntar QSO». La hora es la de ahora.`,`Check the details for ${call} and press «Log QSO». The time is now.`)+(txk!=null?T(` El spot dice «${sptx}»: he marcado split con ${txk} kHz como tu frecuencia de transmisión; cámbiala si llamaste en otra.`,` The spot says «${sptx}»: split is ticked with ${txk} kHz as your transmit frequency; change it if you called elsewhere.`):""));
  setTimeout(()=>{try{$("lbf").scrollIntoView({block:"start",behavior:"smooth"});$("lbsave").focus({preventScroll:true})}catch(e){}},120)}
window.ACRACB_libroFrom=fromSpot;
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-lbq]");if(!b)return;ev.preventDefault();fromSpot(String(b.dataset.lbq||"").toUpperCase(),b.dataset.b,b.dataset.mode)});
function boot(){const d=$("f_libro");if(!d)return setTimeout(boot,400);d.addEventListener("toggle",onOpen);if(d.open)onOpen();
  count().then(n=>{NQ=n;window.ACRACB_libroN=n;sumTxt();safeTxt();if(n)try{renderLog()}catch(e){}}).catch(()=>{});
  /* las pestañas de la página también abren la tarjeta sin el evento «toggle» */
  try{new MutationObserver(()=>{if(!d.hidden&&!$("libro").dataset.ok&&d.offsetParent)onOpen()}).observe(d,{attributes:true,attributeFilter:["hidden","open","class"]})}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
