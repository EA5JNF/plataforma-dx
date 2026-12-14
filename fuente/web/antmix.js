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
  /* 2.11.250: también las verticales Diamond, cada una con su ganancia (la del fabricante); solo se marca una vertical */
  const DIA=[["x30","X30","3,0 / 5,5"],["x50","X50","4,5 / 7,2"],["x200","X200","6,0 / 8,0"],["x300","X300","6,5 / 9,0"],["x510","X510","8,3 / 11,7"],["x700","X700","9,3 / 13,0"]];
  const dB=t=>EN()?t.replace(/,/g,"."):t;
  const VX=[["v",TT("Vertical: colineal o J-pole","Vertical: collinear or J-pole"),TT("FM y repetidores","FM and repeaters")],
    ...DIA.map(([m,n,g])=>["v."+m,TT("Vertical Diamond ","Diamond vertical ")+n,dB(g)+" dBi"]),
    ["h",TT("Directiva horizontal (Yagi)","Horizontal beam (Yagi)"),TT("SSB, CW y digitales","SSB, CW and digital")],
    ["dv",TT("Directiva vertical (Yagi)","Vertical beam (Yagi)"),TT("FM a distancia","Long-haul FM")]];
  const toV=a=>{const vm=a.find(x=>/^v(\.|$)/.test(x)),m=vm&&vm.includes(".")?"."+vm.split(".")[1]:"",v=!!vm,h=a.includes("h"),d=a.includes("dv");return d&&h?"dvh":d?"dv":v&&h?"vh"+m:v?"v"+m:h?"h":"none"};
  const fromV=x=>{const[b,m]=String(x||"").split("."),vk=m?"v."+m:"v";return({v:[vk],h:["h"],vh:[vk,"h"],dv:["dv"],dvh:["dv","h"],none:[]})[b]||[]};
  /* las verticales Diamond también en el desplegable «2 m · 70 cm» de arriba */
  function vopts(){const v=$a("vant");if(!v||v.querySelector("optgroup[data-dia]"))return;const g=document.createElement("optgroup");g.dataset.dia=1;g.label="Diamond";
    DIA.forEach(([m,n])=>{[["v."+m,TT("Vertical Diamond ","Diamond vertical ")+n],["vh."+m,TT("Vertical Diamond "+n+" + directiva horizontal","Diamond "+n+" vertical + horizontal beam")]].forEach(([val,t])=>{const o=document.createElement("option");o.value=val;o.textContent=t;g.appendChild(o)})});v.appendChild(g)}
  const has=k=>{try{return !!ANT[k]}catch(_){return false}};
  const rng=k=>{try{const bs=ANT[k].bands.slice().sort((x,y)=>MHZ[x]-MHZ[y]);const a=BANDS[bs[0]],b=BANDS[bs[bs.length-1]];return bs.length===1?a:a.replace(/\s*c?m$/,"")+"–"+b}catch(_){return ""}};
  const nm=k=>{try{return ANT[k].n}catch(_){return k}};
  const cur=()=>String(($a("ant")||{}).value||"").split(",").filter(has);
  /* 2.11.250: el aviso de cambio que se lanza al recalcular va marcado como interno: antes, al abrir la plataforma con «Varias
   antenas», se tomaba por una elección del usuario y abría el panel de la estación con las casillas */
