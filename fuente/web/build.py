#!/usr/bin/env python3
"""Genera la versión Artifact y la versión web autónoma a partir de la base publicada."""
import base64, io, json, os, re, sys
from PIL import Image

W = os.path.dirname(os.path.abspath(__file__))
SP = os.path.dirname(W)
BASE = os.path.join(SP, "pub", "base_clean.html")
ICON = os.path.join(SP, "ext", "icono-1024-salto.png")  # 2.11.173: icono nuevo (salto en la ionosfera), sin texto y a sangre completa; el anterior sigue en icono-1024.png
s = open(BASE, encoding="utf-8").read()

def R(a, b, n=1):
    global s
    c = s.count(a)
    if c == 0 and b in s:
        return
    assert c == n, (a[:90], c)
    s = s.replace(a, b)

# ---------------- cambios comunes ----------------
css = open(os.path.join(W, "common.css"), encoding="utf-8").read()
i = s.rfind("</style>"); s = s[:i] + css + s[i:]

# Log ADIF: tarjeta en Fichas, guardado solo en el dispositivo, confirmaciones de LoTW y QSL
R('st.mbs=(st.mbs||[]).filter(b=>BI0().includes(b));','st.mbs=(st.mbs||[]).filter(b=>BALL.includes(b));')
R('const items=[["-1","Todas (la mejor)"],...BI0().map(i=>[String(i),BANDS[i]])];','const items=[["-1","Todas (la mejor)"],...BALL.map(i=>[String(i),BANDS[i]])];')
R('items.map(([v,n])=>`<button data-mb="${v}" aria-pressed=','items.map(([v,n])=>`<button data-mb="${v}"${v!=="-1"&&!BI0().includes(+v)?` class="clz" title="${MODES[MOD()].s} no se usa en esta banda según el plan de bandas: la previsión es orientativa"`:""} aria-pressed=')
R('function rawM(D,t,lp,j,h,b){if(!D||b>=NBD)return null;const o=(lp?t.ol:t.os)+j*SSZ+h*HSZ;','function rawM(D,t,lp,j,h,b){if(!D||b>=NBD)return null;const o=(lp?t.ol:t.os)+(j<5?j*SSZ:HOFF+24*NBD*2+(j-5)*SSZ)+h*HSZ;')
R('ssnFrom=sfi=>Math.max(20,Math.min(100,1.14*sfi-73));','ssnFrom=sfi=>Math.max(0,Math.min(160,1.14*sfi-73));')  # 2.13.18: sin suelo de 20 manchas: con el formato 4 hay tablas para 0 y 10
R('.on("zoom",ev=>{ZT=ev.transform;if(ZROOT){ZROOT.attr("transform",ZT);zoomMarks(ZT.k);schedDeclutter()}','.on("zoom",ev=>{ZT=ev.transform;if(ZROOT){ZROOT.attr("transform",ZT);if(window.__zmk!==ZT.k){window.__zmk=ZT.k;zoomMarks(ZT.k)}schedDeclutter()}')
R('function drawMap(){setTimeout(()=>{try{foldSums()}catch(e){}},0);','function drawMap(){window.__zmk=null;setTimeout(()=>{try{foldSums()}catch(e){}},0);')
R('h.textContent="Clúster del planeta · "+CMSTXT()+(HB()!=null?" · "+BANDS[HB()]:"")+(mc!=null?` · revisado hace ${mc} min`:"")+(L.spotsNew!=null?` · ${L.spotsNew} nuevos`:"")+(m!=null?` · último spot hace ${m} min`:"")','{const E=window.ACRACB_LANG==="en",AGT=x=>x<90?x+" min":x<2880?Math.round(x/60)+" h":Math.round(x/1440)+(E?" days":" días"),fr=mc!=null&&mc<=3,dot=`<i class="cld ${mc==null?"":fr?"ok":"old"}" title="${mc==null?"":E?`checked ${AGT(mc)} ago`:`revisado hace ${AGT(mc)}`}"></i>`;const bits=[CMSTXT()+(HB()!=null?" · "+BANDS[HB()]:"")];if(mc!=null&&!fr)bits.push(E?`checked ${AGT(mc)} ago`:`revisado hace ${AGT(mc)}`);if(L.spotsNew!=null)bits.push(E?`${L.spotsNew} new`:`${L.spotsNew} nuevos`);if(m!=null)bits.push(E?`last spot ${AGT(m)} ago`:`último spot hace ${AGT(m)}`);\n  h.innerHTML=(E?"World cluster":"Clúster del planeta")+`<span class="clst">${dot}${bits.join(" · ")}</span>`}')
R('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">','<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><script>/* 2.4.1: ahorro de batería: con la página oculta (otra pestaña, pantalla apagada) los temporizadores de 1 s o más no trabajan */(function(){var si=window.setInterval;window.setInterval=function(f,d){var a=[].slice.call(arguments,2);if(typeof f==="function"&&(+d||0)>=1000){var g=function(){if(document.hidden)return;return f.apply(this,arguments)};return si.apply(window,[g,d].concat(a))}return si.apply(window,arguments)}})();</script>')
R('la SNR mediana y sus deciles','la SNR media y sus deciles')
R('(la <b>mediana</b>, o el más repetido si no es un número)','(<b>el valor central</b>, o el más repetido si no es un número)')
R('VOACAP da <b>medianas del mes</b>','VOACAP da <b>medias del mes</b>')
R('VOACAP da medianas del mes, centradas','VOACAP da medias del mes, centradas')
R('la MUF mediana del camino es','la MUF media del camino es')
R('que la mediana del mes, y ya está aplicado','que la media del mes, y ya está aplicado')
#2.10.44 sin ionosonda: R('de la mediana del mes: la web ya lo aplica a las horas cercanas.','de la media del mes: la web ya lo aplica a las horas cercanas.')
#2.10.44 sin ionosonda: R('Coincide con la mediana del mes.','Coincide con la media del mes.')
R('; se usa la mediana`','; se usa el valor central`')
R('(la mediana o el más repetido)','(el valor central o el más repetido)')
R('% más alta que la mediana del mes','% más alta que la media del mes')
R('const MBS=()=>{const s=(st.mbs||[]).filter(b=>BI0().includes(b));','const MBS=()=>{const s=(st.mbs||[]).filter(b=>BALL.includes(b));')
R('function drawGeoLabels(Z,pr,W){','const GLIMP={US:0,RU:1,CN:2,BR:3,IN:4,AU:5,CA:6,AR:7,MX:8,SA:9,IR:10,ZA:11,EG:0,ES:1,FR:2,DE:3,GB:4,IT:5,JP:6,TR:7,NG:8,ID:9};function drawGeoLabels(Z,pr,W){')
R('G.c.forEach(c=>add(c[0].toUpperCase(),[c[1],c[2]],"glc t"+c[3],c[3]*10,[0,1.7,2.8,3.8][c[3]],[9,8.3,7.8,7.5][c[3]],0,true));','G.c.forEach(c=>add(c[0].toUpperCase(),[c[1],c[2]],"glc t"+c[3],c[3]*10+(GLIMP[c[4]]!=null?GLIMP[c[4]]*.1-3:0),[0,1.3,2.2,3.2][c[3]],[9,8.3,7.8,7.5][c[3]],0,true));')
R('function tick(){const n=new Date(Date.now()+(window.ACRACB_OFF||0));','function tick(){if(document.hidden)return;const n=new Date(Date.now()+(window.ACRACB_OFF||0));')
# 2.11.89: la tira de arriba ordenada: Sol (SFI, SSN, llamaradas), campo magnético (Kp, A, viento, Bz) y, al final, las tormentas G·R·S
R('ssnT+(L.space&&L.space.ssn!=null?" (número de manchas del día)":" (estimado a partir del SFI)")],','ssnT+(L.space&&L.space.ssn!=null?" (número de manchas del día)":" (estimado a partir del SFI)")],["Llamaradas",L.flare,ACRACB_flLv(),flT],')
R('["Bz · dirección del campo",ACRACB_bzTxt(L.bz),ACRACB_bzLv(L.bz),bzT],["Llamaradas",L.flare,"y",flT]];','["Bz · dirección del campo",ACRACB_bzTxt(L.bz),ACRACB_bzLv(L.bz),bzT],...(()=>{const sp=L.space||{},kp=L.kp!=null?+L.kp:null,g=kp==null?null:kp>=9?5:kp>=8?4:kp>=7?3:kp>=6?2:kp>=5?1:0,xm=String(sp.xray||"").match(/^([ABCMX])\\s*([\\d.]+)/),r=xm?(xm[1]==="X"?(+xm[2]>=20?5:+xm[2]>=10?4:3):xm[1]==="M"?(+xm[2]>=5?2:1):0):null,pm=String(sp.proton||"").match(/S\\s*([0-5])/),sv=pm?+pm[1]:null,mx=Math.max(g||0,r||0,sv||0);return g==null&&r==null&&sv==null?[]:[["Tormentas · escalas NOAA",`G${g??"–"} R${r??"–"} S${sv??"–"}`,mx>=3?"r":mx>=1?"y":"g",(window.ACRACB_LANG==="en"?(mx?"G: geomagnetic storm; R: radio blackout; S: proton storm. From 1 (minor) to 5 (extreme)":"No storms: G (geomagnetic), R (radio blackout) and S (protons) at 0"):(mx?"G: tormenta geomagnética; R: apagón de radio; S: tormenta de protones. De 1 (menor) a 5 (extrema)":"Sin tormentas: G (geomagnética), R (apagón de radio) y S (protones) a 0"))]]})()];')
R('["Índice A",s.a,','["Índice A",s.a!=null&&s.a!==""&&!isNaN(+s.a)?Math.round(+s.a):s.a,')
R('["Kp · campo magnético",L.kp,L.kp>=5?"r":L.kp>=4?"y":"g",kpT],','["Kp · campo magnético",L.kp,L.kp>=7?"r":L.kp>=3?"y":"g",kpT],...(()=>{const a=L.space&&L.space.a!=null&&L.space.a!==""&&!isNaN(+L.space.a)?Math.round(+L.space.a):null;return a==null?[]:[["Índice A · actividad geomagnética del día",a,a>=100?"r":a>=16?"y":"g",a>=100?"Tormenta fuerte: día muy agitado, bandas bajas muy ruidosas y caminos polares cortados":a>=30?"Tormenta: día muy agitado, bandas bajas ruidosas y caminos polares cortados":a>=20?"Agitado: algo de QSB y ruido en los caminos por el norte":a>=10?"Algo inquieto: condiciones normales":"Tranquilo: día estable, buenos caminos polares"]]})(),')
# 2.11.42: «Qué hacer ahora» coherente con el resumen: primero lo que te falta en el log; después el DX de verdad
# (lejos, en la mejor banda del momento) antes que la estación de al lado al 100 %. Las de menos de 2.000 km bajan.
R('const goNow=dxs.filter(x=>x.e.p>=.1);','const goNow=dxs.filter(x=>x.e.p>=.1).map(x=>(x.v=(x.r||0)*10+Math.min(+x.e.km||0,12000)/3000+(top&&x.s.band===top.b?1.5:0)+x.e.p-((+x.e.km||0)<2000?2:0),x)).sort((a,b)=>b.v-a.v);')
R('goNow.slice(0,3).forEach(x=>steps.push(','if(!window.ACRACB_recCards)goNow.slice(0,3).forEach(x=>steps.push(')
R('dxNow.filter(x=>!goNow.some(g=>x.d.call.includes(g.s.call))).slice(0,3).forEach(x=>steps.push(','if(!window.ACRACB_recCards)dxNow.filter(x=>!goNow.some(g=>x.d.call.includes(g.s.call))).slice(0,3).forEach(x=>steps.push(')
R('h+=steps.length?"<ol style=\'margin:4px 0 0;padding-left:20px\'>"+steps.map(x=>`<li>${x}</li>`).join("")+"</ol>":"<p>Nada útil a esta hora.</p>";','const RCH=st.mode!=="contest"&&window.ACRACB_recCards?ACRACB_recCards(goNow.slice(0,10).concat((()=>{/* 2.15.20: también las de la banda que más se oye ahora, aunque la previsión les dé poco */const kb=(window.ACRACB_nowKey&&ACRACB_nowKey()||{}).b;const g10=goNow.slice(0,10).map(x=>x.s.call+"|"+x.s.band);return kb==null?[]:sp.filter(x=>x.s.band===kb&&!g10.includes(x.s.call+"|"+x.s.band)).sort((a,b)=>(b.e.p||0)-(a.e.p||0)).slice(0,6)})()),dxNow.filter(x=>!goNow.some(g=>x.d.call.includes(g.s.call))).slice(0,3)):"";h+=(st.mode!=="contest"&&window.ACRACB_recModes?ACRACB_recModes():"")+RCH;h+=steps.length>1?"<ol style=\'margin:4px 0 0;padding-left:20px\'>"+steps.map(x=>`<li>${x}</li>`).join("")+"</ol>":steps.length?`<p class="recstep">${steps[0]}</p>`:RCH?"":"<p>Nada útil a esta hora.</p>";')
R('<div class="v">${esc(v)}</div><div class="t">${t}</div></div>`).join("");','<div class="v">${esc(v).replace(/ %/g,"\\u00a0%").replace(/ (km\\/s|nT)$/,"\\u00a0<small>$1</small>").split(" · ").map(x=>`<span class="nw">${x}</span>`).join(" · ")}</div><div class="t">${t}</div></div>`).join("");')
R('setInterval(()=>{st.mhour=(st.mhour+1)%24;','setInterval(()=>{if(document.hidden)return;st.mhour=(st.mhour+1)%24;')
R('setInterval(()=>{if(st.page==="ahora"){GLSEED=','setInterval(()=>{if(document.hidden)return;if(st.page==="ahora"){GLSEED=')
R("setInterval(()=>{if(st.page==='ahora'){renderTL();renderQTH()}},60*1000);","setInterval(()=>{if(document.hidden)return;if(st.page==='ahora'){renderTL();renderQTH()}},60*1000);")
R('if(pg==="dx"){{const it=(L.alert&&L.alert.items)||[];','if(pg==="dx"){{const it=((L.alert&&L.alert.items)||[]).filter(x=>!window.ACRACB_alOK||ACRACB_alOK(x));')
R(' ["Baliza","un emisor automático que transmite siempre igual. Si la oyes, esa dirección está abierta."]];',' ["Baliza","un emisor automático que transmite siempre igual. Si la oyes, esa dirección está abierta."],\n ["CQ","llamada general: «cualquier estación, contesten». «CQ DX» pide solo contactos lejanos."],\n ["73","«saludos cordiales» al despedirse. Se dice en singular: 73, no 73s."],\n ["QSO","un contacto completo entre dos estaciones: indicativos y reportes intercambiados."],\n ["QTH","el lugar desde donde transmites. «Mi QTH es Alicante»."],\n ["QSY","cambiar de frecuencia. «QSY 14.205» quiere decir «me voy a 14.205»."],\n ["QRP","transmitir con poca potencia: 5 W o menos en CW y 10 W o menos en fonía."],\n ["QRT","cerrar la estación y dejar de transmitir."],\n ["RST","el reporte completo: legibilidad de 1 a 5, fuerza de 1 a 9 y, en CW, tono de 1 a 9. En CW se suele dar 599."],\n ["Indicativo","el «nombre» de cada estación, como EA5RKB. El prefijo, EA, dice el país y el número, la zona."],\n ["Portable","la estación transmite fuera de su domicilio. /M es desde un vehículo y /MM, desde un barco."],\n ["Capa D","la capa más baja de la ionosfera. Solo existe de día y absorbe las bandas bajas: por eso 80 y 160 m van de noche."],\n ["Capa F2","la capa más alta y la que hace posible el DX: refleja la onda corta a miles de kilómetros."],\n ["Esporádica E","nubes muy ionizadas a unos 100 km que aparecen sobre todo en verano y abren 10, 6 y 2 m a 1.000–2.000 km."],\n ["Salto","cada rebote de la señal entre la ionosfera y el suelo. Un salto en la capa F2 cubre hasta unos 4.000 km."],\n ["Tormenta geomagnética","el viento solar sacude el campo magnético de la Tierra: empeoran los caminos por el norte y sube el ruido."],\n ["Ciclo solar","el Sol pasa de la calma a su máxima actividad y vuelve en unos 11 años. Con más manchas, mejores bandas altas."],\n ["Most Wanted","la lista de Club Log con las entidades más buscadas. Cuanto más arriba, más difícil es contactarlas."],\n ["LoTW","Logbook of The World, el sistema de la ARRL para confirmar contactos por internet."],\n ["eQSL","eQSL.cc, otro sistema gratuito para confirmar contactos por internet. Vale para sus propios diplomas y para algunos de otras entidades, pero no para el DXCC de la ARRL."],\n ["ADIF","el formato estándar de los libros de guardia. Lo exportan QRZ, Club Log y casi todos los programas de log."],\n ["Pasar la mano","terminar tu turno diciendo «cambio» en fonía o «K» en CW, para que hable el otro."]];')
R('const pick=[...GLOS.filter(g=>want.has(g[0])).slice(0,2),...rest].slice(0,5);','const pick=[...GLOS.filter(g=>want.has(g[0])).slice(0,2),...rest].slice(0,8);')
R('<summary>Palabras que conviene saber</summary>','<summary>Términos y expresiones que conviene saber</summary>')
R('let WARM=0;function warmCache(){const id=++WARM;','let WARM=0,WARMT=0;function warmCache(){const id=++WARM;if(document.hidden)return;if(window.ACRACB_lowPower&&ACRACB_lowPower()){if(Date.now()-WARMT<9e5)return;WARMT=Date.now()}')
R('function prob(t,lh,b,lp,extra){const RXM=extra==="rx";if(RXM)extra=0;const key=t.id+"|"+lh+"|"+b+"|"+(lp?1:0)+"|"+(extra||0)+(RXM?"|rx":"");','function prob(t,lh,b,lp,extra){const RXM=extra==="rx";if(RXM)extra=0;const key=t.id+"|"+lh+"|"+b+"|"+(lp?1:0)+"|"+(extra||0)+(RXM?"|rx":"")+(window.ACRACB_NOLIVE?"|nl":"");')
R('const r={p:rel(M.m+PRM().cal+(extra||0),M.DL,M.DU,M.thr),muf:M.muf};CACHE.set(key,r);return r}','let pp=rel(M.m+PRM().cal+(extra||0),M.DL,M.DU,M.thr);if(!lp&&!RXM&&!window.ACRACB_NOLIVE&&window.ACRACB_live)try{pp=ACRACB_live(t,lh,b,pp,extra||0)}catch(e){}const r={p:pp,muf:M.muf};CACHE.set(key,r);return r}')
#2.10.44 sin HamQSL: R('r.h==null?\'<span class="note">sin dato</span>\':','r.h==null?\'<span class="note">sin datos</span>\':')
R('const CMS=()=>{if(!st.cms||st.cmsBase!==MOD()){st.cms=[MOD()];st.cmsBase=MOD()}return st.cms};','const CMS=()=>{if(!st.cms||st.cmsBase!==MOD()){st.cms=store.get("cmsall")==="1"?[MOD(),...Object.keys(MODES).filter(k=>k!==MOD())]:[MOD()];st.cmsBase=MOD()}return st.cms};')
R('function toggleCM(k){let s=CMS().slice();if(s.includes(k)){if(s.length===1)return;s=s.filter(x=>x!==k)}else s.push(k);st.cms=s;','function setAllCM(want){const all=Object.keys(MODES);st.cms=want?[MOD(),...all.filter(k=>k!==MOD())]:[MOD()];st.cmsBase=MOD();store.set("cmsall",want?"1":"");try{if(window.ACRACB_clrender)ACRACB_clrender()}catch(e){}if(st.page==="mapa")st.mapOn=true;renderAlBar();renderBandSeg();renderSide();if(st.page==="mapa")drawMap()}\nfunction toggleAllCM(){const all=Object.keys(MODES),on=CMS().length===all.length;st.cms=on?[MOD()]:[MOD(),...all.filter(k=>k!==MOD())];store.set("cmsall",on?"":"1");if(st.page==="mapa")st.mapOn=true;renderAlBar();renderBandSeg();renderSide();if(st.page==="mapa")drawMap()}\nfunction toggleCM(k){let s=CMS().slice();if(s.includes(k)){if(s.length===1)return;s=s.filter(x=>x!==k)}else s.push(k);st.cms=s;store.set("cmsall",s.length===Object.keys(MODES).length?"1":"");')
R('  ms.innerHTML=`<span class="segl">Modos</span>`+','  const allOn=sel.length===Object.keys(MODES).length;ms.innerHTML=`<span class="segl">Modos</span><button data-mmall="1" class="mmall" aria-pressed="${allOn}">Todos</button>`+')
R('  ms.querySelectorAll("[data-mm]").forEach(b=>b.onclick=()=>toggleCM(b.dataset.mm));','  ms.querySelectorAll("[data-mm]").forEach(b=>b.onclick=()=>toggleCM(b.dataset.mm));{const ab=ms.querySelector("[data-mmall]");if(ab)ab.onclick=()=>toggleAllCM()}')
R('${last?`<p class="calmsg">${last.h?"Anotado: <b>lo oyes</b>":"Anotado: <b>no lo oyes</b>"}','${last&&last.h&&window.ACRACB_smeter?ACRACB_smeter(last):""}${last?`<p class="calmsg">${last.h?"Anotado: <b>lo oyes</b>"+(last.s!=null&&window.ACRACB_sLbl?ACRACB_sLbl(last.s):""):"Anotado: <b>no lo oyes</b>"}')
R('for(const o of arr){const p=Math.min(.98,Math.max(.02,rel(o.m+d,o.dl,o.du,o.thr)));ll+=o.h?Math.log(p):Math.log(1-p)}','for(const o of arr){const p=Math.min(.98,Math.max(.02,rel(o.m+d,o.dl,o.du,o.thr))),ww=o.w!=null?o.w:1;ll+=ww*(o.h?Math.log(p):Math.log(1-p));if(o.h&&o.snr!=null){const e=o.snr-(o.m+d);ll-=e*e/200}}')
R('un previo de ±6 dB evita correcciones exageradas con pocas escuchas.</p>','un previo de ±6 dB evita correcciones exageradas con pocas escuchas.</p><p>Si lo oyes, marca también la lectura del S-metro, de S0 a S9 y por encima: la señal real, comparada con el ruido típico de esa banda en tu entorno, ajusta las previsiones mucho antes que un simple «lo oigo». S0 significa que la aguja no se mueve, algo habitual en fonía con bandas tranquilas: en ese caso manda la legibilidad R, porque con S0 y R3, R4 o R5 el QSO es posible.</p>')
# 2.7.4: los botones ISS y Satélites del mapa no encienden el resto de capas: se ven aunque el mapa esté en blanco
R('["mzin","mzout","mzr","mfs","mpan","mfsx"].includes(t.id)','["mzin","mzout","mzr","mfs","mpan","mfsx","mlyiss","mlysats"].includes(t.id)')
# 2.7.4: con la EEI o los satélites encendidos el mapa no está «en blanco»
R('h.hidden=!!(st.mapOn&&(st.ly.voa||st.ly.spots||st.ly.bcn||st.ly.dxp))}','h.hidden=!!(st.mapOn&&(st.ly.voa||st.ly.spots||st.ly.bcn||st.ly.dxp))||!!(typeof satellite!=="undefined"&&(st.ly.iss||st.ly.sats))}')
# 2.7.5: los modos funcionan como las bandas: con «Todos» activo no se marcan los demás; tocar uno deja solo ese; quitar el último vuelve a «Todos»
R('function toggleCM(k){let s=CMS().slice();if(s.includes(k)){if(s.length===1)return;s=s.filter(x=>x!==k)}else s.push(k);st.cms=s;store.set("cmsall"','function toggleCM(k){const AL=Object.keys(MODES);let s=CMS().slice();if(s.length===AL.length)s=[k];else if(s.includes(k)){s=s.filter(x=>x!==k);if(!s.length)s=[MOD(),...AL.filter(x=>x!==MOD())]}else s.push(k);st.cms=s;store.set("cmsall"')
R('aria-pressed="${sel.includes(k)}"','aria-pressed="${sel.length<Object.keys(MODES).length&&sel.includes(k)}"')
R('{const ab=ms.querySelector("[data-mmall]");if(ab)ab.onclick=()=>toggleAllCM()}','{const ab=ms.querySelector("[data-mmall]");if(ab)ab.onclick=()=>{if(CMS().length<Object.keys(MODES).length)toggleAllCM()}}')
# 2.7.7: HamQSL llega ya traducido (Buena/Regular/Mala/Cerrada): el contraste de bandas lo leía solo en inglés y salía «sin datos»
#2.10.44 sin HamQSL: R('const lvl=s=>({good:2,fair:1,poor:0,"band closed":0,closed:0})[String(s||"").toLowerCase()];','const lvl=s=>({good:2,fair:1,poor:0,"band closed":0,closed:0,buena:2,regular:1,mala:0,cerrada:0,abierta:2})[String(s||"").toLowerCase().replace(/ *[(].*$/,"")];')
#2.10.44 sin HamQSL: R('const HQG={0:"80m-40m",','const HQG={0:"80m-40m",8:"80m-40m",')
# 2.8.7: «Resumen» con grupos claros: «Ahora» (mejor banda, también abiertas, 6 m–70 cm), «Próximas 12 horas» por tramos y estaciones raras
R('if(z)z.insertAdjacentHTML("beforeend",easyVHF());','')
_i=s.index("function renderEasyS(now,full){");_j=s.index("/* ---------- glosario",_i)
s=s[:_i]+r"""function ezWord(p){return p>=.7?"muy buena":p>=.5?"buena":"aceptable"}
function ezTs(lh,b){return memo("ezts|"+lh+"|"+b+"|"+MOD()+"|"+st.mode,()=>TG().filter(inMode).map(t=>{const a=prob(t,lh,b,false),c=prob(t,lh,b,true);return c.p>a.p?{t,p:c.p,lp:true}:{t,p:a.p,lp:false}}).filter(x=>x.p>=.3).sort((a,c)=>c.p-a.p))}
function ezAlt(lh,skip){return memo("ezalt|"+lh+"|"+MOD()+"|"+st.mode,()=>{const out=[];const T0=TG().filter(inMode);for(const b of BI()){if(b>=10)continue;let n=0,sc=0;for(const t of T0){const p=Math.max(prob(t,lh,b,false).p,prob(t,lh,b,true).p);if(p>=.3){n++;sc+=p}}if(n)out.push([b,n,sc])}return out.sort((a,c)=>c[2]-a[2])}).filter(x=>x[0]!==skip).slice(0,3)}
/* 2.8.11: los desplegables de destinos enseñan lo que oye el clúster de esos destinos en esa banda, no la previsión */
function ezAgoT(a){const EN=window.ACRACB_LANG==="en";return a==null||!isFinite(a)?"":a<1?(EN?"now":"ahora"):a<90?a+" min":Math.round(a/60)+" h"}
function ezEnt(s){try{const e=callEnt(s.call);if(e&&e.name)return e.name}catch(_){}return s.dxcc&&isNaN(s.dxcc)?String(s.dxcc):s.call}
/* 2.11.137: con «Todos los modos» arriba, el clúster de Ahora lista todos los modos */
function ezAll(){const e=$("modesel");return !!e&&e.value==="all"}
function ezMd(){return ezAll()?(window.ACRACB_LANG==="en"?"all modes":"todos los modos"):MD().s}
function ezSpots(ts,b){const zs=new Set(ts.map(x=>x.t.id)),by=new Map(),now=localNow(),md=MOD(),all=ezAll();for(const s of (L.spots||[])){if(s.band!==b)continue;/* 2.11.124: solo tu modo */if(!all&&spotMode(s)!==md)continue;let e=null;try{e=spotEval(s,now)}catch(_){}if(!e||!e.t||!zs.has(e.t.id))continue;const k=ezEnt(s);if(!by.has(k))by.set(k,{z:e.t.id,a:[]});by.get(k).a.push(s)}
  by.forEach(o=>o.a.sort((x,y)=>(spotAge(x)??1e9)-(spotAge(y)??1e9)));return by}
function ezList(ts,h,b){const by=ezSpots(ts,b);const on=[...by.entries()].sort((x,y)=>y[1].a.length-x[1].a.length),hit=new Set(on.map(x=>x[1].z)),off=ts.filter(x=>!hit.has(x.t.id));
  const {clv,V,row}=ezRows(h);
  let x=`<div class="ezlist">${on.length?"":`<p class="ezhint">${window.ACRACB_LANG==="en"?"No station from those zones on the cluster right now.":"Ninguna estación de esas zonas en el clúster ahora."}</p>`}`;
  x+=on.map(([name,o])=>{const a=o.a;return `<details class="ezdst"><summary><span class="ezdn">${esc(name)}</span><span class="ezdc">${a.length} ${a.length===1?"estación":"estaciones"}</span></summary><div class="ezsp${clv?" ezspc":""}">${clv&&V.contains("vl")&&window.ACRACB_listHead?ACRACB_listHead():""}${a.slice(0,12).map(row).join("")}${a.length>12?`<div class="ezrest" hidden>${a.slice(12).map(row).join("")}</div><button type="button" class="lnk ezmore" data-ezmore>Ver ${a.length-12} estaciones más</button>`:""}<button type="button" class="lnk ezdest" data-ezt="${esc(o.z)}" data-ezh="${h}" data-ezb="${b}">Ver en el mapa</button></div></details>`}).join("");
  if(off.length&&on.length)x+=`<p class="note ezoff">${off.length} ${off.length===1?"zona abierta no sale":"zonas abiertas no salen"} ahora en el clúster.</p>`;
  return x+`</div>`}
function ezFut(ts,h,b){const it=ts.slice(0,8).map(x=>`<button type="button" class="lnk ezdest ezfd" data-ezt="${esc(x.t.id)}" data-ezh="${h}" data-ezb="${b}"><span class="ezdn">${esc(x.t.name.split(" (")[0])}</span><span class="ezdc">${ezWord(x.p)}</span></button>`).join("");
  return `<div class="ezlist"><div class="ezfl">${it}</div>${ts.length>8?`<p class="note">${ts.length-8} <span>zonas más</span></p>`:""}<button type="button" class="lnk ezmapb" data-ezh="${h}" data-ezb="${b}">Ver en el mapa</button></div>`}
function ezCount(ts,b){let n=0;ezSpots(ts,b).forEach(o=>n+=o.a.length);return n}
function ezGo(h,b,id,nv){try{st.mhour=+h;const mh=$("mh");if(mh)mh.value=st.mhour;st.mbs=[+b];st.mapOn=true;/* 2.11.142: la predicción se enciende solo para esta visita al mapa */if(nv){st.ly.spots=true}else if(!st.ly.voa){st.ly.voa=true;st.voaTmp=true}renderBandSeg();go("mapa");refresh();if(id)setTimeout(()=>{try{if(!(window.ACRACB_mapFocus&&ACRACB_mapFocus({id})))openPop({k:"t",id})}catch(e){}},350)}catch(e){console.error(e)}}
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest(".ezdest,.ezmapb");if(!t)return;ev.preventDefault();ezGo(t.dataset.ezh,t.dataset.ezb,t.dataset.ezt||null,!!t.dataset.eznv)});
/* 2.11.143: en Ahora se elige qué ver, como en el mapa: predicción VOACAP, clúster o las dos (2.11.146: al abrir, solo el clúster) */
/* 2.13.7: se recuerda la elección de «Previsión» / «En el aire» (antes volvía siempre a «En el aire») */const EZV=(()=>{try{const v=localStorage.getItem("acracb_ezv");if(v==="voa")return {voa:true,cl:false};if(v==="both")return {voa:true,cl:true}}catch(_){}return {voa:false,cl:true}})();
/* 2.11.210: «Ahora» con la hora local de verdad (antes la hora en punto: a las 12:23 ponía 11:00 o 12:00) */
function ezClock(){try{return new Date().toLocaleTimeString(window.ACRACB_LANG==="en"?"en-GB":"es-ES",{hour:"2-digit",minute:"2-digit",hour12:false,timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")})}catch(_){return hh(localNow())+":00"}}
function ezSw(){const EN=window.ACRACB_LANG==="en";return `<div class="recm seg ezsw" role="group" aria-label="${EN?"What to show in Now":"Qué ver en Ahora"}"><button type="button" data-ezsw="voa" aria-pressed="${EZV.voa}" title="${EN?"Calculated forecast (VOACAP model)":"Previsión calculada (modelo VOACAP)"}">${EN?"Forecast":"Previsión"}</button><button type="button" data-ezsw="cl" aria-pressed="${EZV.cl}" title="${EN?"Stations being heard now (DX clusters)":"Estaciones que se oyen ahora (clústeres DX)"}">${EN?"On the air":"En el aire"}</button></div>`}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-ezsw]");if(!b)return;const k=b.dataset.ezsw,o=k==="voa"?"cl":"voa";if(EZV[k]&&!EZV[o])return;EZV[k]=!EZV[k];try{localStorage.setItem("acracb_ezv",EZV.voa&&EZV.cl?"both":EZV.voa?"voa":"cl")}catch(_){}try{renderEasy()}catch(e){console.error(e)}});
/* lo que oye ahora el clúster, por bandas (en tu modo, o en todos con «Todos los modos») */
function clBands(vu){const MYC=window.ACRACB_HF?ACRACB_HF():"";return memo("clb|"+(vu?1:0)+"|"+MOD()+"|"+ezAll()+"|"+(L.spots||[]).length+"|"+(L.acts||[]).length+"|"+BI0().join(",")+"|"+MYC,()=>{const md=MOD(),all=ezAll(),B=new Set(vu?BI0():BI()),m=new Map();
  /* 2.13.61: también las activaciones (POTA, WWFF…), como el clúster */
  for(const s of (L.spots||[]).concat(window.ACRACB_actSpots?ACRACB_actSpots():[])){const b=s.band;/* 2.11.148: solo HF, como la predicción y la barra de arriba; 6 m, 2 m y 70 cm van en V-UHF */if(b==null||(vu?b<10:b>=10)||!B.has(b))continue;if(!all&&spotMode(s)!==md)continue;/* 2.13.60: solo lo anunciado desde donde dice «Oído desde» (por defecto, tu continente), como en el resto */if(!s.act&&window.ACRACB_hfOK&&!ACRACB_hfOK(s))continue;if(!m.has(b))m.set(b,new Map());const by=m.get(b),k=ezEnt(s);if(!by.has(k))by.set(k,[]);by.get(k).push(s)}
  /* 2.11.211: cada estación una sola vez (la más reciente); antes EA3IJQ salía dos veces y contaba como dos estaciones */
  const out=[];m.forEach((by,b)=>{let n=0;by.forEach((a,k)=>{a.sort((x,y)=>(spotAge(x)??1e9)-(spotAge(y)??1e9));const vs=new Set(),u=a.filter(x=>{const c=String(x.call||"").toUpperCase();if(vs.has(c))return false;vs.add(c);return true});a.length=0;a.push(...u);n+=a.length});out.push({b,by,n,ne:by.size})});return out.sort((x,y)=>y.n-x.n||y.ne-x.ne)})}
/* 2.11.211: las filas como las listas del clúster: hace, frecuencia con el color de la banda, modo con su color e indicativo */
/* 2.11.214: filas de los listados de «Ahora», compartidas por «En el aire» y «Previsión» */
function ezRows(h){const EN=window.ACRACB_LANG==="en";const V=document.documentElement.classList,clv=!!window.ACRACB_dxRow&&(V.contains("vl")||V.contains("vc"));
  const row0=s=>{/* 2.11.212: también distancia, probabilidad desde tu estación y el comentario (si cabe) */let e=null;try{e=s.band<10?spotEval(s,h):null}catch(_){}
    const km=e&&e.km?(e.lp?e.lkm:e.km):null,pp=e?Math.round(e.p*100):null,pc=pp==null?"":pp>=50?"ezp3":pp>=20?"ezp2":"ezp1",cm=String(s.c||"").replace(/\s+/g," ").trim();
    return `<div class="ezs ezsl"><span class="ezag">${ezAgoT(spotAge(s))}</span><b class="ezf" style="color:${BC[s.band]||"inherit"}">${esc(fShow(s.f))}</b><span class="ezmd">${window.ACRACB_mb?ACRACB_mb(s.mode||spotMode(s)):esc(s.mode||"")}</span><span class="ezc">${CS(s.call)}</span><span class="ezpp ${pc}">${pp!=null?pp+" %":""}</span>${(()=>{/* 2.11.213: segunda línea con rumbo de la antena, distancia, camino largo, quién lo oyó y el comentario */const x=[];if(e){const az=e.lp?e.laz:e.az;x.push(`<span class="ezxa">${typeof dirTxt==="function"?dirTxt(az):az+"°"}</span>`)}if(km!=null)x.push(km.toLocaleString(EN?"en-GB":"es-ES")+" km"+(e&&e.lp?(EN?" (long path)":" (paso largo)"):""));const by=(s.by||[]).filter(Boolean);if(by.length)x.push((EN?"by ":"por ")+esc(by[0])+(by.length>1?" +"+(by.length-1):""));if(cm)x.push(`<span class="ezxc">${esc(cm)}</span>`);return x.length?`<span class="ezx">${x.join('<i aria-hidden="true"> · </i>')}</span>`:""})()}</div>`};
  /* 2.11.214: en vista compacta y lista, las mismas filas que el clúster (bandera, indicativo, frecuencia, modo, %, etiquetas, quién, hace y altavoz) */
  /* 2.11.274: también 6 m, 2 m y 70 cm con las mismas filas que el clúster (antes iban en el formato antiguo, en dos líneas) */
  return {clv,V,row:s=>{if(clv){try{const e=spotEval(s,h);if(e)return ACRACB_dxRow(s,e,spotAge(s))}catch(_){}}return row0(s)}}}
function clList(o,h){const EN=window.ACRACB_LANG==="en";const {clv,V,row}=ezRows(h);
  const on=[...o.by.entries()].sort((x,y)=>y[1].length-x[1].length);
  return `<div class="ezlist">`+on.map(([name,a])=>`<details class="ezdst"><summary><span class="ezdn">${esc(name)}</span><span class="ezdc">${a.length} ${a.length===1?"estación":"estaciones"}</span></summary><div class="ezsp${clv?" ezspc":""}">${clv&&V.contains("vl")&&window.ACRACB_listHead?ACRACB_listHead():""}${a.slice(0,12).map(row).join("")}${a.length>12?`<div class="ezrest" hidden>${a.slice(12).map(row).join("")}</div><button type="button" class="lnk ezmore" data-ezmore>Ver ${a.length-12} estaciones más</button>`:""}<button type="button" class="lnk ezmapb" data-eznv="1" data-ezh="${h}" data-ezb="${o.b}">Ver en el mapa</button></div></details>`).join("")+`</div>`}
/* 2.11.230: casillas de banda más sobrias: muestra de color, banda, número grande, países y una línea fina de actividad */
function ezTI(b,n,pct,sub){return `<span class="ezbl"><i class="ezsw" style="background:${BC[b]}"></i><b>${BANDS[b]}</b></span><span class="ezbn">${n}</span><span class="ezbm">${sub||""}</span><span class="ezbt"><i style="width:${pct}%;background:${BC[b]}"></i></span>`}
const ezNe=(ne)=>{const EN=window.ACRACB_LANG==="en";return ne?`${ne} ${ne===1?(EN?"entity":"entidad"):(EN?"entities":"entidades")}`:""};
/* 2.11.149: 6 m, 2 m y 70 cm del clúster en su propio apartado, aparte de HF */
function clVU(now,mx0){const EN=window.ACRACB_LANG==="en";const V=clBands(true);/* 2.11.151: solo las bandas en las que el clúster oye estaciones */if(!V.length)return "";/* 2.11.210: la misma escala que HF (antes 10 estaciones en 2 m llenaban la barra y 36 en 40 m no) */const mx=Math.max(1,mx0||0,...V.map(x=>x.n),...clBands().map(x=>x.n));
  return `<div class="ezalt ezab ezvu"><span class="ezl">V-UHF · ${EN?"stations":"estaciones"}</span>${V.map(x=>`<details class="ezd ezbd"><summary class="ezbr ezt2">${ezTI(x.b,x.n,Math.max(4,Math.round(x.n/mx*100)),ezNe(x.ne))}<span class="ezbs"></span></summary>${clList(x,now)}</details>`).join("")}</div>`}
function clCard(now){const EN=window.ACRACB_LANG==="en";const L0=clBands();
  if(!L0.length)return `<div class="ez eznow"><div class="ezhd"><div class="ezt">${EN?"Now":"Ahora"} · ${ezClock()}</div>${ezSw()}</div><p class="ezbig">${EN?"Quiet cluster":"Clúster en silencio"}</p><p class="note">${EN?`The cluster hears no HF station on ${ezMd()} in your bands right now.`:`Ahora mismo el clúster no oye ninguna estación de HF en ${ezMd()} en tus bandas.`}</p>${clVU(now)}</div>`;
  const o=L0[0],ents=[...o.by.entries()].sort((x,y)=>y[1].length-x[1].length),ag=Math.min(...[...o.by.values()].map(a=>spotAge(a[0])??1e9)),mx=Math.max(1,...L0.map(x=>x.n));
  const rest=L0.slice(1,6);const nvu=clBands(true).length;
  return `<div class="ez eznow" style="--ezc:minmax(0,${Math.max(1,rest.length)}fr) minmax(0,${Math.max(1,nvu)}fr);--ezh:${Math.max(1,rest.length)};--ezv:${Math.max(1,nvu)}"><div class="ezhd"><div class="ezt">${EN?"Now":"Ahora"} · ${ezClock()}</div>${ezSw()}</div>
   <div class="eznh"><b class="eznb" style="color:${BC[o.b]}">${BANDS[o.b]}</b><span class="eznq"><span class="eznw"><b>${o.n}</b> ${o.n===1?(EN?"station":"estación"):(EN?"stations":"estaciones")}</span><span class="eznn"><b>${o.ne}</b> <span>${o.ne===1?(EN?"entity":"entidad"):(EN?"entities":"entidades")}</span> · <span>${EN?"last":"último"}</span> <b>${ezAgoT(ag<1e9?ag:null)||"—"}</b></span></span></div>
   <p class="ezwho">${ents.slice(0,3).map(x=>esc(x[0])).join(" · ")}</p>
   <details class="ezd ezd0"><summary class="ezsm">${EN?`See the ${o.n} station${o.n===1?"":"s"}`:`Ver ${o.n===1?"la estación":`las ${o.n} estaciones`}`}</summary>${clList(o,now)}</details>
   ${rest.length?`<div class="ezalt ezab"><span class="ezl">${EN?"Other bands · stations":"Otras bandas · estaciones"}</span>${rest.map(x=>`<details class="ezd ezbd"><summary class="ezbr ezt2">${ezTI(x.b,x.n,Math.max(4,Math.round(x.n/mx*100)),ezNe(x.ne))}<span class="ezbs"></span></summary>${clList(x,now)}</details>`).join("")}</div>`:""}${clVU(now)}</div>`}
function ezVHF(){return (typeof VBL!=="undefined"?VBL:[10,11,12]).map(b=>{const [lv,t]=vhfStatus(b);return `<span class="ezv"><b style="color:${BC[b]}">${BANDS[b]}</b> <span class="lv-${lv}" style="background:none;border:0;padding:0">${t}</span></span>`}).join("")}
function renderEasyS(now,full){/* 2.13.6: con «En el aire» solo, «De un vistazo» hace de tarjeta (la antigua no se calcula); con «Previsión», la tarjeta de previsión de siempre */if(window.ACRACB_evOn&&!EZV.voa){$("easy").innerHTML=`<div class="ezg"></div>`;return}if(!EZV.voa)return renderEasyCl(now);const CL=EZV.cl;const e0=easyAt(now);
  /* 2.11.85: tarjeta «Ahora» rediseñada: la banda en grande con su calidad y sus destinos, los datos en una rejilla
     (con quién, fiabilidad, rumbo) y las otras bandas abiertas como barras comparables, en vez de líneas de texto sueltas */
  let card=easyCard("Ahora · "+ezClock(),now,e0);const alt=e0?ezAlt(now,e0.b):[];
  if(e0){const top=e0.ts.slice(0,8),lp=top[0].lp,az=lp?top[0].t.laz:top[0].t.az,p=top[0].p,omni=!ANTS().some(id=>ANT[id]&&ANT[id].bands.includes(e0.b)&&DIRA.has(id));
    const q=p>=.7?"q3":p>=.5?"q2":"q1",why=(card.match(/<details class="why">[\s\S]*<\/details>/)||[""])[0];
    card=`<div class="ez eznow"><div class="ezhd"><div class="ezt">Ahora · ${ezClock()}</div>${ezSw()}</div>
     <div class="eznh"><b class="eznb" style="color:${BC[e0.b]}">${BANDS[e0.b]}</b><span class="eznq"><span class="eznw ${q}"><i class="ezq ${q}" aria-hidden="true"></i>${ezWord(p)} <span class="ezpc">${Math.round(p*100)} %</span></span><span class="eznn"><b>${e0.ts.length}</b> <span>${e0.ts.length===1?"zona":"zonas"}</span> · <b>${dirTxt(az)}</b>${lp?' <span>(camino largo)</span>':""}</span></span></div>
     <p class="ezwho">${top.slice(0,3).map(x=>esc(x.t.name.split(" (")[0])).join(" · ")}</p>${why}</div>`}
  const mxn=Math.max(1,e0?e0.ts.length:0,...alt.map(x=>x[1]));
  let extra=(alt.length?`<div class="ezalt ezab"><span class="ezl">Otras bandas · zonas</span>${alt.slice().sort((x,y)=>y[1]-x[1]).map(([b,n])=>{/* 2.11.130: cada banda se despliega con su listado del clúster, como la principal (y solo en tu modo) */const ts=ezTs(now,b),ns=!CL?0:[...ezSpots(ts,b).values()].reduce((a,o)=>a+o.a.length,0);
    const zEN=window.ACRACB_LANG==="en",zl=n===1?(zEN?"area":"zona"):(zEN?"areas":"zonas");
    if(!CL)return `<div class="ezbr ezbr0 ezt2">${ezTI(b,n,Math.max(4,Math.round(n/mxn*100)),zl)}</div>`;
    return `<details class="ezd ezbd"><summary class="ezbr ezt2" title="${zEN?`${ns} stations on the cluster, on ${ezMd()}`:`${ns} estaciones en el clúster, en ${ezMd()}`}">${ezTI(b,n,Math.max(4,Math.round(n/mxn*100)),`${zl} · ${ns} ${zEN?"on the cluster":"en el clúster"}`)}<span class="ezbs"></span></summary>${ezList(ts,now,b)}</details>`}).join("")}</div>`:"")+`<div class="ezvh"><span class="ezl">6 m, 2 m y 70 cm</span>${ezVHF()}</div>`;
  /* 2.11.118: zonas (las que da abiertas el modelo) y estaciones (las que hay en el clúster) son cosas distintas: se dice cuántas de esas zonas tienen estaciones */
  if(e0&&CL){const zs=[...ezSpots(e0.ts,e0.b).values()],n=zs.reduce((a,o)=>a+o.a.length,0),nz=new Set(zs.map(o=>o.z)).size;extra=`<details class="ezd ezd0"><summary class="ezsm">${n?(window.ACRACB_LANG==="en"?`Cluster: ${n} station${n===1?"":"s"} · ${nz}/${e0.ts.length} zones`:`Clúster: ${n} ${n===1?"estación":"estaciones"} · ${nz}/${e0.ts.length} zonas`):(window.ACRACB_LANG==="en"?"Cluster: no one from those zones":"Clúster: nadie de esas zonas")}</summary>${ezList(e0.ts,now,e0.b)}</details>`+extra}
  card=card.includes('<details class="why">')?card.replace('<details class="why">',extra+'<details class="why">'):card.replace(/<\/div>$/,extra+"</div>");
  let tl="";
  if(full){const rows=[];for(let x=now+1;x<=now+12;x++){const h=x%24,e=easyAt(h),b=e?e.b:-1,last=rows[rows.length-1];if(last&&last.b===b){last.to=h;if(e&&e.sc>last.sc){last.sc=e.sc;last.e=e}}else rows.push({from:h,to:h,b,e,sc:e?e.sc:0})}
    const best=rows.reduce((a,r)=>r.sc>(a?a.sc:0)?r:a,null);
    tl=`<div class="ez eztl"><div class="ezt">Próximas 12 horas</div>${rows.map(r=>{const span=hh(r.from)+"–"+hh((r.to+1)%24)+" h";
      if(!r.e)return `<div class="ezr"><span class="ezh">${span}</span><span class="ezb ezb0">—</span><span class="ezx"><span class="ezn">Bandas tranquilas</span></span></div>`;
      const top=r.e.ts.slice(0,3).map(x=>esc(x.t.name.split(" (")[0])).join(", "),p=r.e.ts[0].p,q=p>=.7?"q3":p>=.5?"q2":"q1";
      return `<details class="ezd${r===best?" ezbest":""}"><summary class="ezr"><span class="ezh">${span}</span><span class="ezb" style="color:${BC[r.b]}">${BANDS[r.b]}</span><span class="ezx"><span class="ezn"><i class="ezq ${q}" aria-hidden="true"></i><b>${r.e.ts.length} <span>${r.e.ts.length===1?"zona":"zonas"}</span></b>${r===best?` <span class="ezm ezstar" title="${window.ACRACB_LANG==="en"?"the best":"la mejor"}" aria-label="${window.ACRACB_LANG==="en"?"the best":"la mejor"}">★</span>`:""}</span></span></summary><p class="ezwho ezwt">${ezWord(p)} · ${top}</p>${CL&&r.from===(now+1)%24?ezList(r.e.ts,r.from,r.b):ezFut(r.e.ts,r.from,r.b)}</details>`}).join("")}</div>`}
  else tl=`<div class="ez eztl"><div class="ezt">Próximas 12 horas</div><p class="note">Calculando…</p></div>`;
  const dx=!CL?[]:L.dx.filter(dxNew).map(d=>{const t=tFor(d);if(!t)return null;let sp=[];try{sp=(window.ACRACB_dxSpots?ACRACB_dxSpots(d):[]).filter(o=>o.a!=null&&o.a<=60&&o.band!=null&&o.band<10)}catch(_){}if(!sp.length)return null;let best=null;for(const o of sp){const pp=Math.max(prob(t,now,o.band,false).p,t.l?prob(t,now,o.band,true).p:0);if(!best||pp>best.p)best={p:pp,b:o.band,f:o.f,lp:t.l&&prob(t,now,o.band,true).p>prob(t,now,o.band,false).p}}return {d,t,...best}}).filter(x=>x&&x.p>=.15).sort((a,b)=>b.p-a.p).slice(0,3);
  $("easy").innerHTML=`<div class="ezg">${card.includes("ezhd")?card:card.replace(/^<div class="ez">/,`<div class="ez"><div class="ezhd">${ezSw()}</div>`)}${tl}`+(dx.length?`<div class="ez ezdx"><div class="ezt">Estaciones raras en el aire</div>${dx.map(x=>`<div class="ezrx"><div class="ezrc">${CS(x.d.call)}</div><div class="ezrm"><b style="color:${BC[x.b]}">${x.f?esc(fShow(x.f))+" · ":""}${BANDS[x.b]}</b>${!x.f&&x.d.qsx?`<span class="ezrf">${esc(x.d.qsx)}</span>`:""}<span>${dirTxt(x.lp?x.t.laz:x.t.az)}</span></div></div>`).join("")}</div>`:"")+`</div>`}
function renderEasyCl(now){$("easy").innerHTML=`<div class="ezg">${clCard(now)}</div>`}
"""+s[_j:]
# 2.8.7: menú principal: Ahora, DX, Mapa y el resto como estaba
R('<button data-pg="mapa">Mapa</button><button data-pg="dx">DX</button>','<button data-pg="dx">DX</button><button data-pg="mapa">Mapa</button>')
# 2.8.16: «Qué hacer» solo propone DXpediciones con spots en la última hora
R('const dxNow=L.dx.filter(dxNew).map(','const dxNow=L.dx.filter(dxNew).filter(d=>{try{return !window.ACRACB_isAct||ACRACB_isAct(String(d.call||"").split(/[ ,]/)[0])}catch(_){return true}}).map(')
R('setSum("dxp",ds.length?`${ds.length} activas · mejor ahora: ${ds[0].d.call} en ${BANDS[ds[0].b]} (${Math.round(ds[0].p*100)} %)`:"Ninguna activa ahora")','{const da=ds.filter(x=>{try{return !window.ACRACB_isAct||ACRACB_isAct(String(x.d.call||"").split(/[ ,]/)[0])}catch(_){return true}});setSum("dxp",ds.length?`${ds.length} anunciadas · `+(da.length?`${da.length} con spots en la última hora · mejor ahora: ${da[0].d.call} en ${BANDS[da[0].b]} (${Math.round(da[0].p*100)} %)`:"ninguna con spots en la última hora"):"Ninguna activa ahora")}')
# 2.8.18: la etiqueta de nivel va antes del título para que flote arriba a la derecha, a la misma altura en todas las tarjetas
# 2.11.79: V-UHF ya no usa esas tarjetas
# 2.11.78: la Previsión ya no usa esas tarjetas (ahora es una lista); la sustitución ya no hace falta
# 2.8.19: el mapa ya no se abre en blanco. Valores iniciales: nombres, noche, modo de tu estación (SSB), todas las bandas,
# clúster y camino corto y largo; lo demás apagado (predicción, caminos, saltos, balizas, DXpediciones, ISS y satélites).
R('ly:{voa:true,arcs:true,spots:true,hops:false,bcn:false,labels:true,night:true,dxp:true}','ly:{voa:false,arcs:false,spots:true,hops:false,bcn:false,labels:true,night:true,dxp:false,iss:false,sats:false}')
R('\nst.mapOn=false;\n','\nst.mapOn=true;\n')
R('{const v=store.get("path");if(v','{if(store.get("mapdef")!=="2819"){["ly","path","mbs","cmsall","dens"].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});store.set("mapdef","2819")}const v=store.get("path");if(v')
# 2.8.20: el clúster DX hace su propio límite de filas
R('limitList($("spots"),12,"spots");','')
# 2.8.23: congruencia de datos
# Miles siempre con separador (antes «8071 km» al lado de «31.961 km»): punto en español, coma en inglés
R('const fk=n=>Math.round(n).toLocaleString("es-ES");','const fk=n=>{const v=Math.round(+n||0);return (v<0?"-":"")+String(Math.abs(v)).replace(/\\B(?=(\\d{3})+(?!\\d))/g,window.ACRACB_LANG==="en"?",":".")};')
R('.text(km.toLocaleString("es-ES")+" km")','.text(fk(km)+" km")')
R('a más de ${lim} km','a más de ${fk(lim)} km')
# En «Por qué», la frecuencia de la banda con tres decimales como en el resto de la web (antes «7.1 MHz»)
_i=s.index("function explain(t,b,lh,lp,km){"); _j=s.index("\nfunction ",_i+10); s=s[:_i]+s[_i:_j].replace("${f} MHz","${f.toFixed(3)} MHz")+s[_j:]
# «Qué hacer» › «Lo que dice el clúster»: solo spots de la última hora (antes proponía escuchar spots de hace horas)
R('const sp=SPOTS().map(s=>({s,e:spotEval(s,lh),a:spotAge(s)})).filter(x=>x.e);','const sp=SPOTS().map(s=>({s,e:spotEval(s,lh),a:spotAge(s)})).filter(x=>x.e&&(x.a==null||x.a<=60));')
# el rumbo de un spot, con las mismas coordenadas que su tarjeta del clúster (antes 148° aquí y 149° allí)
R('(rumbo ${e.lp?e.laz:e.az}° ${cab(e.lp?e.laz:e.az)})','(rumbo ${(g=>`${g}° ${cab(g)}`)((window.ACRACB_spAz&&ACRACB_spAz(s,e.lp))??(e.lp?e.laz:e.az))})')
# El resumen de avisos decía «3 avisos: C8K 80 m, C8K 40 m» sin indicar que hay más
R('${it.slice(0,2).map(x=>x.call+" "+(BANDS[x.band]||"")).join(", ")}`','${it.slice(0,2).map(x=>x.call+" "+(BANDS[x.band]||"")).join(", ")}${it.length>2?" y "+(it.length-2)+" más":""}`')
# Kp con coma decimal también en inglés: ahora coma en español y punto en inglés
R('${String(Math.round(mx*10)/10).replace(".",",")}','${String(Math.round(mx*10)/10).replace(".",window.ACRACB_LANG==="en"?".":",")}')
# Método: en inglés quedaban «−0.5 a −1,5 dB» y «f−1,5»
R('<td>−0,5 a −1,5 dB</td>','<td>−0,5 a −1,5 dB</td>')
# textos que vienen de los datos: tres decimales y, en inglés, traducidos al pintarlos
R('<p class="note" style="margin:4px 0 0">${esc(d.info)}</p>','<p class="note" style="margin:4px 0 0">${esc(window.ACRACB_tx?ACRACB_tx(d.info):d.info)}</p>')
R('<p class="note" style="margin:4px 0 0">${esc(L.nearNote)}</p>','<p class="note" style="margin:4px 0 0">${esc(window.ACRACB_tx?ACRACB_tx(L.nearNote):L.nearNote)}</p>')
# 2.10.0: la aurora ya se traduce y se separa (cifra arriba, zona debajo) en la base
# «Ver en el mapa» desde la ficha de un indicativo o de un destino: ruta y zoom, sin abrir la tarjeta de información
R('if($("cpmap"))$("cpmap").onclick=()=>{closeCall();go("mapa");openPop({k:"t",id:t.id})};','if($("cpmap"))$("cpmap").onclick=()=>{closeCall();if(!(window.ACRACB_mapFocus&&ACRACB_mapFocus({call,id:t.id}))){go("mapa");openPop({k:"t",id:t.id})}};')
R('$("zmap").onclick=()=>{go("mapa");openPop({k:"t",id:t.id})};','$("zmap").onclick=()=>{if(!(window.ACRACB_mapFocus&&ACRACB_mapFocus({id:t.id}))){go("mapa");openPop({k:"t",id:t.id})}};')
# 2.8.24: en inglés, los nombres de entidad salen en inglés (antes quedaban algunos en español, p. ej. «Rusia asiática»)
R('function dxName(dx){if(ESN[dx])return ESN[dx];','function dxName(dx){if(window.ACRACB_LANG==="en"){try{const e=DXDg().d[dx];if(e&&e[1])return e[1]}catch(_){}}if(ESN[dx])return ESN[dx];')
# 2.8.25: «Método» pasa a llamarse «Cómo funciona»
R('<button data-pg="metodo">Método</button>','<button data-pg="metodo">Cómo funciona</button>')
# 2.8.25: Bandas › Plataforma mide lo mismo que «Hora a hora» (qué parte del mundo se oye: zonas con ≥30 %), con las mismas
# palabras y colores; el mejor destino de cada banda pasa a «Ver por qué». La conclusión se decide por mayoría de las fuentes.
R('let mx=0;for(const t of TG().filter(inMode)){const a=prob(t,lh,b,false).p,c=t.l?prob(t,lh,b,true).p:0;if(a>mx)mx=a;if(c>mx)mx=c}\n    const m=mx>=.3?2:mx>=.1?1:0;',
  'let mx=0,cv=0;const TGM=TG().filter(inMode);for(const t of TGM){const a=prob(t,lh,b,false).p,c=t.l?prob(t,lh,b,true).p:0;const pp=st.mode==="dx"?Math.max(a,c):a;if(pp>=.3)cv++;if(a>mx)mx=a;if(c>mx)mx=c}\n    const fr=cv/Math.max(1,TGM.length),q=cv===0?0:fr<.15?1:fr<.3?2:fr<.5?3:fr<.7?4:5,m=q<=1?0:q<=3?1:2;')
