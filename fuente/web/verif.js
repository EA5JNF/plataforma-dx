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
        seen.add(k);D.push({k,ts,b,o:M.muf>=MHZ[b]*.9?1:0,p:Math.round((p||0)*100)});n++}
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
<div class="vrt"><table><thead><tr><th>${T("Banda","Band")}</th><th>${T("Oídas","Heard")}</th><th>${T("Abierta según el cálculo","Open per calculation")}</th><th>${T("Para ti","For you")}</th></tr></thead><tbody>${rows}</tbody></table></div>${note()}`}
  const note=()=>`<p class="note">${T("Cómo se mide: cada estación DX que alguien a menos de 1.000 km de ti anuncia en el clúster se compara con lo que la plataforma predecía a esa hora. Las que nadie anuncia no cuentan, porque no se sabe si se podían oír. Los datos se guardan solo en este dispositivo, 7 días como mucho.","How it is measured: each DX station spotted on the cluster by someone within 1,000 km of you is compared with what the platform predicted at that time. Stations nobody spots do not count, since we cannot know if they could be heard. Data stay on this device only, for up to 7 days.")}</p>`;
  function tick(){collect();render()}
  window.ACRACB_verif={collect,render,stats,_set:a=>{D=a}};
  const go=()=>{setTimeout(tick,4000);setInterval(tick,60000);document.addEventListener("toggle",e=>{if(e.target&&e.target.id==="f_ver"&&e.target.open)tick()},true)};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
})();
