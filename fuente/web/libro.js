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
const KF="acracb_libro_imp",KB="acracb_libro_base",DBN="acracb_libro",ST="qso",TOL=3*60e3,PG=50;
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};

/* ---------- base de datos ---------- */
let dbp=null,NOIDB=false;
function db(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{let r;try{r=indexedDB.open(DBN,1)}catch(e){NOIDB=true;return rej(e)}
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(ST)){const s=d.createObjectStore(ST,{keyPath:"id",autoIncrement:true});s.createIndex("ts","ts");s.createIndex("k","k");s.createIndex("tsc",["ts","c"])}};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{try{d.close()}catch(_){}dbp=null};res(d)};r.onerror=()=>{NOIDB=true;rej(r.error)};r.onblocked=()=>rej(new Error("blocked"))});
  dbp.catch(()=>{dbp=null});return dbp}
const P=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
const done=t=>new Promise((res,rej)=>{t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error("abort"))});
async function os(mode){const d=await db();const t=d.transaction(ST,mode);return {t,s:t.objectStore(ST)}}
async function count(){try{const {s}=await os("readonly");return await P(s.count())}catch(e){return 0}}
async function each(fn,idx,dir){const {t,s}=await os("readonly");const src=idx?s.index(idx):s;await new Promise((res,rej)=>{const q=src.openCursor(null,dir||"next");
  q.onsuccess=()=>{const c=q.result;if(!c)return res();if(fn(c.value)===false)return res();c.continue()};q.onerror=()=>rej(q.error)});return t}

/* índice ligero en memoria (id, fecha, indicativo), del más reciente al más antiguo: buscar y pasar página sin leer cada QSO entero */
let MEM=null,MEMP=null;
function memBuild(){if(MEM)return Promise.resolve(MEM);if(MEMP)return MEMP;MEMP=(async()=>{const {s}=await os("readonly");const a=[];
  await new Promise((res,rej)=>{const q=s.index("tsc").openKeyCursor(null,"prev");q.onsuccess=()=>{const c=q.result;if(!c)return res();a.push({id:c.primaryKey,ts:c.key[0],c:c.key[1]});c.continue()};q.onerror=()=>rej(q.error)});
  MEM=a;MEMP=null;return a})();MEMP.catch(()=>{MEMP=null});return MEMP}
function memPut(e){if(!MEM)return;const i0=MEM.findIndex(x=>x.id===e.id);if(i0>=0)MEM.splice(i0,1);let i=MEM.findIndex(x=>x.ts<e.ts||(x.ts===e.ts&&x.id<e.id));if(i<0)i=MEM.length;MEM.splice(i,0,e)}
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
const MODEL=[["SSB","SSB"],["CW","CW"],["FT8","FT8"],["FT4","MFSK","FT4"],["RTTY","RTTY"],["PSK31","PSK","PSK31"],["JT65","JT65"],["JS8","MFSK","JS8"],["Q65","MFSK","Q65"],["MSK144","MSK144"],["FM","FM"],["AM","AM"],["SSTV","SSTV"]];
function modeKey(f){let m=String(f.SUBMODE||f.MODE||"").toUpperCase().trim();if(m==="USB"||m==="LSB")m="SSB";return m}
function tsOf(f){const d=String(f.QSO_DATE||"").replace(/\D/g,""),t=String(f.TIME_ON||"").replace(/\D/g,"");if(d.length!==8)return 0;
  const v=Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6,8),+(t.slice(0,2)||0),+(t.slice(2,4)||0),+(t.slice(4,6)||0));return isFinite(v)?v:0}
const callOf=f=>String(f.CALL||"").toUpperCase().trim();
const keyOf=f=>callOf(f)+"|"+bandKey(f)+"|"+modeKey(f);
function dxOf(f){let dx=+f.DXCC||0;try{if(!dx&&f.COUNTRY&&typeof aliasMap==="function"&&typeof normN==="function")dx=aliasMap()[normN(f.COUNTRY)]||0}catch(e){}
  try{if(!dx&&typeof callEnt==="function"){const c=callEnt(callOf(f));if(c&&c.dxcc)dx=c.dxcc}}catch(e){}return dx}
