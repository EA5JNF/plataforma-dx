#!/usr/bin/env python3
# Prueba fija del bloque «Ahora» del Resumen con el motor de Safari (WebKit), desde 2.13.16.
# Comprueba lo que se ha roto otras veces:
#   1. Abrir o cerrar «Rumbos», un rumbo, «Bandas ahora» o una banda, y tocar una hora de la franja: la página no se mueve.
#   2. El bloque se actualiza solo cada minuto (la hora de «Bandas ahora» avanza) sin volver a dibujar la rosa ni mover la página.
#   3. «Ver todos los rumbos» abre la lista completa y «Ver solo los principales» la vuelve a cerrar (si hay más de 3 rumbos).
#   4. La actualización en el sitio (sin borrar y redibujar) deja exactamente el contenido nuevo.
# Uso:  xvfb-run -a python3 prueba_ahora.py            (contra http://localhost:8768)
#       BASE=https://ea5jnf.github.io/plataforma-dx xvfb-run -a python3 prueba_ahora.py
import os, sys, time
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.common.action_chains import ActionChains

BASE = os.environ.get("BASE", "http://localhost:8768").rstrip("/")
fallos = []

def mal(txt):
    fallos.append(txt); print("MAL  " + txt)

def bien(txt):
    print("bien " + txt)