R('const vs=[m,h,c,w].filter(v=>v!=null);const op=vs.filter(v=>v>=1).length,cl=vs.length-op;const v=op===vs.length?"ok":cl===vs.length?"cl":"mx";\n    return {b,mx,m,h,sp,c,wn,w,v,txt:v==="ok"?(vs.every(x=>x===2)?"Abierta":"Floja"):v==="cl"?"Cerrada":c===2&&m===0?"Mejor de lo previsto":m>=1&&c===0?"Abierta, sin spots":"Dudosa"}});',
  'const vs=[m,h,c,w].filter(v=>v!=null),n=vs.length,z=vs.filter(v=>v===0).length,t2=vs.filter(v=>v===2).length;\n    const vd=z===0?(t2*2>n?"A":"F"):(z===n||(n>=3&&z>=n-1&&t2===0))?"C":"D";const v=vd==="A"||vd==="F"?"ok":vd==="C"?"cl":"mx";\n    /* 2.11.98: en 6 m, 2 m y 70 cm la conclusión es la de V-UHF (vhfStatus), la misma en toda la plataforma */if(b>=10){try{const vs2=vhfStatus(b);if(vs2){const l=vs2[0];return {b,mx,fr,q,m,h,sp,c,wn,w,v:l==="g"?"ok":l==="y"?"mx":"cl",txt:l==="g"?"Abierta":l==="y"?"Posible":"Cerrada"}}}catch(e){}}\n    return {b,mx,fr,q,m,h,sp,c,wn,w,v,txt:vd==="A"?"Abierta":vd==="F"?"Floja":vd==="C"?"Cerrada":c===2&&m===0?"Mejor de lo previsto":m>=1&&c===0?"Abierta, sin spots":"Dudosa"}});')