function recalc(){try{MZ.clear()}catch(_){}try{CACHE.clear()}catch(_){}const s=$a("antsel");if(s){const ev=new Event("change",{bubbles:true});ev.__am=1;s.dispatchEvent(ev)}}
  function label(){const s=$a("antsel"),o=s&&s.querySelector('option[value="mix"]');if(!o)return;const a=cur();
    o.textContent=s.value==="mix"&&a.length?a.map(nm).join(" + "):TT("Marca tus antenas…","Tick your antennas…")}
  function panel(){let p=$a("antmix");if(p)return p;const s=$a("antsel");if(!s)return null;const row=s.closest(".hsel")||s.parentNode;
    p=document.createElement("div");p.id="antmix";p.className="antmix";p.hidden=true;
    /* 2.11.285: plegado: una línea con lo marcado y «Cambiar»; las casillas solo al pedirlas (antes repetían lo que ya está en el desplegable) */
    p.innerHTML=`<button type="button" class="amtog" aria-expanded="false" aria-controls="ambody"><span class="amsum"></span><span class="amact">${TT("Cambiar","Change")}</span></button><div id="ambody" class="ambody" hidden><p class="amh">${TT("Marca las antenas que tienes. En cada banda se usa la mejor de las marcadas.","Tick the antennas you have. On each band the best of them is used.")}</p><div class="amgrid">`+
      (()=>{const fs=G.map(([t,ks])=>{const k2=ks.filter(has);return k2.length?`<fieldset class="amf"><legend>${t}</legend>${k2.map(k=>`<label class="amc"><input type="checkbox" value="${k}"><span>${nm(k)}</span><small>${rng(k)}</small></label>`).join("")}</fieldset>`:""});
        const vf=`<fieldset class="amf amv"><legend>${TT("2 m y 70 cm","2 m and 70 cm")}</legend>${VX.map(([k,n,u])=>`<label class="amc"><input type="checkbox" data-v="${k}"><span>${n}</span><small>${u}</small></label>`).join("")}</fieldset>`;
        /* 2.11.284: en columnas equilibradas: directivas y de concurso juntas, hilos con verticales, portátiles con 2 m y 70 cm */
        return [fs[0],fs[4],fs[1],fs[2],fs[3]].join("")+vf})()+`</div>`+
      `<p class="amw" id="amw" hidden>${TT("Marca al menos una antena de HF.","Tick at least one HF antenna.")}</p><p class="amdone"><button type="button" class="btn amok">${TT("Listo","Done")}</button></p></div>`;
    row.parentNode.insertBefore(p,row.nextSibling);
    p.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".amtog,.amok");if(!t)return;e.preventDefault();openP(t.classList.contains("amtog")?$a("ambody").hidden:false);if(t.classList.contains("amok"))try{p.querySelector(".amtog").focus()}catch(_){}});
    p.addEventListener("change",e=>{if(e.target&&e.target.dataset&&e.target.dataset.v){const dv=e.target.dataset.v;if(e.target.checked&&/^v(\.|$)/.test(dv))p.querySelectorAll("input[data-v]").forEach(x=>{if(x!==e.target&&/^v(\.|$)/.test(x.dataset.v))x.checked=false});const v=$a("vant");if(v){v.value=toV([...p.querySelectorAll("input[data-v]:checked")].map(x=>x.dataset.v));S.set(KV,v.value);summ();recalc()}return}
      const a=[...p.querySelectorAll("input[value]:checked")].map(x=>x.value);$a("amw").hidden=!!a.length;if(!a.length)return;
      $a("ant").value=a.join(",");S.set(K,a.join(","));label();summ();recalc()});return p}
  function openP(o){const b=$a("ambody"),t=document.querySelector("#antmix .amtog");if(!b||!t)return;b.hidden=!o;t.setAttribute("aria-expanded",String(!!o));t.querySelector(".amact").textContent=o?TT("Cerrar","Close"):TT("Cambiar","Change")}
  /* abre el panel de la estación con las casillas a la vista (lo usa la pieza «antena» de la barra resumen) */
  window.ACRACB_antOpen=()=>{const s=$a("antsel");if(!s)return;if(s.value!=="mix"&&s.value!=="pat"){s.value="mix";s.dispatchEvent(new Event("change",{bubbles:true}))}
    const sp=$a("stpanel"),sb=$a("stbtn");if(sp&&sp.hidden&&sb)sb.click();sync();openP(true);setTimeout(()=>{const p=$a("antmix");if(p&&p.offsetParent){try{p.scrollIntoView({block:"start",behavior:"smooth"})}catch(_){p.scrollIntoView()}try{p.querySelector(".amtog").focus({preventScroll:true})}catch(_){}}},150)};
  function summ(){const t=document.querySelector("#antmix .amsum");if(!t)return;const a=cur();let v="";try{const vs=$a("vant");if(vs&&vs.value&&vs.value!=="auto"&&vs.value!=="none"){const o=vs.options[vs.selectedIndex];v=o?o.textContent.trim():""}}catch(_){}
    t.innerHTML=`<b>${TT("Tus antenas:","Your antennas:")}</b> ${a.length?a.map(nm).join(" + "):TT("ninguna marcada","none ticked")}${v?` <span class="amsv">· ${TT("2 m y 70 cm","2 m and 70 cm")}: ${v}</span>`:""}`}
  function sync(){const s=$a("antsel"),p=panel();if(!s||!p)return;const on=s.value==="mix";p.hidden=!on;if(!on)openP(false);
    if(on){const a=cur();p.querySelectorAll("input[value]").forEach(x=>{x.checked=a.includes(x.value)});const vv=fromV(($a("vant")||{}).value);p.querySelectorAll("input[data-v]").forEach(x=>{x.checked=vv.includes(x.dataset.v)})}label();summ()}
  function init(){const s=$a("antsel"),an=$a("ant");if(!s||!an)return;
    let prev=s.value==="mix"?"club":s.value;
    const saved=(S.get(K)||"").split(",").filter(has);
    if(s.value==="mix"){an.value=(saved.length?saved:["steppir","vq"]).join(",");recalc()}
    else if(s.value!=="pat"){let base=[];try{MZ.clear();base=ANTS().filter(has)}catch(_){}if(!base.length)base=saved.length?saved:["steppir","vq"];s.value="mix";an.value=base.join(",");S.set(K,base.join(","));try{S.set("c_antsel","mix")}catch(_){}recalc()}
    document.documentElement.classList.toggle("amonly",s.value!=="pat");try{const g=s.closest(".grp");if(g)g.classList.add("amgrp")}catch(_){}
    s.addEventListener("change",()=>document.documentElement.classList.toggle("amonly",s.value!=="pat"));
    s.addEventListener("focus",()=>{if(s.value!=="mix")prev=s.value});s.addEventListener("pointerdown",()=>{if(s.value!=="mix")prev=s.value});
    s.addEventListener("change",e=>{if(s.value==="mix"&&!e.__am){const sv=(S.get(K)||"").split(",").filter(has);
        let base=sv;if(!base.length){try{const keep=s.value;s.value=prev;MZ.clear();base=ANTS().filter(has);s.value=keep;MZ.clear()}catch(_){base=[]}}
        if(!base.length)base=["steppir","vq"];if(an.value!==base.join(",")){an.value=base.join(",");S.set(K,base.join(","));try{MZ.clear()}catch(_){}try{CACHE.clear()}catch(_){}const ev=new Event("change",{bubbles:true});ev.__am=1;setTimeout(()=>s.dispatchEvent(ev),0)}}
      else if(s.value!=="mix"&&s.value!=="pat"&&!e.__am){/* 2.11.286: un solo selector de antenas, el de casillas: lo elegido por otra vía (restablecer, ajustes importados) pasa a casillas */
        prev=s.value;let base=[];try{MZ.clear();base=ANTS().filter(has)}catch(_){}if(!base.length)base=["steppir","vq"];s.value="mix";an.value=base.join(",");S.set(K,base.join(","));try{MZ.clear()}catch(_){}try{CACHE.clear()}catch(_){}
        const ev=new Event("change",{bubbles:true});ev.__am=1;setTimeout(()=>s.dispatchEvent(ev),0)}
      else if(s.value!=="mix")prev=s.value;sync();
      /* si se eligió desde el resumen de arriba (con el panel de la estación cerrado), se abre para ver las casillas */
      if(s.value==="mix"&&!e.__am){openP(true);const sp=$a("stpanel"),sb=$a("stbtn");if(sp&&sp.hidden&&sb)sb.click();setTimeout(()=>{const p=$a("antmix");if(p&&p.offsetParent)try{p.scrollIntoView({block:"nearest",behavior:"smooth"})}catch(_){p.scrollIntoView()}},120)}});
    vopts();const v=$a("vant");if(v){const sv=S.get(KV);if(sv&&v.querySelector(`option[value="${sv}"]`)){v.value=sv;if(sv!=="auto")recalc()}
      v.addEventListener("change",()=>{S.set(KV,v.value);recalc();sync()})}
    sync()}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init()})();
