#!/bin/bash
# Monta la plataforma desde esta carpeta y copia el resultado a la raíz del repositorio.
# Uso: cd fuente && ./publicar.sh   (luego revisa con git status, haz commit y push)
set -e
F=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$F")
[ -d "$F/pub/node_modules" ] || (cd "$F/pub" && npm install --no-audit --no-fund)
python3 -m pip show pillow >/dev/null 2>&1 || python3 -m pip install pillow
(cd "$F/web" && python3 build.py | tail -1)
for f in "$F"/web/out/lib/*.js; do node --check "$f" >/dev/null 2>&1 || { echo "ERROR de sintaxis en $f: no se publica"; exit 1; }; done
O="$F/web/out"
# 2.11.313: antes de publicar, la matriz rápida de pruebas visuales (motor de Chrome y, si están instalados, los de Safari/WebKit y Firefox, este desde 2.11.315):
# textos que se pisan, textos cortados con «…», cosas que se salen de la pantalla y errores de JavaScript, en móviles, tableta y
# ordenador, con letra normal y grande, tema oscuro, tarjetas, vista completa e inglés. Si algo falla, NO se publica.
# Para publicar sin pruebas (solo en caso de urgencia): SIN_PRUEBAS=1 ./publicar.sh
if [ "${SIN_PRUEBAS:-0}" != "1" ]; then
  SRV=""; if ! curl -s -o /dev/null --max-time 3 http://localhost:8768/index.html; then (cd "$F" && python3 gzs.py web/out 8768 >/dev/null 2>&1 &) ; SRV=1; sleep 2; fi
  echo "Pruebas visuales (Chrome)…"; (cd "$F/pub" && node matriz.js rapida > /tmp/matriz_rapida.log 2>&1) || { grep -v "^bien" /tmp/matriz_rapida.log | tail -30; echo "NO SE PUBLICA: la matriz de Chrome ha encontrado problemas (detalle en /tmp/matriz_rapida.txt)"; exit 1; }; tail -1 /tmp/matriz_rapida.log
  if command -v xvfb-run >/dev/null 2>&1 && command -v WebKitWebDriver >/dev/null 2>&1; then
    echo "Pruebas visuales (Safari/WebKit)…"; (cd "$F/pub" && WEBKIT_DISABLE_COMPOSITING_MODE=1 xvfb-run -a python3 matriz_webkit.py rapida > /tmp/matriz_webkit_rapida.log 2>&1) || { grep -v "^bien" /tmp/matriz_webkit_rapida.log | tail -20; echo "NO SE PUBLICA: la matriz de Safari/WebKit ha encontrado problemas (detalle en /tmp/matriz_webkit_rapida.txt)"; exit 1; }; tail -1 /tmp/matriz_webkit_rapida.log
    echo "Bloque «Ahora» (Safari/WebKit): no se mueve, se actualiza, «Ver todos los rumbos»…"; (cd "$F/pub" && WEBKIT_DISABLE_COMPOSITING_MODE=1 xvfb-run -a python3 prueba_ahora.py > /tmp/prueba_ahora.log 2>&1) || { grep -v "^bien" /tmp/prueba_ahora.log | tail -12; echo "NO SE PUBLICA: el bloque «Ahora» falla (detalle en /tmp/prueba_ahora.log)"; exit 1; }; tail -1 /tmp/prueba_ahora.log
  else echo "(Sin WebKit en este equipo: se omite la prueba con el motor de Safari)"; fi
  if [ -x "${FIREFOX:-/opt/firefox/firefox}" ] && [ -d "$F/pub/node_modules/puppeteer-core" ]; then
    echo "Pruebas visuales (Firefox)…"; (cd "$F/pub" && node matriz_firefox.js rapida > /tmp/matriz_firefox_rapida.log 2>&1) || { grep -v "^bien" /tmp/matriz_firefox_rapida.log | tail -20; echo "NO SE PUBLICA: la matriz de Firefox ha encontrado problemas (detalle en /tmp/matriz_firefox_rapida.txt)"; exit 1; }; tail -1 /tmp/matriz_firefox_rapida.log
  else echo "(Sin Firefox en este equipo: se omite la prueba con el motor de Firefox)"; fi
  [ -n "$SRV" ] && pkill -f "gzs.py web/out 8768" 2>/dev/null || true
fi
cp "$O"/index.html "$O"/en.html "$O"/sw.js "$O"/version.json "$O"/icon-*.png "$O"/manifest*.webmanifest "$R"/
mkdir -p "$R/lib" "$R/fonts"; cp "$O"/lib/* "$R/lib/"; cp "$O"/fonts/* "$R/fonts/"
cd "$R"; keep=$(grep -oh 'lib/[a-z0-9.-]*\.js' index.html en.html; ls "$O/lib" | sed 's|^|lib/|')
for f in lib/*-??????????.js; do [ -e "$f" ] || continue; echo "$keep" | grep -qx "$f" || rm -f "$f"; done
echo "Listo. Revisa con «git status» y publica con «git add -A && git commit -m '…' && git push»."
echo "Después de «git push», comprueba la web publicada con: ./comprobar_publicada.sh $(cat "$F/web/VERSION")"
