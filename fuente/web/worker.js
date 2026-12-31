// ACRACB - Plataforma DX · intermediario de datos (Cloudflare Worker) · versión 10.10
// 10.10: nueva ruta /hora (hora de referencia en milisegundos) para comprobar el reloj del dispositivo.
// 10.9: reconoce el modo FT2 (en el comentario de los spots y de los avisos) y, si un spot llega sin modo, lo toma del comentario
//       para que el filtro de modos de los avisos al móvil (CW, fonía, digital) también se aplique.
// 10.8: avisos al móvil también en 4 m, 23 cm y SHF (tramos atribuidos en España), y solo de spots oídos desde el continente
//       que elijas en la plataforma («Spots oídos desde»; por defecto, el de tu locator).
import { connect } from "cloudflare:sockets";
// Dos funciones, separadas:
//  1) Recepción: lee las webs públicas de la lista PERMITIDAS y se las pasa a la plataforma (solo GET, ver abajo).
//  2) Clúster interno de la plataforma (POST /spot, GET /recientes, POST /retirar) y, aparte, difusión a clústeres
//     externos solo a los destinos activados en la lista DESTINOS (más abajo). Detalles junto a su código.
// Solo lee las webs públicas de la lista y se las pasa a la plataforma. Guarda cada respuesta 10 minutos.
// Seguridad: solo GET, solo https, solo las webs de la lista (también tras redirecciones), tamaño máximo, tiempo máximo,
// sin cookies ni cabeceras de la web de origen, y la respuesta nunca puede ejecutarse como página en el navegador.
// 2.10.44: fuera las webs cuyas condiciones de uso no están claras (HamQSL, NRCan, KC2G, GIRO, NG3K, Club Log, DX Summit,
// PSK Reporter, POTA, SOTA y WWFF). Este cambio vale para la próxima vez que se despliegue el intermediario.
const PERMITIDAS = ["kp.gfz-potsdam.de", "kp.gfz.de", "www.sidc.be",
  // de reserva: la plataforma las lee directamente y solo pasa por aquí si el navegador no puede
  "services.swpc.noaa.gov", "spothole.app", "www.hamqth.com", "db1.wspr.live", "api.nasa.gov", "kauai.ccmc.gsfc.nasa.gov", "celestrak.org"];
// Páginas desde las que se puede usar (null = la plataforma abierta como archivo en el ordenador).
// Si la plataforma se aloja también en otro sitio (por ejemplo, el servidor de la asociación), añade aquí su dirección
// exacta, con https y sin barra final, por ejemplo "https://dx.ejemplo.org", y vuelve a publicar el Worker.
const ORIGENES = ["https://ea5jnf.github.io", "null"];
const MAX_BYTES = 8 * 1024 * 1024, MAX_URL = 2048, TIEMPO_MS = 12000, MAX_SALTOS = 3;

function cabeceras(origen) {
  const h = new Headers({
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cross-Origin-Resource-Policy": "cross-origin"
  });
  h.set("Access-Control-Allow-Origin", origen && ORIGENES.includes(origen) ? origen : ORIGENES[0]);
  return h;
}
const texto = (msg, status, origen) => { const h = cabeceras(origen); h.set("Content-Type", "text/plain; charset=utf-8"); h.set("Cache-Control", "no-store"); return new Response(msg, { status, headers: h }); };

function valida(u) {
  let d;
  try { d = new URL(u); } catch (e) { return null; }
  if (d.protocol !== "https:" || d.username || d.password || (d.port && d.port !== "443")) return null;
  if (!PERMITIDAS.includes(d.hostname)) return null;
  return d;
}

// ---- clúster interno de la plataforma (sistema A) y difusión externa (sistema B) ----
// 2.11.39 (versión 8), según el documento del proyecto:
//  · El spot se guarda PRIMERO en el clúster interno y se responde al momento; la difusión externa va después, aparte,
//    y nunca retrasa ni impide la publicación interna.
//  · Almacén: Cloudflare D1 (enlazado con el nombre DB) si existe, porque reparte los cambios al momento; si no, el KV
//    (enlazado como SPOTS), que puede tardar hasta un minuto en repartirlos. La tabla se crea sola la primera vez.
//  · Cada spot: identificador único, autor, DX, frecuencia, banda, modo (si se sabe), hora UTC, comentario y el estado
//    de cada destino externo (pendiente, enviado, aceptado o error). Solo spots originales escritos en la plataforma.
//  · Moderación: el autor puede retirar su spot con la clave que recibe al publicarlo (aquí solo se guarda su huella);
//    el administrador, desde el panel de Cloudflare (D1 → acracb-cluster → Console):
//      UPDATE spots SET retirado = 1 WHERE id = 'identificador';
//  · Sin registro: el spot solo se acepta desde la propia web, uno cada 30 s por conexión, y el mismo spot (mismo DX,
//    ±1 kHz) no se repite en 10 minutos. Los errores quedan en los registros del Worker (Observability).
// 10.0: difusión a los clústeres externos estable y regular:
//      · cada destino tiene 22 s como máximo (antes podía pasar de 30 s y Cloudflare cortaba la tarea a medias: unas veces
//        el estado se guardaba y otras no); el estado de cada destino se guarda en cuanto termina, sin esperar a los demás;
//      · si un nodo está saturado («Cannot allocate memory», «Can't fork»), no contesta o no deja entrar, se reintenta solo
//        hasta 3 veces en los 15 minutos siguientes (con el disparador programado; ver «Triggers» más abajo);
//      · «enviado» = el nodo recibió el spot pero no lo devolvió (casi siempre sí está publicado); sin el texto del nodo.
//      DISPARADOR PROGRAMADO (una vez): Worker › Settings › Triggers › Cron Triggers › Add › «*/2 * * * *» (cada 2 minutos).
//      Sin él todo funciona igual, solo que sin reintentos.
// 9.2: SpottedHam no confirmaba indicativos con barras (OE/HB9HXG/P): ahora se busca el indicativo completo y se pregunta
//      primero «sh/dx INDICATIVO», que entienden todos los nodos.
// 9.1: POST /error: avisos anónimos de errores de la página (texto del error, versión, sección, navegador y sistema; nada
//      personal). Se guardan 30 días en la tabla «errores» de D1 y salen también en los registros (Observability). Para verlos:
//      D1 → acracb-cluster → Console:  SELECT datetime(ts/1000,'unixepoch') AS hora, v, pg, msg, src, line, env FROM errores ORDER BY ts DESC LIMIT 50;
// 9.0: límites por persona y no por conexión: muchos socios comparten la misma dirección de internet (las operadoras móviles
//      la comparten entre miles de clientes) y antes el spot de uno bloqueaba 30 s el de otro. Ahora: un spot cada 30 s por
//      indicativo y conexión, como mucho 4 cada 30 s por conexión y 40 por hora por conexión; «retirar», como mucho 20 por hora.
// 8.9: si un nodo no confirma, se le pregunta dos veces («sh/dx») y su respuesta se guarda junto al estado, para ver qué contesta.
// 8.8: indicativos especiales largos (PA26SSANTA, OL2026SANTA, GB1000BAD): hasta 20 caracteres y sufijo de hasta 8.
// 9.3: se acepta cualquier indicativo real: prefijo de otro país delante (OE/HB9HXG, VP2E/K1ABC, DL/EA5JNF/P), sufijos detrás
//      (/P, /M, /MM, /AM, /QRP, /A, /B, /6, /KH6, y dos seguidos como /P/QRP), especiales largos (GB1000BAD, OL2026SANTA),
//      los que empiezan por número (2E0ABC, 3DA0RU, 4U1ITU, 9A1A) y los cortos (K1A, T6AA). Regla: hasta 3 partes separadas
//      por «/» (de hasta 16), solo letras y números, 3–24 caracteres en total, y al menos una parte de 3 o más con letras y números.
// 10.5: los avisos con la plataforma cerrada siguen los mismos criterios que con la plataforma abierta (entidad nueva o sin
//      confirmar, banda o modo nuevo, DXpediciones, indicativos curiosos, DX lejano, socios de ACRACB y activaciones, cada
//      uno según lo que hayas elegido en la plataforma) y respetan «Ya la tengo».
// 10.4: diagnóstico de los avisos: cada alta guarda cómo respondió el servicio de avisos (Apple, Google, Mozilla…) la
//      última vez, y el repaso de cada 2 minutos guarda su resumen; la plataforma lo enseña en DX → Avisos.
// 10.3: protección de datos: «Dejar de compartir» borra los ajustes del servidor, y las altas en avisos que llevan más de
//      60 días sin renovarse (el aparato las renueva solo cada semana mientras está activo) se borran solas.
// 10.2: ajustes compartidos con un código y avisos con la plataforma cerrada (más abajo, junto a su código).
// 10.1: también indicativos sin cifras (NEPM, balizas y especiales): basta una parte de 3 o más con alguna letra.
const INDICATIVO = { test: s => { s = String(s || ""); if (s.length < 3 || s.length > 24 || !/^[A-Z0-9]{1,16}(\/[A-Z0-9]{1,16}){0,2}$/.test(s)) return false; return s.split("/").some(p => p.length >= 3 && /[A-Z]/.test(p)); } };
const json = (o, status, origen) => { const h = cabeceras(origen); h.set("Content-Type", "application/json; charset=utf-8"); h.set("Cache-Control", "no-store"); return new Response(JSON.stringify(o), { status, headers: h }); };
const BANDAS = [[1800, 2000, "160m"], [3500, 4000, "80m"], [5250, 5450, "60m"], [7000, 7300, "40m"], [10100, 10150, "30m"], [14000, 14350, "20m"], [18068, 18168, "17m"], [21000, 21450, "15m"], [24890, 24990, "12m"], [28000, 29700, "10m"], [50000, 54000, "6m"], [70000, 70500, "4m"], [144000, 148000, "2m"], [430000, 440000, "70cm"], [1240000, 1300000, "23cm"],
  [2300000, 2450000, "SHF"], [5725000, 5850000, "SHF"], [10000000, 10500000, "SHF"], [24000000, 24250000, "SHF"], [47000000, 47200000, "SHF"], [76000000, 81000000, "SHF"], [134000000, 141000000, "SHF"], [241000000, 250000000, "SHF"]];