const confOf=f=>String(f.APP_QRZLOG_STATUS||"").toUpperCase()==="C"||String(f.LOTW_QSL_RCVD||"").toUpperCase()==="Y"||String(f.QSL_RCVD||"").toUpperCase()==="Y";
/* lee un ADIF: campos en mayúsculas. Si el archivo cuenta bytes (UTF-8) y no letras, el valor no se come la etiqueta siguiente */
function parse(txt){const out=[];const h=txt.search(/<eoh>/i);if(h>=0)txt=txt.slice(h+5);
  for(const r of txt.split(/<eor>/i)){const f={};const re=/<([A-Za-z0-9_]+):(\d+)(?::[A-Za-z])?>/g;let m;
    while((m=re.exec(r))){const k=m[1].toUpperCase(),len=+m[2];let v=r.substr(m.index+m[0].length,len);const cut=v.search(/<[A-Za-z0-9_]+:\d+/);if(cut>=0)v=v.slice(0,cut);v=v.trim();if(v)f[k]=v}
    if(callOf(f)&&bandKey(f))out.push(f)}
  return out}
/* ADIF de salida: solo ASCII (así la longitud de cada campo vale igual en bytes y en letras) */
const asc=s=>String(s==null?"":s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^\x20-\x7e]/g,"");
function adifRec(f){const ks=Object.keys(f).filter(k=>/^[A-Z0-9_]+$/.test(k)&&f[k]!=null&&String(f[k])!=="");
  const first=["CALL","QSO_DATE","TIME_ON","BAND","FREQ","MODE","SUBMODE","RST_SENT","RST_RCVD"];ks.sort((a,b)=>{const ia=first.indexOf(a),ib=first.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)||a.localeCompare(b)});
  return ks.map(k=>{const v=asc(f[k]);return v?`<${k}:${v.length}>${v} `:""}).join("")+"<EOR>\n"}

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
  const idx=new Map();await each(r=>{const a=idx.get(r.k)||[];a.push({id:r.id,ts:r.ts,f:r.f});idx.set(r.k,a)});
  /* primero se decide todo en memoria (también los repetidos dentro del mismo archivo) y luego se escribe de una vez */
  let add=0,mrg=0;const upd=new Map(),nw=[],seen=new Set();
  for(const f of recs){const k=keyOf(f),ts=tsOf(f),a=idx.get(k)||[];const hit=a.find(x=>Math.abs(x.ts-ts)<TOL);
    if(hit){const nf=merge(hit.f,f);if(nf){hit.f=nf;if(hit.id!=null){if(!upd.has(hit.id))mrg++;upd.set(hit.id,hit)}else if(hit.rec)hit.rec.f=nf}else if(hit.id!=null)seen.add(hit.id)}
    else{const rec={k,ts,c:callOf(f),f};nw.push(rec);a.push({id:null,ts,f,rec});idx.set(k,a);add++}}
  if(stEl)stEl.textContent=T(`Guardando ${fk(add+mrg)} QSO…`,`Saving ${fk(add+mrg)} QSOs…`);
  const {t,s}=await os("readwrite");for(const h of upd.values())s.put({id:h.id,k:keyOf(h.f),ts:h.ts,c:callOf(h.f),f:h.f});for(const r of nw){r.c=callOf(r.f);s.add(r)}
  await done(t);MEM=null;ls.set(KF,"1");ls.set(KB,null);await resum();let same=0;for(const id of seen)if(!upd.has(id))same++;return {n:recs.length,add,mrg,same}}
const impMsg=r=>!r.n?T("No he encontrado QSO en ese archivo. ¿Es un ADIF?","No QSOs found in that file. Is it an ADIF?"):
  T(`Libro de guardia: ${fk(r.add)} ${r.add===1?"QSO nuevo":"QSO nuevos"}`,`Logbook: ${fk(r.add)} new ${r.add===1?"QSO":"QSOs"}`)+(r.mrg?T(`, ${fk(r.mrg)} ${r.mrg===1?"completado":"completados"} (confirmaciones u otros datos)`,`, ${fk(r.mrg)} updated (confirmations or other data)`):"")+(r.same?T(`, ${fk(r.same)} ya ${r.same===1?"estaba":"estaban"}`,`, ${fk(r.same)} already there`):"")+".";