R('<span class="dot ${WC[r.m]}"></span><span class="ww">${W[r.m]} </span><span style="white-space:nowrap">${Math.round(r.mx*100)} %</span>',
  '<i class="qsw c${r.q}"></i><b>${r.q>0&&r.fr<.005?"<1":Math.round(r.fr*100)} %</b><small>${QW[r.q]}</small>')
R('const W=["cerrada","floja","abierta"],WC=["cl","mx","ok"];','const W=["cerrada","floja","abierta"],WC=["cl","mx","ok"],QW=["cerrada","muy poco","poco","regular","bien","muy bien"];')
R('<p>Tres opiniones independientes a las ${hh(lh)}:00: la predicción de esta plataforma para tu estación,','<p>Tres opiniones independientes a las ${hh(lh)}:00: la predicción de esta plataforma para tu estación (qué parte del mundo se oye en esa banda, igual que en «Hora a hora»),')
R('la plataforma sube la MUF de las horas próximas.</p></details>`}','la plataforma sube la MUF de las horas próximas.</p><p class="note">La conclusión sale por mayoría: «Abierta» si la mayoría de las fuentes la ve bien y ninguna la da por cerrada, «Floja» si ninguna la da por cerrada pero no hay mayoría clara, «Cerrada» si casi todas la dan cerrada y «Dudosa» cuando se contradicen.</p><p class="note">Mejor zona de cada banda ahora: ${rows.map(r=>`<span style="white-space:nowrap"><b style="color:${BC[r.b]}">${BANDS[r.b]}</b> ${Math.round(r.mx*100)} %</span>`).join(" · ")}.</p></details>`}')
# 2.8.31: clave numérica para la caché de probabilidades (antes una cadena de 5 trozos en cada llamada): mismas cifras, menos trabajo
R('const key=t.id+"|"+lh+"|"+b+"|"+(lp?1:0)+"|"+(extra||0)+(RXM?"|rx":"")+(window.ACRACB_NOLIVE?"|nl":"");',
  'let tn=PIDN.get(t.id);if(tn===undefined){tn=PIDN.size+1;PIDN.set(t.id,tn)}const key=(!extra&&lh===(lh|0)&&lh>=0&&lh<32)?(((tn*32+lh)*16+b)*8+(lp?1:0)+(RXM?2:0)+(window.ACRACB_NOLIVE?4:0)):t.id+"|"+lh+"|"+b+"|"+(lp?1:0)+"|"+(extra||0)+(RXM?"|rx":"")+(window.ACRACB_NOLIVE?"|nl":"");')