const bandaDe = f => { const b = BANDAS.find(x => f >= x[0] && f <= x[1]); return b ? b[2] : null; };
const modoDe = t => { const m = String(t || "").toUpperCase().match(/\b(CW|SSB|USB|LSB|AM|FM|FT8|FT4|FT2|RTTY|PSK31|PSK|JT65|MSK144|Q65|SSTV|DV)\b/); return m ? (m[1] === "USB" || m[1] === "LSB" ? "SSB" : m[1]) : null; };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const huella = async t => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(t))));

// destinos externos (sistema B): solo nodos que, según su propia página, admiten spots sin registro ni contraseña.
// Para añadir otro con permiso, copia una línea; para pararlo sin borrarlo, pon «activo: false».
const DESTINOS = [
  // SpottedHam (KM6HBH-1): su página permite anunciar sin cuenta ni contraseña y conectar programas de log.
  { nombre: "SpottedHam", tipo: "telnet", host: "spottedham.com", puerto: 7300, activo: true },
  // WA9PIE-2: «todos son bienvenidos a conectarse» (ARRL, 2016); no filtra spots y está enlazado con nodos de todo el mundo.
  { nombre: "WA9PIE", tipo: "telnet", host: "dxc.wa9pie.net", puerto: 8000, activo: true },
  // EA7JXH (Málaga, CC Cluster): «free for all to use and requires no registration or password», con indicativo válido.
  { nombre: "EA7JXH", tipo: "telnet", host: "dx.ea7jxh.eu", puerto: 7300, activo: true },
];

