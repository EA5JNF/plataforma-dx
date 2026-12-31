
/* 2.17.0 (2.18.0: Aprende › Temario y Aprende › Examen): centro de estudio y simulador del examen de radioaficionado (España).
   Condiciones oficiales (Resolución de 3 de junio de 2014 de la SETSI, BOE-A-2014-6461): 60 preguntas tipo test, 30 por parte, con
   cuatro respuestas; cada parte se aprueba con 15 aciertos; 90 minutos como máximo, 45 por parte.
   Temario: anexo II de la Orden IET/1311/2013. Apuntes (EXAP) y preguntas (EXQ) propios de la plataforma. */
(()=>{const T=(a,b)=>window.ACRACB_LANG==="en"?b:a;const e2=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const NQ=30,PASS=15,MIN=45;
const BOE="https://www.boe.es/eli/es/o/2013/07/09/iet1311/con",MIN_URL="https://digital.gob.es/telecomunicaciones-infraestructuras-digitales/areas-interes/espectro-radioelectrico/radioaficionados-cb27/examenes-radioaficionado",AUT="https://digital.gob.es/telecomunicaciones-infraestructuras-digitales/areas-interes/espectro-radioelectrico/radioaficionados-cb27/autorizaciones/autorizacion-administrativa-radioaficionado";
const Q=()=>window.EXQ||[],AP=()=>window.EXAP||[];
const TOP=p=>AP().filter(a=>a[0]===p);
const topName=(p,t)=>{const a=AP().find(x=>x[0]===p&&x[1]===t);return a?a[2]:""};
/* azar con semilla: el mismo modelo sale siempre igual */
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* 30 preguntas de una parte, repartidas por temas como el temario */
function draw(part,r){const ids=Q().map((q,i)=>[q,i]).filter(([q])=>q[0]===part);const by=new Map();for(const [q,i] of ids){if(!by.has(q[1]))by.set(q[1],[]);by.get(q[1]).push(i)}
  const tops=[...by.keys()].sort((a,b)=>a-b);const per=new Map(tops.map(t=>[t,Math.floor(NQ/tops.length)]));let rest=NQ-[...per.values()].reduce((a,b)=>a+b,0);
  for(const t of shuffle(tops,r).sort((a,b)=>by.get(b).length-by.get(a).length)){if(rest<=0)break;per.set(t,per.get(t)+1);rest--}
  let out=[];for(const t of tops)out=out.concat(shuffle(by.get(t),r).slice(0,per.get(t)));
  if(out.length<NQ){const left=shuffle(ids.map(x=>x[1]).filter(i=>!out.includes(i)),r);out=out.concat(left.slice(0,NQ-out.length))}
  return shuffle(out,r).map(i=>({i,o:shuffle([0,1,2,3],r)}))}
/* ---------- estado ---------- */
let TAB=LS.get("acracb_extab","pra"),EX=null,PR=null,TIMER=0;if(TAB==="est")TAB="pra";
const box=()=>document.getElementById("exabox");
function head(){const n=Q().length;return `<div class="exhd"><p class="exlead">${T("El examen oficial tiene <b>dos partes de 30 preguntas</b> con cuatro respuestas. Cada parte se aprueba con <b>15 aciertos</b>. Dura <b>45 minutos por parte</b> (90 en total) y se hace por ordenador. Aquí lo puedes estudiar y simular igual.","The official exam has <b>two parts of 30 questions</b> with four answers. Each part is passed with <b>15 correct</b>. It takes <b>45 minutes per part</b> (90 in all) and is done on a computer. Here you can study it and simulate it the same way.")}</p>
 ${window.ACRACB_LANG==="en"?`<p class="note">${"Notes and questions are in Spanish, like the official exam."}</p>`:""}
 <div class="seg extabs" role="group" aria-label="${T("Modo del examen","Exam mode")}">${[["pra",T("Practicar","Practise")],["sim",T("Simulacro","Mock exam")],["res",T("Mis resultados","My results")]].map(([k,l])=>`<button type="button" data-extab="${k}" aria-pressed="${TAB===k}">${l}</button>`).join("")}</div><p class="note exn0">${T(`${n} preguntas propias en el banco.`,`${n} original questions in the bank.`)}</p></div>`}
/* ---------- Estudiar ---------- */
function vEst(){const steps=`<ol class="exsteps"><li><b>${T("Estudia el temario","Study the syllabus")}</b><span>${T("Abajo tienes cada tema explicado, con gráficos, ejemplos resueltos, trampas del examen y un resumen. Después, practica en la pestaña Examen.","Below is every topic explained, with diagrams, worked examples, exam traps and a summary. Then practise in the Exam tab.")}</span></li><li><b>${T("Paga la tasa y pide el examen","Pay the fee and apply")}</b><span>${T("Tasa con el modelo 790; solicitud y convocatorias en la sede del Ministerio.","Fee with form 790; application and dates on the Ministry's site.")}</span></li><li><b>${T("Haz el examen","Sit the exam")}</b><span>${T("De forma individual y por ordenador, en la Jefatura Provincial de Inspección de Telecomunicaciones que elijas: 30 + 30 preguntas, 15 aciertos por parte, 45 minutos cada una.","Individually, on a computer, at the provincial telecoms inspection office you choose: 30 + 30 questions, 15 correct per part, 45 minutes each.")}</span></li><li><b>${T("Pide tu autorización","Apply for your licence")}</b><span>${T("Con el examen aprobado se solicita la autorización de radioaficionado.","With the exam passed you apply for the licence.")}</span></li></ol>`;
  const part=(p,t)=>`<h3 class="exh">${t}</h3><div class="exl">${TOP(p).map(a=>`<details class="exi"><summary><span class="exn">${a[1]+1}</span><b>${e2(a[2])}</b><span class="exq">${Q().filter(q=>q[0]===p&&q[1]===a[1]).length} ${T("preguntas","questions")}</span></summary><div class="exap">${a[3]}<p class="exgo"><button type="button" class="btn" data-expr="${p}.${a[1]}">${T("Practicar este tema","Practise this topic")}</button></p></div></details>`).join("")}</div>`;
  return steps+part(1,T("Parte 1 · Electricidad y radioelectricidad","Part 1 · Electricity and radio"))+part(2,T("Parte 2 · Normativa y forma de operar","Part 2 · Regulations and operating"))+src()}
function src(){return `<p class="note exsrc">${T("Temario del anexo II del Reglamento de radioaficionados (Orden IET/1311/2013) y condiciones del examen de la Resolución de 3 de junio de 2014. Apuntes, gráficos y preguntas propios de esta plataforma. Comprueba siempre la convocatoria vigente:","Syllabus from annex II of the Spanish amateur regulation (Orden IET/1311/2013) and exam conditions from the Resolution of 3 June 2014. Notes, diagrams and questions are this platform's own. Always check the current call:")}</p><ul class="exlk"><li><a href="${MIN_URL}" target="_blank" rel="noopener">${T("Ministerio: exámenes de radioaficionado","Ministry: amateur radio exams")}</a></li><li><a href="${AUT}" target="_blank" rel="noopener">${T("Ministerio: nueva autorización","Ministry: new licence")}</a></li><li><a href="${BOE}" target="_blank" rel="noopener">BOE: Orden IET/1311/2013</a></li></ul>`}
/* ---------- Practicar ---------- */
function prStart(sel){if(String(sel).startsWith("c:"))return csStart(sel);const fails=LS.get("acracb_exfail",[]);let ids;if(sel==="fail")ids=fails.slice();else if(sel==="all")ids=Q().map((_,i)=>i);else{const [p,t]=String(sel).split(".").map(Number);ids=Q().map((q,i)=>[q,i]).filter(([q])=>q[0]===p&&(isNaN(t)||q[1]===t)).map(x=>x[1])}
  const r=rng(Date.now());PR={sel,list:shuffle(ids,r).slice(0,10).map(i=>({i,o:shuffle([0,1,2,3],r),a:null})),k:0,ok:0};TAB="pra";LS.set("acracb_extab",TAB);render()}
function vPra(){if(PR&&PR.cs)return vCs();const fails=LS.get("acracb_exfail",[]);
  const opts=`<label class="exsel"><span>${T("Qué practicar","What to practise")}</span><select id="exprsel"><option value="all">${T("Todo el temario","Whole syllabus")}</option><option value="1">${T("Parte 1 completa","All of part 1")}</option><option value="2">${T("Parte 2 completa","All of part 2")}</option>${[1,2].map(p=>TOP(p).map(a=>`<option value="${p}.${a[1]}">${p}.${a[1]+1} · ${e2(a[2])}</option>`).join("")).join("")}${fails.length?`<option value="fail">${T(`Mis fallos (${fails.length})`,`My mistakes (${fails.length})`)}</option>`:""}${csOpts()}</select></label><button type="button" class="btn exgo1" data-exprgo>${T("Empezar","Start")}</button>`;
  if(!PR)return `<div class="exprh">${opts}</div><p class="note">${T("Preguntas: 10 de tipo test, con la corrección al momento y la explicación de cada respuesta. Casos prácticos: 10 problemas y casos del temario; piensas la respuesta, miras la solución y dices si la sabías. Lo que falles se guarda en «Mis fallos» para repasarlo.","Questions: 10 multiple choice, marked at once with the explanation of each answer. Worked cases: 10 problems and cases from the syllabus; you think of the answer, look at the solution and say whether you knew it. Mistakes are kept in «My mistakes» to review.")}</p>`;
  if(PR.k>=PR.list.length)return `<div class="exres1"><b>${T(`${PR.ok} de ${PR.list.length} aciertos`,`${PR.ok} of ${PR.list.length} correct`)}</b></div><div class="exprh">${opts}</div>`;
  const it=PR.list[PR.k],q=Q()[it.i];const done=it.a!=null;
  return `<div class="exprg">${T("Pregunta","Question")} ${PR.k+1} / ${PR.list.length} · <span class="exmuted">${T("Parte","Part")} ${q[0]} · ${e2(topName(q[0],q[1]))}</span></div>`+qHTML(it,q,done,true)+(done?`<p class="exexp ${it.a===q[4]?"exok":"exko"}"><b>${it.a===q[4]?T("Correcto.","Correct."):T("No es correcta.","Not correct.")}</b> ${e2(q[5])}</p><p><button type="button" class="btn exgo1" data-exnext>${PR.k+1<PR.list.length?T("Siguiente","Next"):T("Ver resultado","See result")}</button></p>`:"")}
/* 2.18.8: casos prácticos como práctica: los problemas y casos resueltos del temario (parte 1 y parte 2), de 10 en 10.
   Se piensa la respuesta, se mira la solución y se marca si se sabía; los que no, a «Mis casos fallados» */
let CS=null;function CASES(){if(CS&&CS.n===AP().length)return CS.l;const l=[];try{const tp=document.createElement("template");
  for(const a of AP()){tp.innerHTML=a[3];[...tp.content.querySelectorAll("ol.appr>li")].forEach((li,k)=>{const q=li.querySelector(":scope>p"),s=li.querySelector("details.apsol>div");if(q&&s)l.push({id:`${a[0]}.${a[1]}.${k}`,p:a[0],t:a[1],qh:q.innerHTML,ah:s.innerHTML})})}}catch(_){}CS={n:AP().length,l};return l}
function csOpts(){const l=CASES();if(!l.length)return "";const f=LS.get("acracb_excfail",[]).filter(id=>l.some(c=>c.id===id));const n1=l.filter(c=>c.p===1).length,n2=l.length-n1;
  return `<optgroup label="${T("Casos prácticos","Worked cases")}"><option value="c:all">${T(`Casos prácticos: todos (${l.length})`,`Worked cases: all (${l.length})`)}</option><option value="c:1">${T(`Casos prácticos: parte 1 (${n1})`,`Worked cases: part 1 (${n1})`)}</option><option value="c:2">${T(`Casos prácticos: parte 2 (${n2})`,`Worked cases: part 2 (${n2})`)}</option>${f.length?`<option value="c:fail">${T(`Mis casos fallados (${f.length})`,`My missed cases (${f.length})`)}</option>`:""}</optgroup>`}
function csStart(sel){const l=CASES(),f=LS.get("acracb_excfail",[]);const w=sel==="c:fail"?l.filter(c=>f.includes(c.id)):sel==="c:1"?l.filter(c=>c.p===1):sel==="c:2"?l.filter(c=>c.p===2):l;
  const r=rng(Date.now());PR={sel,cs:true,list:shuffle(w.map(c=>c.id),r).slice(0,10).map(id=>({id,see:false,a:null})),k:0,ok:0};TAB="pra";LS.set("acracb_extab",TAB);render()}
function csFail(id,ok){let f=LS.get("acracb_excfail",[]);f=f.filter(x=>x!==id);if(!ok)f.unshift(id);LS.set("acracb_excfail",f.slice(0,300))}
function vCs(){const l=CASES();const back=`<p><button type="button" class="btn" data-excnew>${T("Elegir otra práctica","Choose another practice")}</button></p>`;
  if(!PR.list.length)return `<p class="note">${T("No hay casos para practicar aquí.","No cases to practise here.")}</p>`+back;
  if(PR.k>=PR.list.length)return `<div class="exres1"><b>${T(`Sabías ${PR.ok} de ${PR.list.length}`,`You knew ${PR.ok} of ${PR.list.length}`)}</b></div><p class="note">${T("Los que no sabías están en «Mis casos fallados».","The ones you did not know are in «My missed cases».")}</p>`+back;
  const it=PR.list[PR.k],c=l.find(x=>x.id===it.id);if(!c){PR.k++;return vCs()}
  return `<div class="exprg">${T("Caso","Case")} ${PR.k+1} / ${PR.list.length} · <span class="exmuted">${T("Parte","Part")} ${c.p} · ${e2(topName(c.p,c.t))}</span></div><div class="excq">${c.qh}</div>`+
   (it.see?`<div class="excs"><b>${T("Solución","Solution")}</b><div>${c.ah}</div></div><p class="excbt"><button type="button" class="btn exgo1" data-excok="1">${T("La sabía","I knew it")}</button><button type="button" class="btn" data-excok="0">${T("No la sabía","I did not know it")}</button></p>`
    :`<p><button type="button" class="btn exgo1" data-excsee>${T("Ver la solución","See the solution")}</button></p>`)}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#exabox button");if(!b||!PR||!PR.cs)return;const d=b.dataset;
  if(d.excsee!=null){PR.list[PR.k].see=true;render();return}
  if(d.excok!=null){const it=PR.list[PR.k];if(it.a!=null)return;it.a=d.excok==="1";if(it.a)PR.ok++;csFail(it.id,it.a);PR.k++;render();try{const x=document.querySelector("#exabox .exprg");if(x&&x.getBoundingClientRect().top<0)x.scrollIntoView({block:"start"})}catch(_){}return}
  if(d.excnew!=null){PR=null;render();return}});