R('function prob(t,lh,b,lp,extra){','const PIDN=new Map();function prob(t,lh,b,lp,extra){')
# 2.8.31: memo rápido para los valores que no dependen de nada más que del minuto (modo, antenas, parámetros...):
# una propiedad de objeto con contador de generación en lugar de buscar en el Map en cada una de cientos de miles de llamadas
R('function memo(k,f){','let MZG=0;{const _c=MZ.clear;MZ.clear=function(){MZG++;return _c.call(MZ)}}const MC=Object.create(null);function memoC(k,f){const e=MC[k];if(e!==undefined&&e.g===MZG)return e.v;const v=f();MC[k]={g:MZG,v};return v}function memo(k,f){')
R('function memoC(k,f){','const MN=Object.create(null);function memoN(p,n,f){if(n!==(n|0)||n<0||n>2047)return memo(p+n,f);let e=MN[p];if(e===undefined||e.g!==MZG)e=MN[p]={g:MZG,a:new Array(2048),h:new Uint8Array(2048)};if(e.h[n])return e.a[n];const v=f();e.a[n]=v;e.h[n]=1;return v}function memoC(k,f){')
R('memo("iK"+lh,','memoN("iK",lh,')
R('memo("kp"+lh,','memoN("kp",lh,')
R('memo("la"+b,','memoN("la",b,')
R('return memo("aP"+b+"|"+th,()=>antPick0(b,th))','return (th===(th|0)&&th>=0&&th<128)?memoN("aP",b*128+th,()=>antPick0(b,th)):memo("aP"+b+"|"+th,()=>antPick0(b,th))')
for _k in ("blend","uMon","PRM","nzv","hzv","lNow","ANTS","MOD"):
    R('memo("%s",' % _k, 'memoC("%s",' % _k)