/* el botón de siempre («Elegir archivo ADIF», en «Mi log») también llena el libro */
window.ACRACB_libroImport=async txt=>{try{const r=await importTxt(txt);window.ADIFMSG=impMsg(r)+(r.n?T(" Guardado solo en este dispositivo: nadie más lo ve."," Stored only on this device: nobody else sees it."):"");const a=$("adifst");if(a)a.textContent=window.ADIFMSG;list()}catch(e){}};

/* ---------- formulario ---------- */
let EDIT=null,PAGE=0,Q="";
const z2=n=>String(n).padStart(2,"0");
function nowF(){const d=new Date();return {d:`${d.getUTCFullYear()}-${z2(d.getUTCMonth()+1)}-${z2(d.getUTCDate())}`,t:`${z2(d.getUTCHours())}:${z2(d.getUTCMinutes())}`}}
const PHONE=/^(SSB|FM|AM)$/,CWL=/^(CW|RTTY|PSK31)$/;
function rstDef(m){return PHONE.test(m)?"59":CWL.test(m)?"599":""}
function fShowK(mhz){mhz=+mhz;const v=mhz<1000?mhz.toFixed(4):String(+mhz.toFixed(6));try{if(typeof fShow==="function")return fShow(v)}catch(e){}return v}
/* frecuencia escrita → MHz. «14.205», «14205», «7,1» o «1.296.200» (kHz); «1296.2» o «10368.2» se entienden en MHz si en kHz no caen en ninguna banda */
function fqMHz(v){let k=NaN;try{k=typeof fParse==="function"?fParse(v):NaN}catch(e){}if(!isFinite(k)||k<=0){const n=parseFloat(String(v).replace(",","."));if(!isFinite(n)||n<=0)return null;k=n<1000?n*1000:n}
  const m=k/1000;if(bIdx(m)!=null)return m;if(bIdx(k)!=null)return k;return m}
function formHTML(){const bo=ORD.map(i=>`<option value="${i}">${e2(BNAME(i))}</option>`).join(""),mo=MODEL.map(m=>`<option value="${m[0]}">${m[0]}</option>`).join("");
  return `<form class="spfrm lbfrm" id="lbf" novalidate autocomplete="off">
  <label class="lbcall">${T("Indicativo","Callsign")}<input id="lbcall" maxlength="20" spellcheck="false" autocapitalize="characters" required></label>
  <label>${T("Fecha (UTC)","Date (UTC)")}<input id="lbd" type="date" data-auto="1"></label>
  <label>${T("Hora (UTC)","Time (UTC)")}<input id="lbt" inputmode="numeric" maxlength="5" placeholder="HH:MM" spellcheck="false" data-auto="1"></label>
  <label>${T("Frecuencia","Frequency")}<input id="lbfq" inputmode="decimal" placeholder="14.205" spellcheck="false"></label>
  <label>${T("Banda","Band")}<select id="lbb">${bo}</select></label>
  <label>${T("Modo","Mode")}<select id="lbm">${mo}</select></label>
  <label>${T("RST enviado","RST sent")}<input id="lbrs" maxlength="6" inputmode="numeric" data-auto="1"></label>
  <label>${T("RST recibido","RST rcvd")}<input id="lbrr" maxlength="6" inputmode="numeric" data-auto="1"></label>
  <label>${T("Nombre","Name")}<input id="lbn" maxlength="40" class="lbnc"></label>
  <label>${T("Locator","Locator")}<input id="lbg" maxlength="8" spellcheck="false"></label>
  <label class="lbcom">${T("Notas","Notes")}<input id="lbc" maxlength="120" class="lbnc"></label>
  <div class="lbact"><button type="submit" class="btn lbsave" id="lbsave">${T("Apuntar QSO","Log QSO")}</button><button type="button" class="btn" id="lbnow">${T("Hora de ahora","Time now")}</button><button type="button" class="btn" id="lbcan" hidden>${T("Cancelar","Cancel")}</button></div>
  </form><p class="note lbmsg" id="lbmsg" role="status" aria-live="polite"></p>`}
