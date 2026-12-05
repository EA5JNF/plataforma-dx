/* 2.11.197: «Varias antenas»: cada uno marca las que tiene (una directiva y una vertical, dipolos sueltos, un loop…)
   y en cada banda se usa la mejor de las marcadas. Y la antena de 2 m / 70 cm, con su polarización. */
(function(){const $a=id=>document.getElementById(id),K="acracb_antmix",KV="acracb_vant",S={get:k=>{try{return localStorage.getItem(k)}catch(_){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}}};
  const EN=()=>window.ACRACB_LANG==="en",TT=(a,b)=>EN()?b:a;
  /* 2.11.200: por tipos, en columnas fáciles de recorrer, y con las antenas de 2 m y 70 cm (y su polarización) */
  const G=[[TT("Directivas","Beams"),["steppir","hexb","hex","quad","yb"]],
    [TT("Dipolos e hilos","Dipoles and wires"),["dip","invv","d80","d160","ocf","g5rv","efhw","lw"]],
    [TT("Verticales","Verticals"),["vq","vtrap","vnr","vert"]],
    [TT("Pequeñas y portátiles","Small and portable"),["mob","mloop","mbaby","mmidi"]],
    [TT("De concurso","Contest"),["stk","y40a","y40b","ph2","sq40","sq80","sq160"]]];
  /* 2 m y 70 cm: casillas que se traducen en el ajuste «2 m · 70 cm» (#vant) */
  const VX=[["v",TT("Vertical: colineal o J-pole","Vertical: collinear or J-pole"),TT("FM y repetidores","FM and repeaters")],
    ["h",TT("Directiva horizontal (Yagi)","Horizontal beam (Yagi)"),TT("SSB, CW y digitales","SSB, CW and digital")],
    ["dv",TT("Directiva vertical (Yagi)","Vertical beam (Yagi)"),TT("FM a distancia","Long-haul FM")]];
  const toV=a=>{const v=a.includes("v"),h=a.includes("h"),d=a.includes("dv");return d&&h?"dvh":d?"dv":v&&h?"vh":v?"v":h?"h":"none"};
  const fromV=x=>({v:["v"],h:["h"],vh:["v","h"],dv:["dv"],dvh:["dv","h"],none:[]})[x]||[];
  const has=k=>{try{return !!ANT[k]}catch(_){return false}};
  const rng=k=>{try{const bs=ANT[k].bands.slice().sort((x,y)=>MHZ[x]-MHZ[y]);const a=BANDS[bs[0]],b=BANDS[bs[bs.length-1]];return bs.length===1?a:a.replace(/\s*c?m$/,"")+"–"+b}catch(_){return ""}};
  const nm=k=>{try{return ANT[k].n}catch(_){return k}};
  const cur=()=>String(($a("ant")||{}).value||"").split(",").filter(has);
  function recalc(){try{MZ.clear()}catch(_){}try{CACHE.clear()}catch(_){}const s=$a("antsel");if(s)s.dispatchEvent(new Event("change",{bubbles:true}))}
  function label(){const s=$a("antsel"),o=s&&s.querySelector('option[value="mix"]');if(!o)return;const a=cur();
    o.textContent=s.value==="mix"&&a.length?TT("Varias: ","Several: ")+a.map(nm).join(" + "):TT("Varias antenas: marca las tuyas…","Several antennas: tick yours…")}
  function panel(){let p=$a("antmix");if(p)return p;const s=$a("antsel");if(!s)return null;const row=s.closest(".hsel")||s.parentNode;
    p=document.createElement("div");p.id="antmix";p.className="antmix";p.hidden=true;
    p.innerHTML=`<p class="amh">${TT("Marca las antenas que tienes. En cada banda se usa la mejor de las marcadas.","Tick the antennas you have. On each band the best of them is used.")}</p><div class="amgrid">`+
      (()=>{const fs=G.map(([t,ks])=>{const k2=ks.filter(has);return k2.length?`<fieldset class="amf"><legend>${t}</legend>${k2.map(k=>`<label class="amc"><input type="checkbox" value="${k}"><span>${nm(k)}</span><small>${rng(k)}</small></label>`).join("")}</fieldset>`:""});
        const vf=`<fieldset class="amf amv"><legend>${TT("2 m y 70 cm","2 m and 70 cm")}</legend>${VX.map(([k,n,u])=>`<label class="amc"><input type="checkbox" data-v="${k}"><span>${n}</span><small>${u}</small></label>`).join("")}</fieldset>`;
        return fs.slice(0,4).join("")+vf+fs.slice(4).join("")})()+`</div>`+
      `<p class="amw" id="amw" hidden>${TT("Marca al menos una antena de HF.","Tick at least one HF antenna.")}</p>`;
    row.parentNode.insertBefore(p,row.nextSibling);
    p.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.v){const v=$a("vant");if(v){v.value=toV([...p.querySelectorAll("input[data-v]:checked")].map(x=>x.dataset.v));S.set(KV,v.value);recalc()}return}
      const a=[...p.querySelectorAll("input[value]:checked")].map(x=>x.value);$a("amw").hidden=!!a.length;if(!a.length)return;
      $a("ant").value=a.join(",");S.set(K,a.join(","));label();recalc()});return p}
  function sync(){const s=$a("antsel"),p=panel();if(!s||!p)return;const on=s.value==="mix";p.hidden=!on;
    if(on){const a=cur();p.querySelectorAll("input[value]").forEach(x=>{x.checked=a.includes(x.value)});const vv=fromV(($a("vant")||{}).value);p.querySelectorAll("input[data-v]").forEach(x=>{x.checked=vv.includes(x.dataset.v)})}label()}
  function init(){const s=$a("antsel"),an=$a("ant");if(!s||!an)return;
    let prev=s.value==="mix"?"club":s.value;
    const saved=(S.get(K)||"").split(",").filter(has);
    if(s.value==="mix"){an.value=(saved.length?saved:["steppir","vq"]).join(",");recalc()}
    s.addEventListener("focus",()=>{if(s.value!=="mix")prev=s.value});s.addEventListener("pointerdown",()=>{if(s.value!=="mix")prev=s.value});
    s.addEventListener("change",e=>{if(s.value==="mix"&&!e.__am){const sv=(S.get(K)||"").split(",").filter(has);
        let base=sv;if(!base.length){try{const keep=s.value;s.value=prev;MZ.clear();base=ANTS().filter(has);s.value=keep;MZ.clear()}catch(_){base=[]}}
        if(!base.length)base=["steppir","vq"];if(an.value!==base.join(",")){an.value=base.join(",");S.set(K,base.join(","));try{MZ.clear()}catch(_){}try{CACHE.clear()}catch(_){}const ev=new Event("change",{bubbles:true});ev.__am=1;setTimeout(()=>s.dispatchEvent(ev),0)}}
      else if(s.value!=="mix")prev=s.value;sync();
      /* si se eligió desde el resumen de arriba (con el panel de la estación cerrado), se abre para ver las casillas */
      if(s.value==="mix"&&!e.__am){const sp=$a("stpanel"),sb=$a("stbtn");if(sp&&sp.hidden&&sb)sb.click();setTimeout(()=>{const p=$a("antmix");if(p&&p.offsetParent)try{p.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){p.scrollIntoView()}},120)}});
    const v=$a("vant");if(v){const sv=S.get(KV);if(sv&&v.querySelector(`option[value="${sv}"]`)){v.value=sv;if(sv!=="auto")recalc()}
      v.addEventListener("change",()=>{S.set(KV,v.value);recalc();sync()})}
    sync()}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();
