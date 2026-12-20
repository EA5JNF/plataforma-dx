# Cómo se generan las zonas VOACAP

**Desde la versión 2.13.18 se usa el formato 4** (`hubs/v4/`): 8 niveles de manchas, 0, 10, 20, 40, 60, 80, 100 y 140.
Los niveles 0 y 10 afinan la previsión cuando la actividad solar es muy baja (antes, por debajo de 20 manchas, se calculaba
como si hubiera 20). Los seis niveles del formato 3 se guardan exactamente igual en el formato 4: solo cambian de número
(s0…s5 pasan a s2…s7). Por eso, para pasar al formato 4 solo hay que calcular y subir los dos niveles nuevos.

## Formato 4 (2.13.18)

1. Compilar `voacapl` como se explica abajo (si falla `make -j2`, usar `make` a secas).
2. **Niveles 0 y 10:** `python3 genlow.py 0 2` y `python3 genlow.py 1 2` a la vez. Unos 60 minutos con 2 núcleos.
3. **Formato 3 actual:** descargar las 11.220 rutas de `archivos-v3.txt.gz` desde `acracb-voacap.pages.dev`.
4. **Formato 4:** `python3 repack4.py 0 1` (los niveles nuevos, como diferencia con el vecino, LZMA con lc=1 y pb=0,
   que ocupa un 1 % menos; los otros seis, copiados tal cual del formato 3).
5. **Comprobación:** `python3 verify4.py` debe terminar con «distintos 0».
6. **Subida:** en la rama `voacap-datos` van solo los niveles nuevos (`nuevos/<zona>/`, unos 160 MB), la lista del formato 3
   (`archivos-v3.txt.gz`) y la huella de cada archivo del formato 4 (`SHA256SUMS.gz`). El flujo «Zonas VOACAP formato 4 a
   Cloudflare» descarga el formato 3, monta el 4, comprueba todas las huellas y, solo si coinciden, lo sube al proyecto
   principal. Después hay que lanzar «Respaldo VOACAP en Cloudflare» (ya copia la lista del formato 4,
   `archivos-cloudflare.txt.gz`) y se puede borrar la rama.

La web prueba primero `hubs/v4` y, si no está, usa `hubs/v3`: funciona antes, durante y después del cambio.

## Formato 3 (2.4.0), para rehacerlo desde cero

Las 132 zonas que usa la plataforma están en Cloudflare Pages (`acracb-voacap.pages.dev/hubs/v3/`).
Estas herramientas sirven para volver a generarlas desde cero si algún día hiciera falta.

1. **VOACAP:** compilar `voacapl` (https://github.com/jawatson/voacapl, commit `c12a98b`) con
   `./configure --prefix=$HOME/vc/inst && make && make install`, crear la carpeta de datos `itshfbc`
   con `makeitshfbc` y copiar `acr_vm.voa` a `itshfbc/antennas/default/`.
2. **Niveles 20, 40, 60, 80 y 100:** `python3 runall.py` (usa `gen.py`, `parse.py`, `hubs.py` y `targets.json`).
   Unas 3 horas con 2 núcleos.
3. **Nivel 140:** `python3 gen140.py 0 2` y `python3 gen140.py 1 2` a la vez. Unos 35 minutos.
4. **Formato 3:** `python3 repack3.py 0 1` (6 niveles, diferencias entre niveles y LZMA; datos exactos).
5. **Comprobación:** `python3 verify3.py` debe terminar con «distintos 0».
6. **Subida:** poner la carpeta `hubs/v3` en la rama `voacap-datos` del repositorio y lanzar la tarea
   «Zonas VOACAP a Cloudflare» (pestaña Actions › Run workflow). Después se puede borrar la rama.

Las rutas de los scripts apuntan a `/tmp/claude-0/vc`: hay que ajustarlas al sitio donde se trabaje.

## Respaldo (desde la versión 2.5.0)

La web lee las zonas de `acracb-voacap.pages.dev` y, si no responde, de `acracb-voacap-respaldo.pages.dev`.
El respaldo se crea o se pone al día con el flujo «Respaldo VOACAP en Cloudflare» (pestaña Actions > Run workflow):
descarga del proyecto principal los archivos de `archivos-cloudflare.txt.gz` (11.220) y los sube al de respaldo.
Hay que lanzarlo cada vez que se vuelvan a subir zonas al proyecto principal.