function setNow(force){const n=nowF();for(const [id,v] of [["lbd",n.d],["lbt",n.t]]){const el=$(id);if(el&&(force||el.dataset.auto==="1")){el.value=v;if(force)el.dataset.auto="1"}}}
function setRst(){const m=$("lbm").value,d=rstDef(m);for(const id of ["lbrs","lbrr"]){const el=$(id);if(el.dataset.auto==="1")el.value=d;el.placeholder=d||(m==="CW"?"599":"-10")}}
function selMode(v){const s=$("lbm");v=String(v||"").toUpperCase();if(v==="USB"||v==="LSB")v="SSB";if(!v)return;if(![...s.options].some(o=>o.value===v)){const o=document.createElement("option");o.value=v;o.textContent=v;s.appendChild(o)}s.value=v}
function msg(t,bad){const m=$("lbmsg");if(m){m.textContent=t;m.classList.toggle("lbbad",!!bad)}}
function clearForm(){EDIT=null;const f=$("lbf");if(!f)return;for(const id of ["lbcall","lbfq","lbn","lbg","lbc"])$(id).value="";for(const id of ["lbrs","lbrr","lbd","lbt"])$(id).dataset.auto="1";
  $("lbsave").textContent=T("Apuntar QSO","Log QSO");$("lbcan").hidden=true;setNow(true);setRst()}
function fill(o){/* o: {call,b,mode,mhz} */const f=$("lbf");if(!f)return;clearForm();$("lbcall").value=String(o.call||"").toUpperCase();
  if(o.b!=null&&o.b!==""&&BK()[+o.b])$("lbb").value=String(+o.b);if(o.mhz)$("lbfq").value=fShowK(o.mhz);if(o.mode)selMode(o.mode);setRst()}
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
  return {f,ts}}
let ADDED=null;async function save(ev){ev.preventDefault();ADDED=null;const r=readForm();if(r.err){msg(r.err,true);return}const f=r.f;
  try{if(EDIT){const {t,s}=await os("readwrite");const old=await P(s.get(EDIT));const keep=Object.assign({},old?old.f:{});
      for(const k of ["FREQ","SUBMODE","RST_SENT","RST_RCVD","NAME","GRIDSQUARE","COMMENT"])delete keep[k];const nf=Object.assign(keep,f);
      if(old&&callOf(old.f)!==callOf(nf)){delete nf.DXCC;delete nf.COUNTRY}if(!nf.DXCC){const dx=dxOf(nf);if(dx)nf.DXCC=String(dx)}
      s.put({id:EDIT,k:keyOf(nf),ts:r.ts,c:callOf(nf),f:nf});await done(t);memPut({id:EDIT,ts:r.ts,c:callOf(nf)});msg(T(`Cambios guardados en ${callOf(nf)}.`,`Changes saved for ${callOf(nf)}.`))}
    else{const dx=dxOf(f);if(dx)f.DXCC=String(dx);let my="";try{my=(localStorage.getItem("acracb_mycall")||"").toUpperCase().trim()}catch(e){}
      if(/^[A-Z0-9/]{3,20}$/.test(my))f.STATION_CALLSIGN=my;try{const l=($("loc")&&$("loc").value||"").toUpperCase().trim();if(/^[A-R]{2}\d{2}([A-X]{2}(\d{2})?)?$/.test(l))f.MY_GRIDSQUARE=l}catch(e){}
      /* repetido: mismo indicativo, banda y modo en menos de 3 minutos */
      const k=keyOf(f);let dup=null;const {s:s0}=await os("readonly");const same=await P(s0.index("k").getAll(k));dup=same.find(x=>Math.abs(x.ts-r.ts)<TOL);
      if(dup){msg(T(`${callOf(f)} ya está apuntado a esa hora en esa banda y modo.`,`${callOf(f)} is already logged at that time on that band and mode.`),true);return}
      keepBase();const {t,s}=await os("readwrite");const aq=s.add({k,ts:r.ts,c:callOf(f),f});await done(t);memPut({id:aq.result,ts:r.ts,c:callOf(f)});ADDED=f;
      msg(T(`Apuntado: ${callOf(f)}, ${BNAME(+$("lbb").value)} ${$("lbm").value}, ${f.TIME_ON.slice(0,2)}:${f.TIME_ON.slice(2)} UTC.`,`Logged: ${callOf(f)}, ${BNAME(+$("lbb").value)} ${$("lbm").value}, ${f.TIME_ON.slice(0,2)}:${f.TIME_ON.slice(2)} UTC.`))}
    const wasEdit=!!EDIT,keepB=$("lbb").value,keepM=$("lbm").value,keepF=EDIT?"":$("lbfq").value;clearForm();$("lbb").value=keepB;selMode(keepM);$("lbfq").value=keepF;setRst();
    PAGE=0;if(ADDED&&!wasEdit)await addOne(ADDED);else await resum();await list();try{$("lbcall").focus({preventScroll:true})}catch(e){}}
  catch(e){msg(T("No se pudo guardar en este navegador (¿modo privado sin espacio?).","Could not save in this browser (private mode with no storage?)."),true)}}