// ---- almacén: D1 si está enlazado; si no, KV ----
const ESQUEMA = "CREATE TABLE IF NOT EXISTS spots (id TEXT PRIMARY KEY, ts INTEGER NOT NULL, de TEXT NOT NULL, dx TEXT NOT NULL, f REAL NOT NULL, banda TEXT, modo TEXT, info TEXT, estado TEXT, clave TEXT, retirado INTEGER DEFAULT 0, socio INTEGER DEFAULT 0)";
let esquemaListo = false;
async function d1(env) { if (!env || !env.DB) return null; if (!esquemaListo) { await env.DB.prepare(ESQUEMA).run(); await env.DB.prepare("CREATE INDEX IF NOT EXISTS spots_ts ON spots(ts)").run(); try { await env.DB.prepare("ALTER TABLE spots ADD COLUMN socio INTEGER DEFAULT 0").run(); } catch (e) {} try { await env.DB.prepare("ALTER TABLE spots ADD COLUMN reint INTEGER DEFAULT 0").run(); } catch (e) {} esquemaListo = true; } return env.DB; }
const publico = r => ({ id: r.id, ts: r.ts, de: r.de, dx: r.dx, f: r.f, banda: r.banda, modo: r.modo, info: r.info, socio: !!r.socio, estado: typeof r.estado === "string" ? JSON.parse(r.estado || "{}") : (r.estado || {}) });
async function listaKV(env) { if (!env || !env.SPOTS) return []; try { const a = JSON.parse(await env.SPOTS.get("recientes") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
async function recientesDe(env, horas = 1) {
  const desde = Date.now() - horas * 3600000, db = await d1(env);
  if (db) { const { results } = await db.prepare("SELECT id, ts, de, dx, f, banda, modo, info, estado, socio FROM spots WHERE ts > ? AND retirado = 0 ORDER BY ts DESC LIMIT 100").bind(desde).all(); return (results || []).map(publico); }
  return (await listaKV(env)).filter(x => x && x.ts > desde && !x.retirado).map(publico).reverse();
}
async function duplicado(env, dx, f) { return (await recientesDe(env, 1 / 6)).find(x => x.dx === dx && Math.abs(x.f - f) <= 1) || null; }
// ---- 8.6: socios del club ----
// Cada socio tiene un código personal que le da el club. La lista va SOLO en un secreto de Cloudflare llamado SOCIOS
// (Worker › Settings › Variables and Secrets › Add › Secret), nunca en este archivo ni en el repositorio:
//   {"EA5RKB":"K7P3-QX9M-2W","EA5XXX":"…"}
// Si un spot llega con el indicativo de un socio y su código correcto, sale marcado como «socio». Sin el secreto, nadie lo es.
function listaSocios(env) { try { const o = JSON.parse(env && env.SOCIOS || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
async function esSocio(env, de, codigo) {
  const c = listaSocios(env)[de], dado = String(codigo || "").trim().toUpperCase();
  if (!c || !dado || dado.length > 64) return false;
  return (await huella("socio:" + String(c).trim().toUpperCase())) === (await huella("socio:" + dado));
}
async function compruebaSocio(request, origen, env) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 512)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  const de = String(d.de || "").trim().toUpperCase();
  if (!INDICATIVO.test(de)) return json({ status: "indicativo no válido" }, 400, origen);
  // como mucho una comprobación cada 3 s por conexión, para que no se puedan probar códigos a lo loco
  const cache = caches.default, llave = new Request("https://acracb-dx.invalid/so/" + await huella(request.headers.get("CF-Connecting-IP") || "x"));
  if (await cache.match(llave)) return json({ status: "espera unos segundos" }, 429, origen);
  await cache.put(llave, new Response("1", { headers: { "Cache-Control": "max-age=3" } }));
  const ok = await esSocio(env, de, d.codigo);
  return json({ status: "ok", socio: ok }, 200, origen);
}
async function guardaSpot(env, sp) {
  const db = await d1(env);
  if (db) { await db.prepare("INSERT INTO spots (id, ts, de, dx, f, banda, modo, info, estado, clave, socio) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)").bind(sp.id, sp.ts, sp.de, sp.dx, sp.f, sp.banda, sp.modo, sp.info, JSON.stringify(sp.estado), sp.clave, sp.socio ? 1 : 0).run(); return "D1"; }
  if (env && env.SPOTS) { const a = (await listaKV(env)).filter(x => Date.now() - x.ts < 3600000).concat([sp]).slice(-80); await env.SPOTS.put("recientes", JSON.stringify(a), { expirationTtl: 7200 }); return "KV"; }
  return null;
}
async function cambiaSpot(env, id, cambio) {
  const db = await d1(env);
  if (db) {
    if (cambio.estado) await db.prepare("UPDATE spots SET estado = ? WHERE id = ?").bind(JSON.stringify(cambio.estado), id).run();
    if (cambio.retirado) await db.prepare("UPDATE spots SET retirado = 1 WHERE id = ?").bind(id).run();
    return;
  }
  if (env && env.SPOTS) { const a = await listaKV(env); const x = a.find(z => z.id === id); if (!x) return; Object.assign(x, cambio); await env.SPOTS.put("recientes", JSON.stringify(a), { expirationTtl: 7200 }); }
}
async function claveDe(env, id) {
  const db = await d1(env);
  if (db) { const r = await db.prepare("SELECT clave FROM spots WHERE id = ?").bind(id).first(); return r ? r.clave : null; }
  const x = (await listaKV(env)).find(z => z.id === id); return x ? x.clave : null;
}

async function spot(request, origen, env, ctx) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  if (+(request.headers.get("Content-Length") || 0) > 1024) return json({ status: "demasiado largo" }, 413, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 1024)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  const de = String(d.de_call || "").trim().toUpperCase(), dx = String(d.dx_call || "").trim().toUpperCase();
  const f = Math.round(parseFloat(d.frequency) * 10) / 10, info = String(d.info || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 30);
  if (!INDICATIVO.test(de) || !INDICATIVO.test(dx) || de === dx) return json({ status: "indicativo no válido" }, 400, origen);
  if (!(f >= 1800 && f <= 450000)) return json({ status: "frecuencia no válida" }, 400, origen);
  const banda = bandaDe(f);
  if (!banda) return json({ status: "frecuencia fuera de las bandas de aficionado" }, 400, origen);
  if (!(env && (env.DB || env.SPOTS))) return json({ status: "clúster interno sin almacén enlazado" }, 503, origen);
  // 9.0: límites (caché del propio Worker; de la dirección solo se guarda una huella)
  const ip = await huella(request.headers.get("CF-Connecting-IP") || "x");
  if (!await cupo("rl/" + ip + "/" + de, 30, 1) || !await cupo("rb/" + ip, 30, 4) || !await cupo("rh/" + ip, 3600, 40)) return json({ status: "espera unos segundos" }, 429, origen);
  try {
    const dup = await duplicado(env, dx, f);
    if (dup) return json({ status: "duplicado", spot: dup }, 409, origen);
    const clave = hex(crypto.getRandomValues(new Uint8Array(16)));
    const estado = Object.fromEntries(DESTINOS.filter(x => x.activo).map(x => [x.nombre, "pendiente"]));
    const sp = { id: crypto.randomUUID(), ts: Date.now(), de, dx, f, banda, modo: modoDe(info), info, estado, clave: await huella(clave), socio: await esSocio(env, de, d.socio) };
    const donde = await guardaSpot(env, sp);
    const activos = DESTINOS.filter(x => x.activo);
    if (activos.length) ctx.waitUntil(difunde(env, sp, activos));
    return json({ status: "ok", almacen: donde, clave, spot: publico(sp) }, 200, origen);
  } catch (e) {
    console.error("clúster interno: no se pudo guardar", String(e && e.message || e));
    return json({ status: "no se pudo guardar el spot" }, 500, origen);
  }
}
// sistema B: después de publicar, cada destino por separado y con tiempo máximo; el estado de cada uno se guarda en
// cuanto termina (10.0). Los fallos que se pueden arreglar solos se reintentan desde el disparador programado.
const REINTENTABLE = /no respondi|no pidi|no dej|saturado|a tiempo/i;
async function ponEstado(env, id, nombre, valor) {
  const db = await d1(env);
  if (db) { await db.prepare("UPDATE spots SET estado = json_set(COALESCE(estado, '{}'), '$.' || ?, ?) WHERE id = ?").bind(nombre, valor, id).run(); return; }
  if (env && env.SPOTS) { const a = await listaKV(env); const x = a.find(z => z.id === id); if (!x) return; x.estado = Object.assign({}, x.estado, { [nombre]: valor }); await env.SPOTS.put("recientes", JSON.stringify(a), { expirationTtl: 7200 }); }
}
async function unDestino(env, sp, x) {
  let r;
  try {
    r = await Promise.race([porTelnet(x, sp.de, sp.dx, sp.f, sp.info, Date.now() + 21000),
      new Promise(z => setTimeout(() => z({ ok: false, msg: "no respondió a tiempo" }), 22000))]);
  } catch (e) { r = { ok: false, msg: "no respondió" }; }
  const v = r.ok ? (r.visto ? "aceptado" : "enviado") : "error: " + r.msg;
  if (!r.ok) console.warn("difusión", x.nombre, sp.id, r.msg);
  try { await ponEstado(env, sp.id, x.nombre, v); } catch (e) { console.error("estado no guardado", sp.id, x.nombre, String(e)); }
  return v;
}
async function difunde(env, sp, activos) { await Promise.all(activos.map(x => unDestino(env, sp, x))); }
// disparador programado: reintenta los destinos que fallaron por causas pasajeras (como mucho 3 veces y en 15 minutos)
async function reintenta(env) {
  const db = await d1(env); if (!db) return;
  const { results } = await db.prepare("SELECT id, ts, de, dx, f, info, estado, reint FROM spots WHERE ts > ? AND retirado = 0 AND COALESCE(reint, 0) < 3 AND estado LIKE '%error%' ORDER BY ts DESC LIMIT 4").bind(Date.now() - 15 * 60000).all();
  await Promise.all((results || []).map(async r => {
    let est = {}; try { est = JSON.parse(r.estado || "{}"); } catch (e) {}
    const malos = DESTINOS.filter(x => x.activo && typeof est[x.nombre] === "string" && /^error/.test(est[x.nombre]) && REINTENTABLE.test(est[x.nombre]));
    await db.prepare("UPDATE spots SET reint = COALESCE(reint, 0) + 1 WHERE id = ?").bind(r.id).run();
    if (!malos.length) return;
    for (const x of malos) await ponEstado(env, r.id, x.nombre, "pendiente");
    await Promise.all(malos.map(x => unDestino(env, r, x)));
  }));
}
async function recientes(origen, env) {
  try { return json(await recientesDe(env, 1), 200, origen); }
  catch (e) { console.error("recientes", String(e)); return json([], 200, origen); }
}
// cupo: como mucho «max» usos por «seg» segundos para una clave; cuenta en la caché del Worker (aproximado, sin almacén)
async function cupo(k, seg, max) {
  const cache = caches.default, llave = new Request("https://acracb-dx.invalid/" + k), r = await cache.match(llave);
  const n = r ? (+(await r.text()) || 0) : 0;
  if (n >= max) return false;
  await cache.put(llave, new Response(String(n + 1), { headers: { "Cache-Control": "max-age=" + seg } }));
  return true;
}
async function retirar(request, origen, env) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 512)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  const id = String(d.id || ""), clave = String(d.clave || "");
  if (!await cupo("rt/" + await huella(request.headers.get("CF-Connecting-IP") || "x"), 3600, 20)) return json({ status: "espera unos segundos" }, 429, origen);
  if (!/^[0-9a-f-]{36}$/.test(id) || !/^[0-9a-f]{32}$/.test(clave)) return json({ status: "datos no válidos" }, 400, origen);
  const h = await claveDe(env, id);
  if (!h || h !== await huella(clave)) return json({ status: "no autorizado" }, 403, origen);
  await cambiaSpot(env, id, { retirado: 1 });
  return json({ status: "ok" }, 200, origen);
}
// 9.1: avisos anónimos de errores de la página
async function errorPagina(request, origen, env) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  if (+(request.headers.get("Content-Length") || 0) > 2048) return json({ status: "demasiado largo" }, 413, origen);
  if (!await cupo("re/" + await huella(request.headers.get("CF-Connecting-IP") || "x"), 3600, 30)) return json({ status: "espera" }, 429, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 2048)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  const t = (x, n) => String(x == null ? "" : x).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
  const e = { v: t(d.v, 16), pg: t(d.pg, 20), msg: t(d.msg, 300), src: t(d.src, 120), line: Math.max(0, Math.min(1e7, +d.line || 0)), env: t(d.env, 120), lang: t(d.lang, 4) };
  if (!e.msg) return json({ status: "vacío" }, 400, origen);
  console.warn("error de la página", JSON.stringify(e));
  try {
    if (env && env.DB) {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS errores (ts INTEGER NOT NULL, v TEXT, pg TEXT, msg TEXT, src TEXT, line INTEGER, env TEXT, lang TEXT)").run();
      await env.DB.prepare("INSERT INTO errores (ts, v, pg, msg, src, line, env, lang) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind(Date.now(), e.v, e.pg, e.msg, e.src, e.line, e.env, e.lang).run();
      if (Math.random() < 0.05) await env.DB.prepare("DELETE FROM errores WHERE ts < ?").bind(Date.now() - 30 * 864e5).run();
    }
  } catch (x) { console.error("errores: no se pudo guardar", String(x)); }
  return json({ status: "ok" }, 200, origen);
}
// sesión telnet corta por spot (entrar con el indicativo del autor, «dx», salir): el Worker no mantiene sesiones abiertas
async function porTelnet(n, de, dx, f, info, limite) {
  limite = limite || Date.now() + 21000;
  const queda = ms => Math.max(0, Math.min(ms, limite - Date.now()));
  let sock;
  try {
    sock = connect({ hostname: n.host, port: n.puerto });
    const w = sock.writable.getWriter(), r = sock.readable.getReader(), dec = new TextDecoder();
    let buf = "", fin = false;
    (async () => { try { for (;;) { const { done, value } = await r.read(); if (done) break; buf += dec.decode(value, { stream: true }); if (buf.length > 65536) buf = buf.slice(-16384); } } catch (e) {} fin = true; })();
    const espera = async (re, ms, desde = 0) => { const lim = Date.now() + queda(ms); while (Date.now() < lim && !fin) { if (re.test(buf.slice(desde))) return true; await new Promise(z => setTimeout(z, 100)); } return re.test(buf.slice(desde)); };
    const manda = t => w.write(new TextEncoder().encode(t + "\r\n"));
    if (!await espera(/login:|call(sign)?:|enter your call/i, 6000)) return { ok: false, msg: /can.t fork|allocate memory|out of memory/i.test(buf) ? "nodo saturado" : "no pidió el indicativo" };
    const tras = buf.length;
    await manda(de);
    if (!await espera(/>\s*$|dxspider|cc ?cluster|welcome|hello|password/i, 6000, tras)) return { ok: false, msg: /can.t fork|allocate memory|out of memory/i.test(buf) ? "nodo saturado" : "no dejó entrar" };
    if (/password/i.test(buf.slice(tras))) { try { await manda("bye"); } catch (e) {} return { ok: false, msg: "pide contraseña" }; }
    // 8.5: antes de anunciar, se espera a que el nodo termine de saludar (su indicador «>» o 1,5 s sin escribir nada, hasta 8 s);
    // algunos nodos (SpottedHam) tardan en aceptar órdenes y el «dx» enviado a mitad del saludo se perdía o no se devolvía
    { const lim = Date.now() + queda(5000); let n = -1, quieto = 0;
      while (Date.now() < lim && !fin) { if (/>\s*$/.test(buf)) break; if (buf.length === n) { quieto += 100; if (quieto >= 1500) break; } else { quieto = 0; n = buf.length; } await new Promise(z => setTimeout(z, 100)); } }
    const desde = buf.length;
    await manda(`dx ${f.toFixed(1)} ${dx} ${info}`.trim());
    // 8.5: cuenta como visto cualquier línea «DX de» con el indicativo anunciado. 8.9: se espera 7 s (antes 10) para dejar tiempo a «sh/dx»
    // 9.2: el indicativo se busca tal cual, con sus barras (antes se quitaban y OE/HB9HXG/P no se reconocía)
    const dxe = dx.replace(/[^A-Z0-9/]/g, "").replace(/\//g, "\\/");
    const eco = new RegExp("DX de[^\\n]*(^|[^A-Z0-9/])" + dxe + "(?![A-Z0-9/])", "i");
    await espera(new RegExp(eco.source + "|sorry|not (allowed|registered)|need to (be )?regist|invalid|error", "i"), 6000, desde);
    const resp = buf.slice(desde);
    // 10.0: un nodo sin memoria («Can't fork», «Cannot allocate memory») no ha publicado nada: se reintenta más tarde
    if (/can.t fork|allocate memory|out of memory/i.test(resp)) { try { await manda("bye"); } catch (e) {} return { ok: false, msg: "nodo saturado" }; }
    if (/sorry|not allowed|not registered|need to (be )?regist|invalid|error/i.test(resp)) { try { await manda("bye"); } catch (e) {} return { ok: false, msg: resp.replace(/\s+/g, " ").trim().slice(0, 60) || "lo rechazó" }; }
    let visto = eco.test(resp) || /DX de/i.test(resp);
    // 8.7: si el nodo no lo devolvió, se le pregunta si lo tiene («sh/dx»). Pasa con SpottedHam: el mismo spot le llega
    // antes por la red de clústeres (desde WA9PIE o EA7JXH), así que el nuestro lo toma por repetido y no lo devuelve,
    // aunque el spot sí está publicado en él
    // 8.9: dos preguntas, de 5 s cada una; si sigue sin aparecer, se guarda lo que contestó el nodo (sin indicadores ni espacios de más)
    const q = dx.replace(/[^A-Z0-9/]/g, "").replace(/\//g, "\\/");
    for (let i = 0; i < 2 && !visto && !fin && limite - Date.now() > 3000; i++) {
      const d2 = buf.length;
      // 9.2: primero «sh/dx INDICATIVO» (algunos nodos leían «5 INDICATIVO» como un solo texto y contestaban «not found»)
      await manda(i === 0 ? `sh/dx ${dx}` : `sh/dx 5 ${dx}`);
      await espera(new RegExp("\\d\\.\\d\\s+" + q + "\\b", "i"), 4000, d2);
      const re = new RegExp("(\\d+\\.\\d)\\s+" + q + "\\b", "gi"); const txt = buf.slice(d2); let m;
      while ((m = re.exec(txt))) if (Math.abs(parseFloat(m[1]) - f) <= 1) { visto = true; break; }
    }
    const nota = visto ? "ok" : buf.slice(desde).replace(/\S+ de \S+\s+\d{1,2}-\w{3}-\d{4}\s+\d{4}Z[^>\n]*>/g, " ").replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(-140) || "sin respuesta";
    try { await manda("bye"); } catch (e) {}
    return { ok: true, visto, msg: nota };
  } catch (e) { return { ok: false, msg: "no respondió" };
  } finally { try { sock && sock.close(); } catch (e) {} }
}

// ---- 10.2: ajustes compartidos entre tus aparatos y avisos con la plataforma cerrada ----
// Ajustes: cada persona elige guardar sus ajustes con un código que genera su propio aparato (12 letras y números, sin
// cuenta ni correo). Con ese código, otro aparato los recupera. No se guarda el log ADIF ni lo que oyes: eso se queda en el
// aparato. Quien no use el código no guarda nada aquí.
// Avisos: notificaciones del sistema (Web Push) aunque la plataforma esté cerrada. Cada 2 minutos (con el disparador
// programado) se miran los spots de Spothole y, si alguno cumple lo que ha pedido cada aparato (DXpediciones, entidades que
// le faltan, bandas y modos), se le avisa. Las claves de envío las crea el propio Worker la primera vez y se guardan en D1:
// nadie tiene que copiarlas ni verlas. El aviso viaja vacío; el texto lo recoge después el propio aparato (GET /aviso).
const b64u = b => { let s = ""; const a = new Uint8Array(b); for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const b64uTxt = t => b64u(new TextEncoder().encode(t));
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|android\.googleapis\.com)$/;
let tablasExtra = false;
async function d1x(env) {
  const db = await d1(env); if (!db) return null;
  if (!tablasExtra) {
    await db.prepare("CREATE TABLE IF NOT EXISTS ajustes (c TEXT PRIMARY KEY, d TEXT, ts INTEGER)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, ep TEXT UNIQUE, sub TEXT, reglas TEXT, enviados TEXT, msg TEXT, ts INTEGER)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS cfg (k TEXT PRIMARY KEY, v TEXT)").run();
    try { await db.prepare("ALTER TABLE subs ADD COLUMN ult TEXT").run(); } catch (e) {}
    tablasExtra = true;
  }
  return db;
}
const CODIGO = /^[A-Z2-9]{12}$/;
async function ajustes(request, origen, env) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  const db = await d1x(env); if (!db) return json({ status: "sin almacén" }, 503, origen);
  const ip = await huella(request.headers.get("CF-Connecting-IP") || "x");
  if (request.method === "GET") {
    const c = String(new URL(request.url).searchParams.get("c") || "").toUpperCase();
    if (!CODIGO.test(c)) return json({ status: "código no válido" }, 400, origen);
    if (!await cupo("aj/g/" + ip, 3600, 120)) return json({ status: "espera unos minutos" }, 429, origen);
    const r = await db.prepare("SELECT d, ts FROM ajustes WHERE c = ?").bind(await huella("aj:" + c)).first();
    return r ? json({ status: "ok", d: r.d, ts: r.ts }, 200, origen) : json({ status: "no existe" }, 404, origen);
  }
  if (+(request.headers.get("Content-Length") || 0) > 70000) return json({ status: "demasiado largo" }, 413, origen);
  if (!await cupo("aj/p/" + ip, 3600, 60)) return json({ status: "espera unos minutos" }, 429, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 70000)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  const c = String(d.c || "").toUpperCase(), datos = String(d.d || "");
  // 10.3: borrar los ajustes guardados con ese código (derecho de supresión)
  if (d.borrar && CODIGO.test(c)) { await db.prepare("DELETE FROM ajustes WHERE c = ?").bind(await huella("aj:" + c)).run(); return json({ status: "ok" }, 200, origen); }
  if (!CODIGO.test(c) || !datos || datos.length > 65536) return json({ status: "datos no válidos" }, 400, origen);
  const ts = Date.now();
  // el código no se guarda: solo su huella, así nadie con acceso a la base puede leerlo y usarlo
  await db.prepare("INSERT INTO ajustes (c, d, ts) VALUES (?, ?, ?) ON CONFLICT(c) DO UPDATE SET d = excluded.d, ts = excluded.ts").bind(await huella("aj:" + c), datos, ts).run();
  if (Math.random() < 0.02) await db.prepare("DELETE FROM ajustes WHERE ts < ?").bind(ts - 400 * 864e5).run();
  return json({ status: "ok", ts }, 200, origen);
}
async function clavesVapid(env) {
  const db = await d1x(env);
  const r = await db.prepare("SELECT v FROM cfg WHERE k = 'vapid'").first();
  if (r) return JSON.parse(r.v);
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const priv = await crypto.subtle.exportKey("jwk", kp.privateKey), pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
  const v = { priv, pub };
  await db.prepare("INSERT OR IGNORE INTO cfg (k, v) VALUES ('vapid', ?)").bind(JSON.stringify(v)).run();
  const r2 = await db.prepare("SELECT v FROM cfg WHERE k = 'vapid'").first();
  return JSON.parse(r2.v);
}
async function enviaPush(env, ep) {
  const V = await clavesVapid(env), u = new URL(ep);
  const key = await crypto.subtle.importKey("jwk", V.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const cab = b64uTxt(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const cue = b64uTxt(JSON.stringify({ aud: u.origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://ea5jnf.github.io/plataforma-dx/" }));
  const firma = b64u(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(cab + "." + cue)));
  const r = await fetch(ep, { method: "POST", headers: { TTL: "600", Urgency: "high", "Content-Length": "0", Authorization: `vapid t=${cab}.${cue}.${firma}, k=${V.pub}` }, body: "" });
  let txt = ""; try { txt = (await r.text()).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, 160); } catch (e) {}
  return { st: r.status, txt };
}
// 10.4: se guarda la última respuesta del servicio de avisos de cada alta (para el diagnóstico)
async function ultimo(db, id, o) { try { await db.prepare("UPDATE subs SET ult = ? WHERE id = ?").bind(JSON.stringify(Object.assign({ at: Date.now() }, o)), id).run(); } catch (e) {} }
async function suscribir(request, origen, env, ruta) {
  if (!origen || origen === "null" || !ORIGENES.includes(origen)) return json({ status: "origen no permitido" }, 403, origen);
  const db = await d1x(env); if (!db) return json({ status: "sin almacén" }, 503, origen);
  const ip = await huella(request.headers.get("CF-Connecting-IP") || "x");
  if (request.method === "GET" && ruta === "/vapid") return json({ status: "ok", k: (await clavesVapid(env)).pub }, 200, origen);
  if (request.method === "GET" && ruta === "/aviso") {
    const id = String(new URL(request.url).searchParams.get("id") || "");
    if (!/^[0-9a-f-]{36}$/.test(id)) return json({ status: "datos no válidos" }, 400, origen);
    const r = await db.prepare("SELECT msg, ult, reglas FROM subs WHERE id = ?").bind(id).first();
    let diag = null; try { const g = await db.prepare("SELECT v FROM cfg WHERE k = 'diag'").first(); diag = g ? JSON.parse(g.v) : null; } catch (e) {}
    let rg = null; try { const R = JSON.parse(r && r.reglas || "{}"); rg = { b: (R.b || []).length, m: R.m || [], d: (R.d || []).length, p: Object.values(R.p || {}).filter(x => x === 1).length }; } catch (e) {}
    return json({ status: "ok", existe: !!r, msg: r && r.msg ? JSON.parse(r.msg) : null, ult: r && r.ult ? JSON.parse(r.ult) : null, reglas: rg, diag }, 200, origen);
  }
  if (!await cupo("su/" + ip, 3600, 60)) return json({ status: "espera unos minutos" }, 429, origen);
  if (+(request.headers.get("Content-Length") || 0) > 400000) return json({ status: "demasiado largo" }, 413, origen);
  let d; try { d = JSON.parse((await request.text()).slice(0, 400000)); } catch (e) { return json({ status: "datos no válidos" }, 400, origen); }
  if (ruta === "/baja") {
    const id = String(d.id || ""); if (/^[0-9a-f-]{36}$/.test(id)) await db.prepare("DELETE FROM subs WHERE id = ?").bind(id).run();
    return json({ status: "ok" }, 200, origen);
  }
  const s = d.sub || {}, ep = String(s.endpoint || "");
  let host = ""; try { const u = new URL(ep); if (u.protocol === "https:") host = u.hostname; } catch (e) {}
  if (!PUSH_HOSTS.test(host)) return json({ status: "servicio de avisos no admitido" }, 400, origen);
  const reglas = JSON.stringify(d.reglas || {}); if (reglas.length > 390000) return json({ status: "demasiado largo" }, 413, origen);
  const prev = await db.prepare("SELECT id FROM subs WHERE ep = ?").bind(ep).first();
  const id = prev ? prev.id : crypto.randomUUID();
  await db.prepare("INSERT INTO subs (id, ep, sub, reglas, enviados, msg, ts) VALUES (?, ?, ?, ?, '{}', NULL, ?) ON CONFLICT(ep) DO UPDATE SET reglas = excluded.reglas, sub = excluded.sub, ts = excluded.ts")
    .bind(id, ep, JSON.stringify({ endpoint: ep }), reglas, Date.now()).run();
  if (d.prueba) {
    await db.prepare("UPDATE subs SET msg = ? WHERE id = ?").bind(JSON.stringify({ t: "ACRACB DX", b: d.lang === "en" ? "Notifications with the platform closed are on." : "Avisos con la plataforma cerrada activados.", at: Date.now() }), id).run();
    let p = { st: 0, txt: "" }; try { p = await enviaPush(env, ep); } catch (e) { p = { st: 0, txt: String(e && e.message || e).slice(0, 120) }; }
    await ultimo(db, id, { st: p.st, txt: p.txt, prueba: 1 });
    return json({ status: "ok", id, push: p }, 200, origen);
  }
  return json({ status: "ok", id }, 200, origen);
}
// del indicativo, la parte que da el país (como en la plataforma, simplificado)
const SUF = new Set(["P", "M", "MM", "AM", "QRP", "QRPP", "A", "B", "LH", "BCN"]);
function parteCall(c) {
  const p = c.split("/").filter(x => x && !SUF.has(x) && !/^\d+$/.test(x)); if (!p.length) return c;
  if (p.length > 1) { const sh = p.slice().sort((a, b) => a.length - b.length)[0]; if (sh.length <= 4 && (sh.length > 1 || /^[FGIKMNRW]$/.test(sh))) return sh; }
  return p.filter(x => /\d/.test(x)).sort((a, b) => b.length - a.length)[0] || p[0];
}
function falta(R, call) {
  if (R.x && R.x[call] != null) return R.x[call] === 1;
  const c = parteCall(call); if (!R.p) return false;
  for (let n = Math.min(8, c.length); n >= 1; n--) { const v = R.p[c.slice(0, n)]; if (v != null) return v === 1; }
  return false;
}
const grupoModo = (m, f) => { m = String(m || "").toUpperCase(); if (/SSB|USB|LSB|AM|FM|PHONE/.test(m)) return "PH"; if (/^CW/.test(m)) return "CW"; if (m) return "DG"; return ""; };
// 10.5: el mismo orden que en la plataforma: 5 entidad nueva o sin confirmar, 4 DXpedición, 3 banda nueva, 2 modo nuevo,
// 1 indicativo curioso, DX lejano, spot de un socio o activación (según los interruptores de cada aparato)
function entDe(R, call) {
  if (R.x && R.x[call] != null) return +R.x[call];
  const c = parteCall(call); if (!R.p) return null;
  for (let n = Math.min(8, c.length); n >= 1; n--) { const v = R.p[c.slice(0, n)]; if (v != null) return +v; }
  return null;
}
function km(a, b) { const r = Math.PI / 180, d1 = (b[0] - a[0]) * r, d2 = (b[1] - a[1]) * r, h = Math.sin(d1 / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(d2 / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); }
function criterio(R, s, dxp, base) {
  const en = R.lang === "en", t = (es, e) => en ? e : es, X = R.X || {}, H = new Set(R.h || []);
  if (H.has("C:" + s.call) || H.has("C:" + base)) return ["", 0];
  const dx = entDe(R, s.call);
  // 10.7: 2 m y 70 cm solo avisan si está encendido «V-UHF a tu alcance» y la estación cae dentro del alcance que calculó
  // el aparato (R.vu, en km); la distancia se mide desde el centro de tu cuadro de 1°
  const VU = ["4m", "2m", "70cm", "23cm", "SHF"].includes(s.banda);
  if (VU && !(X.vu && R.vu && R.vu[s.banda] && R.loc && s.pos && km(R.loc, s.pos) <= +R.vu[s.banda])) return ["", 0];
  // como en la plataforma: las estaciones de España solo avisan si son de un socio o una activación (con su interruptor)
  const cerca = dx === 281 && !VU;
  if (dx != null && H.has("E:" + dx + "|" + s.banda + "|" + s.mg)) return ["", 0];
  const bl = s.banda.replace("m", " m").replace("c m", " cm"), mgn = { CW: ["CW", "CW"], PH: ["fonía", "phone"], DG: ["digital", "digital"] }[s.mg];
  if (!cerca) {
    if (R.log && dx != null) { const e = R.E && R.E[dx];
      if (!e || e[0] < 2) return [e ? t("Entidad sin confirmar", "Entity not confirmed") : t("Entidad nueva", "New entity"), 5];
      if (dxp.has(s.call) || dxp.has(base)) return [t("DXpedición", "DXpedition"), 4];
      if (!String(e[1]).split(",").includes(s.banda)) return [t("Banda nueva: ", "New band: ") + bl, 3];
      if (R.lm && mgn && !String(e[2]).split(",").includes(s.mg)) return [t("Modo nuevo: ", "New mode: ") + mgn[en ? 1 : 0], 2];
    } else if (dxp.has(s.call) || dxp.has(base)) return [t("DXpedición", "DXpedition"), 4];
    if (X.cur) { const p = s.call.split("/"), suf = p.length > 1 ? p[p.length - 1] : "", core = p.reduce((a, x) => x.length > a.length ? x : a, "");
      if (suf === "MM") return [t("Móvil marítimo", "Maritime mobile"), 1];
      if (suf === "AM") return [t("Móvil aeronáutico", "Aeronautical mobile"), 1];
      if (dx === 13) return [t("Base en la Antártida", "Antarctic base"), 1];
      if (/\d{3,}/.test(core) || /^[A-Z]{2}\d{2,}[A-Z]/.test(core) || (core.length >= 7 && /^[A-Z0-9]+$/.test(core) && /\d/.test(core))) return [t("Indicativo especial", "Special event call"), 1]; }
    if (X.far && R.loc && s.pos) { const d = km(R.loc, s.pos); if (d >= 15000) return [t("DX lejano · ", "Far DX · ") + Math.round(d).toLocaleString(en ? "en-US" : "es-ES") + " km", 1]; }
  }
  if (VU) return [t("V-UHF a tu alcance · ", "V-UHF in reach · ") + bl, 1];
  if (X.soc && s.soc) return [t("Spot de un socio", "Member's spot"), 1];
  if (X.act && s.act) return [t("Activación · ", "Activation · ") + s.act.split(/\s+/).slice(0, 2).join(" "), 1];
  return ["", 0];
}
async function avisos(env) {
  const db = await d1x(env); if (!db) return;
  // 10.3: fuera las altas que nadie ha renovado en 60 días
  await db.prepare("DELETE FROM subs WHERE ts < ?").bind(Date.now() - 60 * 864e5).run();
  const { results } = await db.prepare("SELECT id, ep, reglas, enviados FROM subs ORDER BY ts DESC LIMIT 60").all();
  if (!results || !results.length) return;
  const D = { at: Date.now(), subs: results.length, sh: 0, spots: 0, enviados: 0, err: "" };
  const guarda = async () => { try { await db.prepare("INSERT INTO cfg (k, v) VALUES ('diag', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(D)).run(); } catch (e) {} };
  let spots = [];
  try {
    // 10.6: API v3 de Spothole y RBN aparte. Antes, en una sola petición con tope de 400, los skimmers de RBN se comían
    // casi todo el tope y apenas llegaban spots de clústeres humanos; ahora van en dos peticiones, cada una con su tope.
    const SH = "https://spothole.app/api/v3/spots?", HUM = "Cluster,POTA,SOTA,WWFF,WWBOTA,GMA,HEMA,ParksNPeaks,ZLOTA,WOTA,LLOTA,Towers,Tiles,PARC,HOTA,PPOTA,UKCOTA,APRSOTA,WHOTA,API", RBN = "RBN CW/RTTY,RBN FT8";
    const pide = u => fetch(u, { headers: { "User-Agent": "ACRACB-PlataformaDX/2.0 (club de radioaficionados)" }, cf: { cacheTtl: 60, cacheEverything: true } });
    const [rh, rr] = await Promise.all([pide(SH + "source=" + encodeURIComponent(HUM) + "&max_age=300&limit=400"), pide(SH + "source=" + encodeURIComponent(RBN) + "&max_age=180&limit=300")]);
    D.sh = rh.status; if (!rh.ok && !rr.ok) { D.err = "Spothole " + rh.status; await guarda(); return; }
    const lee = async r => { if (!r.ok) return []; const x = await r.json(); return Array.isArray(x) ? x : (x.spots || x.data || []); };
    let j = (await lee(rh)).concat(await lee(rr));
    const ahora = Date.now();
    for (const s of j) {
      if (/PSK/i.test(String(s.source || ""))) continue;
      const call = String(s.dx_call || s.dx || s.callsign || "").toUpperCase().replace(/[^A-Z0-9/]/g, ""); if (!call) continue;
      let f = +(s.freq ?? s.frequency); if (!(f > 0)) continue; f = f > 1e6 ? f / 1000 : f < 1000 ? f * 1000 : f; // a kHz (Spothole da Hz)
      if (f > 1e6 && !bandaDe(f)) f = f / 1000; // 10.8: por si acaso, una frecuencia en Hz de SHF
      let t = s.time ?? s.time_iso ?? s.spot_time; t = typeof t === "number" ? (t < 1e12 ? t * 1000 : t) : Date.parse(t);
      if (t && ahora - t > 5 * 60000) continue;
      const banda = bandaDe(f); if (!banda) continue;
      const la = +(s.dx_latitude ?? s.dx_lat), lo = +(s.dx_longitude ?? s.dx_lon);
      const RR = s.activity_refs || s.sig_refs, SG = (Array.isArray(s.activities) && s.activities[0]) || s.sig || "";
      const refs = RR ? [].concat(RR).map(x => typeof x === "string" ? x : (x && x.id) || "").filter(Boolean).join(" ") : "";
      spots.push({ call, f: Math.round(f * 10) / 10, banda, mg: grupoModo(s.mode || modoDe(s.comment || s.info || ""), f), modo: String(s.mode || modoDe(s.comment || s.info || "") || ""), de: String(s.de_call || s.spotter || ""),
        pos: isFinite(la) && isFinite(lo) && (la || lo) ? [la, lo] : null, act: refs ? ((SG ? SG + " " : "") + refs).trim() : "", soc: false, dc: String(s.de_continent || "") });
    }
  } catch (e) { console.warn("avisos: Spothole", String(e)); D.err = "Spothole: " + String(e && e.message || e).slice(0, 80); await guarda(); return; }
  // 10.5: también los spots que comunican los socios desde la plataforma (clúster interno, últimos 5 minutos)
  try { const { results: rs } = await db.prepare("SELECT dx, f, banda, modo, info FROM spots WHERE ts > ? AND retirado = 0").bind(Date.now() - 5 * 60000).all();
    for (const x of (rs || [])) { const b = x.banda || bandaDe(x.f); if (!b) continue; const o = spots.find(z => z.call === x.dx && Math.abs(z.f - x.f) <= 1);
      if (o) o.soc = true; else spots.push({ call: x.dx, f: x.f, banda: b, mg: grupoModo(x.modo || modoDe(x.info) || "", x.f), modo: x.modo || "", de: "", pos: null, act: "", soc: true }); } } catch (e) {}
  D.spots = spots.length;
  if (!spots.length) { await guarda(); return; }
  for (const row of results) {
    let R = {}, E = {}; try { R = JSON.parse(row.reglas || "{}"); E = JSON.parse(row.enviados || "{}"); } catch (e) {}
    if (R.mute && Date.now() < R.mute) continue;
    const bs = new Set(R.b || []), ms = new Set(R.m || []), dxp = new Set((R.d || []).map(x => String(x).toUpperCase()));
    const nuevos = [];
    for (const s of spots) {
      if (bs.size && !bs.has(s.banda)) continue;
      if (ms.size && s.mg && !ms.has(s.mg)) continue;
      // 10.8: solo lo oído desde el continente elegido (los spots de los socios y las activaciones no se filtran)
      if (R.hf && s.dc && !s.soc && !s.act && s.dc !== R.hf) continue;
      const k = s.call + "|" + s.banda; if (E[k] && Date.now() - E[k] < 6 * 3600e3) continue;
      const base = parteCall(s.call);
      let por = "", rk = 0;
      if (R.v === 2) { const c = criterio(R, s, dxp, base); por = c[0]; rk = c[1]; }
      else if (dxp.has(s.call) || dxp.has(base)) { por = R.lang === "en" ? "DXpedition" : "DXpedición"; rk = 4; }
      else if (falta(R, s.call)) { por = R.lang === "en" ? "you need it" : "te falta"; rk = 5; }
      if (por) { nuevos.push({ ...s, por, rk }); E[k] = Date.now(); }
    }
    nuevos.sort((a, b) => b.rk - a.rk);
    if (!nuevos.length) continue;
    for (const k of Object.keys(E)) if (Date.now() - E[k] > 6 * 3600e3) delete E[k];
    const x = nuevos[0], en = R.lang === "en";
    const msg = { t: `${x.call} ${en ? "on" : "en"} ${x.banda.replace("m", " m").replace("c m", " cm")} ${x.modo}`.trim(), b: `${x.f.toFixed(1)} kHz · ${x.por}${nuevos.length > 1 ? (en ? ` · and ${nuevos.length - 1} more` : ` · y ${nuevos.length - 1} más`) : ""}`, at: Date.now() };
    await db.prepare("UPDATE subs SET enviados = ?, msg = ? WHERE id = ?").bind(JSON.stringify(E), JSON.stringify(msg), row.id).run();
    try { const p = await enviaPush(env, row.ep); D.enviados++; await ultimo(db, row.id, { st: p.st, txt: p.txt, t: msg.t });
      if (p.st === 404 || p.st === 410) await db.prepare("DELETE FROM subs WHERE id = ?").bind(row.id).run(); else if (p.st >= 400) console.warn("avisos: push", p.st, p.txt); }
    catch (e) { console.warn("avisos: push", String(e)); await ultimo(db, row.id, { st: 0, txt: String(e && e.message || e).slice(0, 120) }); }
  }
  await guarda();
}

export default {
  // 10.0: disparador programado (Cron Trigger): reintentos de la difusión externa
  async scheduled(event, env, ctx) { ctx.waitUntil(reintenta(env).catch(e => console.error("reintentos", String(e)))); ctx.waitUntil(avisos(env).catch(e => console.error("avisos", String(e)))); },
  async fetch(request, env, ctx) {
    // 10.1: la reserva de Google (Apps Script) reenvía las peticiones cuando la red bloquea Cloudflare
    const origen = request.headers.get("Origin") || (/Google-Apps-Script/.test(request.headers.get("User-Agent") || "") ? ORIGENES[0] : null);
    if (origen && !ORIGENES.includes(origen)) return texto("Origen no permitido", 403, null);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cabeceras(origen) });
    const ruta = new URL(request.url).pathname;
    if (request.method === "POST" && ruta === "/spot") return spot(request, origen, env, ctx);
    if (request.method === "POST" && ruta === "/retirar") return retirar(request, origen, env);
    if (request.method === "POST" && ruta === "/socio") return compruebaSocio(request, origen, env);
    if (request.method === "POST" && ruta === "/error") return errorPagina(request, origen, env);
    if (ruta === "/ajustes" && (request.method === "GET" || request.method === "POST")) return ajustes(request, origen, env);
    if ((request.method === "GET" && (ruta === "/vapid" || ruta === "/aviso")) || (request.method === "POST" && (ruta === "/suscribir" || ruta === "/baja"))) return suscribir(request, origen, env, ruta);
    if (request.method === "GET" && ruta === "/recientes") return recientes(origen, env);
    // 10.10: hora de referencia en milisegundos, para que la plataforma compruebe si el reloj del dispositivo va bien (FT8, FT4, FT2)
    if (request.method === "GET" && ruta === "/hora") return texto(JSON.stringify({ status: "ok", t: Date.now() }), 200, origen);
    if (request.method !== "GET" && request.method !== "HEAD") return texto("Método no permitido", 405, origen);
    if (request.url.length > MAX_URL) return texto("Dirección demasiado larga", 414, origen);
    const u = new URL(request.url).searchParams.get("u");
    if (!u) return texto("ACRACB DX: intermediario activo", 200, origen);
    let destino = valida(u);
    if (!destino) return texto("Fuente no permitida", 403, origen);
    const psk = destino.hostname === "retrieve.pskreporter.info", ttl = psk ? 120 : 600;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), TIEMPO_MS);
    try {
      let r;
      for (let salto = 0; ; salto++) {
        r = await fetch(destino.toString(), {
          method: "GET", redirect: "manual", signal: ac.signal,
          headers: { "User-Agent": "ACRACB-PlataformaDX/2.0 (club de radioaficionados)", "Accept": "*/*" },
          cf: { cacheTtl: ttl, cacheEverything: true }
        });
        if (r.status < 300 || r.status > 399) break;
        const loc = r.headers.get("Location");
        const sig = loc ? valida(new URL(loc, destino).toString()) : null;
        if (!sig || salto >= MAX_SALTOS) return texto("Redirección no permitida", 502, origen);
        destino = sig;
      }
      const cl = +(r.headers.get("Content-Length") || 0);
      if (cl > MAX_BYTES) return texto("Respuesta demasiado grande", 502, origen);
      // se lee con tope de tamaño aunque la web no diga cuánto ocupa
      const lector = r.body ? r.body.getReader() : null, trozos = [];
      let total = 0;
      if (lector) for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_BYTES) { try { await lector.cancel(); } catch (e) {} return texto("Respuesta demasiado grande", 502, origen); }
        trozos.push(value);
      }
      const cuerpo = new Uint8Array(total); let o = 0; for (const c of trozos) { cuerpo.set(c, o); o += c.byteLength; }
      const h = cabeceras(origen), ct = (r.headers.get("Content-Type") || "").toLowerCase();
      // solo se devuelven datos (JSON, XML o texto), nunca HTML ejecutable
      h.set("Content-Type", ct.includes("json") ? "application/json; charset=utf-8" : ct.includes("xml") ? "text/xml; charset=utf-8" : "text/plain; charset=utf-8");
      h.set("Cache-Control", r.ok ? `public, max-age=${ttl}` : "no-store");
      return new Response(request.method === "HEAD" ? null : cuerpo, { status: r.status, headers: h });
    } catch (e) {
      return texto(e && e.name === "AbortError" ? "La fuente tardó demasiado" : "La fuente no respondió", 502, origen);
    } finally { clearTimeout(t); }
  }
};