function qHTML(it,q,done,show){const L="ABCD";return `<p class="exqq">${e2(q[2])}</p><div class="exopts" role="group">${it.o.map((oi,k)=>{const sel=it.a===oi,cor=oi===q[4];let cls="";if(done&&show){if(cor)cls=" exc";else if(sel)cls=" exw"}else if(sel)cls=" exs";return `<button type="button" class="exo${cls}" data-exopt="${oi}" aria-pressed="${sel}"${done&&show?" disabled":""}><span class="exol">${L[k]}</span><span>${e2(q[3][oi])}</span></button>`}).join("")}</div>`}
function addFail(i,ok){try{addStat(i,ok)}catch(_){}let f=LS.get("acracb_exfail",[]);f=f.filter(x=>x!==i);if(!ok)f.unshift(i);LS.set("acracb_exfail",f.slice(0,300))}
/* 2.19.21: progreso por temas. De cada pregunta respondida (práctica o simulacro) se guardan, solo en este dispositivo, sus aciertos
   y sus intentos; «Resultados» lo suma por tema y marca los temas flojos, con un botón para practicarlos */
function addStat(i,ok){const S=LS.get("acracb_exst",{})||{};const k=String(i);const v=Array.isArray(S[k])?S[k]:[0,0];v[1]++;if(ok)v[0]++;S[k]=v;LS.set("acracb_exst",S)}
function topStats(){const S=LS.get("acracb_exst",{})||{};const out=[];for(const p of [1,2])for(const a of TOP(p)){let ok=0,n=0,qs=0;Q().forEach((q,i)=>{if(q[0]===p&&q[1]===a[1]){const v=S[String(i)];if(v){ok+=v[0];n+=v[1];qs++}}});
  const tot=Q().filter(q=>q[0]===p&&q[1]===a[1]).length;out.push({p,t:a[1],name:a[2],ok,n,qs,tot})}return out}