async function edit(id){const {s}=await os("readonly");const r=await P(s.get(id));if(!r)return;clearForm();EDIT=id;const f=r.f;
  $("lbcall").value=callOf(f);const d=new Date(r.ts||Date.now());$("lbd").value=`${d.getUTCFullYear()}-${z2(d.getUTCMonth()+1)}-${z2(d.getUTCDate())}`;$("lbt").value=`${z2(d.getUTCHours())}:${z2(d.getUTCMinutes())}`;
  for(const id2 of ["lbd","lbt","lbrs","lbrr"])$(id2).dataset.auto="0";
  const bk=bandKey(f),bi=BK().indexOf(bk);if(bi>=0)$("lbb").value=String(bi);$("lbfq").value=f.FREQ?fShowK(+f.FREQ):"";selMode(f.SUBMODE&&MODEL.some(m=>m[0]===String(f.SUBMODE).toUpperCase())?f.SUBMODE:f.MODE);
  $("lbrs").value=f.RST_SENT||"";$("lbrr").value=f.RST_RCVD||"";$("lbn").value=f.NAME||"";$("lbg").value=f.GRIDSQUARE||"";$("lbc").value=f.COMMENT||"";
  $("lbsave").textContent=T("Guardar cambios","Save changes");$("lbcan").hidden=false;msg(T(`Editando ${callOf(f)}. Cambia lo que quieras y pulsa «Guardar cambios».`,`Editing ${callOf(f)}. Change what you need and press «Save changes».`));
  try{$("lbf").scrollIntoView({block:"nearest",behavior:"smooth"});$("lbcall").focus({preventScroll:true})}catch(e){}}
async function del(id){const {t,s}=await os("readwrite");s.delete(id);await done(t);memDel(id);if(EDIT===id)clearForm();await resum();await list()}

/* ---------- lista ---------- */
function rowHTML(r){const f=r.f,d=new Date(r.ts||0),loc=EN()?"en-GB":"es-ES";
  const dt=r.ts?d.toLocaleDateString(loc,{day:"numeric",month:"short",year:"2-digit",timeZone:"UTC"})+" "+z2(d.getUTCHours())+":"+z2(d.getUTCMinutes()):"—";
  const bk=bandKey(f),bi=BK().indexOf(bk),bn=bk==="SHF"&&f.BAND?String(f.BAND).toLowerCase().replace(/(\d)(c?m)$/,"$1 $2"):bi>=0?BNAME(bi):bk;
  const m=String(f.SUBMODE||f.MODE||"").toUpperCase(),rst=(f.RST_SENT||f.RST_RCVD)?`${e2(f.RST_SENT||"–")}/${e2(f.RST_RCVD||"–")}`:"";
  const fq=f.FREQ?fShowK(+f.FREQ):"",cf=confOf(f);let ent="";try{const dx=dxOf(f);if(dx&&typeof dxName==="function")ent=dxName(dx)||""}catch(e){}
  const extra=[f.NAME,ent].filter(Boolean).map(e2).join(" · ");
  return `<div class="lbr" data-id="${r.id}"><span class="lbdt">${e2(dt)}</span><b class="lbcs">${e2(callOf(f))}</b><span class="lbbm">${e2(bn)} ${e2(m)}</span><span class="lbfx">${e2(fq)}</span><span class="lbrst">${rst}</span>`+
    `<span class="lbq ${cf?"y":""}">${cf?T("Confirmado","Confirmed"):""}</span><span class="lbex">${extra}${f.COMMENT?` <i>${e2(f.COMMENT)}</i>`:""}</span>`+
    `<span class="lbbt"><button type="button" class="lnk" data-lbe="${r.id}" aria-label="${T("Editar","Edit")} ${e2(callOf(f))}">${T("Editar","Edit")}</button><button type="button" class="lnk lbdel" data-lbd="${r.id}" aria-label="${T("Borrar","Delete")} ${e2(callOf(f))}">${T("Borrar","Delete")}</button></span></div>`}