R('scaleExtent([1,10])','scaleExtent([1,41])')
R('.fitExtent([[8,8],[W-8,H-8]],{type:"Sphere"}).precision(.4)','.fitExtent([[8,8],[W-8,H-8]],{type:"Sphere"}).precision(.4/Math.max(1,Math.min((typeof ZT!=="undefined"&&ZT&&ZT.k)||1,12)))')
# 2.13.1: ya no se redondean las frecuencias al kHz: se conserva la décima (7.1496 → «7.149.6» en pantalla)
if 'id="f_log"' not in s: R('<details class="card fold" id="f_info" data-tab="Ficha">',
  '<details class="card fold" id="f_log" data-tab="Mi log"><summary><h2>Mi log y mis objetivos</h2><span class="fsum" id="s_log"></span></summary><div id="logbox"></div></details>\n<details class="card fold" id="f_info" data-tab="Ficha">')
R('const conf=(f.APP_QRZLOG_STATUS||"").toUpperCase()==="C";',
  'const conf=(f.APP_QRZLOG_STATUS||"").toUpperCase()==="C"||(f.LOTW_QSL_RCVD||"").toUpperCase()==="Y"||(f.QSL_RCVD||"").toUpperCase()==="Y";')
R('const ok=await dbSave("owner/log",r);$("adifst").textContent=`${fk(r.n)} QSO leídos. `+(ok?"Guardado en tu cuenta: solo lo ves tú.":"Guardado en este navegador.");',
  'store.set("db_owner/log",JSON.stringify(r));$("adifst").textContent=`${fk(r.n)} QSO leídos. Guardado solo en este dispositivo: nadie más lo ve.`;')
R('if(DB&&upath("log")){try{await DB.doc(upath("log")).delete()}catch(e){}}refresh()}}',
  'refresh()}}')
R('<p class="note">Cargado el ${new Date(LOG.date).toLocaleString("es-ES",{timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")})}. Con esto, ★ y «te falta» salen solos en el mapa, las DXpediciones, el clúster y los avisos.</p>`:`<p>Sube tu log para que la web sepa qué entidades y bandas te faltan. Solo cuenta lo confirmado en QRZ.</p>`)+',
  '<p class="note">Cargado el ${new Date(LOG.date).toLocaleString("es-ES",{timeZone:(window.ACRACB_TZ?ACRACB_TZ():"Europe/Madrid")})}. Con esto, ★ y «te falta» salen solos en el mapa, las DXpediciones, el clúster, los avisos y «Qué hacer».</p>`+(window.ACRACB_goals?ACRACB_goals():""):`<p class="xpl">Sube tu log para que la web sepa qué entidades y bandas te faltan. Cuenta como confirmado lo validado en QRZ, LoTW o por QSL en papel.</p>`)+')
R('<b>Exporta tu log de QRZ en ADIF</b> (Logbook → Settings → Export) y súbelo aquí',
  '<b>Sube tu log en ADIF</b> (QRZ: Logbook → Settings → Export; también vale el de LoTW, Club Log o tu programa de log). Se queda solo en este dispositivo')
if 'const sl=$("s_log")' not in s: R('function renderLog(){if(!$("logbox"))return;',
  'function renderLog(){if(!$("logbox"))return;{const sl=$("s_log");if(sl)sl.textContent=LOG?`${fk(LOG.n)} QSO · ${Object.keys(LOG.e).length} entidades`:"Sube tu ADIF";}')
R("${fk(LOG.c)} confirmados en QRZ</div>", "${fk(LOG.c)} confirmados (QRZ, LoTW o QSL)</div>")
R('<div class="live-links"><span>En directo, al segundo:</span><a class="btn" data-ext href="https://webcluster.ure.es/" target="_blank" rel="noopener noreferrer">WebCluster URE</a><a class="btn" data-ext href="https://www.dxsummit.fi/#/" target="_blank" rel="noopener noreferrer">DX Summit</a></div><div class="note" id="extfb" hidden></div>', '')
R('el.hidden=false;el.innerHTML=`<b>Aviso DX (${esc(fmtT(al.at))}):</b> ${its.slice(0,4).map(x=>`<span><b>${CS(x.call)}</b> ${esc(fShow(x.f))} · ${esc(x.t)} UTC</span>`).join(" · ")} <button class="lnk" id="algo">Ver</button> <button class="lnk" id="alx" aria-label="Cerrar aviso">Cerrar</button>`;\n  $("algo").onclick=()=>go("dx");',
  'el.hidden=false;const seenA=new Set(),uq=its.filter(x=>{if(seenA.has(x.call))return false;seenA.add(x.call);return true});el.innerHTML=`<div class="alh"><b>Aviso DX (${esc(fmtT(al.at))})</b><button class="lnk" id="alx" aria-label="Cerrar aviso">Cerrar</button></div><div class="all">${uq.slice(0,5).map(x=>`<button class="alr" data-call="${esc(x.call)}"><span><b>${CS(x.call)}</b></span><span class="alf">${esc(fShow(x.f))}${x.mode?" · "+esc(x.mode):""} · ${esc(x.t)} UTC${window.ACRACB_tags?ACRACB_tags(x,true):""}</span><span class="alv">Ver ficha</span></button>`).join("")}</div>`;\n  el.querySelectorAll(".alr").forEach(b=>b.onclick=()=>{try{openCall(b.dataset.call)}catch(e){go("dx")}setTimeout(()=>{const c=[...document.querySelectorAll(".cpl")].find(x=>!x.hidden&&x.getClientRects().length);if(!c)return;let n=c;while(n&&n!==document.body){if(getComputedStyle(n).position==="fixed"){n.scrollTop=0;c.scrollTop=0;return}n=n.parentElement}c.scrollIntoView({behavior:"smooth",block:"start"})},150)});')
R('Se queda solo en este dispositivo<input type="file" id="adif" accept=".adi,.adif,.txt">','<span>Se queda solo en este dispositivo.</span><label class="btn filebtn">Elegir archivo ADIF<input type="file" id="adif" class="vhide"></label>')
R('$("adifst").textContent=`${fk(r.n)} QSO leídos. Guardado solo en este dispositivo: nadie más lo ve.`;CACHE.clear();refresh()',
  'window.ADIFMSG=`Listo: ${fk(r.n)} QSO leídos, ${fk(r.c)} confirmados. Guardado solo en este dispositivo: nadie más lo ve.`;CACHE.clear();refresh();if(window.ACRACB_libroImport)ACRACB_libroImport(txt)')
R('<p class="note" id="adifst"></p>','<p class="note" id="adifst">${window.ADIFMSG?esc(window.ADIFMSG):""}</p>')
R('if($("logdel"))$("logdel").onclick=async()=>{LOG=null;','if($("logdel"))$("logdel").onclick=async()=>{LOG=null;window.ADIFMSG="Log quitado de este dispositivo.";')
R('<li><b>Mira el resultado:</b> <button class="lnk" data-go="ahora">Ahora</button> te dice qué banda usar y hacia dónde apuntar; <button class="lnk" data-go="dx">DX</button>, quién está en el aire.</li></ol>',
  '<li><b>Mira el resultado:</b> <button class="lnk" data-go="ahora">Ahora</button> te dice qué banda usar y hacia dónde apuntar; <button class="lnk" data-go="dx">DX</button>, quién está en el aire.</li><li><b>Opcional, tu log:</b> pulsa «Subir log» arriba y elige tu ADIF de QRZ. La web te marcará las entidades y bandas que te faltan.</li></ol>')
R('Empieza en 2 pasos','Empieza en 3 pasos')
# bandas con espacio fijo: «12 m» nunca se parte en dos líneas
s = s.replace('.replace(" m","")', '.replace(/\\s+m$/,"")').replace('.replace(" cm","")', '.replace(/\\s+cm$/,"")')
R('const BANDS=["160 m","80 m","40 m","20 m","17 m","15 m","12 m","10 m","60 m","30 m","6 m","2 m","70 cm","4 m","23 cm","SHF"]',
  'const BANDS=["160\\u00a0m","80\\u00a0m","40\\u00a0m","20\\u00a0m","17\\u00a0m","15\\u00a0m","12\\u00a0m","10\\u00a0m","60\\u00a0m","30\\u00a0m","6\\u00a0m","2\\u00a0m","70\\u00a0cm","4\\u00a0m","23\\u00a0cm","SHF"]')
# ---------------- 1.1.0: ¿me oyen?, split/QSL, intercambio, QRP ----------------
R('const SPOTS=','let SPOTS=')
R('<div class="dxl dxlw" id="dxl"></div></details>',
  '<div class="dxl dxlw" id="dxl"></div></details>\n<details class="card fold" id="f_heard" data-tab="¿Me oyen?"><summary><h2>¿Quién me oye ahora?</h2><span class="fsum" id="s_heard"></span></summary><div id="heardbox"></div></details>')
# 2.11.49: en Sol, la propagación HF para tu estación es una pestaña más (antes, una barra plegable repetida)
# 2.11.55: «Acierto de la previsión»: la fiabilidad del modelo medida contra WSPR
if 'id="f_acc"' not in s:
    i = s.index('<details class="card fold" id="creditos"')
    s = s[:i] + '<details class="card fold" id="f_acc" data-tab="Acierto"><summary><h2>Acierto de la previsión</h2><span class="fsum">La fiabilidad del modelo comparada con lo que se oyó de verdad en WSPR</span></summary><div id="accbox" class="fin"><p>Mide si la fiabilidad acierta con datos reales. WSPR dice qué estaciones transmitieron cada hora y quién las oyó. Se toman las zonas a más de 1.500 km que transmitieron en cada banda y se mira si algún receptor WSPR a menos de 400 km de ti las oyó, solo en las horas en que esos receptores estaban escuchando. La previsión es la de VOACAP con tu estación como receptor y la potencia de esos transmisores, sin las correcciones del día. La puntuación de Brier mide el error: cuanto más baja, mejor. Se compara con la climatología, que es acertar siempre con la media de cada banda.</p><p class="note">Son receptores cercanos, no tu estación, y WSPR usa poca potencia y un modo muy sensible: sirve para ver si el modelo sigue a la propagación, no para garantizar un QSO.</p><button class="btn accbtn" type="button">Medir con los últimos 3 días de WSPR</button><div class="accres"></div></div></details>\n    ' + s[i:]
if 'id="f_prop"' not in s:
    i = s.index('<details class="card fold" id="f_cycle" data-tab="Ciclo solar">')
    s = s[:i] + '<details class="card fold" id="f_prop" data-tab="Propagación"><summary><h2>Propagación para tu estación</h2><span class="fsum" id="s_prop"></span></summary><div id="propbox" class="fin"></div></details>\n    ' + s[i:]
if 'id="f_qrp"' not in s:
    # 2.13.41: QRP pasa de «Países y log» a «DX», donde se opera; va al final, después de DXpediciones
    i = s.index('  </section>\n\n  <section class="page" data-pg="concursos">')
    s = s[:i] + '    <details class="card fold" id="f_qrp" data-tab="QRP"><summary><h2>QRP: frecuencias y consejos</h2><span class="fsum" id="s_qrp"></span></summary><div class="qrpwrap"><div id="qrpbox"></div><div id="qrpx"></div></div></details>\n' + s[i:]
R('${(()=>{const m=String(s.c||"").match(/(POTA|SOTA|WWFF|GMA)[ :]*[A-Z0-9/-]+|skimmer|PSK Reporter|escucha[^,;.]*|up ?\\d*/i);return m?" · "+esc(m[0]):""})()}',
  '${window.ACRACB_tags?ACRACB_tags(s):""}')
R('<td><b>${esc(c[0])}</b>${c[7]?', '<td><b>${esc(c[0])}</b>${window.ACRACB_exch?ACRACB_exch(c[0]):""}${c[7]?')
R('<button data-pg="fichas">Fichas</button>','<button data-pg="fichas">Países y log</button>')
# visor del log y datos de modo e indicativo en el ADIF
R('const recs=txt.split(/<eor>/i);const e={};let n=0,c=0;','const recs=txt.split(/<eor>/i);const e={},mm={},cs={};let n=0,c=0,sc="";')
R('if(conf)c++;e[dx]=e[dx]||{};','if(conf)c++;{const md=String(f.MODE||"").toUpperCase(),mc=md==="CW"?"CW":/^(SSB|USB|LSB|AM|FM|PHONE|DIGITALVOICE)$/.test(md)?"PH":"DG";mm[dx]=mm[dx]||{};if(conf||!mm[dx][mc])mm[dx][mc]=conf?"C":(mm[dx][mc]||"W");if(!sc)sc=String(f.STATION_CALLSIGN||f.OPERATOR||"").toUpperCase().trim();const ck=String(f.CALL||"").toUpperCase().trim(),dt=String(f.QSO_DATE||"").slice(0,8)||"0";if(ck&&(!cs[ck]||dt>cs[ck]))cs[ck]=dt}e[dx]=e[dx]||{};')
R('return {e,n,c,date:new Date().toISOString()}}','return {e,n,c,m:mm,calls:cs,call:sc,date:new Date().toISOString()}}')
# entidades y frecuencias normalizadas también al aplicar datos
R("function normL(){try{", "function normL(){try{if(window.ACRACB_normEnt)ACRACB_normEnt();")
# automatización: todo manual
R("<p>Cada dos horas se revisan los clústeres. Cuando una DXpedición activa o una entidad rara aparece en el modo que tengas elegido, sale aquí y arriba en todas las secciones para todos, y llega al móvil del administrador.</p>\n  <div class=\"acts\" style=\"display:flex;gap:8px;flex-wrap:wrap\"><button class=\"btn\" id=\"alon\">Activar avisos</button><button class=\"btn\" id=\"aloff\">Desactivar</button></div><p class=\"note\" id=\"alst\">${MCP?\"\":\"Desde este visor no se pueden cambiar los avisos.\"}</p>",
  "<p class=\"note\">DXpediciones activas y entidades raras de tu modo que aparecen en el clúster. Se revisan solo cuando pulsas Actualizar.</p>")
R('`<p class="note">DXpediciones y entidades raras en tu modo. Se revisa cada dos horas.</p>`',
  '`<p class="note">DXpediciones activas y entidades raras de tu modo que aparecen en el clúster. Se revisan solo cuando se pulsa Actualizar.</p>`')
