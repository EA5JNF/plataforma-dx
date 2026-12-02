# Pendientes para más adelante

## Acceso solo para socios (cuando la plataforma se publique en la web de los socios)
- Código personal por socio, que da el club. La lista va en un secreto de Cloudflare llamado `SOCIOS`
  (`{"INDICATIVO":"código", …}`), nunca en el repositorio.
- El intermediario (Worker 8.6 y posteriores) ya sabe comprobarlo: `POST /socio` y el campo `socio` en `POST /spot`.
  La parte de la plataforma (campo «Código de socio» en «Anunciar un spot», etiqueta «Socio» solo para verificados)
  se quitó en la 2.11.157 a la espera de esta decisión; está en la 2.11.155 del historial para recuperarla.
- Opciones para limitar el acceso:
  - A (recomendada): servir la plataforma desde Cloudflare con un Worker que pide el código la primera vez y lo
    recuerda en el dispositivo. Protege todo; sin cuentas ni contraseñas.
  - B: proteger solo las funciones del club (anunciar spots, clúster interno, intermediario). La página seguiría
    siendo pública.
  - C: Cloudflare Access (correo y código por email; gratis hasta 50 usuarios). Es un registro con correo.

## Traslado al servidor de la asociación
- La web (unos 31 MB de archivos estáticos) puede servirse desde cualquier servidor con https. Hay que revisar las
  direcciones fijas a `https://ea5jnf.github.io/plataforma-dx/` (por ejemplo, `datos/tle-amateur.txt`).
- Worker de Cloudflare (intermediario, clúster interno, envío a SpottedHam/WA9PIE/EA7JXH): puede seguir igual, añadiendo
  la dirección del servidor a `ORIGENES`, o pasarse al servidor si admite un proceso propio, base de datos y conexiones
  salientes a los puertos 7300/8000.
- Zonas VOACAP en Cloudflare Pages (unos 700 MB, 11.220 archivos): pueden quedarse o copiarse al servidor.
- Tareas de GitHub Actions (órbitas dos veces al día, vigilancia semanal de fuentes): pasar a tareas programadas del
  servidor o mantenerlas en GitHub.