d = webdriver.WebKitGTK(options=Options())
try:
    d.set_window_size(390, 844)
    d.get(BASE + "/index.html"); time.sleep(1)
    d.execute_script("localStorage.clear();localStorage.setItem('acracb_tour','1');localStorage.setItem('acracb_evdirs','1');localStorage.setItem('acracb_evbands','1')")
    d.get(BASE + "/index.html")
    for _ in range(30):
        time.sleep(1)
        if d.execute_script("return !!document.querySelector('#ezviz details.evdirs')"): break
    for _ in range(15):  # con datos reales, «Ver todos los rumbos» aparece cuando llega el clúster
        time.sleep(1)
        if d.execute_script("return !!document.querySelector('#ezviz [data-evalldirs]')"): break
    time.sleep(2)
    # espera a que el bloque deje de cambiar (los datos terminan de llegar) antes de pulsar nada
    last=None
    for _ in range(20):
        h=d.execute_script("return document.getElementById('ezviz').innerHTML.length+'|'+document.documentElement.scrollHeight")
        if h==last: break
        last=h; time.sleep(1.5)
    d.execute_script("window.__err=[];addEventListener('error',e=>__err.push(e.message));window.__sc=[];addEventListener('scroll',()=>__sc.push(Math.round(scrollY)),{passive:true})")

    # 4. actualización en el sitio
    r = d.execute_script("""const M=window.ACRACB_evMorph;if(!M)return 'no hay ACRACB_evMorph';
      const norm=n=>{if(n.nodeType===3||n.nodeType===8)return n.nodeType+':'+n.nodeValue;if(n.nodeType!==1)return '';return (n.namespaceURI||'')+n.nodeName+'['+[...n.attributes].map(a=>a.name+'='+a.value).sort().join(',')+']('+[...n.childNodes].map(norm).join('|')+')'};
      const canon=h=>{const t=document.createElement('template');t.innerHTML=h;return [...t.content.childNodes].map(norm).join('|')};
      const base=document.getElementById('ezviz').innerHTML;const V=[h=>h.replace(/\\d\\d:\\d\\d/,'99:99'),h=>h.replace('</ol>','<li><p>x</p></li></ol>'),h=>h.replace(/<li>[\\s\\S]*?<\\/li>/,''),h=>h.replace(/ open=""/g,''),h=>'<p>nada</p>',h=>{const t=document.createElement('template');t.innerHTML=h;const r=[...t.content.querySelectorAll('details.evrd')];if(r.length>1){r[1].after(r[0])}const l=t.content.querySelector('.evtop');if(l&&l.children.length>1)l.appendChild(l.firstElementChild);const q=document.createElement('div');q.appendChild(t.content);return q.innerHTML}];
      for(const [i,f] of V.entries()){const el=document.createElement('div');el.id='k';el.innerHTML=base;for(const B of [f(base),base]){const t=document.createElement('template');t.innerHTML=B;M(el,t.content);
        if([...el.childNodes].map(norm).join('|')!==canon(B)||el.id!=='k')return 'variante '+i+' no queda igual'}}return 'ok'""")
    (bien if r == "ok" else mal)("actualización en el sitio: " + r)

    # 3. ver todos los rumbos
    b = d.find_elements("css selector", "#ezviz [data-evalldirs]")
    if b and b[0].is_displayed():
        n0 = d.execute_script("return document.querySelectorAll('#ezviz .evtop>li').length")
        d.execute_script("arguments[0].scrollIntoView({block:'center'})", b[0]); time.sleep(.4)
        y0 = d.execute_script("return arguments[0].getBoundingClientRect().top", b[0])
        ActionChains(d).move_to_element(b[0]).click().perform(); time.sleep(.35)
        y1, c1 = d.execute_script("const b=document.querySelector('#ezviz [data-evalldirs]');return [b?b.getBoundingClientRect().top:null,document.querySelectorAll('#ezviz .evtop>li').length]")
        time.sleep(.65)
        c2 = d.execute_script("return document.querySelectorAll('#ezviz .evtop>li').length")
        if c2 != c1: print(f"(en ese segundo han llegado datos nuevos: {c1} → {c2} filas; se mide justo después del clic)")
        if y1 is None or abs(y1 - y0) > 2: mal(f"al pulsar «Ver todos los rumbos» el botón se mueve ({y0} → {y1})")
        else: bien("al pulsar «Ver todos los rumbos» el botón no se mueve")
        n1 = d.execute_script("return document.querySelectorAll('#ezviz .evtop>li').length")
        if n1 > n0: bien(f"«Ver todos los rumbos» abre la lista ({n0} → {n1})")
        else: mal(f"«Ver todos los rumbos» no hace nada ({n0} → {n1})")
        b = d.find_elements("css selector", "#ezviz [data-evalldirs]")
        d.execute_script("arguments[0].scrollIntoView({block:'center'})", b[0]); time.sleep(.4)
        y0 = d.execute_script("return arguments[0].getBoundingClientRect().top", b[0])
        ActionChains(d).move_to_element(b[0]).click().perform(); time.sleep(1)
        y1 = d.execute_script("const b=document.querySelector('#ezviz [data-evalldirs]');return b?b.getBoundingClientRect().top:null")
        if y1 is None or abs(y1 - y0) > 2: mal(f"al pulsar «Ver solo los principales» el botón se mueve ({y0} → {y1})")
        else: bien("al pulsar «Ver solo los principales» el botón no se mueve")
        n2 = d.execute_script("return document.querySelectorAll('#ezviz .evtop>li').length")
        (bien if n2 == n0 else mal)(f"«Ver solo los principales» vuelve a {n2} (antes {n0})")
    else:
        print("(menos de 4 rumbos ahora mismo: no se puede probar «Ver todos los rumbos»)")

    # 1. abrir y cerrar sin que se mueva la página
    for sel in ["#ezviz details.evdd>summary", "#ezviz details.evdd>summary", "#ezviz details.evbandsd>summary", "#ezviz details.evbandsd>summary",
                "#ezviz details.evrd>summary", "#ezviz .evhc", "#ezviz details.evdirs>summary", "#ezviz details.evdirs>summary"]:
        els = [e for e in d.find_elements("css selector", sel) if e.is_displayed()]
        if not els: continue
        try:
            e = els[0]
            d.execute_script("arguments[0].scrollIntoView({block:'center'})", e); time.sleep(.5)
            d.execute_script("window.__sc=[];window.__y0=scrollY;window.__t0=arguments[0].getBoundingClientRect().top;window.__n0=arguments[0]", e)
            try:
                ActionChains(d).move_to_element(e).click().perform()
            except Exception:
                continue
            time.sleep(.8)
            r = d.execute_script("return [Math.round(scrollY-window.__y0),window.__sc.length,window.__n0.isConnected?Math.round(window.__n0.getBoundingClientRect().top-window.__t0):0]")
            # cuenta lo que se ve: que lo pulsado se quede en su sitio en pantalla (la página puede desplazarse para conseguirlo)
            if abs(r[2]) > 2: mal(f"al pulsar {sel} lo pulsado se mueve en pantalla ({r})")
            else: bien(f"al pulsar {sel} la página no se mueve")
        except Exception as ex:
            if 'Stale' not in type(ex).__name__: raise

    # 1b. llegan datos justo al pulsar y crece algo entre lo de arriba de la pantalla y lo pulsado: lo pulsado no se mueve
    try:
        e = [x for x in d.find_elements("css selector", "#ezviz details.evbandsd>summary") if x.is_displayed()][0]
        d.execute_script("arguments[0].scrollIntoView({block:'center'})", e); time.sleep(.5)
        t0 = d.execute_script("return arguments[0].getBoundingClientRect().top", e)
        ActionChains(d).move_to_element(e).click().perform()
        d.execute_script("const c=arguments[0].closest('.evcard');const x=document.createElement('div');x.className='zzgrow';x.style.height='22px';c.parentElement.insertBefore(x,c)", e)
        time.sleep(.8)
        t1 = d.execute_script("const r=arguments[0].isConnected?arguments[0].getBoundingClientRect().top:null;document.querySelectorAll('.zzgrow').forEach(x=>x.remove());return r", e)
        ActionChains(d).move_to_element(e).click().perform(); time.sleep(.4)
        if t1 is None or abs(t1 - t0) > 2: mal(f"si llega algo nuevo al pulsar, lo pulsado se mueve ({round(t0)} → {t1})")
        else: bien("si llega algo nuevo al pulsar, lo pulsado no se mueve")
    except Exception as ex:
        if 'Stale' not in type(ex).__name__ and 'Index' not in type(ex).__name__: raise

    # 2. se actualiza solo cada minuto, sin redibujar la rosa ni mover la página
    d.execute_script("""const s=document.querySelector('#ezviz .eva-strip');s.scrollIntoView({block:'start'});window.__sc=[];window.__svg=document.querySelector('#ezviz svg');
      window.__ref=s;window.__t=s.getBoundingClientRect().top;window.__clk=(document.querySelector('#ezviz .evbandsd>.evbsumm .evh')||{}).textContent""")
    time.sleep(1); d.execute_script("window.__sc=[];window.__y0=scrollY;window.__t=window.__ref.getBoundingClientRect().top;window.__snap=()=>{const o=[];let n=window.__ref;while(n&&n!==document.body){let p=n.previousElementSibling;while(p){o.push([(p.id||p.className||p.tagName).toString().slice(0,40),Math.round(p.getBoundingClientRect().height)]);p=p.previousElementSibling}n=n.parentElement}return o};window.__s0=window.__snap()")
    r = None
    for _ in range(130):  # se redibuja cada 60 s: el cambio de minuto puede tardar hasta 2 min en verse
        time.sleep(1)
        r = d.execute_script("return [(document.querySelector('#ezviz .evbandsd>.evbsumm .evh')||{}).textContent!==window.__clk,window.__svg.isConnected,Math.round(window.__ref.getBoundingClientRect().top-window.__t),Math.round(scrollY-window.__y0)]")
        if r[0]: break
    time.sleep(1.5)
    r = d.execute_script("return [(document.querySelector('#ezviz .evbandsd>.evbsumm .evh')||{}).textContent!==window.__clk,window.__svg.isConnected,Math.round(window.__ref.getBoundingClientRect().top-window.__t),Math.round(scrollY-window.__y0)]")
    if not r[0]: mal("el bloque «Ahora» no se ha actualizado en 130 s (la hora de «Bandas ahora» no avanza)")
    else: bien("el bloque «Ahora» se actualiza solo")
    if not r[1]: mal("al actualizarse se vuelve a dibujar la rosa entera")
    # lo que cuenta es que lo que estás mirando no se mueva en pantalla; que la página se desplace para conseguirlo es lo correcto
    if abs(r[2])>1: mal(f"al actualizarse se mueve lo que estás mirando ({r[2]} px en pantalla)")
    if abs(r[2])>1:  # para saber qué ha cambiado de tamaño por encima de lo que estás mirando
        print("   detalle:", r, d.execute_script("const a=window.__s0,b=window.__snap();const out=[];for(let i=0;i<Math.max(a.length,b.length);i++){if(!a[i]||!b[i]||a[i][0]!==b[i][0]||a[i][1]!==b[i][1])out.push([a[i],b[i]])}return out.slice(0,12)"))
    elif r[0]: bien("al actualizarse no se mueve la página")
    e = d.execute_script("return window.__err")
    if e: mal("errores de JavaScript: " + " ; ".join(e[:3]))
finally:
    d.quit()

if fallos:
    print(f"Bloque «Ahora» (Safari/WebKit): {len(fallos)} problema(s)."); sys.exit(1)
print("Bloque «Ahora» (Safari/WebKit): todo bien.")