R("· Sol y propagación cada 3 h, clúster cada 2 h`", "· se actualizan solo al pulsar Actualizar`")
R('`Actualización automática (Sol cada 3 h, clúster cada 2 h) · última: ${fmtT(d.at)}', '`Última actualización: ${fmtT(d.at)}')
R('"Actualización automática en curso: la página cambiará sola en unos minutos."', '"Actualización en curso: la página cambiará sola en unos minutos."')
R('updSt("Actualización automática: Sol y propagación cada 3 h, clúster cada 2 h.","updst-ok")', 'updSt("Los datos se actualizan solo cuando se pulsa Actualizar.","updst-ok")')
R("La siguiente llegará a la próxima hora programada.", "Se puede pedir otra con Actualizar.")
R('const NOV="Desde este visor no se puede lanzar la actualización; llegará sola a la próxima hora programada.";',
  'const NOV="Desde este visor no se puede lanzar la actualización: solo la lanza el administrador con Actualizar.";')
s = s.replace("if(age>240){const h=", "if(age>180){const h=")
# bandas sin cálculo (2 m, 70 cm en la tabla del mapa): «—» en vez de «NaN» en verde
R('const cls=p=>p<.05?"c0"', 'const cls=p=>!(p>=0)?"c0":p<.05?"c0"')
R('const pct=p=>p<.01?"·"', 'const pct=p=>!(p>=0)?"—":p<.01?"·"')
# meta para app de iPhone/iPad y color del tema
img = Image.open(ICON).convert("RGBA")
def _opt(data):
    # 2.11.310: compresión PNG sin pérdida (mismos píxeles, ~10 % menos). Si oxipng no está instalado, se deja como estaba
    try:
        import oxipng
        return oxipng.optimize_from_memory(data, level=6, strip=oxipng.StripChunks.safe())
    except Exception:
        return data
def pngm(sz):
    # 2.11.173: el icono nuevo ya está hecho a sangre completa y con lo importante dentro de la zona segura (círculo del 80 %): se usa tal cual
    b = io.BytesIO(); img.convert("RGB").resize((sz, sz), Image.LANCZOS).save(b, "PNG", optimize=True)
    return base64.b64encode(_opt(b.getvalue())).decode()
def png(sz):
    b = io.BytesIO(); im = img.resize((sz, sz), Image.LANCZOS)
    bg = Image.new("RGB", (sz, sz), (10, 14, 19)); bg.paste(im, mask=im.split()[3]); bg.save(b, "PNG", optimize=True)
    return base64.b64encode(_opt(b.getvalue())).decode()
ic180 = png(180)
s = re.sub(r'<link rel="apple-touch-icon"[^>]*>', '<link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,%s">' % ic180, s, count=1)
head_meta = ('<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
             '<meta name="apple-mobile-web-app-status-bar-style" content="black">\n<meta name="apple-mobile-web-app-title" content="ACRACB DX">\n'
             '<meta name="application-name" content="ACRACB DX">\n<meta name="theme-color" content="#0a0e13">\n')
R('<title>ACRACB - DX EA5RKB</title>', '<title>ACRACB - DX EA5RKB</title>\n' + head_meta)
# ---------------- 2.1.0: clúster por bandas, POTA/SOTA/WWFF, paso largo, DXpediciones en el aire, modos con color ----------------
R('${onc?`<b style="color:#ffd76a">◆ En el clúster: ${esc(onc.f)} a las ${esc(onc.t)} UTC</b><br>`:""}',
  '${window.ACRACB_dxon?ACRACB_dxon(d):(onc?`<b style="color:#ffd76a">◆ En el clúster: ${esc(onc.f)} a las ${esc(onc.t)} UTC</b><br>`:"")}')
R('${az}° ${cab(az)} · ${fk(km)} km · mejor', '${az}° ${cab(az)} · largo ${(az+180)%360}° · ${fk(km)} km · mejor')
R('<b>${BANDS[s.band]||""}${s.mode?" "+esc(s.mode):""}</b></span></div>`}).join("")',
  '<b>${BANDS[s.band]||""}</b>${s.mode?" "+(window.ACRACB_mb?ACRACB_mb(s.mode):esc(s.mode)):""}</span></div>`}).join("")')
R('· ${esc(String(spotMode(s)).toUpperCase())} ·','· ${window.ACRACB_mb?ACRACB_mb(s.mode||String(spotMode(s)).toUpperCase()):esc(String(spotMode(s)).toUpperCase())} ·')
R('<span class="alf">${esc(fShow(x.f))}${x.mode?" · "+esc(x.mode):""}','<span class="alf">${esc(fShow(x.f))}${x.mode?" "+(window.ACRACB_mb?ACRACB_mb(x.mode):esc(x.mode)):""}')
# 2.1.0: «Mapa» (capas y vista) pasa a ser el primer bloque de los ajustes del mapa; los demás se renumeran
if '<b>1</b>Mapa</div>' not in s:
    i6 = s.index('<div class="mrow"><div class="mrt"><b>6</b>Mapa</div>'); j6 = s.index('<p class="note zhint">', i6)
    row6 = s[i6:j6]; s = s[:i6] + s[j6:]
    i1 = s.index('<div class="mrow"><div class="mrt"><b>1</b>Qué ver</div>')
    kz = s.index('<p class="note zhint">'); ez = s.index('</p>', kz) + 4; zh = s[kz:ez]; s = s[:kz] + s[ez:]
    i1 = s.index('<div class="mrow"><div class="mrt"><b>1</b>Qué ver</div>')
    s = s[:i1] + row6.rstrip() + "\n        " + zh + "\n        " + s[i1:]
    for n, name in ((5, "Predicción"), (4, "Hora"), (3, "Bandas"), (2, "Modo"), (1, "Qué ver")):
        R('<div class="mrt"><b>%d</b>%s</div>' % (n, name), '<div class="mrt"><b>%d</b>%s</div>' % (n + 1, name))
    R('<div class="mrt"><b>6</b>Mapa</div>', '<div class="mrt"><b>1</b>Mapa</div>')
    R('elige qué ver (1), el modo (2), las bandas (3) y la hora (4).', 'elige qué ver (2), el modo (3), las bandas (4) y la hora (5).')
# 2.1.1: la parte DX de renderSide (DXpediciones, clúster y actividad cercana) solo se calcula cuando se ve la página DX
R('  // DX\n  $("dxl").innerHTML=', '  // DX\n  if(st.page!=="dx")return;\n  /* 2.11.139: la lista DX va en su propio turno */setTimeout(()=>{if(st.page!=="dx")return;\n  /* 2.11.170: si están las tarjetas de DXpediciones, la lista la dibujan ellas (antes se veía un instante la lista antigua: parpadeo) */if(!window.ACRACB_dxCards)$("dxl").innerHTML=')
R('</p>`:"");\n}\n/* ---------- línea de 24 h', '</p>`:"");},0)\n}\n/* ---------- línea de 24 h')
# 2.11.186: el clúster del planeta y «Cerca» los dibuja cluster.js en tarjetas; antes aquí se pintaban un instante como filas
# sueltas (parecía la vista compacta) hasta que llegaban las tarjetas. Si cluster.js está enganchado, no se pintan aquí.
R('  $("spots").innerHTML=(dxs.length', '  if(!window.__hkSide)$("spots").innerHTML=(dxs.length')
R('  $("near").innerHTML=(nrA.length', '  if(!window.__hkSide)$("near").innerHTML=(nrA.length')
# 2.1.2: robustez. Guardado que avisa si el dispositivo está lleno; ADIF con tamaño máximo
R('const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};',
  'const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}};')
R('f=e.target.files[0];if(!f)return;', 'f=e.target.files[0];if(!f)return;if(f.size>150e6){$("adifst").textContent="Ese archivo pasa de 150 MB: no parece un log ADIF. Expórtalo de nuevo o divídelo.";e.target.value="";return}')
R('store.set("db_owner/log",JSON.stringify(r));window.ADIFMSG=`Listo: ${fk(r.n)} QSO leídos, ${fk(r.c)} confirmados. Guardado solo en este dispositivo: nadie más lo ve.`',
  'const okS=store.set("db_owner/log",JSON.stringify(r));window.ADIFMSG=`Listo: ${fk(r.n)} QSO leídos, ${fk(r.c)} confirmados. `+(okS?"Guardado solo en este dispositivo: nadie más lo ve.":"No cabe en la memoria del navegador: funciona ahora, pero al cerrar la página tendrás que volver a subirlo.")')
# 2.1.7: la estrella o la marca nunca se separan del indicativo; la etiqueta de fonía va en su propia línea
R('<span class="c">${nw?"★ ":"✔ "}${CS(d.call)}</span>', '<span class="c">${nw?"★\\u00a0":"✔\\u00a0"}${CS(d.call)}</span>')
R("${MOD()===\"ssb\"&&d.ssb===false?' <span class=\"tag\">fonía sin confirmar</span>':\"\"}", "${MOD()===\"ssb\"&&d.ssb===false?'<br><span class=\"tag\">fonía sin confirmar</span>':\"\"}")
# 2.1.9: todos los indicativos con su bandera, también en «Qué hacer» y en las etiquetas; sin repetir el nombre de la entidad
R('busca a <b>${esc(x.s.call)}</b>', 'busca a <b>${CS(x.s.call)}</b>')
R('Multiplicador en el clúster: <b>${esc(goNow[0].s.call)}</b>', 'Multiplicador en el clúster: <b>${CS(goNow[0].s.call)}</b>')
R('DXpedición al alcance: <b>${CS(x.d.call)}</b> (${esc(x.d.ent)})', 'DXpedición al alcance: <b>${CS(x.d.call)}</b>${(()=>{const e=callEnt(x.d.call),n=String(x.d.ent||"").trim(),k=e&&e.name?e.name:"";if(!n||n.toLowerCase()===k.toLowerCase())return "";if(k&&n.toLowerCase().startsWith(k.toLowerCase())){const r=n.slice(k.length).trim();return /^\\(.+\\)$/.test(r)?" "+esc(r):""}return " ("+esc(n)+")"})()}')
R('<span class="tag dx">★ ${esc(d.map(x=>x.call).join(", "))}</span>', '<span class="tag dx">★ ${d.map(x=>CSF(x.call)).join(", ")}</span>')
# 2.1.10: actividad cercana con el modo junto a la frecuencia, como en el clúster; «ahora» en vez de «hace 0 min»
R('return `<div class="sp ${a>60?"old":""}"><span class="f" style="color:${BC[s.band]}">${esc(fShow(s.f))}</span>', 'return `<div class="sp ${a>60?"old":""}"><span class="f" style="color:${BC[s.band]}">${esc(fShow(s.f))}${s.mode&&window.ACRACB_mb?" "+ACRACB_mb(s.mode):""}</span>')
R('<b>${BANDS[s.band]||""}</b>${s.mode?" "+(window.ACRACB_mb?ACRACB_mb(s.mode):esc(s.mode)):""}</span></div>`}).join("")', '<b>${BANDS[s.band]||""}</b>${s.mode&&!window.ACRACB_mb?" "+esc(s.mode):""}</span></div>`}).join("")')
R('const ageTxt=a=>a==null?"":a<90?', 'const ageTxt=a=>a==null?"":a<1?(window.ACRACB_LANG==="en"?"just now":"ahora"):a<90?')
# 2.1.19: círculos VOACAP más pequeños (4–10 px en vez de 6–15) para que no se amontonen; el porcentaje, desde el 50 %
R('const on=d.p>=.05,r=on?6+d.p*9:4;', 'const on=d.p>=.05,r=on?4+d.p*6:3;')
R('if(d.p>=.15&&r>=9)g.append("text").attr("class","ml")', 'if(d.p>=.5&&r>=7)g.append("text").attr("class","ml")')
R('.attr("stroke-width",.8+d.p*4).attr("stroke-opacity",.2+d.p*.6)', '.attr("stroke-width",.6+d.p*2.2).attr("stroke-opacity",.25+d.p*.5)')
R('.attr("filter",d.p>=.6&&RANK.get(d.t.id)<10?"url(#glow)":null).attr("d",path({type:"LineString",coordinates:coords}));', '.attr("d",path({type:"LineString",coordinates:coords}));')
R('.attr("filter",d.p>=.6&&RANK.get(d.t.id)<10?"url(#glow)":null).attr("tabindex",0)', '.attr("filter",d.p>=.6&&RANK.get(d.t.id)<3?"url(#glow)":null).attr("tabindex",0)')
# 2.1.20: «Caminos» y «Saltos» se dibujan aunque «Predicción VOACAP» (los círculos) esté apagada
R('const data=st.mapOn&&st.ly.voa?TG()', 'const data=st.mapOn&&(st.ly.voa||st.ly.arcs||st.ly.hops)?TG()')
R('{const o=$("mopts");if(o)o.classList.toggle("off",!(st.mapOn&&st.ly.voa))}', '{const o=$("mopts");if(o)o.classList.toggle("off",!(st.mapOn&&(st.ly.voa||st.ly.arcs||st.ly.hops)))}')
R('h.hidden=!!(st.mapOn&&(st.ly.voa||st.ly.spots||st.ly.bcn||st.ly.dxp))', 'h.hidden=!!(st.mapOn&&(st.ly.voa||st.ly.arcs||st.ly.hops||st.ly.spots||st.ly.bcn||st.ly.dxp))')
# 2.1.19: «Saltos» funciona también sin «Caminos» (antes solo se dibujaban si los caminos estaban encendidos)
R('if(st.ly.voa&&st.ly.arcs)data.filter(d=>d.p>=.15', 'if(st.ly.arcs||st.ly.hops)data.filter(d=>d.p>=.15')
R('    arcs.append("path").attr("class",d.lp?"lparc":"arc")', '    if(st.ly.arcs)arcs.append("path").attr("class",d.lp?"lparc":"arc")')
# 2.2.0: pestaña «Satélites» en DX
R('<div class="dxl dxlw" id="dxl"></div></details>', '<div class="dxl dxlw" id="dxl"></div></details>\n    <details class="card fold" id="f_sat" data-tab="Satélites"><summary><h2>Satélites de aficionado</h2></summary><div id="sats"></div></details>')
common_js = open(os.path.join(W, "common.js"), encoding="utf-8").read()
common_js += "\n" + open(os.path.join(W, "extras.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "extras2.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "rednight.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "autoupd.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "logview.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "lang.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "cluster.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "hscroll.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "eqcards.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "sats.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "greyline.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "esporadica.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "vuhf.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "glotec.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "muf.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "sterr.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "ctnow.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "ctforeign.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "spotpub.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "ajustes.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "quickst.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "viewmenu.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "ctricks.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "rtty.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "legal.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "swx.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "stmore.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "iss.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "tlhelp.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "map50.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "mapfs.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "solsum.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "ezviz.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "mapfast.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "modescope.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "calib.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "patant.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "antmix.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "verif.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "sync.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "libro.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "hlp.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "bopen.js"), encoding="utf-8").read() + "\n" + open(os.path.join(W, "kiosk.js"), encoding="utf-8").read()
# 2.18.8: el temario y el examen (unos 400 kB) van en un archivo aparte que se carga al abrir Aprende o en un rato libre: la plataforma abre antes
exam_js = "/*EXLAZY*/\n" + "\n".join(open(os.path.join(W, n), encoding="utf-8").read() for n in ['examen_q.js', 'examen_q2.js', 'examen_q3.js', 'examen_q4.js', 'examen_ap.js', 'examen_ap2.js', 'examen_man1.js', 'examen_man2.js', 'examen_man3.js', 'examen_man4.js', 'examen_man5.js', 'examen.js'])
i = s.rfind("</script>") + len("</script>")
s = s[:i] + "\n<script>\n" + common_js + "\n</script>\n<script>" + exam_js + "\n</script>\n" + s[i:]
# datos más recientes
seed = os.path.join(SP, "live_seed.json")
if os.path.exists(seed):
    j = open(seed, encoding="utf-8").read(); json.loads(j)
    a = s.find('<script id="live" type="application/json">') + len('<script id="live" type="application/json">')
    b = s.find("</script>", a); s = s[:a] + j.replace("</", "<\\/") + s[b:]
ART_JS = """<script>
/* En el Artifact no se lanza ninguna actualización: así no se gasta nada de la cuenta de Claude. */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#updbtn,#updcl");if(!b||!(window.claude&&window.claude.use))return;
 e.preventDefault();e.stopImmediatePropagation();var st=document.getElementById("updst");if(st){st.hidden=false;st.className="note updst-err";
 st.textContent="Esta copia ya no se actualiza para no gastar nada de la cuenta de Claude. Los datos al momento están en la versión web (archivo HTML): pulsa Actualizar allí."}},true);
</script>
"""
s = s.replace('(window.ACRACB_goals?ACRACB_goals():"")', '(window.ACRACB_logview?ACRACB_logview():"")+(window.ACRACB_goals?ACRACB_goals():"")', 1)
assert "ACRACB_logview()" in s