/* ---------- Simulacro ---------- */
function vSim(){if(EX&&!EX.end)return vRun();if(EX&&EX.end)return vEnd();
  return `<div class="exsimi"><p>${T("Igual que el examen oficial: <b>parte 1</b> (30 preguntas, 45 minutos) y después <b>parte 2</b> (30 preguntas, 45 minutos). Puedes moverte entre preguntas y cambiar respuestas hasta terminar cada parte. Las dejadas en blanco no puntúan. Al acabar, ves el resultado y la explicación de cada pregunta.","Like the official exam: <b>part 1</b> (30 questions, 45 minutes) and then <b>part 2</b> (30 questions, 45 minutes). You can move between questions and change answers until each part ends. Blank answers do not score. At the end you see the result and the explanation of every question.")}</p>
  <div class="exmods">${Array.from({length:10},(_,k)=>`<button type="button" class="btn" data-exmod="${k+1}">${T("Modelo","Model")} ${k+1}</button>`).join("")}<button type="button" class="btn exgo1" data-exmod="0">${T("Al azar","Random")}</button></div></div>`}
function simStart(m){const seed=m?m*7919+13:Date.now();const r=rng(seed);EX={m,p:1,parts:{1:draw(1,r).map(x=>Object.assign(x,{a:null})),2:draw(2,r).map(x=>Object.assign(x,{a:null}))},k:0,t0:Date.now(),left:MIN*60,used:{1:0,2:0},end:false};tick();render();scrollTop()}
function cur(){return EX.parts[EX.p]}
function vRun(){const L=cur(),it=L[EX.k],q=Q()[it.i];const mm=Math.floor(EX.left/60),ss=String(EX.left%60).padStart(2,"0");const ans=L.filter(x=>x.a!=null).length;
  return `<div class="exbar"><b>${T("Parte","Part")} ${EX.p} ${T("de","of")} 2</b><span class="extime${EX.left<300?" exlow":""}" aria-live="off">${mm}:${ss}</span><span class="exmuted">${ans}/${NQ} ${T("respondidas","answered")}</span></div>
  <div class="exgrid">${L.map((x,k)=>`<button type="button" data-exgo="${k}" class="${k===EX.k?"exhere ":""}${x.a!=null?"exans":""}${x.f?" exflag":""}" aria-label="${T("Pregunta","Question")} ${k+1}">${k+1}</button>`).join("")}</div>
  <div class="exqbox"><div class="exprg">${T("Pregunta","Question")} ${EX.k+1}</div>${qHTML(it,q,false,false)}
  <div class="exnav"><button type="button" class="btn" data-exprev${EX.k===0?" disabled":""}>← ${T("Anterior","Previous")}</button><button type="button" class="btn" data-exflag aria-pressed="${!!it.f}">${it.f?T("Marcada","Flagged"):T("Marcar para revisar","Flag to review")}</button><button type="button" class="btn" data-exnext2${EX.k===NQ-1?" disabled":""}>${T("Siguiente","Next")} →</button></div></div>
  <p class="exend"><button type="button" class="btn exgo1" data-exendp>${EX.p===1?T("Terminar la parte 1 y pasar a la 2","Finish part 1 and go to part 2"):T("Terminar el examen","Finish the exam")}</button> <button type="button" class="lnk" data-exquit>${T("Abandonar","Quit")}</button></p>`}
