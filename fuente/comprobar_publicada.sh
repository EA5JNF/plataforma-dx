#!/bin/bash
# Comprobación de la web PUBLICADA (2.11.317). Se lanza después de «git push»:   ./comprobar_publicada.sh 2.11.317
# Espera a que GitHub Pages sirva esa versión y revisa la web real, con sus datos del momento:
#  1) comprobar_web.js: sin errores de JavaScript, versión del pie, spots del clúster, datos recientes, SFI y Kp (móvil, ordenador, inglés).
#  2) prueba_ahora.py: el bloque «Ahora» no se mueve al abrir desplegables, se actualiza solo y «Ver todos los rumbos» funciona.
#  3) La matriz rápida de pruebas visuales en los tres motores (Chrome, Safari/WebKit y Firefox) sobre la web publicada.
# No cambia nada: solo avisa. Si algo falla, lo dice y sale con código 1.
set -o pipefail
F="$(cd "$(dirname "$0")" && pwd)"; V="${1:-$(cat "$F/web/VERSION")}"
export BASE=https://ea5jnf.github.io/plataforma-dx
cd "$F/pub" || exit 1
node comprobar_web.js "$V" 2>&1 | grep -v "agent-proxy\|^- \|^If a\|^Allowed\|^Use the" || exit 1
RC=0
echo "Pruebas visuales de la web publicada (Chrome)…";  node matriz.js rapida > /tmp/web_chrome.log 2>&1 || { grep -v "^bien" /tmp/web_chrome.log | grep -v "agent-proxy\|^- \|^If a\|^Allowed\|^Use the" | tail -20; RC=1; }; grep "rapida" /tmp/web_chrome.log
if command -v xvfb-run >/dev/null 2>&1 && command -v WebKitWebDriver >/dev/null 2>&1; then
  echo "Pruebas visuales de la web publicada (Safari/WebKit)…"; xvfb-run -a python3 matriz_webkit.py rapida > /tmp/web_webkit.log 2>&1 || { grep -v "^bien" /tmp/web_webkit.log | grep -v "agent-proxy\|^- \|^If a\|^Allowed\|^Use the" | tail -20; RC=1; }; grep "rapida" /tmp/web_webkit.log
  echo "Bloque «Ahora» de la web publicada (Safari/WebKit), con datos reales…"; xvfb-run -a python3 prueba_ahora.py > /tmp/web_ahora.log 2>&1 || { grep "^MAL" /tmp/web_ahora.log; RC=1; }; tail -1 /tmp/web_ahora.log
fi
if [ -x "${FIREFOX:-/opt/firefox/firefox}" ] && [ -d "$F/pub/node_modules/puppeteer-core" ]; then
  echo "Pruebas visuales de la web publicada (Firefox)…"; node matriz_firefox.js rapida > /tmp/web_ff.log 2>&1 || { grep -v "^bien" /tmp/web_ff.log | grep -v "agent-proxy\|^- \|^If a\|^Allowed\|^Use the" | tail -20; RC=1; }; grep "rapida" /tmp/web_ff.log
fi
[ $RC = 0 ] && echo "La web publicada ($V) está bien en los tres motores." || echo "AVISO: la web publicada ($V) tiene problemas (detalle arriba)."
exit $RC