let LQ=0;async function list(){const box=$("lblist");if(!box)return;const my=++LQ;const rows=[];let tot=0;const q=Q.toUpperCase().replace(/\s+/g,"");const from=PAGE*PG;
  try{const M=await memBuild();const hit=q?M.filter(x=>(x.c||"").includes(q)):M;tot=hit.length;const ids=hit.slice(from,from+PG).map(x=>x.id);
    if(ids.length){const {s}=await os("readonly");const got=await Promise.all(ids.map(id=>P(s.get(id))));got.forEach(r=>{if(r)rows.push(r)})}}catch(e){box.innerHTML=`<p class="note">${T("Este navegador no deja guardar el libro (quizá el modo privado). Prueba en una ventana normal.","This browser does not allow saving the logbook (maybe private mode). Try a normal window.")}</p>`;return}
  if(my!==LQ)return;
  const pages=Math.max(1,Math.ceil(tot/PG));if(PAGE>=pages&&PAGE>0){PAGE=pages-1;return list()}
  const head=tot?`<p class="lbcnt">${q?T(`${fk(tot)} QSO con «${e2(q)}»`,`${fk(tot)} ${tot===1?"QSO":"QSOs"} matching «${e2(q)}»`):T(`${fk(tot)} QSO, el más reciente primero`,`${fk(tot)} ${tot===1?"QSO":"QSOs"}, newest first`)}</p>`:
    `<p class="note">${q?T(`Ningún QSO con «${e2(q)}».`,`No QSOs matching «${e2(q)}».`):T("Todavía no hay QSO. Apunta el primero arriba, pulsa «Apuntar» en un spot del clúster o importa tu ADIF de QRZ.","No QSOs yet. Log the first one above, press «Log» on a cluster spot or import your QRZ ADIF.")}</p>`;
  const pg=pages>1?`<div class="lbpg"><button type="button" class="btn" data-lbp="-1" ${PAGE?"":"disabled"}>${T("Más recientes","Newer")}</button><span>${T(`Página ${PAGE+1} de ${pages}`,`Page ${PAGE+1} of ${pages}`)}</span><button type="button" class="btn" data-lbp="1" ${PAGE<pages-1?"":"disabled"}>${T("Anteriores","Older")}</button></div>`:"";
  box.innerHTML=head+`<div class="lbrows">${rows.map(rowHTML).join("")}</div>`+pg}

/* ---------- exportar y borrar todo ---------- */
async function exportADIF(){const parts=[];let n=0;const d=new Date(),ver="";
  parts.push(`ACRACB Plataforma DX - libro de guardia\n<ADIF_VER:5>3.1.4 <PROGRAMID:6>ACRACB ${ver?`<PROGRAMVERSION:${asc(ver).length}>${asc(ver)} `:""}<CREATED_TIMESTAMP:15>${d.getUTCFullYear()}${z2(d.getUTCMonth()+1)}${z2(d.getUTCDate())} ${z2(d.getUTCHours())}${z2(d.getUTCMinutes())}${z2(d.getUTCSeconds())} <EOH>\n`);
  await each(r=>{parts.push(adifRec(r.f));n++},"ts","next");if(!n){msg(T("El libro está vacío: no hay nada que exportar.","The logbook is empty: nothing to export."),true);return}
  let my="";try{my=(localStorage.getItem("acracb_mycall")||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}catch(e){}
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(parts,{type:"text/plain"}));a.download=`libro${my?"_"+my:""}_${d.getUTCFullYear()}${z2(d.getUTCMonth()+1)}${z2(d.getUTCDate())}.adi`;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
  msg(T(`Exportados ${fk(n)} QSO en ADIF. Súbelo a QRZ (Logbook → Settings → Import), LoTW o Club Log.`,`Exported ${fk(n)} ${n===1?"QSO":"QSOs"} as ADIF. Upload it to QRZ (Logbook → Settings → Import), LoTW or Club Log.`))}