function endPart(){EX.used[EX.p]=MIN*60-EX.left;if(EX.p===1){EX.p=2;EX.k=0;EX.left=MIN*60;render();scrollTop();return}
  EX.end=true;clearInterval(TIMER);TIMER=0;const sc=p=>EX.parts[p].filter(x=>x.a===Q()[x.i][4]).length;const r={d:Date.now(),m:EX.m,p1:sc(1),p2:sc(2)};
  const H=LS.get("acracb_exhist",[]);H.unshift(r);LS.set("acracb_exhist",H.slice(0,50));for(const p of [1,2])for(const x of EX.parts[p])addFail(x.i,x.a===Q()[x.i][4]);render();scrollTop()}
function vEnd(){const sc=p=>EX.parts[p].filter(x=>x.a===Q()[x.i][4]).length,s1=sc(1),s2=sc(2),ok=s1>=PASS&&s2>=PASS;
  const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  const row=(p,s)=>`<div class="exsc ${s>=PASS?"exok":"exko"}"><span>${T("Parte","Part")} ${p}</span><b>${s} / ${NQ}</b><span>${s>=PASS?T("APTO","PASS"):T("NO APTO","FAIL")}</span><small>${mmss(EX.used[p])}</small></div>`;
  const rev=p=>EX.parts[p].map((x,k)=>{const q=Q()[x.i],good=x.a===q[4];return `<details class="exrv ${good?"exok":"exko"}"><summary><span class="exn">${k+1}</span>${good?"✓":x.a==null?"—":"✗"} ${e2(q[2])}</summary>${qHTML(x,q,true,true)}<p class="exexp">${e2(q[5])}</p></details>`}).join("");
  return `<div class="exfin ${ok?"exok":"exko"}"><b>${ok?T("Aprobado: apto en las dos partes","Passed: both parts passed"):T("No aprobado: hace falta 15 aciertos en cada parte","Not passed: 15 correct needed in each part")}</b>${EX.m?` · ${T("Modelo","Model")} ${EX.m}`:` · ${T("al azar","random")}`}</div><div class="exscs">${row(1,s1)}${row(2,s2)}</div>
  <p><button type="button" class="btn exgo1" data-exagain>${T("Otro simulacro","Another mock exam")}</button> <button type="button" class="btn" data-expr="fail">${T("Repasar mis fallos","Review my mistakes")}</button></p>
  <h3 class="exh">${T("Revisión · parte 1","Review · part 1")}</h3>${rev(1)}<h3 class="exh">${T("Revisión · parte 2","Review · part 2")}</h3>${rev(2)}`}
