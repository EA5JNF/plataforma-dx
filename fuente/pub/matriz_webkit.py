#!/usr/bin/env python3
# Matriz de pruebas visuales (2.11.313), motor de Safari (WebKit): iPhone, iPad y Safari de Mac usan este motor.
# Usa el WebKit del sistema (paquete webkit2gtk-driver, programa WebKitWebDriver) con Selenium y la pantalla virtual xvfb:
#   xvfb-run -a python3 matriz_webkit.py rapida|completa
# Ejecuta la misma revisión que matriz.js (revision_pagina.js) en todas las páginas y pestañas.
# Si no hay WebKit en el equipo, avisa y sale sin error (no impide publicar desde un equipo sin él).
# Limitación: la ventana de WebKitGTK no baja de unos 447 px de ancho, así que el «iPhone» es uno grande (Pro Max, 430–440 px).
import sys, os, time, json, shutil
from pathlib import Path
modo = sys.argv[1] if len(sys.argv) > 1 else "rapida"
if not shutil.which("WebKitWebDriver"):
    print("WebKit no está instalado en este equipo: se omite la prueba con el motor de Safari."); sys.exit(0)
try:
    from selenium import webdriver
    from selenium.webdriver.webkitgtk.options import Options
except Exception:
    print("Falta selenium (pip install selenium): se omite la prueba con el motor de Safari."); sys.exit(0)
BASE = os.environ.get("BASE", "http://localhost:8768").rstrip("/")  # ver matriz.js
REV = Path(__file__).with_name("revision_pagina.js").read_text(encoding="utf-8")
DEV = {"iphone": (440, 956), "ipad": (820, 1180), "ipadH": (1180, 820), "mac": (1440, 900)}
VAR = {"base": {}, "letra150": {"acracb_zoom": "1.5"}, "letra200": {"acracb_zoom": "2"},
       "oscuro": {"acracb_thman": None}, "contraste": {"acracb_hc": "1"}, "rojo": {"acracb_red": "1"},
       "completa": {"acracb_view": "full"}, "tarjetas": {"acracb_list": "0"}, "ingles": {"_lang": "en"}}
if modo == "completa":
    PLAN = [(d, v) for d in DEV for v in VAR]
else:
    PLAN = [("iphone", "base"), ("iphone", "letra150"), ("iphone", "oscuro"), ("iphone", "tarjetas"), ("ipad", "base"), ("ipad", "letra150"), ("mac", "base")]
if os.environ.get("SOLO"):
    f = os.environ["SOLO"].split(","); PLAN = [p for p in PLAN if p[0] in f or f"{p[0]}:{p[1]}" in f]
malos = 0; rep = []
for dev, var in PLAN:
    w, h = DEV[dev]; v = dict(VAR[var]); lang = v.pop("_lang", "index")
    d = webdriver.WebKitGTK(options=Options())
    try:
        d.set_script_timeout(400)  # la revisión recorre todas las páginas y pestañas: en pantallas grandes tarda más de 30 s
        d.set_window_size(w, h); d.get(f"{BASE}/{lang}.html"); time.sleep(1.5)
        # tema oscuro elegido a mano: se guarda junto al tema del sistema, como hace la plataforma
        js = "localStorage.clear();localStorage.setItem('acracb_tour','1');"
        for k, val in v.items():
            if k == "acracb_thman":
                js += "localStorage.setItem('acracb_thman',JSON.stringify({t:'dark',dev:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}));"
            else:
                js += f"localStorage.setItem({json.dumps(k)},{json.dumps(val)});"
        d.execute_script(js); d.refresh(); time.sleep(5)
        errs = d.execute_script("return (window.__errs||[]).slice(0,3)") or []
        r = d.execute_async_script("const done=arguments[arguments.length-1];(" + REV + ")().then(done,e=>done(['FALLO DE LA PRUEBA: '+e]))")
    except Exception as e:
        r = [f"FALLO DE LA PRUEBA: {str(e)[:160]}"]; errs = []
    finally:
        d.quit()
    # se acepta a propósito: el país en las filas del clúster del móvil va solo con la bandera (el nombre, escrito debajo)
    r = [x for x in (": ".join([x.split(": ",1)[0], " | ".join(i for i in x.split(": ",1)[1].split(" | ") if not i.startswith("CLIP SPAN.l-cty "))]) if ": " in x else x for x in r) if not x.endswith(": ")]
    ok = not r and not errs
    malos += 0 if ok else 1
    line = f"{'bien' if ok else 'MAL '} {dev} {w}×{h} · {var}" + ("".join("\n    " + x for x in r)) + (("\n    ERROR JS: " + " ; ".join(errs)) if errs else "")
    rep.append(line); print(line, flush=True)
fin = f"\nSafari/WebKit ({modo}): {len(PLAN) - malos} de {len(PLAN)} combinaciones sin problemas."
print(fin); Path(f"/tmp/matriz_webkit_{modo}.txt").write_text("\n".join(rep) + fin, encoding="utf-8")
sys.exit(1 if malos else 0)
