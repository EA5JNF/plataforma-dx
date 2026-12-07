/* 2.11.224: ¿Acierta el cálculo? Cada estación DX que alguien de tu zona (a menos de 1.000 km) oye y anuncia en el clúster
   se compara con lo que la plataforma predecía a esa hora: si daba la banda abierta (MUF por encima de la frecuencia)
   y qué probabilidad te daba a ti para oírla. Lo que nadie anuncia no cuenta, porque no se sabe si se podía oír.
   Se guarda solo en este dispositivo (7 días como mucho) y no se envía a ningún sitio. */
(function(){
  const K="acracb_verif",MAXD=7*864e5,MAXN=4000;
  const EN=()=>window.ACRACB_LANG==="en",T=(a,b)=>EN()?b:a;
  let D=[];try{D=JSON.parse(localStorage.getItem(K)||"[]");if(!Array.isArray(D))D=[]}catch(_){D=[]}
  const seen=new Set(D.map(x=>x.k));
  const save=()=>{const lim=Date.now()-MAXD;D=D.filter(x=>x.ts>lim).slice(-MAXN);try{localStorage.setItem(K,JSON.stringify(D))}catch(_){}};
  function collect(){
    try{
      if(typeof TXP==="undefined"||!TXP||typeof spotEval!=="function"||typeof prob!=="function"||typeof marg!=="function")return 0;
      const L0=window.L||(typeof L!=="undefined"?L:null);if(!L0||!Array.isArray(L0.spots))return 0;
      const now=localNow();let n=0;
      for(const s of L0.spots){
        const b=s.band;if(b==null||b>=10||!s.dx||s.dx[0]==null)continue;
        const fr=(s.from||[]).filter(f=>f&&f[0]!=null);if(!fr.length)continue;
        if(!fr.some(f=>distJS(TXP,f)<1000))continue;
        if(distJS(TXP,s.dx)<1500)continue;
        const a=spotAge(s);if(a==null||a>60)continue;
        const ts=Date.now()-a*6e4,k=String(s.call||"").toUpperCase()+"|"+b+"|"+Math.floor(ts/6e5);if(seen.has(k))continue;
        const lh=Math.round(((now-a/60)%24+24)%24)%24;
        const e=spotEval(s,lh);if(!e||!e.t)continue;
        const M=marg(e.t,lh,b,false,true);if(!M)continue;
        const p=prob(e.t,lh,b,false,"rx").p;
        /* r = frecuencia / MUF del modelo sin correcciones: sirve para calibrar sin realimentarse */
        let r=null;try{const x=interp0(e.t,SSNNOW(),hidx(lh),b,false,null);if(x&&x.muf>0)r=+(MHZ[b]/x.muf).toFixed(3)}catch(_){}
        seen.add(k);D.push({k,ts,b,o:M.muf>=MHZ[b]*.9?1:0,p:Math.round((p||0)*100),r});n++}
      if(n)save();return n}catch(_){return 0}}
  const pc=(a,b)=>b?Math.round(100*a/b):0;
  function stats(ms){const lim=Date.now()-ms,A=D.filter(x=>x.ts>lim),by=new Map();
    for(const x of A){if(!by.has(x.b))by.set(x.b,[]);by.get(x.b).push(x)}
    const sum=arr=>({n:arr.length,o:pc(arr.filter(x=>x.o).length,arr.length),p:arr.length?Math.round(arr.reduce((t,x)=>t+x.p,0)/arr.length):0,hi:pc(arr.filter(x=>x.p>=50).length,arr.length),lo:pc(arr.filter(x=>x.p<20).length,arr.length)});
    return {all:sum(A),bands:[...by.entries()].sort((a,b)=>a[0]-b[0]).map(([b,arr])=>[b,sum(arr)])}}
  const lv=o=>o>=85?"g":o>=60?"y":"r";
  const bandName=b=>{try{return BANDS[b]||b}catch(_){return b}};
  function render(){
    const box=document.getElementById("verbox");if(!box)return;
    const d=stats(864e5),w=stats(MAXD),S=w.all.n>=20?w:d;const per=S===w?T("últimos 7 días","last 7 days"):T("últimas 24 h","last 24 h");
    const sum=document.getElementById("s_ver");
    if(S.all.n<10){box.innerHTML=`<p>${T("Todavía hay pocos datos: se van reuniendo mientras tienes la plataforma abierta. Hacen falta al menos 10 estaciones DX oídas desde tu zona.","Not enough data yet: it builds up while the platform is open. At least 10 DX stations heard from your area are needed.")} (${S.all.n})</p>${note()}`;if(sum)sum.textContent=S.all.n?`${S.all.n} ${T("datos","data")}`:"";return}
    const a=S.all,v=lv(a.o);
    const verd=a.o>=85?T("Acierta cuándo abren las bandas.","It gets band openings right."):a.o>=60?T("Se queda algo corto: algunas bandas abren antes o cierran después de lo previsto.","Slightly short: some bands open earlier or close later than predicted."):T("Se queda corto: las bandas abren bastante más de lo que predice. La corrección con el clúster lo compensa en parte.","Falls short: bands open much more than predicted. The cluster correction partly makes up for it.");
    if(sum)sum.innerHTML=`<span class="lv-${v}">${a.o} %</span> · ${per}`;
    const rows=S.bands.map(([b,x])=>`<tr><td>${bandName(b)}</td><td>${x.n}</td><td class="lv-${lv(x.o)}">${x.o} %</td><td>${x.p} %</td></tr>`).join("");
    box.innerHTML=`<p class="vrv"><b class="lv-${v}">${a.o} %</b> ${T(`de ${a.n} estaciones DX oídas desde tu zona (${per}) estaban en bandas que el cálculo daba abiertas a esa hora.`,`of ${a.n} DX stations heard from your area (${per}) were on bands the calculation had open at that time.`)} ${verd}</p>
<p>${T(`Para esas estaciones, a ti te daba de media un <b>${a.p} %</b> de oírlas con tu estación (${a.hi} % de ellas por encima del 50 %, ${a.lo} % por debajo del 20 %). Es normal que sea menos: muchas las anuncian estaciones con más antena o con receptores automáticos.`,`For those stations it gave you on average <b>${a.p} %</b> of hearing them with your station (${a.hi} % above 50 %, ${a.lo} % below 20 %). Lower is normal: many are spotted by bigger stations or automatic receivers.`)}</p>
<div class="vrt"><table><thead><tr><th>${T("Banda","Band")}</th><th>${T("Oídas","Heard")}</th><th>${T("Abierta según el cálculo","Open per calculation")}</th><th>${T("Para ti","For you")}</th></tr></thead><tbody>${rows}</tbody></table></div>${(()=>{const c=calK();return c.k>1?`<p class="vrc">${T(`<b>Corrección automática:</b> con estos datos, la plataforma sube la MUF del cálculo un <b>${Math.round((c.k-1)*100)} %</b> para que se ajuste a lo que de verdad se oye desde tu zona. Se desactiva quitando «Corregir la MUF con lo que se oye hoy en el clúster» en los ajustes.`,`<b>Automatic correction:</b> from these data, the platform raises the calculated MUF by <b>${Math.round((c.k-1)*100)} %</b> to match what is really heard from your area. Turn it off by unticking «Correct the MUF with what the cluster hears today» in the settings.`)}</p>`:c.n<40||c.days<2?`<p class="note">${T(`La corrección automática empieza con 40 datos de al menos 2 días (ahora ${c.n} de ${c.days} ${c.days===1?"día":"días"}).`,`Automatic correction starts with 40 data points from at least 2 days (now ${c.n} from ${c.days} ${c.days===1?"day":"days"}).`)}</p>`:`<p class="note">${T("No hace falta corrección: el cálculo ya se ajusta a lo que se oye.","No correction needed: the calculation already matches what is heard.")}</p>`})()}${note()}`}
  const note=()=>`<p class="note">${T("Cómo se mide: cada estación DX que alguien a menos de 1.000 km de ti anuncia en el clúster se compara con lo que la plataforma predecía a esa hora. Las que nadie anuncia no cuentan, porque no se sabe si se podían oír. Los datos se guardan solo en este dispositivo, 7 días como mucho.","How it is measured: each DX station spotted on the cluster by someone within 1,000 km of you is compared with what the platform predicted at that time. Stations nobody spots do not count, since we cannot know if they could be heard. Data stay on this device only, for up to 7 days.")}</p>`;
  function tick(){collect();render()}
  /* 2.11.228: calibración automática de la MUF. Con 40 datos o más de al menos 2 días distintos, se calcula cuánto hay que
     subir la MUF del modelo para que el 85 % de lo que se oye desde tu zona caiga en bandas abiertas (como mucho +25 %).
     Solo sube, nunca baja, y se aplica cuando no hay ionosonda reciente (la medida de la ionosonda manda) */
  let CK=null,CKt=0;
  function calK(){if(CK&&Date.now()-CKt<6e5)return CK;CKt=Date.now();const lim=Date.now()-MAXD,A=D.filter(x=>x.ts>lim&&x.r>0);
    const days=new Set(A.map(x=>Math.floor(x.ts/864e5))).size;if(A.length<40||days<2){CK={k:1,n:A.length,days};return CK}
    const q=A.map(x=>x.r/.9).sort((a,b)=>a-b),v=q[Math.min(q.length-1,Math.floor(q.length*.85))];CK={k:Math.max(1,Math.min(1.25,+v.toFixed(3))),n:A.length,days};return CK}
  window.ACRACB_calK=calK;
  window.ACRACB_verif={collect,render,stats,calK,_set:a=>{D=a;CK=null}};
  const go=()=>{setTimeout(tick,4000);setInterval(tick,60000);document.addEventListener("toggle",e=>{if(e.target&&e.target.id==="f_ver"&&e.target.open)tick()},true)};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