function tick(){clearInterval(TIMER);TIMER=setInterval(()=>{if(!EX||EX.end){clearInterval(TIMER);TIMER=0;return}EX.left--;const el=document.querySelector("#exabox .extime");if(el){const mm=Math.floor(EX.left/60),ss=String(EX.left%60).padStart(2,"0");el.textContent=`${mm}:${ss}`;el.classList.toggle("exlow",EX.left<300)}if(EX.left<=0)endPart()},1000)}
/* ---------- Resultados ---------- */
function vRes(){const H=LS.get("acracb_exhist",[]),F=LS.get("acracb_exfail",[]);if(!H.length&&!F.length&&!Object.keys(LS.get("acracb_exst",{})||{}).length)return `<p class="note">${T("Aún no has hecho ningún simulacro ni ninguna práctica.","You have not done any mock exam or practice yet.")}</p>`;
  const df=d=>new Date(d).toLocaleString(window.ACRACB_LANG==="en"?"en-GB":"es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  return `${H.length?`<table class="extbl"><thead><tr><th>${T("Fecha","Date")}</th><th>${T("Modelo","Model")}</th><th>${T("Parte 1","Part 1")}</th><th>${T("Parte 2","Part 2")}</th><th></th></tr></thead><tbody>${H.map(r=>`<tr><td>${df(r.d)}</td><td>${r.m||T("azar","random")}</td><td class="${r.p1>=PASS?"exok":"exko"}">${r.p1}</td><td class="${r.p2>=PASS?"exok":"exko"}">${r.p2}</td><td>${r.p1>=PASS&&r.p2>=PASS?T("Apto","Pass"):T("No apto","Fail")}</td></tr>`).join("")}</tbody></table>`:""}
  ${(()=>{const st=topStats().filter(x=>x.n);if(!st.length)return "";const pc=x=>Math.round(100*x.ok/x.n);
    return `<h3 class="exh">${T("Por temas","By topic")}</h3><table class="extbl exst"><thead><tr><th>${T("Tema","Topic")}</th><th>${T("Vistas","Seen")}</th><th>${T("Aciertos","Correct")}</th><th></th></tr></thead><tbody>${st.map(x=>`<tr><td><button type="button" class="lnk exstn" data-expr="${x.p}.${x.t}" title="${T("Practicar este tema","Practise this topic")}">${x.p}.${x.t+1} · ${e2(x.name)}</button></td><td>${x.qs} / ${x.tot}</td><td class="${pc(x)>=70?"exok":pc(x)>=50?"":"exko"}">${pc(x)}${T("\u202f%","%")}</td><td><button type="button" class="btn exstb" data-expr="${x.p}.${x.t}">${T("Practicar","Practise")}</button></td></tr>`).join("")}</tbody></table><p class="note">${T("Pulsa un tema para practicarlo. Verde: 70 % o más; rojo: menos del 50 %. Para aprobar hacen falta 20 de 30 en cada parte (un 67 %).","Tap a topic to practise it. Green: 70 % or more; red: under 50 %. To pass you need 20 of 30 in each part (67 %).")}</p>`})()}
  <p>${T(`Preguntas falladas guardadas: <b>${F.length}</b>.`,`Saved mistakes: <b>${F.length}</b>.`)} ${F.length?`<button type="button" class="btn" data-expr="fail">${T("Repasarlas","Review them")}</button>`:""} <button type="button" class="lnk" data-exclr>${T("Borrar mis resultados","Clear my results")}</button></p><p class="note">${T("Se guardan solo en este dispositivo.","Saved only on this device.")}</p>`}
/* ---------- pintar ---------- */
function render(){const b=box();if(!b)return;b.classList.add("exa");const v=TAB==="sim"?vSim():TAB==="res"?vRes():vPra();b.innerHTML=head()+`<div class="exbody">${v}</div>`}
/* 2.18.0: el temario va en su propia pestaña (Aprende › Temario); el examen, en Aprende › Examen */
function renderTem(){const b=document.getElementById("tembox");if(!b||b.dataset.ok||!window.EXAP)return;b.dataset.ok="1";b.classList.add("exa");b.innerHTML=vEst()}
function scrollTop(){const d=document.getElementById("f_exa");if(!d)return;let top=0;document.querySelectorAll("header,.nav,.ptabs").forEach(e=>{const cs=getComputedStyle(e);if(cs.position==="sticky"||cs.position==="fixed"){const r=e.getBoundingClientRect();if(r.top<=1&&r.bottom>top)top=r.bottom}});const y=d.getBoundingClientRect().top+scrollY-top-8;if(Math.abs(d.getBoundingClientRect().top-top)>40)window.scrollTo({top:Math.max(0,y),behavior:"instant"})}
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("#exabox button,#tembox button");if(!t)return;const d=t.dataset;if(t.closest("#tembox")&&d.expr!=null){try{selTab("aprende","f_exa",true)}catch(_){}prStart(d.expr);setTimeout(scrollTop,30);return}
  if(d.extab){if(EX&&!EX.end&&d.extab!=="sim"&&!confirmQuit())return;TAB=d.extab;LS.set("acracb_extab",TAB);render();return}
  if(d.expr!=null){prStart(d.expr);scrollTop();return}
  if(d.exprgo!=null){prStart((document.getElementById("exprsel")||{}).value||"all");return}
  if(d.exopt!=null){const oi=+d.exopt;if(TAB==="pra"&&PR){const it=PR.list[PR.k];if(it.a!=null)return;it.a=oi;const ok=oi===Q()[it.i][4];if(ok)PR.ok++;addFail(it.i,ok);render();return}
    if(TAB==="sim"&&EX&&!EX.end){const it=cur()[EX.k];it.a=it.a===oi?null:oi;render();return}}
  if(d.exnext!=null&&PR){PR.k++;render();return}
  if(d.exgo!=null&&EX){EX.k=+d.exgo;render();return}
  if(d.exprev!=null&&EX){EX.k=Math.max(0,EX.k-1);render();return}
  if(d.exnext2!=null&&EX){EX.k=Math.min(NQ-1,EX.k+1);render();return}
  if(d.exflag!=null&&EX){const it=cur()[EX.k];it.f=!it.f;render();return}
  if(d.exendp!=null&&EX){const blank=cur().filter(x=>x.a==null).length;if(blank&&!window.confirm(T(`Te quedan ${blank} preguntas sin responder. ¿Terminar la parte ${EX.p}?`,`${blank} questions are unanswered. Finish part ${EX.p}?`)))return;endPart();return}
  if(d.exquit!=null&&EX){if(!confirmQuit())return;clearInterval(TIMER);TIMER=0;EX=null;render();return}
  if(d.exmod!=null){simStart(+d.exmod);return}
  if(d.exagain!=null){EX=null;render();return}
  if(d.exclr!=null){if(!window.confirm(T("¿Borrar tu historial y tus fallos guardados?","Clear your history and saved mistakes?")))return;LS.set("acracb_exhist",[]);LS.set("acracb_exfail",[]);LS.set("acracb_excfail",[]);LS.set("acracb_exst",{});render();return}});
function confirmQuit(){return window.confirm(T("Se perderá el simulacro en curso. ¿Seguro?","The mock exam in progress will be lost. Sure?"))}
function fill(){renderTem();const b=box();if(b&&!b.dataset.ok&&window.EXQ&&window.EXAP){b.dataset.ok="1";render()}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fill);else fill();
document.addEventListener("toggle",e=>{if(e.target&&e.target.id==="f_exa")fill()},true);
setTimeout(fill,1200);
window.ACRACB_exam={draw,rng};
})();
