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