async function clearAll(){const {t,s}=await os("readwrite");s.clear();await done(t);MEM=[];ls.set(KF,"1");ls.set(KB,null);clearForm();PAGE=0;await resum();await list();
  msg(T("Libro borrado de este dispositivo.","Logbook deleted from this device."))}

/* ---------- tarjeta ---------- */
function sumTxt(){const s=$("s_libro");if(s)s.textContent=NQ?T(`${fk(NQ)} QSO`,`${fk(NQ)} ${NQ===1?"QSO":"QSOs"}`):T("Apunta tus QSO","Log your QSOs")}
function render(){const box=$("libro");if(!box||box.dataset.ok)return;box.dataset.ok="1";
  box.innerHTML=`<p class="note">${T("Tus QSO, guardados solo en este dispositivo. Apunta a mano o desde un spot del clúster, importa el ADIF de QRZ sin duplicar y expórtalo cuando quieras subirlo a QRZ, LoTW o Club Log. De aquí salen «Mi log», las ★ y «te falta».","Your QSOs, stored only on this device. Log by hand or from a cluster spot, import your QRZ ADIF without duplicates and export it whenever you want to upload to QRZ, LoTW or Club Log. «My log», the ★ and «you need it» come from here.")}</p>`+
    formHTML()+
    `<div class="lbtools"><label class="lbsrch">${T("Buscar indicativo","Find callsign")}<input id="lbq" type="search" spellcheck="false" autocapitalize="characters"></label>`+
    `<label class="btn filebtn">${T("Importar ADIF","Import ADIF")}<input type="file" id="lbimp" class="vhide" accept=".adi,.adif,.txt,text/plain"></label><button type="button" class="btn" id="lbexp">${T("Exportar ADIF","Export ADIF")}</button></div>`+
    `<div id="lblist" class="lblist"></div>`+
    `<p class="lbfoot"><button type="button" class="lnk lbdel" id="lbclr">${T("Borrar todo el libro","Delete the whole logbook")}</button></p>`;
  clearForm();
  $("lbf").addEventListener("submit",save);
  $("lbnow").onclick=()=>setNow(true);$("lbcan").onclick=()=>{clearForm();msg("")};
  $("lbm").onchange=setRst;
  for(const id of ["lbd","lbt","lbrs","lbrr"])$(id).addEventListener("input",e=>{e.target.dataset.auto="0"});
  $("lbfq").addEventListener("input",()=>{const v=$("lbfq").value.trim();if(!v)return;const m=fqMHz(v);const bi=m?bIdx(m):null;if(bi!=null)$("lbb").value=String(bi)});
  $("lbcall").addEventListener("input",()=>{const el=$("lbcall"),p=el.selectionStart,v=el.value.toUpperCase();if(v!==el.value){el.value=v;try{el.setSelectionRange(p,p)}catch(e){}}});
  let qt=0;$("lbq").addEventListener("input",()=>{clearTimeout(qt);qt=setTimeout(()=>{Q=$("lbq").value;PAGE=0;list()},200)});
  $("lbexp").onclick=()=>{exportADIF().catch(()=>msg(T("No se pudo exportar.","Could not export."),true))};
  $("lbimp").onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;if(f.size>150e6){msg(T("Ese archivo pasa de 150 MB: no parece un log ADIF.","That file is over 150 MB: it does not look like an ADIF log."),true);return}
    msg(T("Leyendo…","Reading…"));try{const r=await importTxt(await f.text(),$("lbmsg"));msg(impMsg(r),!r.n);PAGE=0;await list()}catch(err){msg(T("No se pudo leer el archivo.","Could not read the file."),true)}};
  box.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!box.contains(b))return;
    if(b.dataset.lbe){edit(+b.dataset.lbe)}
    else if(b.dataset.lbp){PAGE=Math.max(0,PAGE+ +b.dataset.lbp);list().then(()=>{try{$("lblist").scrollIntoView({block:"start",behavior:"smooth"})}catch(e){}})}
    else if(b.dataset.lbd||b.id==="lbclr"){/* dos pasos: el primer toque pregunta, el segundo borra (sin ventanas del navegador) */
      if(b.dataset.sure!=="1"){b.dataset.sure="1";b.dataset.txt=b.textContent;b.textContent=b.id==="lbclr"?T(`¿Seguro? Pulsa otra vez para borrar ${fk(NQ)} QSO (no se puede deshacer; exporta antes si quieres una copia)`,`Sure? Press again to delete ${fk(NQ)} ${NQ===1?"QSO":"QSOs"} (cannot be undone; export first if you want a copy)`):T("¿Borrar? Pulsa otra vez","Delete? Press again");b.classList.add("lbsure");
        setTimeout(()=>{if(b.isConnected&&b.dataset.sure==="1"){b.dataset.sure="";b.textContent=b.dataset.txt;b.classList.remove("lbsure")}},5000);return}
      if(b.id==="lbclr")clearAll();else del(+b.dataset.lbd)}});
  list()}
