# Plataforma DX en el servidor de ACRACB

Guía para alojar la plataforma en un servidor Linux del club, con acceso solo para socios registrados.
GitHub sigue siendo el original: allí se publica cada versión y allí se actualizan los datos automáticos
(órbitas, VOACAP, vigilancia de fuentes). El servidor solo copia la web desde GitHub.

## 0. Antes de empezar

Hace falta:
- Un servidor Linux (Debian o Ubuntu) con acceso por SSH y los puertos 80 y 443 abiertos a Internet.
- Un nombre (dominio o subdominio) que apunte al servidor, por ejemplo `dx.ejemplo.org`. Sin él no hay HTTPS,
  y sin HTTPS no funcionan la instalación como app, el modo sin conexión ni los avisos.
- Decidir cómo se identifican los socios (punto 5).

## 1. Programas

```sh
sudo apt update
sudo apt install nginx git certbot python3-certbot-nginx
```

## 2. Copia de la web

```sh
sudo mkdir -p /var/www
sudo git clone --depth 1 https://github.com/EA5JNF/plataforma-dx.git /var/www/plataforma-dx
sudo chown -R www-data:www-data /var/www/plataforma-dx
```

Si más adelante el repositorio pasa a ser privado, el servidor necesitará una «deploy key» de solo lectura.
La crea y la instala la persona que administra el servidor; la clave nunca se guarda en el repositorio.

## 3. Actualización automática (cada 5 minutos)

```sh
sudo tee /etc/cron.d/plataforma-dx >/dev/null <<'EOF'
*/5 * * * * www-data git -C /var/www/plataforma-dx pull --ff-only --quiet
EOF
```

## 4. Nginx y HTTPS

Fichero `/etc/nginx/sites-available/plataforma-dx` (cambia `dx.ejemplo.org` por el nombre real):

```nginx
server {
    listen 80;
    server_name dx.ejemplo.org;
    root /var/www/plataforma-dx;
    index index.html;
    charset utf-8;

    # lo que no es la web: fuentes, herramientas, automatismos y el propio git
    location ~ /\.                { deny all; }
    location ^~ /fuente/           { deny all; }
    location ^~ /herramientas/     { deny all; }

    # ficheros que deben comprobarse siempre (versión nueva al momento)
    location = /sw.js              { add_header Cache-Control "no-cache"; }
    location = /version.json       { add_header Cache-Control "no-cache"; }
    location ~ \.(html|webmanifest)$ { add_header Cache-Control "no-cache"; }
    location ^~ /datos/            { add_header Cache-Control "no-cache"; }

    # bibliotecas con huella en el nombre: no cambian nunca
    location ^~ /lib/              { add_header Cache-Control "public, max-age=31536000, immutable"; }

    gzip on;
    gzip_types text/css application/javascript application/json text/plain image/svg+xml application/manifest+json;

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;
}
```

```sh
sudo ln -s /etc/nginx/sites-available/plataforma-dx /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d dx.ejemplo.org      # HTTPS gratuito y renovación automática
```

## 5. Acceso solo para socios

La plataforma no guarda cuentas ni contraseñas: el acceso se controla delante de ella.

**Opción A: Cloudflare Access.** El dominio se gestiona en Cloudflare; en el panel Zero Trust, apartado Access, se crea una
aplicación para el dominio con la regla «correos de esta lista» (los de los socios) y el inicio de sesión
con código de un solo uso por correo. No hay que programar nada. Revisa antes las condiciones y el límite
de usuarios del plan gratuito.

**Opción B: servicio propio en el servidor.** Un pequeño servicio da acceso con un enlace por correo a los
correos de la lista de socios y Nginx lo consulta antes de servir la web (`auth_request`). Necesita una
cuenta de correo para enviar los enlaces y que el club lo mantenga. Se prepara cuando se elija esta opción.

En las dos, cuando la plataforma pase a ser solo para socios:
- Hay que **desactivar GitHub Pages** (si no, la copia de `ea5jnf.github.io` seguiría abierta a todos).
- Hay que **actualizar el aviso legal y la privacidad**: el club pasa a tratar los correos de los socios para
  darles acceso.

## 6. El intermediario (Cloudflare Worker)

En `fuente/web/worker.js`, añade el nombre nuevo a la lista `ORIGENES`, con https y sin barra final:

```js
const ORIGENES = ["https://ea5jnf.github.io", "https://dx.ejemplo.org", "null"];
```

y vuelve a desplegar el Worker. Hasta que no se haga, el clúster interno, los avisos y la sincronización no
funcionarán desde la dirección nueva.

## 7. La mudanza de los usuarios

Los ajustes, el log ADIF y el libro de guardia se guardan en el navegador de cada usuario, por dirección.
En la dirección nueva aparecen vacíos. Antes del cambio se activará en la web actual un aviso «Nos mudamos»
que guía a cada usuario: código de «Tus ajustes en otros dispositivos» para los ajustes y exportar e importar
el ADIF para el log. Los avisos con la plataforma cerrada hay que volver a activarlos una vez.

## 8. Comprobación

- `https://dx.ejemplo.org/version.json` debe mostrar la misma versión que GitHub.
- Abrir la plataforma, instalarla como app, cortar la conexión y comprobar que sigue abriendo.
- Publicar un spot de prueba en el clúster interno y activar los avisos.