# ---------------- versión web autónoma ----------------
import datetime as _dt
VER = open(os.path.join(W, "VERSION")).read().strip() + " · " + (_dt.datetime.now(_dt.timezone.utc) + _dt.timedelta(hours=1)).strftime("%d/%m/%Y")
w = s.replace("Se revisan solo cuando pulsas Actualizar.", "Se revisan en cada actualización. Solo te avisan las del modo y las bandas que elijas abajo.").replace("Se revisan solo cuando se pulsa Actualizar.", "Se revisan en cada actualización. Solo te avisan las del modo y las bandas que elijas abajo.")
w = w.replace("DXpediciones activas y entidades raras de tu modo que aparecen en el clúster. Se revisan en cada actualización. Solo te avisan las del modo y las bandas que elijas abajo.", "Lo que falta en tu log, DXpediciones y DX curioso o lejano que puedes trabajar ahora. Se revisan en cada actualización.")
# 2.11.61: fuera la frase de presentación de Avisos: ya lo dice la línea de arriba de las tarjetas
w = re.sub(r'<p class="note">DXpediciones activas y entidades raras de tu modo que aparecen en el clúster\. Se revisan solo cuando (?:pulsas|se pulsa) Actualizar\.</p>', '', w)
w = w.replace('<p class="note">Lo que falta en tu log, DXpediciones y DX curioso o lejano que puedes trabajar ahora. Se revisan en cada actualización.</p>', '')
import hubbuild
HUBS_JSON = os.path.join(SP, "ext", "hubs.json")
if os.path.exists(HUBS_JSON):
    w = hubbuild.apply(w, HUBS_JSON)