function onOpen(){render()}
/* «Apuntar» en un spot: abre el libro con indicativo, banda, frecuencia y modo ya puestos */
function fromSpot(call,b,mode){let mhz=null;try{const S=(typeof L!=="undefined"&&L.spots)||[];let best=null;for(const s of S){if(String(s.call||"").toUpperCase()!==call)continue;if(b!==""&&b!=null&&s.band!==+b)continue;if(!best||(s.t||"")>(best.t||""))best=s}
    if(best){mhz=typeof toMHzB==="function"?toMHzB(best.f):null;if(mode==null||mode==="")mode=typeof spotMode==="function"?spotMode(best):""}}catch(e){}
  const MM={ssb:"SSB",cw:"CW",ft8:"FT8",ft4:"FT4",rtty:"RTTY",psk:"PSK31",jt65:"JT65",js8:"JS8",fm:"FM",am:"AM",sstv:"SSTV",q65:"Q65",msk144:"MSK144"};
  let m=String(mode||"").toLowerCase();m=MM[m]||String(mode||"").toUpperCase();if(m==="OTRO"||m==="MSEME")m="";
  try{go("fichas");selTab("fichas","f_libro",true)}catch(e){}const d=$("f_libro");if(d)d.open=true;render();
  if(b===""||b==null){const bi=mhz?bIdx(mhz):null;b=bi==null?"":bi}
  fill({call,b,mode:m,mhz});msg(T(`Revisa los datos de ${call} y pulsa «Apuntar QSO». La hora es la de ahora.`,`Check the details for ${call} and press «Log QSO». The time is now.`));
  setTimeout(()=>{try{$("lbf").scrollIntoView({block:"start",behavior:"smooth"});$("lbrs").focus({preventScroll:true})}catch(e){}},120)}
window.ACRACB_libroFrom=fromSpot;
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-lbq]");if(!b)return;ev.preventDefault();fromSpot(String(b.dataset.lbq||"").toUpperCase(),b.dataset.b,b.dataset.mode)});
function boot(){const d=$("f_libro");if(!d)return setTimeout(boot,400);d.addEventListener("toggle",onOpen);if(d.open)onOpen();
  count().then(n=>{NQ=n;window.ACRACB_libroN=n;sumTxt();if(n)try{renderLog()}catch(e){}}).catch(()=>{});
  /* las pestañas de la página también abren la tarjeta sin el evento «toggle» */
  try{new MutationObserver(()=>{if(!d.hidden&&!$("libro").dataset.ok&&d.offsetParent)onOpen()}).observe(d,{attributes:true,attributeFilter:["hidden","open","class"]})}catch(e){}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