w = w.replace('<b class="fver">Versión</b>', '<b class="fver">Versión ' + VER + '</b>', 1)
assert '<b class="fver">Versión ' + VER in w
w = w.replace("Prohibida su copia, reproducción o adaptación sin permiso escrito del club.", "Prohibida su copia, reproducción o adaptación sin permiso escrito del club. Versión " + VER + ".", 1)
# 2.5.0: nota de privacidad en el pie
assert 'Fuentes y agradecimientos</button></p>' in w
# 2.10.43: la nota corta de privacidad se quita: la completa está ahora en el aviso legal, justo encima
# 2.5.3: explicación del equilibrio VOACAP + clústeres en Método
_mt = '<details class="mdet"><summary>VOACAP real</summary>'
assert _mt in w
w = w.replace(_mt, '<details class="mdet"><summary>Equilibrio con los clústeres</summary><p>Cada fiabilidad de la hora actual se equilibra con lo que dicen los clústeres en ese momento. Cuentan los spots de los últimos 45 minutos en esa banda hacia esa zona, según lo que se parece el trayecto del que los oye al tuyo: misma zona de rebote en la ionosfera y distancia parecida. Pesan más si son recientes, traen buena señal y son del mismo modo que el tuyo: un spot de FT8 prueba menos para la SSB, porque pasa con mucha menos señal. Con el camino confirmado, la cifra se acerca a lo que permite la señal, del 35 al 85 %. Una hora antes o después cuenta la mitad y a partir de dos horas manda solo la previsión. Si a ti te han oído cerca de esa estación, sube aún más. Todas las cifras de la plataforma usan esta misma medida, salvo la capa «Predicción VOACAP» del mapa, que enseña la previsión de VOACAP sola. Sin spots parecidos manda VOACAP, salvo un caso: si desde tu zona se está oyendo mucho DX en esa banda y nadie oye nada de una zona donde normalmente hay actividad, la cifra baja con prudencia, como mucho a la mitad, porque esa dirección probablemente está cerrada.</p></details>\n        ' + _mt, 1)
# 2.5.9: «Todos los modos» junto al modo de la estación (el modo elegido sigue siendo la base de la previsión)
_i = w.index('<select id="modesel"'); _j = w.index('</select></span>', _i) + len('</select>')
# 2.10.20: «Todos los modos» pasa a ser una opción más de la lista de modos (antes era una casilla al lado)
_k = w.rindex('</select>', _i, _j)
w = w[:_k] + '<optgroup label="Ver todo"><option value="all">Todos los modos</option></optgroup>' + w[_k:]
def assemble(w, upd, LANG, TITLE):
    global man
    NM = os.path.join(SP, "pub", "node_modules")
    for src, path in (("https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js", "d3/dist/d3.min.js"),
                      ("https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js", "topojson-client/dist/topojson-client.min.js"),
                      ("https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js", "fflate/umd/index.js")):
        tag = '<script src="%s"></script>' % src
        assert tag in w, src
        w = w.replace(tag, "<script>/* biblioteca incluida para funcionar sin conexión */\n" + open(os.path.join(NM, path), encoding="utf-8").read().replace("</script", "<\\/script") + "\n</script>", 1)
    i = w.rfind("</script>") + len("</script>")
    w = w[:i] + "\n<script>\n" + upd + "\n</script>\n" + w[i:]
    # VOACAP de los 12 meses dentro del archivo
    # 2.13.32: los 12 meses antiguos (fuente/voa, 16 MB) ya no se usan: la previsión sale de las zonas de Cloudflare
    w = w.replace('MLOAD[m]=fetch(`voa/m${String(m).padStart(2,"0")}.json`).then(r=>r.ok?r.json():null)',
                  'MLOAD[m]=(document.getElementById("voa-m"+String(m).padStart(2,"0"))?Promise.resolve(JSON.parse(document.getElementById("voa-m"+String(m).padStart(2,"0")).textContent)):fetch(`voa/m${String(m).padStart(2,"0")}.json`).then(r=>r.ok?r.json():null))', 1)
    assert 'document.getElementById("voa-m"' in w
    # manifiesto para Android/escritorio (iPhone/iPad usan apple-touch-icon)
    man = {"name": "ACRACB - DX EA5RKB", "short_name": "ACRACB DX", "display": "standalone", "background_color": "#0a0e13", "theme_color": "#0a0e13",
           "start_url": ".", "icons": [{"src": "data:image/png;base64," + png(192), "sizes": "192x192", "type": "image/png"},
                                       {"src": "data:image/png;base64," + png(512), "sizes": "512x512", "type": "image/png", "purpose": "any"}, {"src": "data:image/png;base64," + pngm(512), "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
    w = w.replace(head_meta, head_meta + '<link rel="manifest" href="data:application/manifest+json;base64,%s">\n<link rel="icon" type="image/png" sizes="192x192" href="data:image/png;base64,%s">\n'
                  % (base64.b64encode(json.dumps(man).encode()).decode(), png(192)), 1)
    doc = ('<!doctype html>\n<html lang="' + LANG + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
           '<style>html,body{margin:0;padding:0;background:#0a0e13}body{padding-top:env(safe-area-inset-top,0px);padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html.pwa body{padding-top:calc(env(safe-area-inset-top,0px) + 22px)}html.pwa body::before{height:calc(env(safe-area-inset-top,0px) + 8px)!important}html[data-theme=light],html[data-theme=light] body{background:#f3f5f8}html.boot body{visibility:hidden;animation:acbshow 0s 2s forwards}@keyframes acbshow{to{visibility:visible}}</style>\n'
           '<script>try{document.documentElement.setAttribute("data-theme",(function(){var d=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";try{localStorage.removeItem("acracb_theme_manual");var m=JSON.parse(localStorage.getItem("acracb_thman")||"null");if(m&&m.dev===d&&(m.t==="light"||m.t==="dark"))return m.t;if(m)localStorage.removeItem("acracb_thman")}catch(e){}return d})())}catch(e){}try{if(navigator.standalone||matchMedia("(display-mode: standalone)").matches)document.documentElement.classList.add("pwa")}catch(e){}try{var hc=document.documentElement.classList;hc.add("boot");(function(){var dn=0;function fin(){if(dn)return;dn=1;hc.remove("boot")}document.addEventListener("DOMContentLoaded",fin);setTimeout(fin,1200)})();var vv=localStorage.getItem("acracb_view"),vl=localStorage.getItem("acracb_list");if(vv==null||vv==="compact")hc.add("vc");if(vl==null||vl==="1")hc.add("vl");if(localStorage.getItem("acracb_red")==="1")hc.add("redn");var hk=localStorage.getItem("acracb_hc");if(hk==="1"||(hk!=="0"&&matchMedia("(prefers-contrast: more)").matches))hc.add("hicon")}catch(e){}try{var w=innerWidth,u=+localStorage.getItem("acracb_zoom")||1,z=Math.round((w>2100?Math.max(1,Math.min(w/1920,innerHeight/900)):1)*u*100)/100;if(z>1){document.documentElement.classList.add("bigz");document.documentElement.style.zoom=z}}catch(e){}</script>\n</head>\n<body>\n')
    heads = []
    heads.append('<title>%s</title>' % TITLE); w = w.replace('<title>%s</title>' % TITLE, '', 1)
    for pat in (r'<link rel="apple-touch-icon"[^>]*>', r'<link rel="icon"[^>]*>', r'<link rel="manifest"[^>]*>', r'<meta name="(?:apple-mobile-web-app-capable|mobile-web-app-capable|apple-mobile-web-app-status-bar-style|apple-mobile-web-app-title|application-name|theme-color)"[^>]*>'):
        for m in list(re.finditer(pat, w)):
            heads.append(m.group(0))
        w = re.sub(pat, "", w)
    doc = doc.replace("</head>", "\n".join(dict.fromkeys(heads)) + "\n</head>")
    w = doc + w + "\n</body>\n</html>\n"

    return w

# 2.11.16: «Cómo se calcula» ordenado en dos grupos con título (la previsión y lo que se mide hoy); antes era una lista
#   suelta con un párrafo en medio y «Clúster» descolgado al final
def _met(w):
    i = w.index('<div class="note mlist2">') + len('<div class="note mlist2">'); j = w.index('</div>\n      <p class="note" id="src">', i)
    b = w[i:j]
    D = {}
    for m in re.finditer(r'<details class="mdet"><summary>(.*?)</summary>.*?</details>(?=\s*(?:<details class="mdet">|<p>VOACAP da|$))', b, re.S):
        D[m.group(1)] = m.group(0)
    intro = re.search(r'<p>VOACAP da .*?</p>', b, re.S).group(0)
    A = ["VOACAP real", "Modos y bandas", "Antenas", "Física de antenas cotejada", "Saltos", "Fiabilidad", "Modelos físicos que se suman a VOACAP"]
    B = ["Clúster", "Equilibrio con los clústeres", "Ionosonda", "Cotejo de fuentes", "Tu calibración"]
    rest = [k for k in D if k not in A + B]
    assert all(k in D for k in A + B), [k for k in A + B if k not in D]
    out = '\n        <h3 class="mgh">La previsión</h3>\n        <p class="mgi">Lo que calcula VOACAP para tu estación y cómo se ajusta a tu antena, tu modo y el Sol de hoy.</p>' + "".join("\n        " + D[k] for k in A + rest)
    out += '\n        <h3 class="mgh">Lo que se mide hoy</h3>\n        ' + intro.replace("<p>", '<p class="mgi">', 1) + "".join("\n        " + D[k] for k in B) + "\n      "
    return w[:i] + out + w[j:]
w = _met(w)
upd = open(os.path.join(W, "updater.js"), encoding="utf-8").read()
w_es = assemble(w, upd, "es", "ACRACB - DX EA5RKB")
w_es = w_es.replace('<head>\n<meta charset="utf-8">', '<head>\n<meta charset="utf-8">\n<script>try{if(localStorage.getItem("acracb_lang")==="en"&&!/[?&]es\\b/.test(location.search))location.replace("en.html"+location.hash)}catch(e){}</script>', 1)
assert 'location.replace("en.html"' in w_es
# 2.8.27: cada idioma con su forma de escribir los decimales (coma en español, punto en inglés), salvo las
# frecuencias, que van siempre con punto en los dos (74.4 Hz, 2.5 kHz, 7.0475 MHz)
def es_dec(c):
    return re.sub(r'(?<![\d.,])(\d+),(\d+)(?=\s?(?:GHz|MHz|kHz|Hz)\b)', r'\1.\2', c)
w_es = es_dec(w_es)
sys.path.insert(0, os.path.join(SP, "i18n"))
import apply as I18N
w_en_src, n1 = I18N.translate(w.replace(hubbuild.P_ES, hubbuild.P_EN))
upd_en, n2 = I18N.translate(upd)
def en_fix(c):
    c = c.replace('"es-ES"', '"en-US"').replace('Intl.DisplayNames(["es"]', 'Intl.DisplayNames(["en"]').replace(',"es")', ',"en")')
    c = c.replace('.replace(".",",")', '')
    c = c.replace('["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"]', '["January","February","March","April","May","June","July","August","September","October","November","December"]')
    c = c.replace('["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"]', '["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]')
    c = c.replace('["domingo","lunes","martes","Wednesday","jueves","viernes","Saturday"]', '["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]')
    c = c.replace('"acracb_live_v2"', '"acracb_live_v2_en"')
    for pat, rep in json.load(open(os.path.join(SP, "i18n", "en_re.json"), encoding="utf-8")):
        c = re.sub(pat, rep, c)
    return c
def en_data(c):
    """Nombres en inglés dentro de los datos: destinos VOACAP, etiquetas del mapa y entidades."""
    import gzip
    def block(idn):
        m = re.search(r'(<script id="%s" type="application/json">)(.*?)(</script>)' % idn, c, re.S)
        return m
    dm = block("dxccdata"); D = json.loads(gzip.decompress(base64.b64decode(json.loads(dm.group(2))["z"])))
    byd = {k: v[1] for k, v in D["d"].items()}; bycc = {}
    for k, v in D["d"].items():
        if v[0] and v[0] not in bycc: bycc[v[0]] = v[1]
    REG = {"Canadá este (VE1-3)":"Eastern Canada (VE1-3)","Canadá oeste (VE7)":"Western Canada (VE7)","Rusia asiática centro (UA9)":"Central Asiatic Russia (UA9)","Rusia asiática este (UA0)":"Eastern Asiatic Russia (UA0)",
      "Brasil sureste (PY)":"Southeastern Brazil (PY)","Brasil nordeste (PY7)":"Northeastern Brazil (PY7)","Australia oeste (VK6)":"Western Australia (VK6)","Australia norte (VK8)":"Northern Australia (VK8)","Australia este (VK2-4)":"Eastern Australia (VK2-4)",
      "EE. UU. noreste (W1/W2)":"Northeastern USA (W1/W2)","EE. UU. sureste (W4)":"Southeastern USA (W4)","EE. UU. centro (W9/W0)":"Central USA (W9/W0)","EE. UU. sur (W5)":"Southern USA (W5)","EE. UU. oeste (W6/W7)":"Western USA (W6/W7)"}
    vm = block("voa"); V = json.loads(vm.group(2))
    for m in V["meta"]:
        if m[1] in REG: m[1] = REG[m[1]]; continue
        p = re.search(r"\(([^)]*)\)\s*$", m[1]); n = byd.get(str(m[2]))
        if n: m[1] = n + (" (%s)" % p.group(1) if p else "")
    c = c[:vm.start(2)] + json.dumps(V, ensure_ascii=False, separators=(",", ":")) + c[vm.end(2):]
    gm = block("geolbl"); G = json.loads(gm.group(2))
    for r in G.get("c", []):
        if r[4] in bycc: r[0] = bycc[r[4]]
    for r in G.get("e", []):
        dx = D["p"].get(r[0].split("/")[0]) if isinstance(D.get("p"), dict) else None
        if dx is not None and str(dx) in byd: r[1] = byd[str(dx)]
    c = c[:gm.start(2)] + json.dumps(G, ensure_ascii=False, separators=(",", ":")) + c[gm.end(2):]
    return c
w_en_src = en_data(en_fix(w_en_src)).replace("<script>\n/* ---- ACRACB: tema", '<script>window.ACRACB_LANG="en"</script>\n<script>\n/* ---- ACRACB: tema', 1)
assert 'window.ACRACB_LANG="en"' in w_en_src
w_en = assemble(w_en_src, en_fix(upd_en), "en", "ACRACB - DX EA5RKB")

def webify(c, lang):
    """Web: bibliotecas, iconos y manifiesto como archivos aparte (el navegador los guarda y no se vuelven a descargar)."""
    import hashlib
    OUT = os.path.join(W, "out"); os.makedirs(os.path.join(OUT, "lib"), exist_ok=True)
    NM = os.path.join(SP, "pub", "node_modules")
    for name, path in (("d3-7.8.5.min.js", "d3/dist/d3.min.js"), ("topojson-client-3.1.0.min.js", "topojson-client/dist/topojson-client.min.js"), ("fflate-0.8.2.js", "fflate/umd/index.js")):
        src = open(os.path.join(NM, path), encoding="utf-8").read()
        inl = "<script>/* biblioteca incluida para funcionar sin conexión */\n" + src.replace("</script", "<\\/script") + "\n</script>"
        assert c.count(inl) == 1, name
        if name.startswith("d3-"):
            # 2.8.31: solo las partes de D3 que usa la plataforma (geo, selección, zoom y transiciones), hechas con
            # esbuild desde web/d3entry.mjs: 280 kB -> 83 kB (92 -> 29 kB comprimidos). Mismo D3 7.8.5, misma API.
            src = open(os.path.join(SP, "ext", "d3-acracb.min.js"), encoding="utf-8").read()
            name = "d3c-%s.js" % hashlib.sha256(src.encode("utf-8")).hexdigest()[:10]
        # 2.10.43: cada biblioteca lleva su aviso de licencia (ISC/MIT exigen conservarlo en las copias)
        _lic = {"d3c": "D3.js · Copyright 2010-2023 Mike Bostock · ISC License", "topojson-client": "TopoJSON client 3.1.0 · Copyright 2012-2019 Michael Bostock · ISC License", "fflate": "fflate 0.8.2 · Copyright 2023 Arjun Barrett · MIT License"}
        _k = next((k for k in _lic if name.startswith(k)), None)
        if _k and not src.startswith("/*!"):
            src = "/*! %s · texto completo en licencias/ */\n" % _lic[_k] + src
            if name.startswith("d3c-"):
                name = "d3c-%s.js" % hashlib.sha256(src.encode("utf-8")).hexdigest()[:10]
        c = c.replace(inl, '<script src="lib/%s"></script>' % name)
        open(os.path.join(OUT, "lib", name), "w", encoding="utf-8").write(src)
    def pngf(sz):
        p = "icon-%d.png" % sz; open(os.path.join(OUT, p), "wb").write(base64.b64decode(png(sz))); return p
    def pngmf(sz):
        p = "icon-%d-maskable.png" % sz; open(os.path.join(OUT, p), "wb").write(base64.b64decode(pngm(sz))); return p
    c = re.sub(r'(<link rel="apple-touch-icon" sizes="180x180" href=")data:image/png;base64,[^"]+', lambda m: m.group(1) + pngf(180), c, count=1)
    c = re.sub(r'(<link rel="icon" type="image/png" sizes="192x192" href=")data:image/png;base64,[^"]+', lambda m: m.group(1) + pngf(192), c, count=1)
    c = re.sub(r'(<link rel="icon" type="image/png" href=")data:image/png;base64,[^"]+', lambda m: m.group(1) + "icon-192.png", c)
    mf = dict(man); mf["icons"] = [{"src": pngf(192), "sizes": "192x192", "type": "image/png"}, {"src": pngf(512), "sizes": "512x512", "type": "image/png", "purpose": "any"}, {"src": pngmf(512), "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]
    mfn = "manifest.webmanifest" if lang == "es" else "manifest-en.webmanifest"
    if lang == "en": mf["name"] = "ACRACB - DX EA5RKB"; mf["start_url"] = "en.html"
    mf["lang"] = lang
    open(os.path.join(OUT, mfn), "w", encoding="utf-8").write(json.dumps(mf, ensure_ascii=False))
    c = re.sub(r'<link rel="manifest" href="data:[^"]+">', '<link rel="manifest" href="%s">' % mfn, c, count=1)
    # la fuente no bloquea el primer dibujo de la página (con 3G se ve antes el texto con la fuente del sistema)
    # 2.5.4: las tipografías se sirven desde la propia web (sin pedir nada a Google: más rápido, sin conexión y sin rastro)
    UR = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
    FF = [('Saira Condensed', 'saira-condensed', (500, 600, 700)), ('IBM Plex Sans', 'ibm-plex-sans', (400, 500, 600)), ('IBM Plex Mono', 'ibm-plex-mono', (400, 500, 600))]
    faces = "".join("@font-face{font-family:'%s';font-style:normal;font-weight:%d;font-display:swap;src:url(fonts/%s-latin-%d-normal.woff2) format('woff2');unicode-range:%s}" % (fam, wt, fn, wt, UR) for fam, fn, ws in FF for wt in ws)
    pre = '<link rel="preload" href="fonts/ibm-plex-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fonts/ibm-plex-mono-latin-500-normal.woff2" as="font" type="font/woff2" crossorigin>'
    c, k = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^"]+">', lambda m: pre + "<style>" + faces + "</style>", c)
    assert k == 1, k
    import shutil as _sh
    # 2.10.43: textos completos de las licencias de terceros (licencias/) y la de las letras junto a ellas
    _ld = os.path.join(SP, "ext", "licencias"); _lo = os.path.join(W, "out", "licencias"); os.makedirs(_lo, exist_ok=True)
    import subprocess as _sp0; _sp0.run(["python3", os.path.join(_ld, "gen.py")], check=True)
    for _f in os.listdir(_ld):
        if _f.endswith((".txt", ".html")): _sh.copy(os.path.join(_ld, _f), _lo)
    os.makedirs(os.path.join(W, "out", "fonts"), exist_ok=True)
    for fam, fn, ws in FF:
        for wt in ws:
            _sh.copy(os.path.join(SP, "ext", "fonts", "%s-latin-%d-normal.woff2" % (fn, wt)), os.path.join(W, "out", "fonts"))
    assert "data:image/png;base64" not in c[:c.index("</head>")], "icono incrustado"
    # 2.1.1: el código y los datos grandes que no cambian van en archivos aparte con su huella en el nombre.
    # La página (que se pide siempre a la red) pasa de ~345 kB a ~70 kB comprimidos; lo demás queda guardado en el dispositivo.
    def ext(body, stem):
        h = hashlib.sha256(body.encode("utf-8")).hexdigest()[:10]; fn = "lib/%s-%s.js" % (stem, h)
        open(os.path.join(OUT, fn), "w", encoding="utf-8").write(body); return fn
    satsrc = open(os.path.join(NM, "satellite.js/dist/satellite.min.js"), encoding="utf-8").read()
    satsrc = satsrc if satsrc.startswith("/*!") else "/*! satellite.js 5.0.0 · Copyright (C) 2013 Shashwat Kandadai y colaboradores · MIT License · texto completo en licencias/ */\n" + satsrc
    open(os.path.join(OUT, "lib", "satellite-5.0.0.min.js"), "w", encoding="utf-8").write(satsrc)
    k0 = c.index('<script src="lib/d3c-')
    c = c[:k0] + '<script src="lib/satellite-5.0.0.min.js"></script>' + c[k0:]
    # 2.3.4: mapa detallado (1:50 millones) para cuando se amplía; se descarga solo al pasar de 2 aumentos
    w50 = json.dumps(json.load(open(os.path.join(SP, "ext", "countries-50m.json"))), separators=(",", ":"))
    w50fn = ext("window.ACRACB_W50=%s;\n" % w50, "world50")
    # 2.8.31: la hoja de estilos grande sale a un archivo con huella, minimizada (sin reordenar reglas). La página que se
    # pide en cada visita adelgaza y la hoja queda guardada en el dispositivo como el resto de lib/.
    import subprocess
    big = max(re.finditer(r'<style>(.*?)</style>', c, re.S), key=lambda m: len(m.group(1)))
    if len(big.group(1)) > 20000:
        css = subprocess.run(["node", os.path.join(W, "cssmin.js")], input=big.group(1), capture_output=True, text=True,
                             env=dict(os.environ, CSSO=os.environ.get("CSSO") or os.path.join(W, "..", "pub", "node_modules", "csso")), check=True).stdout
        assert len(css) > 20000, "hoja minimizada vacía"
        h = hashlib.sha256(css.encode("utf-8")).hexdigest()[:10]; cfn = "lib/app-%s.css" % h
        if os.environ.get('CSSEXT'): open(os.path.join(OUT, cfn), "w", encoding="utf-8").write(css)  # 2.11.21: la hoja va dentro de la página; solo se escribe aparte si se pide
        c = c[:big.start()] + ('<style>%s</style>' % css if not os.environ.get('CSSEXT') else '<link rel="stylesheet" href="%s">' % cfn) + c[big.end():]
    for did in ("world", "dxccdata", "geolbl", "voa", "cycdata"):
        m = re.search(r'<script id="%s" type="application/json">(.*?)</script>' % did, c, re.S)
        assert m, did
        txt = m.group(1).replace("<\\/", "</")
        fn = ext('(function(){var e=document.getElementById("%s");if(e)e.textContent=%s})();\n' % (did, json.dumps(txt, ensure_ascii=False)) + ('window.ACRACB_W50URL="%s";\n' % w50fn if did == "world" else ""), did + ('-' + lang if did in ('geolbl', 'voa', 'cycdata') else ''))
        c = c[:m.start()] + '<script id="%s" type="application/json"></script><script src="%s"></script>' % (did, fn) + c[m.end():]
    out = []; last = 0; napp = 0
    for m in re.finditer(r'<script>(.*?)</script>', c, re.S):
        if len(m.group(1)) < 8000: continue
        if m.group(1).startswith("/*EXLAZY*/"):
            out.append(c[last:m.start()]); out.append('<script>window.ACRACB_EXURL="%s"</script>' % ext(m.group(1), "exam-" + lang)); last = m.end(); continue
        if "ACRACB_HUBLIST" in m.group(1)[:40]: stem = "hubs-" + lang
        else: napp += 1; stem = "app%d-%s" % (napp, lang)
        out.append(c[last:m.start()]); out.append('<script src="%s"></script>' % ext(m.group(1), stem)); last = m.end()
    out.append(c[last:]); c = "".join(out)
    # 2.1.2: política de seguridad de contenidos (CSP). Solo se ejecuta el código propio de la web (archivos de lib/ y los
    # pequeños bloques de la cabecera, identificados por su huella). Un texto malicioso que llegara de un clúster no podría ejecutarse.
    # 2.5.4: ya no hay hoja de Google Fonts que activar
    assert not re.search(r'\son[a-z]+="', c[:c.index("<body")] if "<body" in c else c[:5000]), "manejador en línea en la cabecera"
    hs = []
    for m in re.finditer(r'<script>(.*?)</script>', c, re.S):
        hs.append("'sha256-%s'" % base64.b64encode(hashlib.sha256(m.group(1).encode("utf-8")).digest()).decode())
    csp = ("default-src 'self'; script-src 'self' %s; style-src 'self' 'unsafe-inline'; media-src 'self' data:; "
           "font-src 'self' data:; img-src 'self' data: blob: https://sdo.gsfc.nasa.gov https://soho.nascom.nasa.gov https://cdn.star.nesdis.noaa.gov https://jsoc1.stanford.edu; connect-src 'self' https:; "
           "worker-src 'self'; manifest-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'") % " ".join(dict.fromkeys(hs))
    c = c.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="%s">\n<meta name="referrer" content="strict-origin-when-cross-origin">' % csp, 1)
    assert "Content-Security-Policy" in c
    # con CSP el navegador deja de adelantar las descargas: se le indican todos los archivos de código desde la cabecera
    pre = "".join('<link rel="preload" href="%s" as="script">' % x for x in dict.fromkeys(re.findall(r'<script src="(lib/[^"]+)"></script>', c)))
    c = c.replace("</head>", pre + "\n</head>", 1)
    return c
import glob as _g
for _f in _g.glob(os.path.join(W, "out", "lib", "*-" + "[0-9a-f]" * 10 + ".js")): os.remove(_f)
# 2.8.23: las frecuencias de los planes de banda se escribían «14.300 kHz»; en inglés eso es 14,3 kHz y el resto de la web
# (clúster, mapa, tarjetas) usa MHz con tres decimales y punto. Se unifican en MHz en los dos idiomas.
_FQ = re.compile(r'\b(\d{1,3}\.\d{3}(?:\s?[\u2013-]\s?\d{1,3}\.\d{3})?)(\s?)kHz')
w_es = _FQ.sub(r'\1\2MHz', w_es); w_en = _FQ.sub(r'\1\2MHz', w_en)
# 2.9.0: en inglés de EE. UU. el porcentaje va pegado al número (24%); en español, con espacio (24 %)
w_en = re.sub(r'(\}|\d) %(?![\w(])', r'\1%', w_en)
w_en = w_en.replace('<optgroup label="Ver todo">', '<optgroup label="Show all">')
w_en = w_en.replace('<meta name="copyright" content="© 2026 ACRACB. Idea original, diseño y realización: Alfredo, EA5JNF. Todos los derechos reservados.">', '<meta name="copyright" content="© 2026 ACRACB. Original idea, design and development: Alfredo, EA5JNF. All rights reserved.">')
# 2.10.2: comillas al estilo de EE. UU. en la versión inglesa
w_en = w_en.replace('«', '“').replace('»', '”')
w_en = w_en.replace('ionosfera sobre tu QTH con el modelo <b>GloTEC</b> (TEC, foF2 y altura de la capa F2)', 'ionosphere over your QTH from the <b>GloTEC</b> model (TEC, foF2 and F2-layer height)')
w_en = re.sub(r'<b class="fver">Versión ([^<·]+) · (\d\d)/(\d\d)/(\d{4})', lambda m: '<b class="fver">Version %s · %s %d, %s' % (m.group(1).strip(), ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][int(m.group(3))-1], int(m.group(2)), m.group(4)), w_en)
assert '<b class="fver">Version ' in w_en
w_es = webify(w_es, "es"); w_en = webify(w_en, "en")
import shutil; shutil.copy(os.path.join(W, "sw.js"), os.path.join(W, "out", "sw.js"))
# 2.11.141: versión publicada, para que la plataforma abierta se ponga al día sola
open(os.path.join(W, "out", "version.json"), "w").write(json.dumps({"v": open(os.path.join(W, "VERSION")).read().strip()}))
# 2.11.139: el descompresor LZMA de las zonas VOACAP también como trabajador aparte (lib/lzw.js): descomprime sin bloquear la pantalla
def _lzw():
    h = open(os.path.join(W, "hubs.js"), encoding="utf-8").read(); a = h.index("function unlzma(src,maxOut)"); j = h.index("{", a); d = 0
    while True:
        ch = h[j]
        if ch == "{": d += 1
        elif ch == "}":
            d -= 1
            if d == 0: break
        j += 1
    src = h[a:j + 1]
    os.makedirs(os.path.join(W, "out", "lib"), exist_ok=True)
    open(os.path.join(W, "out", "lib", "lzw.js"), "w", encoding="utf-8").write(src + '\nonmessage=function(e){var d=e.data;try{var o=unlzma(d.b,d.m);postMessage({id:d.id,o:o},[o.buffer])}catch(x){postMessage({id:d.id,e:String(x&&x.message||x)})}};\n')
_lzw()
print("traducciones", n1, n2)
os.makedirs(os.path.join(W, "out"), exist_ok=True)
open(os.path.join(W, "out", "index.html"), "w", encoding="utf-8").write(w_es)
open(os.path.join(W, "out", "en.html"), "w", encoding="utf-8").write(w_en)
import subprocess as _sp
if not os.environ.get("NOMIN"): _sp.run(["node", os.path.join(W, "minify.js"), os.path.join(W, "out", "lib")], check=True)
# 2.11.170: compatibilidad con navegadores antiguos o distintos (ver compat.js)
if not os.environ.get("NOCOMPAT"): _sp.run(["node", os.path.join(W, "compat.js"), os.path.join(W, "out")], check=True)
print("web", len(w_es), "en", len(w_en))
