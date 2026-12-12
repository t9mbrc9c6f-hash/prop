'use strict';

// =====================================================================
// Configuración
// =====================================================================
const RADIO_M = 1500;                       // radio de búsqueda alrededor de ti
const CELDA = 0.004;                        // la zona se descarga por celdas de ~400 m…
const RADIO_ZONA_M = RADIO_M + 350;         // …con margen para cubrir el radio desde cualquier punto de la celda
const CACHE_MS = 7 * 24 * 60 * 60 * 1000;   // las tiendas de la zona se guardan 7 días
const TESELA = 0.02;                        // cuadrados preparados cada semana por GitHub (scripts/descargar_tiendas.py)
const SERVIDORES_OVERPASS = [               // servidores públicos y gratuitos, se prueban en orden
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';
const BARCELONA = [41.3851, 2.1734];

// Tipos de tienda de OpenStreetMap: [nombre, icono (ver index.html, t-*), género para "un/una"]
const TIPOS = {
  'shop=electronics': ['tienda de electrónica', 'rayo', 'f'],
  'shop=hardware': ['ferretería', 'herramienta', 'f'],
  'shop=doityourself': ['tienda de bricolaje', 'herramienta', 'f'],
  'shop=electrical': ['tienda de material eléctrico', 'rayo', 'f'],
  'shop=lighting': ['tienda de iluminación', 'rayo', 'f'],
  'shop=mobile_phone': ['tienda de móviles', 'movil', 'f'],
  'shop=computer': ['tienda de informática', 'portatil', 'f'],
  'shop=appliance': ['tienda de electrodomésticos', 'rayo', 'f'],
  'shop=variety_store': ['bazar', 'tienda', 'm'],
  'shop=supermarket': ['supermercado', 'carrito', 'm'],
  'shop=convenience': ['colmado', 'carrito', 'm'],
  'shop=department_store': ['grandes almacenes', 'tienda', 'p'],
  'shop=stationery': ['papelería', 'lapiz', 'f'],
  'shop=copyshop': ['copistería', 'impresora', 'f'],
  'shop=books': ['librería', 'libro', 'f'],
  'shop=newsagent': ['quiosco de prensa', 'libro', 'm'],
  'shop=kiosk': ['quiosco', 'libro', 'm'],
  'shop=tobacco': ['estanco', 'cigarro', 'm'],
  'amenity=post_office': ['oficina de Correos', 'correo', 'f'],
  'shop=watches': ['relojería', 'reloj', 'f'],
  'craft=watchmaker': ['relojero', 'reloj', 'm'],
  'shop=jewelry': ['joyería', 'brillo', 'f'],
  'shop=chemist': ['droguería', 'gota', 'f'],
  'amenity=pharmacy': ['farmacia', 'cruz', 'f'],
  'shop=cosmetics': ['tienda de cosmética', 'brillo', 'f'],
  'shop=perfumery': ['perfumería', 'brillo', 'f'],
  'shop=paint': ['tienda de pinturas', 'pincel', 'f'],
  'shop=trade': ['almacén profesional', 'herramienta', 'm'],
  'shop=bathroom_furnishing': ['tienda de baños', 'gota', 'f'],
  'shop=houseware': ['tienda de menaje', 'casa', 'f'],
  'shop=furniture': ['tienda de muebles', 'casa', 'f'],
  'shop=interior_decoration': ['tienda de decoración', 'casa', 'f'],
  'shop=bed': ['tienda de descanso', 'cama', 'f'],
  'shop=sewing': ['mercería', 'tijeras', 'f'],
  'shop=haberdashery': ['mercería', 'tijeras', 'f'],
  'shop=fabric': ['tienda de tejidos', 'tijeras', 'f'],
  'craft=tailor': ['taller de arreglos', 'tijeras', 'm'],
  'shop=tailor': ['taller de arreglos', 'tijeras', 'm'],
  'shop=dry_cleaning': ['tintorería', 'camisa', 'f'],
  'shop=laundry': ['lavandería', 'camisa', 'f'],
  'shop=photo': ['tienda de fotografía', 'camara', 'f'],
  'shop=bicycle': ['tienda de bicicletas', 'bici', 'f'],
  'shop=sports': ['tienda de deportes', 'pelota', 'f'],
  'shop=car_parts': ['tienda de recambios', 'coche', 'f'],
  'shop=car_repair': ['taller mecánico', 'coche', 'm'],
  'shop=motorcycle': ['tienda de motos', 'coche', 'f'],
  'amenity=fuel': ['gasolinera', 'surtidor', 'f'],
  'shop=locksmith': ['cerrajería', 'llave', 'f'],
  'craft=key_cutter': ['copia de llaves', 'llave', 'f'],
  'craft=shoemaker': ['zapatero', 'zapato', 'm'],
  'shop=shoe_repair': ['zapatero', 'zapato', 'm'],
  'shop=shoes': ['zapatería', 'zapato', 'f'],
  'shop=clothes': ['tienda de ropa', 'camisa', 'f'],
  'shop=bag': ['tienda de bolsos', 'bolso', 'f'],
  'shop=leather': ['marroquinería', 'bolso', 'f'],
  'shop=hearing_aids': ['centro auditivo', 'oido', 'm'],
  'shop=optician': ['óptica', 'gafas', 'f'],
  'shop=garden_centre': ['centro de jardinería', 'planta', 'm'],
  'shop=florist': ['floristería', 'planta', 'f'],
  'shop=pet': ['tienda de animales', 'pata', 'f'],
  'shop=bakery': ['panadería', 'pan', 'f'],
  'shop=pastry': ['pastelería', 'pan', 'f'],
  'shop=greengrocer': ['frutería', 'fruta', 'f'],
  'shop=butcher': ['carnicería', 'comida', 'f'],
  'shop=seafood': ['pescadería', 'pez', 'f'],
  'shop=wine': ['bodega', 'copa', 'f'],
  'shop=alcohol': ['tienda de bebidas', 'copa', 'f'],
  'shop=toys': ['juguetería', 'osito', 'f'],
  'shop=games': ['tienda de juegos', 'osito', 'f'],
  'shop=party': ['tienda de fiestas', 'fiesta', 'f'],
  'shop=gift': ['tienda de regalos', 'regalo', 'f'],
  'shop=musical_instrument': ['tienda de música', 'musica', 'f'],
  'shop=music': ['tienda de discos', 'musica', 'f'],
  'shop=baby_goods': ['tienda de bebés', 'bebe', 'f'],
  'craft=electronics_repair': ['taller de reparación', 'herramienta', 'm'],
  'shop=e-cigarette': ['tienda de vapeo', 'cigarro', 'f'],
  'shop=lottery': ['administración de lotería', 'tienda', 'f'],
  'shop=confectionery': ['tienda de golosinas', 'regalo', 'f'],
  'shop=chocolate': ['chocolatería', 'regalo', 'f'],
  'shop=coffee': ['tienda de café', 'copa', 'f'],
  'shop=tea': ['tienda de té', 'copa', 'f'],
  'shop=deli': ['charcutería', 'comida', 'f'],
  'shop=cheese': ['quesería', 'comida', 'f'],
  'shop=dairy': ['lechería', 'comida', 'f'],
  'shop=frozen_food': ['tienda de congelados', 'carrito', 'f'],
  'shop=health_food': ['tienda ecológica', 'fruta', 'f'],
  'shop=spices': ['tienda de especias', 'comida', 'f'],
  'shop=beverages': ['tienda de bebidas', 'copa', 'f'],
  'shop=nuts': ['tienda de frutos secos', 'fruta', 'f'],
  'shop=second_hand': ['tienda de segunda mano', 'tienda', 'f'],
  'shop=charity': ['tienda solidaria', 'tienda', 'f'],
  'shop=antiques': ['tienda de antigüedades', 'casa', 'f'],
  'shop=craft': ['tienda de manualidades', 'pincel', 'f'],
  'shop=art': ['galería de arte', 'pincel', 'f'],
  'shop=frame': ['tienda de marcos', 'pincel', 'f'],
  'shop=fishing': ['tienda de pesca', 'pez', 'f'],
  'shop=outdoor': ['tienda de montaña', 'pelota', 'f'],
  'shop=medical_supply': ['ortopedia', 'cruz', 'f'],
  'shop=herbalist': ['herbolario', 'planta', 'm'],
  'shop=nutrition_supplements': ['tienda de suplementos', 'cruz', 'f'],
  'shop=hairdresser_supply': ['tienda de peluquería', 'brillo', 'f'],
  'shop=curtain': ['tienda de cortinas', 'casa', 'f'],
  'shop=carpet': ['tienda de alfombras', 'casa', 'f'],
  'shop=tiles': ['tienda de azulejos', 'casa', 'f'],
  'shop=kitchen': ['tienda de cocinas', 'casa', 'f'],
  'shop=video_games': ['tienda de videojuegos', 'portatil', 'f'],
  'shop=video': ['videoclub', 'portatil', 'm'],
  'shop=anime': ['tienda de cómics', 'libro', 'f'],
  'shop=ticket': ['venta de entradas', 'tienda', 'f'],
  'shop=pawnbroker': ['casa de empeños', 'tienda', 'f'],
  'shop=gas': ['tienda de gas', 'surtidor', 'f'],
  'shop=hifi': ['tienda de sonido', 'musica', 'f'],
  'shop=radiotechnics': ['tienda de componentes electrónicos', 'rayo', 'f'],
  'shop=storage_rental': ['guardamuebles', 'casa', 'm'],
  'shop=boutique': ['boutique', 'camisa', 'f'],
  'shop=fashion_accessories': ['tienda de complementos', 'bolso', 'f'],
  'shop=wool': ['tienda de lanas', 'tijeras', 'f'],
  'shop=window_blind': ['tienda de persianas', 'casa', 'f'],
  'shop=glaziery': ['cristalería', 'casa', 'f'],
  'shop=doors': ['tienda de puertas', 'casa', 'f'],
  'shop=garden_furniture': ['tienda de muebles de jardín', 'planta', 'f'],
  'shop=hunting': ['armería', 'pelota', 'f'],
  'shop=swimming_pool': ['tienda de piscinas', 'gota', 'f'],
  'shop=water': ['tienda de agua', 'gota', 'f'],
  'shop=ice_cream': ['heladería', 'copa', 'f'],
  'shop=pasta': ['tienda de pasta fresca', 'comida', 'f'],
  'shop=farm': ['tienda de productos de granja', 'fruta', 'f'],
  'shop=perfume': ['perfumería', 'brillo', 'f'],
  'shop=massage': ['tienda de masaje', 'brillo', 'f'],
  'shop=printer_ink': ['tienda de tinta', 'impresora', 'f'],
};

// Si nada encaja: tiendas que venden un poco de todo.
const TIENDAS_GENERALISTAS = {
  'shop=variety_store': 0.5, 'shop=department_store': 0.5, 'shop=hardware': 0.4,
  'shop=doityourself': 0.4, 'shop=supermarket': 0.3, 'shop=convenience': 0.2,
};

const PALABRAS_VACIAS = new Set(('a al con de del el en la las lo los mi me para por que se sin su un una unos unas y o ' +
  'necesito busco quiero comprar donde dónde venden hay algo tienda tiendas ' +
  'amb els les per vull necessito compro on botiga ' +
  'the an for of to my some need buy where le du des pour une je mon ma').split(' '));

// =====================================================================
// Estado y utilidades
// =====================================================================
const estado = {
  pos: null,            // { lat, lon } de la persona
  terminos: [],         // nombres, sinónimos y palabras clave normalizados
  fuseTerminos: null,   // solo para erratas
  zona: null,           // { clave, elementos } tiendas descargadas
  zonaPromesa: null,
  consulta: null,       // lo que se está buscando ahora
};

const $ = (sel) => document.querySelector(sel);

function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function normalizar(texto) {
  return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

// [nombre en el idioma elegido, icono, género]
function infoTipo(tag) {
  const [nombre, icono, genero] = TIPOS[tag] || [t('tienda'), 'tienda', 'f'];
  const i = ['ca', 'en', 'fr'].indexOf(idioma);
  return [i >= 0 && NOMBRES_TIPO[tag] ? NOMBRES_TIPO[tag][i] : nombre, icono, genero];
}

// "Es una ferretería: suelen tenerlo." En castellano con artículo; en los demás, "Ferreteria: …".
function motivoTipo(tag, clave) {
  const [nombre, , genero] = infoTipo(tag);
  const tipo = idioma === 'es' ? `${{ m: 'un', f: 'una', p: 'unos' }[genero]} ${nombre}` : capitalizar(nombre);
  return t(clave, { tipo });
}

// Tipo principal de una tienda (el que aparece en TIPOS, o su valor shop=)
function tagDeTienda(t) {
  for (const k of ['shop', 'amenity', 'craft']) {
    if (t[k] && TIPOS[`${k}=${t[k]}`]) return `${k}=${t[k]}`;
  }
  return t.shop ? `shop=${t.shop}` : t.craft ? `craft=${t.craft}` : `amenity=${t.amenity}`;
}

// =====================================================================
// Mapa
// =====================================================================
const mapa = L.map('mapa', { zoomControl: false }).setView(BARCELONA, 14);
L.control.zoom({ position: 'bottomright' }).addTo(mapa);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>',
}).addTo(mapa);
const capaTiendas = L.layerGroup().addTo(mapa);
const marcadores = new Map();
let marcadorYo = null;
let circuloRadio = null;

// =====================================================================
// 1. Ubicación
// =====================================================================
// El texto de la ubicación es una dirección (se deja tal cual) o una clave de TEXTOS (se traduce).
function textoUbicacion(texto, clave) {
  estado.ubicacionClave = clave || null;
  $('#ubicacion-texto').textContent = clave ? t(clave) : texto;
}

function fijarUbicacion(lat, lon, texto, clave) {
  estado.pos = { lat, lon };
  textoUbicacion(texto, clave);
  $('#form-direccion').hidden = true;
  const icono = L.divIcon({ className: '', html: '<div class="yo"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  if (!marcadorYo) {
    marcadorYo = L.marker([lat, lon], { icon: icono, zIndexOffset: 1000 }).addTo(mapa).bindTooltip(t('estas_aqui'));
    circuloRadio = L.circle([lat, lon], {
      radius: RADIO_M, color: '#0f766e', weight: 1.5, dashArray: '5 7', fillOpacity: 0.03,
    }).addTo(mapa);
  } else {
    marcadorYo.setLatLng([lat, lon]);
    circuloRadio.setLatLng([lat, lon]);
  }
  centrarEn(L.latLng(lat, lon), 15);
  prepararZona().catch(() => {}); // empieza a descargar las tiendas ya, antes de que busques (el error se muestra aparte)
  if (estado.consulta) mostrarResultados();
}

function abrirDireccion(clave) {
  if (clave) textoUbicacion(null, clave);
  $('#form-direccion').hidden = false;
  $('#direccion').focus();
}

function pedirGPS() {
  if (!('geolocation' in navigator)) {
    abrirDireccion('ubicacion_sin');
    return;
  }
  textoUbicacion(null, 'buscando_ubicacion');
  navigator.geolocation.getCurrentPosition(
    (p) => fijarUbicacion(p.coords.latitude, p.coords.longitude, null, 'ubicacion_actual'),
    () => abrirDireccion('ubicacion_sin'),
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
  );
}

// Nominatim: como máximo 1 petición por segundo (política de uso).
// El navegador no deja cambiar el User-Agent; se identifica con el Referer de la página.
let ultimaNominatim = 0;
async function geocodificar(texto) {
  const espera = ultimaNominatim + 1100 - Date.now();
  if (espera > 0) await esperar(espera);
  ultimaNominatim = Date.now();
  const url = `${NOMINATIM_URL}?format=jsonv2&limit=1&addressdetails=1&countrycodes=es&accept-language=${idioma}&q=${encodeURIComponent(texto)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`Nominatim respondió ${r.status}`);
  const datos = await r.json();
  return datos[0] || null;
}

function direccionCorta(lugar) {
  const a = lugar.address || {};
  const calle = [a.road || a.pedestrian || a.square, a.house_number].filter(Boolean).join(' ');
  const ciudad = a.city || a.town || a.village || a.municipality;
  return [calle || lugar.name, ciudad].filter(Boolean).join(', ') || lugar.display_name;
}

// Buscador de direcciones tipo Google Maps: sugerencias mientras escribes con
// Photon (gratis, datos de OpenStreetMap). Si Photon falla, Nominatim.
const PHOTON_URL = 'https://photon.komoot.io/api/';
const ESPANA_BBOX = '-18.2,27.6,4.4,43.9';
const dir = { lista: [], activa: -1, control: null, temporizador: 0 };

// Muchas calles de Cataluña están en OSM con su nombre en catalán: si escribes
// "plaza cataluña", también se prueba "plaça catalunya".
const A_CATALAN = [[/\bc\/\s*/g, ''], [/\bcalle\b/g, 'carrer'], [/\bplaza\b/g, 'plaça'], [/\bavenida\b/g, 'avinguda'],
  [/\bavda\.?\s*/g, 'avinguda '], [/\bpaseo\b/g, 'passeig'], [/\bcataluña\b/g, 'catalunya'], [/\bpasaje\b/g, 'passatge'],
  [/\bronda\b/g, 'ronda'], [/\bgran via\b/g, 'gran via'], [/\bplazuela\b/g, 'placeta']];

function variantes(texto) {
  const t = texto.toLowerCase();
  const sinPrefijo = t.replace(/\bc\/\s*/g, '').trim();
  let cat = t;
  for (const [re, por] of A_CATALAN) cat = cat.replace(re, por);
  return [...new Set([sinPrefijo, cat.trim()])].filter(Boolean);
}

async function pedirPhoton(q, centro, senal) {
  const url = `${PHOTON_URL}?q=${encodeURIComponent(q)}&limit=8&lat=${centro.lat}&lon=${centro.lon}` +
    `&zoom=12&location_bias_scale=0.6&bbox=${ESPANA_BBOX}`;
  const r = await fetch(url, { signal: senal });
  if (!r.ok) throw new Error(`Photon respondió ${r.status}`);
  return (await r.json()).features || [];
}

async function sugerirDirecciones(texto) {
  dir.control?.abort();
  dir.control = new AbortController();
  const senal = AbortSignal.any([dir.control.signal, AbortSignal.timeout(8000)]);
  const centro = estado.pos || { lat: BARCELONA[0], lon: BARCELONA[1] };
  const respuestas = await Promise.allSettled(variantes(texto).map((q) => pedirPhoton(q, centro, senal)));
  if (respuestas.every((r) => r.status === 'rejected')) throw respuestas[0].reason;
  const features = respuestas.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));

  const vistos = new Set();
  const lista = features.filter((f) => (f.properties || {}).countrycode === 'ES').map((f, orden) => {
    const p = f.properties;
    const calle = p.street && p.housenumber ? `${p.street} ${p.housenumber}` : null;
    const principal = p.type === 'house' && calle ? calle : (p.name || calle || p.street || p.city || '');
    const detalle = [p.name && calle && principal !== calle ? calle : null,
      p.district && p.district !== p.city ? p.district : null, p.city || p.county, p.city ? null : p.state]
      .filter((x) => x && x !== principal);
    const [lon, lat] = f.geometry.coordinates;
    const cerca = distanciaM(centro, { lat, lon }) < 30000;
    return { principal, detalle: [...new Set(detalle)].join(', '), lat, lon, cerca, orden,
      corta: [principal, p.city].filter(Boolean).join(', ') };
  }).filter((s) => {
    const k = s.principal + '|' + s.detalle;
    if (!s.principal || vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
  // Primero lo que está cerca (como Google Maps); dentro de cada grupo, el orden de Photon
  lista.sort((a, b) => (b.cerca - a.cerca) || (a.orden - b.orden));
  return lista.slice(0, 6);
}

function pintarSugerenciasDir() {
  const ul = $('#sugerencias-dir');
  const input = $('#direccion');
  ul.innerHTML = dir.lista.map((s, i) => `
    <li id="dir-op-${i}" role="option" aria-selected="${i === dir.activa}" data-i="${i}">
      ${svg('i-pin')}
      <span><strong>${esc(s.principal)}</strong>${s.detalle ? `<small>${esc(s.detalle)}</small>` : ''}</span>
    </li>`).join('');
  ul.hidden = dir.lista.length === 0;
  input.setAttribute('aria-expanded', String(!ul.hidden));
  if (dir.activa >= 0) input.setAttribute('aria-activedescendant', `dir-op-${dir.activa}`);
  else input.removeAttribute('aria-activedescendant');
}

function cerrarSugerenciasDir() {
  dir.lista = [];
  dir.activa = -1;
  pintarSugerenciasDir();
}

function errorDireccion(texto) {
  const p = $('#error-dir');
  p.textContent = texto || '';
  p.hidden = !texto;
}

function elegirDireccion(s) {
  cerrarSugerenciasDir();
  errorDireccion('');
  $('#direccion').value = s.corta;
  fijarUbicacion(s.lat, s.lon, s.corta);
}

$('#direccion').addEventListener('input', () => {
  const texto = $('#direccion').value.trim();
  errorDireccion('');
  clearTimeout(dir.temporizador);
  if (texto.length < 3) { dir.control?.abort(); cerrarSugerenciasDir(); return; }
  dir.temporizador = setTimeout(async () => {
    try {
      dir.lista = await sugerirDirecciones(texto);
      dir.activa = -1;
      pintarSugerenciasDir();
    } catch (err) {
      if (err.name !== 'AbortError') cerrarSugerenciasDir();
    }
  }, 300);
});

$('#direccion').addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { cerrarSugerenciasDir(); return; }
  if (!dir.lista.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  e.preventDefault();
  const n = dir.lista.length;
  dir.activa = e.key === 'ArrowDown' ? (dir.activa + 1) % n : (dir.activa - 1 + n) % n;
  pintarSugerenciasDir();
});

// pointerdown en vez de click: así el campo no pierde el foco antes de elegir
$('#sugerencias-dir').addEventListener('pointerdown', (e) => {
  const li = e.target.closest('li[data-i]');
  if (!li) return;
  e.preventDefault();
  elegirDireccion(dir.lista[Number(li.dataset.i)]);
});

$('#direccion').addEventListener('blur', () => setTimeout(cerrarSugerenciasDir, 150));

$('#form-direccion').addEventListener('submit', async (e) => {
  e.preventDefault();
  const texto = $('#direccion').value.trim();
  if (!texto) { errorDireccion(t('dir_vacia')); return; }
  if (dir.activa >= 0) { elegirDireccion(dir.lista[dir.activa]); return; }
  clearTimeout(dir.temporizador);
  const boton = $('#btn-direccion');
  boton.disabled = true;
  boton.textContent = '…';
  try {
    let lugar = null;
    try {
      lugar = (await sugerirDirecciones(texto))[0] || null;
    } catch { /* Photon caído: se prueba Nominatim */ }
    if (!lugar) {                                 // Photon caído o sin resultados
      const n = await geocodificar(texto);
      if (n) lugar = { lat: Number(n.lat), lon: Number(n.lon), corta: direccionCorta(n) };
    }
    if (lugar) elegirDireccion(lugar);
    else errorDireccion(t('dir_no_encontrada'));
  } catch {
    errorDireccion(t('dir_error'));
  } finally {
    boton.disabled = false;
    boton.textContent = t('usar');
  }
});
$('#chip-ubicacion').addEventListener('click', () => {
  const f = $('#form-direccion');
  if (f.hidden) abrirDireccion(); else f.hidden = true;
});
$('#btn-gps').addEventListener('click', pedirGPS);

// =====================================================================
// 2. Tiendas de la zona: cuadrados preparados por GitHub o, si no hay, Overpass en directo
// =====================================================================
function claveZona(pos) {
  const lat = (Math.round(pos.lat / CELDA) * CELDA).toFixed(3);
  const lon = (Math.round(pos.lon / CELDA) * CELDA).toFixed(3);
  return { clave: `zona|${lat}|${lon}`, lat: Number(lat), lon: Number(lon) };
}

function leerZonaGuardada(clave) {
  try {
    const c = JSON.parse(localStorage.getItem(clave));
    if (c && Date.now() - c.t < CACHE_MS) return c.e;
  } catch { /* caché corrupta: se ignora */ }
  return null;
}

function guardarZona(clave, elementos) {
  // Solo se guarda una zona: se borran las anteriores (y la caché del prototipo viejo).
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (k && (k.startsWith('zona|') || k.startsWith('tiendas|'))) localStorage.removeItem(k);
  }
  try {
    localStorage.setItem(clave, JSON.stringify({ t: Date.now(), e: elementos }));
  } catch { /* almacenamiento lleno: se usa sin guardar */ }
}

// Recuadro que cubre el radio de búsqueda desde cualquier punto de la celda.
function recuadro(lat, lon) {
  const dLat = RADIO_ZONA_M / 111320;
  const dLon = RADIO_ZONA_M / (111320 * Math.cos((lat * Math.PI) / 180));
  return { s: lat - dLat, n: lat + dLat, o: lon - dLon, e: lon + dLon };
}

// Se pide un recuadro (bbox), que Overpass resuelve mucho más rápido que un círculo;
// el radio exacto de 1,5 km se aplica después, en el navegador.
function consultaZona(lat, lon) {
  const { s, n, o, e } = recuadro(lat, lon);
  const bbox = [s, o, n, e].map((x) => x.toFixed(5)).join(',');
  return `[out:json][timeout:60][bbox:${bbox}];(
    nwr["shop"];
    nwr["amenity"~"^(pharmacy|post_office|fuel)$"];
    nwr["craft"~"^(watchmaker|key_cutter|shoemaker|tailor|electronics_repair)$"];
  );out center tags;`;
}

// Solo guardamos las etiquetas que la app usa, para ocupar poco.
const TAGS_UTILES = ['name', 'brand', 'shop', 'amenity', 'craft', 'opening_hours', 'phone', 'contact:phone'];
function compactar(x) {
  const t = {};
  for (const k of TAGS_UTILES) if (x.tags?.[k]) t[k] = x.tags[k];
  return { id: `${x.type}/${x.id}`, lat: x.lat ?? x.center?.lat, lon: x.lon ?? x.center?.lon, tags: t };
}

// Prueba cada servidor; si todos fallan, espera cada vez más y vuelve a probar
// (es lo que pide el propio Overpass cuando está saturado).
const ESPERAS_ENTRE_RONDAS = [5000, 15000, 30000];

async function pedirAOverpass(url, consulta) {
  const r = await fetch(url, {
    method: 'POST',
    body: new URLSearchParams({ data: consulta }),
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const datos = JSON.parse(await r.text());                     // algunos errores llegan como HTML con código 200
  if (!Array.isArray(datos.elements) || datos.remark) throw new Error('respuesta incompleta');
  return datos.elements.map(compactar).filter((x) => x.lat != null && x.lon != null);
}

// Primero, los cuadrados que GitHub prepara cada semana (llegan en menos de un segundo).
// Devuelve null si la zona no está preparada; entonces se pregunta a Overpass en directo.
let indicePreparado;
async function zonaPreparada(lat, lon) {
  if (indicePreparado === undefined) {
    indicePreparado = fetch('datos/tiendas/indice.json', { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  const indice = await indicePreparado;
  if (!indice) return null;
  const disponibles = new Set(indice.teselas);
  const { s, n, o, e } = recuadro(lat, lon);
  const claves = [];
  for (let i = Math.floor(s / TESELA); i <= Math.floor(n / TESELA); i++) {
    for (let k = Math.floor(o / TESELA); k <= Math.floor(e / TESELA); k++) claves.push(`${i}_${k}`);
  }
  if (!claves.every((c) => disponibles.has(c))) return null;
  try {
    const partes = await Promise.all(claves.map((c) =>
      fetch(`datos/tiendas/${c}.json?v=${indice.fecha}`, { signal: AbortSignal.timeout(15000) })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))));
    return partes.flat().filter((x) => x.lat >= s && x.lat <= n && x.lon >= o && x.lon <= e);
  } catch {
    return null;
  }
}

async function descargarZona(lat, lon, alAvisar) {
  const preparada = await zonaPreparada(lat, lon);
  if (preparada) return preparada;
  const consulta = consultaZona(lat, lon);
  for (let ronda = 0; ronda <= ESPERAS_ENTRE_RONDAS.length; ronda++) {
    for (let i = 0; i < SERVIDORES_OVERPASS.length; i++) {
      alAvisar({ ronda, servidor: i });
      try {
        return await pedirAOverpass(SERVIDORES_OVERPASS[i], consulta);
      } catch { /* saturado, tiempo agotado o respuesta no válida: siguiente servidor */ }
    }
    const espera = ESPERAS_ENTRE_RONDAS[ronda];
    if (espera) {
      alAvisar({ ronda, esperando: espera / 1000 });
      await esperar(espera);
    }
  }
  throw new Error('Ningún servidor respondió');
}

function prepararZona() {
  const { clave, lat, lon } = claveZona(estado.pos);
  if (estado.zona?.clave === clave) return Promise.resolve(estado.zona);
  if (estado.zonaPromesa?.clave === clave) return estado.zonaPromesa.promesa;

  const guardada = leerZonaGuardada(clave);
  if (guardada) {
    estado.zona = { clave, elementos: guardada };
    mostrarEstadoZona(null);
    return Promise.resolve(estado.zona);
  }

  const promesa = descargarZona(lat, lon, (info) => mostrarEstadoZona('cargando', info))
    .then((elementos) => {
      guardarZona(clave, elementos);
      if (estado.zonaPromesa?.clave === clave) {
        estado.zona = { clave, elementos };
        estado.zonaPromesa = null;
        mostrarEstadoZona(null);
      }
      return { clave, elementos };
    })
    .catch((err) => {
      if (estado.zonaPromesa?.clave === clave) {
        estado.zonaPromesa = null;
        mostrarEstadoZona('error');
      }
      throw err;
    });
  estado.zonaPromesa = { clave, promesa };
  return promesa;
}

function mostrarEstadoZona(tipo, info = {}) {
  const caja = $('#estado-zona');
  if (!tipo) { caja.hidden = true; return; }
  caja.hidden = false;
  caja.classList.toggle('error', tipo === 'error');
  if (tipo === 'cargando') {
    const detalle = info.esperando
      ? t('zona_ocupada', { s: info.esperando })
      : t('zona_preparando', { intento: info.ronda ? t('intento', { n: info.ronda + 1 }) : '' });
    caja.innerHTML = `<span class="girando"></span><span>${detalle}</span>`;
  } else {
    caja.innerHTML = `<span>${esc(t('zona_error'))}</span>
      <button type="button" class="boton-enlace" id="btn-reintentar-zona">${esc(t('reintentar'))}</button>`;
    $('#btn-reintentar-zona').addEventListener('click', () => {
      prepararZona().catch(() => {});
      if (estado.consulta) mostrarResultados();
    });
  }
}

// =====================================================================
// 3. Entender lo que se busca (sin IA)
//    1) catálogo de productos  2) diccionario por tipo de tienda
//    3) nombre de una tienda   4) tiendas generalistas (suposición)
// =====================================================================
async function cargarDatos() {
  const [catalogo, categorias] = await Promise.all([
    fetch('catalogo.json').then((r) => r.json()),
    fetch('categorias.json').then((r) => r.json()),
  ]);
  // Un "término" por cada nombre, sinónimo o palabra clave, normalizado (sin tildes, minúsculas).
  // "lengua": 'es' para castellano y catalán (los de aquí), 'en' o 'fr' para inglés y francés.
  const terminos = (fuente, item, listas) => Object.entries(listas)
    .flatMap(([lengua, lista]) => (lista || []).map((texto) => ({ fuente, item, texto, lengua })));
  estado.terminos = [
    ...catalogo.flatMap((p) => terminos('producto', p, { es: [p.nombre, ...p.sinonimos], en: p.sinonimos_en, fr: p.sinonimos_fr })),
    ...categorias.flatMap((c) => terminos('categoria', c, { es: c.palabras, en: c.palabras_en, fr: c.palabras_fr })),
  ].map((t) => ({ ...t, norm: normalizar(t.texto).replace(/\s+/g, ' '), palabras: palabrasDe(t.texto) }));
  // Fuse solo se usa para tolerar erratas ("tornilos", "silicoan").
  estado.fuseTerminos = new Fuse(estado.terminos, {
    keys: ['norm'], includeScore: true, ignoreDiacritics: true, threshold: 0.3, distance: 40,
  });

}

function palabrasDe(texto) {
  return normalizar(texto).split(/[^a-z0-9ñç·'-]+/).filter((p) => p.length >= 2 && !PALABRAS_VACIAS.has(p));
}

// ¿Son la misma palabra con como mucho una letra de diferencia? ("pilla" ≈ "pila", "tornilos" ≈ "tornillos")
function casiIgual(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let cambios = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++cambios > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return cambios + (a.length - i) + (b.length - j) <= 1;
}

// Puntuación de un término frente a lo escrito: cuenta las palabras que coinciden.
// Vale si el término entero está en la búsqueda ("funda" en "funda para iphone")
// o si toda la búsqueda está en el término ("pila boto" en "pila de boto").
function puntuarTermino(q, palabrasQ, termino) {
  if (termino.norm === q) return 10000;
  const pt = termino.palabras;
  if (!pt.length || !palabrasQ.length) return 0;
  let suma = 0;
  let todasQ = true;
  for (const p of palabrasQ) {
    if (pt.includes(p)) suma += 1;
    else if (pt.some((x) => casiIgual(x, p))) suma += 0.8;
    else todasQ = false;
  }
  const todoTermino = pt.every((x) => palabrasQ.some((p) => casiIgual(x, p)));
  if (!suma || (!todasQ && !todoTermino)) return 0;
  return suma * 100 + (todasQ && todoTermino ? 50 : 0);
}

// Gana la puntuación más alta; a igualdad, el catálogo (más concreto) y después el término de longitud más parecida.
function mejorCoincidencia(texto) {
  const q = normalizar(texto).replace(/\s+/g, ' ');
  const palabrasQ = palabrasDe(texto);
  let mejor = null;
  for (const termino of estado.terminos) {
    const puntos = puntuarTermino(q, palabrasQ, termino);
    if (!puntos) continue;
    const gana = !mejor || puntos > mejor.puntos || (puntos === mejor.puntos && (
      (termino.fuente === 'producto' && mejor.fuente !== 'producto')
      || (termino.fuente === mejor.fuente
        && Math.abs(termino.norm.length - q.length) < Math.abs(mejor.norm.length - q.length))));
    if (gana) mejor = { ...termino, puntos };
  }
  if (mejor) return mejor;

  // Sin coincidencia exacta: erratas en la frase entera o en cada palabra (más estricto si es corta).
  const umbral = (s) => (s.length < 5 ? 0.1 : s.length < 7 ? 0.2 : 0.3);
  const candidatos = [q, ...palabrasQ.filter((p) => p !== q && p.length >= 4)]
    .map((s) => ({ s, r: estado.fuseTerminos.search(s)[0] }))
    .filter(({ s, r }) => r && r.score <= umbral(s))
    .sort((a, b) => a.r.score - b.r.score || b.s.length - a.s.length);
  return candidatos[0]?.r.item || null;
}

function interpretar(texto, sinDiccionario = false) {
  const m = sinDiccionario ? null : mejorCoincidencia(texto);
  if (m?.fuente === 'producto') {
    const p = m.item;
    return { tipo: 'producto', clave: p.id, texto, lengua: m.lengua, titulo: loc(p, 'nombre'), icono: iconoProducto(p), consejo: loc(p, 'consejo'), tiendas: p.tiendas };
  }
  const cat = m?.item;
  if (cat) {
    return { tipo: 'categoria', clave: `cat:${cat.id}`, texto, lengua: m.lengua, titulo: capitalizar(texto), subtitulo: loc(cat, 'nombre'), icono: iconoProducto(cat), consejo: loc(cat, 'consejo'), tiendas: cat.tiendas };
  }
  return {
    tipo: 'abierta', clave: `txt:${normalizar(texto)}`, titulo: capitalizar(texto), icono: 't-tienda', texto,
    tiendas: TIENDAS_GENERALISTAS,
    sugerencias: sugerenciasPara(texto),
  };
}

function iconoProducto(p) {
  const tag = Object.entries(p.tiendas).sort((a, b) => b[1] - a[1])[0][0];
  return `t-${infoTipo(tag)[1]}`;
}

// Icono del sprite de index.html
const svg = (id, clase = 'i') => `<svg class="${clase}" aria-hidden="true"><use href="#${id}"/></svg>`;

// "Aug Mo-Fr 10:00-14:00; PH off" → "ago lu-vi 10:00-14:00 · festivos cerrado" (según el idioma)
const DIAS_OSM = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MESES_OSM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function horarioLegible(valor) {
  const h = HORARIO_OSM[idioma];
  return valor
    .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (d) => h.dias[DIAS_OSM.indexOf(d)])
    .replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (m) => h.meses[MESES_OSM.indexOf(m)])
    .replace(/\bPH\b/g, h.PH)
    .replace(/\b(off|closed)\b/gi, h.off)
    .replace(/24\/7/, h.todo)
    .replace(/\s*;\s*/g, ' · ')
    .replace(/,(?=\d)/g, ', ');
}

function capitalizar(t) {
  const s = t.trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function sugerenciasPara(texto) {
  const vistos = new Set();
  const salida = [];
  for (const r of estado.fuseTerminos.search(normalizar(texto), { limit: 30 })) {
    if (r.score > 0.6) break;
    if (vistos.has(r.item.item)) continue;
    vistos.add(r.item.item);
    salida.push(r.item.fuente === 'producto' ? loc(r.item.item, 'nombre') : r.item.texto);
    if (salida.length === 3) break;
  }
  return salida;
}

// ---------------------------------------------------------------------
// Otros idiomas: si no se entiende lo escrito, se traduce al castellano con
// MyMemory (gratis, sin clave; unas 5.000 letras al día por dispositivo) y se
// vuelve a interpretar. Las traducciones se guardan en el móvil.
// ---------------------------------------------------------------------
const MYMEMORY_URL = 'https://api.mymemory.translated.net/get';

function leerGuardado(clave) {
  try { return JSON.parse(localStorage.getItem(clave)); } catch { return null; }
}
function guardar(clave, valor) {
  try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin espacio: no pasa nada */ }
}

async function traducir(texto, desde) {
  const clave = `trad|${desde}|${normalizar(texto)}`;
  const guardada = leerGuardado(clave);
  if (guardada) return guardada.t;
  try {
    const url = `${MYMEMORY_URL}?q=${encodeURIComponent(texto.slice(0, 200))}&langpair=${desde}|es`;
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    const d = await r.json();
    let trad = String(d?.responseData?.translatedText || '').trim();
    // Avisos del servicio (límite diario, idioma no detectado…) vienen en mayúsculas en el propio texto.
    if (Number(d?.responseStatus) !== 200 || /MYMEMORY|PLEASE SELECT|QUERY LENGTH|INVALID/i.test(trad)) return null;
    trad = trad.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
    const util = trad && normalizar(trad) !== normalizar(texto) ? trad : '';
    guardar(clave, { t: util });
    return util;
  } catch {
    return null;   // sin conexión o servicio caído: se sigue sin traducir
  }
}

// Tiendas cuyo nombre coincide con lo escrito (ej.: "Decathlon", "Mercadona")
function tiendasPorNombre(texto, elementos) {
  const q = normalizar(texto);
  if (q.length < 3) return [];
  return elementos.filter((el) => {
    const nombre = normalizar(`${el.tags.name || ''} ${el.tags.brand || ''}`);
    return nombre && (nombre.includes(q) || (q.length >= 5 && nombre.split(/\s+/).some((p) => p.startsWith(q))));
  });
}

// =====================================================================
// 4. Horario (opening_hours.js)
// =====================================================================
const hora = (d) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;

function leerHorario(el, ahora = new Date()) {
  const valor = el.tags.opening_hours;
  const desconocido = { texto: t('horario_desconocido'), clase: 'desconocido', abierta: false };
  if (!valor) return desconocido;
  try {
    const oh = new opening_hours(valor, {
      // Festivos de Cataluña (el prototipo es para Barcelona). La librería espera «Cataluña».
      lat: el.lat, lon: el.lon,
      address: { country_code: 'es', state: 'Cataluña' },
    });
    if (oh.getUnknown(ahora)) return desconocido;
    if (!oh.getState(ahora)) return { texto: t('cerrado'), clase: 'cerrado', abierta: false };
    const cambio = oh.getNextChange(ahora);
    let texto = t('abierto_24');
    if (cambio) {
      const pronto = cambio.toDateString() === ahora.toDateString() || cambio - ahora < 12 * 3600 * 1000;
      texto = pronto ? t('abierto_hasta', { h: hora(cambio) })
        : t('abierto_hasta_dia', { dia: cambio.toLocaleDateString(idioma, { weekday: 'long' }) });
    }
    return { texto, clase: 'abierto', abierta: true };
  } catch {
    return desconocido;
  }
}

// =====================================================================
// 5. Puntuación
// =====================================================================
function distanciaM(a, b) {
  const R = 6371000;
  const rad = (g) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function puntuar(el, prob, tag, motivo, consulta, confirmaciones) {
  const d = distanciaM(estado.pos, el);
  if (d > RADIO_M) return null;
  const cercania = Math.max(0, 1 - d / RADIO_M);
  const horario = leerHorario(el);
  const conf = confirmaciones[`${consulta.clave}|${el.id}`] || null;
  let puntos = prob * (0.3 + 0.7 * cercania);
  if (horario.abierta) puntos *= 1.2;
  if (conf === 'si') puntos *= 1.5;
  if (conf === 'no') puntos *= 0.3;
  return {
    el, d, horario, conf, puntos, prob, tag, motivo,
    minutos: Math.max(1, Math.round((d * 1.3) / (5000 / 60))),
  };
}

function calcularResultados(consulta, elementos) {
  const confirmaciones = leerConfirmaciones();   // una sola lectura del almacenamiento por búsqueda
  // Tiendas cuyo nombre coincide: primero, con probabilidad máxima
  const porNombre = (consulta.tipo === 'abierta' ? tiendasPorNombre(consulta.texto, elementos) : [])
    .map((el) => puntuar(el, 1, tagDeTienda(el.tags), t('motivo_nombre'), consulta, confirmaciones))
    .filter(Boolean);                          // solo las que están dentro del radio
  if (porNombre.length) {
    consulta.porNombre = true;
    return porNombre;
  }
  consulta.porNombre = false;
  const resultados = [];
  for (const el of elementos) {
    let mejor = null;
    for (const [tag, p] of Object.entries(consulta.tiendas)) {
      const [k, v] = tag.split('=');
      if (el.tags[k] === v && (!mejor || p > mejor.p)) mejor = { tag, p };
    }
    if (!mejor) continue;
    const motivo = motivoTipo(mejor.tag, consulta.tipo === 'abierta' ? 'motivo_general' : 'motivo_suelen');
    const r = puntuar(el, mejor.p, mejor.tag, motivo, consulta, confirmaciones);
    if (r) resultados.push(r);
  }
  return resultados;
}

// =====================================================================
// Pantallas
// =====================================================================
function irAResultados() {
  $('#inicio').hidden = true;
  $('#resultados').hidden = false;
  document.body.classList.add('con-resultados');
  hoja.scrollTop = 0;
  ponerHoja('medio');
}

function irAInicio() {
  cerrarRuta();
  estado.consulta = null;
  $('#inicio').hidden = false;
  $('#resultados').hidden = true;
  document.body.classList.remove('con-resultados');
  capaTiendas.clearLayers();
  hoja.scrollTop = 0;
  ponerHoja('medio');
}

function pintarResumen(c) {
  let html = `<div class="tarjeta resumen">
    <div class="resumen-cab">
      <div class="resumen-icono">${svg(c.icono)}</div>
      <div>
        <h2 class="resumen-titulo">${esc(c.titulo)}</h2>
        ${c.subtitulo ? `<div class="resumen-sub">${esc(c.subtitulo)}</div>` : ''}
      </div>
    </div>`;
  if (c.consejo) html += `<p class="consejo">${svg('i-idea')}<span>${esc(c.consejo)}</span></p>`;
  if (c.tipo === 'traduciendo') {
    html += `<p class="aviso">${svg('i-info')}<span>${esc(t('traduciendo'))}</span></p></div>`;
    $('#resumen').innerHTML = html;
    return;
  }
  if (c.tipo === 'abierta' && !c.porNombre) {
    html += `<p class="suposicion">${svg('i-aviso')}<span>${esc(t('suposicion', { q: c.texto }))}</span></p>`;
    if (c.sugerencias?.length) {
      html += `<div class="sugerencias">${esc(t('buscabas'))} ${c.sugerencias.map((s) =>
        `<button type="button" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    }
  }
  html += `<p class="aviso">${svg('i-info')}<span>${esc(t('aviso_prob'))}</span></p></div>`;
  $('#resumen').innerHTML = html;
}

async function buscar(texto) {
  if (!estado.fuseTerminos) return;
  cerrarRuta();
  $('#q').value = texto;
  $('#q').blur();
  let consulta = interpretar(texto);
  estado.consulta = consulta;
  irAResultados();
  // Palabra de otro idioma que coincide con una tienda cercana ("apple" con la app en castellano):
  // gana la tienda, no la fruta.
  if (consulta.lengua && consulta.lengua !== 'es' && consulta.lengua !== idioma && estado.pos) {
    await prepararZona().catch(() => {});
    if (estado.consulta !== consulta) return;
    if (estado.zona && tiendasPorNombre(texto, estado.zona.elementos).length) {
      consulta = interpretar(texto, true);
      estado.consulta = consulta;
    }
  }
  // Si no se entiende y la app no está en castellano, se traduce desde el idioma elegido.
  // Antes se espera a las tiendas de la zona: si es el nombre de una tienda ("Apple"), no se traduce.
  if (consulta.tipo === 'abierta' && idioma !== 'es') {
    pintarResumen({ ...consulta, tipo: 'traduciendo' });
    $('#lista').innerHTML = '<li class="esqueleto"></li><li class="esqueleto"></li>';
    if (estado.pos) await prepararZona().catch(() => {});
    const esTienda = estado.zona && tiendasPorNombre(texto, estado.zona.elementos).length;
    const traduccion = !esTienda && await traducir(texto, idioma);
    if (estado.consulta !== consulta) return;           // mientras tanto se buscó otra cosa
    const otra = traduccion ? interpretar(traduccion) : null;
    if (otra && otra.tipo !== 'abierta') {
      consulta = { ...otra, texto, titulo: otra.tipo === 'producto' ? otra.titulo : capitalizar(texto) };
      estado.consulta = consulta;
    }
  }
  await mostrarResultados();
}

async function mostrarResultados() {
  const consulta = estado.consulta;
  pintarResumen(consulta);
  $('#lista').innerHTML = '';
  capaTiendas.clearLayers();

  if (!estado.pos) {
    $('#mensaje').innerHTML = `<div class="mensaje">${esc(t('dime_desde'))}</div>`;
    abrirDireccion();
    return;
  }

  $('#mensaje').innerHTML = '';
  if (!estado.zona || estado.zona.clave !== claveZona(estado.pos).clave) {
    $('#lista').innerHTML = '<li class="esqueleto"></li><li class="esqueleto"></li><li class="esqueleto"></li>';
  }
  let zona;
  try {
    zona = await prepararZona();
  } catch {
    if (estado.consulta !== consulta) return;
    $('#lista').innerHTML = '';
    $('#mensaje').innerHTML = `<div class="mensaje">${esc(t('osm_saturado'))}<br>
      <button type="button" class="boton boton-primario" id="btn-reintentar">${esc(t('reintentar'))}</button></div>`;
    $('#btn-reintentar').addEventListener('click', mostrarResultados);
    return;
  }
  if (estado.consulta !== consulta) return;   // mientras esperaba se buscó otra cosa
  const resultados = calcularResultados(consulta, zona.elementos);
  pintarResumen(consulta);                    // por si cambió (búsqueda por nombre)
  pintarLista(resultados);
}

function textoDistancia(d) {
  const km = (d / 1000).toFixed(1);
  return d < 1000 ? `${Math.round(d / 10) * 10} m` : `${idioma === 'en' ? km : km.replace('.', ',')} km`;
}

function nivelProb(p) {
  const nivel = p >= 0.75 ? 'alta' : p >= 0.45 ? 'media' : 'baja';
  return [nivel, t(`prob_${nivel}`)];
}

function pintarLista(resultados) {
  estado.resultados = resultados;
  resultados.sort((a, b) => b.puntos - a.puntos);
  const candidatas = estado.soloAbiertas ? resultados.filter((r) => r.horario.abierta) : resultados;
  const visibles = candidatas.filter((r, i) => i < 25 || r.conf); // las marcadas se ven siempre, para poder desmarcarlas
  capaTiendas.clearLayers();
  marcadores.clear();

  const filtro = `<button type="button" class="filtro" id="btn-abiertas" aria-pressed="${!!estado.soloAbiertas}">
    <span class="filtro-punto"></span>${esc(t('solo_abiertas'))}</button>`;
  if (!visibles.length) {
    $('#lista').innerHTML = '';
    $('#mensaje').innerHTML = (resultados.length ? `<div class="lista-cab">${filtro}</div>` : '')
      + `<div class="mensaje">${esc(t(resultados.length ? 'sin_abiertas' : 'sin_tiendas'))}</div>`;
    return;
  }
  const cuantas = candidatas.length > visibles.length ? t('n_de_m', { n: visibles.length, m: candidatas.length })
    : visibles.length === 1 ? t('una_tienda') : t('n_tiendas', { n: visibles.length });
  $('#mensaje').innerHTML = `<div class="lista-cab"><span>${esc(cuantas)} · ${esc(t('orden'))}</span>${filtro}</div>`;

  $('#lista').innerHTML = visibles.map((r, i) => {
    const tags = r.el.tags;
    const [tipoNombre, icono] = infoTipo(r.tag);
    const nombre = tags.name || capitalizar(tipoNombre);
    const tel = (tags.phone || tags['contact:phone'] || '').split(';')[0].trim();
    const [nivel, nivelTexto] = nivelProb(r.prob);
    return `<li class="tarjeta tienda" data-id="${esc(r.el.id)}">
      <div class="tienda-icono">${svg(`t-${icono}`)}<span class="tienda-num" aria-label="${esc(t('puesto', { n: i + 1 }))}">${i + 1}</span></div>
      <div class="tienda-cuerpo">
        <h3 class="tienda-nombre">${esc(nombre)}</h3>
        <div class="tienda-tipo">${esc(capitalizar(tipoNombre))}</div>
        <div class="tienda-datos">
          <span class="pastilla ${r.horario.clase}">${esc(r.horario.texto)}</span>
          <span class="andando">${svg('i-andar')}${r.minutos} min · ${textoDistancia(r.d)}</span>
        </div>
        <div class="prob">
          <div class="prob-barra ${nivel}"><i style="width:${Math.round(r.prob * 100)}%"></i></div>
          <div class="prob-texto"><span><strong>${nivelTexto}</strong> · ${Math.round(r.prob * 100)} %</span></div>
          <div class="prob-texto"><span>${esc(r.motivo)}</span></div>
        </div>
        ${tags.opening_hours ? `<div class="horario-raw">${esc(t('horario', { h: horarioLegible(tags.opening_hours) }))}</div>` : ''}
        <div class="acciones">
          <button type="button" class="boton boton-primario boton-llegar" data-ruta>${svg('i-ruta')}<span>${esc(t('como_llegar'))}</span></button>
          ${tel ? `<a class="boton boton-secundario boton-icono" href="tel:${esc(tel.replace(/\s/g, ''))}" aria-label="${esc(t('llamar_a', { tel }))}" title="${esc(t('llamar_a', { tel }))}">${svg('i-telefono')}</a>` : ''}
          <button type="button" class="boton boton-secundario boton-icono" data-compartir aria-label="${esc(t('compartir'))}" title="${esc(t('compartir'))}">${svg('i-compartir')}</button>
        </div>
        <div class="feedback">
          <span class="feedback-pregunta">${esc(t(r.conf === 'si' ? 'marcaste_si' : r.conf === 'no' ? 'marcaste_no' : 'fuiste'))}</span>
          <button type="button" data-conf="si" class="${r.conf === 'si' ? 'marcado-si' : ''}" aria-pressed="${r.conf === 'si'}">${svg('i-si')}${esc(t('lo_tenian'))}</button>
          <button type="button" data-conf="no" class="${r.conf === 'no' ? 'marcado-no' : ''}" aria-pressed="${r.conf === 'no'}">${svg('i-no')}${esc(t('no_lo_tenian'))}</button>
        </div>
      </div>
    </li>`;
  }).join('');

  const limites = L.latLngBounds([[estado.pos.lat, estado.pos.lon]]);
  visibles.forEach((r, i) => {
    const top = i < 3;
    const tam = top ? 34 : 28;
    const icono = L.divIcon({
      className: '', html: `<div class="pin${top ? ' top' : ''}"><span>${i + 1}</span></div>`,
      iconSize: [tam, tam], iconAnchor: [tam / 2, tam],
    });
    const m = L.marker([r.el.lat, r.el.lon], { icon: icono, zIndexOffset: top ? 500 - i : -i })
      .bindTooltip(esc(r.el.tags.name || infoTipo(r.tag)[0]), { offset: [0, -tam] })
      .on('click', () => seleccionar(r.el.id, true))
      .addTo(capaTiendas);
    marcadores.set(r.el.id, m);
    if (i < 6) limites.extend([r.el.lat, r.el.lon]);
  });
  estado.limites = limites;
  encuadrar();
}

// Encaja en el mapa tu posición y las mejores tiendas, en la parte que no tapan el buscador ni la hoja.
function encuadrar() {
  if (!estado.limites || mapa.getSize().x === 0) return;
  mapa.fitBounds(estado.limites, { ...margenesMapa(), maxZoom: 17 });
}

function seleccionar(id, desdeMapa) {
  document.querySelectorAll('.tienda.activa').forEach((x) => x.classList.remove('activa'));
  document.querySelectorAll('.pin.activo').forEach((x) => x.classList.remove('activo'));
  const li = document.querySelector(`.tienda[data-id="${CSS.escape(id)}"]`);
  const m = marcadores.get(id);
  m?.getElement()?.querySelector('.pin')?.classList.add('activo');
  if (!li) return;
  li.classList.add('activa');
  if (desdeMapa) {
    if (esMovil()) {
      ponerHoja('medio');
      $('#hoja').scrollTo({ top: li.offsetTop - 28, behavior: 'smooth' });
    } else {
      li.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  } else if (m) {
    centrarEn(m.getLatLng(), mapa.getZoom());
    m.openTooltip();
  }
}

// =====================================================================
// 7. Cómo llegar: ruta a pie dentro de la app (OSRM de FOSSGIS, gratis y sin clave)
//    Se pide la ruta al pulsar "Cómo llegar" y, si te desvías, como mucho una vez cada 15 s.
// =====================================================================
const RUTAS_URL = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot';
const capaRuta = L.layerGroup().addTo(mapa);
const ruta = { activa: false, siguiendo: false, vigilante: null, ultimaPeticion: 0 };

// Metros entre dos puntos [lat, lon] (aproximación plana: sobra para distancias de barrio)
function metros(a, b) {
  const x = (b[1] - a[1]) * 111320 * Math.cos(((a[0] + b[0]) / 2) * Math.PI / 180);
  const y = (b[0] - a[0]) * 110540;
  return Math.hypot(x, y);
}

async function pedirRuta(desde, hasta) {
  const url = `${RUTAS_URL}/${desde[1]},${desde[0]};${hasta[1]},${hasta[0]}?overview=full&geometries=geojson&steps=true`;
  const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const d = await r.json();
  if (d.code !== 'Ok' || !d.routes?.length) throw new Error(d.code || 'sin ruta');
  const res = d.routes[0];
  const puntos = res.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
  // Distancia acumulada en cada punto, para saber cuánto falta
  const acumulada = [0];
  for (let i = 1; i < puntos.length; i++) acumulada.push(acumulada[i - 1] + metros(puntos[i - 1], puntos[i]));
  return { puntos, acumulada, total: acumulada.at(-1), velocidad: res.distance / Math.max(res.duration, 1), pasos: simplificarPasos(res.legs[0].steps, puntos) };
}

// OSRM da muchos pasos cortos al cruzar en los chaflanes del Eixample. Se juntan los de la
// misma calle y se ignora un tramo corto que vuelve a la calle de antes (calle A → B 20 m → A).
function simplificarPasos(pasos, puntos) {
  const base = pasos.map((s) => ({
    tipo: s.maneuver.type, giro: s.maneuver.modifier || 'straight', salida: s.maneuver.exit, calle: s.name || '',
    distancia: s.distance, lugar: [s.maneuver.location[1], s.maneuver.location[0]],
  }));
  const salida = [];
  for (let i = 0; i < base.length; i++) {
    const p = base[i];
    const prev = salida.at(-1);
    const siguiente = base[i + 1];
    if (prev && p.tipo !== 'arrive' && prev.tipo !== 'arrive') {
      const mismaCalle = p.calle && p.calle === prev.calle;
      const rodeoCorto = p.distancia < 40 && siguiente && siguiente.tipo !== 'arrive' && siguiente.calle === prev.calle;
      if (mismaCalle || rodeoCorto) { prev.distancia += p.distancia; continue; }
    }
    salida.push({ ...p });
  }
  // Índice del punto de la ruta donde está cada maniobra
  let desde = 0;
  for (const p of salida) {
    let mejor = desde;
    for (let i = desde; i < puntos.length; i++) if (metros(puntos[i], p.lugar) < metros(puntos[mejor], p.lugar)) mejor = i;
    p.indice = mejor;
    desde = mejor;
  }
  return salida;
}

function textoPaso(p, destino) {
  if (p.tipo === 'depart') return p.calle ? t('paso_salida_calle', { calle: p.calle }) : t('paso_salida');
  if (p.tipo === 'arrive') return t('paso_llegada', { destino });
  const calle = p.calle ? t('paso_calle', { calle: p.calle }) : '';
  if ((p.tipo === 'roundabout' || p.tipo === 'rotary') && p.salida) return t('paso_rotonda', { n: p.salida }) + calle;
  return t(`paso_${p.giro}`) + calle;
}

const GIRO_GRADOS = { straight: 0, 'slight right': 45, right: 90, 'sharp right': 135, 'slight left': -45, left: -90, 'sharp left': -135 };
function iconoPaso(p) {
  if (p.tipo === 'arrive') return svg('i-bandera');
  if (p.tipo === 'depart') return svg('i-andar');
  if (p.tipo === 'roundabout' || p.tipo === 'rotary') return svg('i-rotonda');
  if (p.giro === 'uturn') return svg('i-vuelta');
  return `<span class="giro" style="transform:rotate(${GIRO_GRADOS[p.giro] ?? 0}deg)">${svg('i-flecha')}</span>`;
}

// Punto de la ruta más cercano a donde estás: índice y distancia en metros
function puntoMasCercano(pos) {
  let mejor = 0;
  let dist = Infinity;
  ruta.datos.puntos.forEach((p, i) => { const d = metros(pos, p); if (d < dist) { dist = d; mejor = i; } });
  return { indice: mejor, dist };
}

async function abrirRuta(r) {
  const nombre = r.el.tags.name || capitalizar(infoTipo(r.tag)[0]);
  Object.assign(ruta, { activa: true, tienda: r, nombre, destino: [r.el.lat, r.el.lon], datos: null, error: false, aviso: null, llegado: false });
  document.body.classList.add('en-ruta');
  $('#resultados').hidden = true;
  $('#ruta').hidden = false;
  $('#ruta-pasos').hidden = false;
  scrollTo(0, 0);
  hoja.scrollTop = 0;
  ponerHoja('medio');
  pintarRuta();
  setTimeout(() => mapa.invalidateSize(), 0);
  await calcularRuta([estado.pos.lat, estado.pos.lon]);
}

async function calcularRuta(desde) {
  ruta.ultimaPeticion = Date.now();
  try {
    ruta.datos = await pedirRuta(desde, ruta.destino);
    ruta.error = false;
    ruta.aviso = null;
  } catch {
    if (!ruta.datos) ruta.error = true;
  }
  if (!ruta.activa) return;
  dibujarRuta();
  pintarRuta();
}

function dibujarRuta() {
  capaRuta.clearLayers();
  capaTiendas.clearLayers();
  L.marker(ruta.destino, {
    icon: L.divIcon({ className: '', html: '<div class="pin top activo"><span>★</span></div>', iconSize: [34, 34], iconAnchor: [17, 34] }),
  }).bindTooltip(esc(ruta.nombre)).addTo(capaRuta);
  if (!ruta.datos) return;
  L.polyline(ruta.datos.puntos, { color: '#fff', weight: 9, opacity: 0.9 }).addTo(capaRuta);
  L.polyline(ruta.datos.puntos, { color: '#2563eb', weight: 5.5, opacity: 0.95 }).addTo(capaRuta);
  if (!ruta.siguiendo) mapa.fitBounds(L.latLngBounds(ruta.datos.puntos), { ...margenesMapa(), maxZoom: 18 });
}

// Lo que falta desde donde estás (o desde el principio si no te está siguiendo)
function estadoRuta() {
  const { datos } = ruta;
  const indice = ruta.siguiendo && ruta.cercano ? ruta.cercano.indice : 0;
  const falta = datos.total - datos.acumulada[indice];
  const proximo = datos.pasos.find((p) => p.indice > indice && p.tipo !== 'depart') || datos.pasos.at(-1);
  const hastaProximo = Math.max(0, datos.acumulada[proximo.indice] - datos.acumulada[indice]);
  return { falta, minutos: Math.max(1, Math.round(falta / datos.velocidad / 60)), proximo, hastaProximo };
}

function pintarRuta() {
  const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${ruta.destino[0]},${ruta.destino[1]}&travelmode=walking`;
  let cuerpo = '';
  if (ruta.error) {
    cuerpo = `<p class="suposicion">${svg('i-aviso')}<span>${esc(t('ruta_error'))}</span></p>
      <a class="boton boton-primario" href="${gmaps}" target="_blank" rel="noopener">${esc(t('abrir_gmaps'))}</a>`;
  } else if (!ruta.datos) {
    cuerpo = `<p class="ruta-cargando"><span class="girando">${svg('i-ruta')}</span>${esc(t('calculando_ruta'))}</p>`;
  } else if (ruta.llegado) {
    cuerpo = `<div class="ruta-proximo llegado">${svg('i-bandera')}<strong>${esc(t('has_llegado', { destino: ruta.nombre }))}</strong></div>`;
  } else {
    const e = estadoRuta();
    const llegada = new Date(Date.now() + e.minutos * 60000);
    cuerpo = `<div class="ruta-resumen"><strong>${e.minutos} min</strong> · ${textoDistancia(e.falta)}
        <span>${esc(t('llegada', { h: hora(llegada) }))}</span></div>
      ${ruta.aviso ? `<p class="aviso">${svg('i-info')}<span>${esc(t(ruta.aviso))}</span></p>` : ''}
      <div class="ruta-proximo">${iconoPaso(e.proximo)}<div>
        ${(e.proximo.tipo !== 'arrive' || ruta.siguiendo) && e.hastaProximo >= 15 ? `<small>${esc(t('en_dist', { d: textoDistancia(e.hastaProximo) }))}</small>` : ''}
        <strong>${esc(textoPaso(e.proximo, ruta.nombre))}</strong></div></div>
      <div class="ruta-botones">
        <button type="button" class="boton ${ruta.siguiendo ? 'boton-secundario' : 'boton-primario'}" id="btn-seguir">
          ${svg(ruta.siguiendo ? 'i-no' : 'i-gps')}${esc(t(ruta.siguiendo ? 'parar' : 'empezar'))}</button>
        <a class="boton boton-secundario" href="${gmaps}" target="_blank" rel="noopener">${esc(t('abrir_gmaps'))}</a>
      </div>
      ${ruta.siguiendo ? `<p class="ruta-siguiendo"><span class="punto-vivo"></span>${esc(t('siguiendo'))}</p>` : ''}`;
  }
  $('#ruta').innerHTML = `<div class="tarjeta ruta-tarjeta">
      <button type="button" class="boton-enlace ruta-volver" id="btn-volver">${svg('i-volver')}${esc(t('volver'))}</button>
      <h2 class="ruta-destino">${esc(ruta.nombre)}</h2>
      ${cuerpo}
    </div>`;
  // Lista de pasos (debajo del mapa en el móvil)
  if (ruta.datos && !ruta.error) {
    const actual = ruta.llegado ? null : estadoRuta().proximo;
    $('#ruta-pasos').innerHTML = `<h3>${esc(t('pasos'))}</h3><ol class="pasos-ruta">${ruta.datos.pasos.map((p) =>
      `<li class="${p === actual ? 'actual' : ''}">${iconoPaso(p)}<span>${esc(textoPaso(p, ruta.nombre))}</span>
        ${p.tipo !== 'arrive' ? `<small>${textoDistancia(p.distancia)}</small>` : ''}</li>`).join('')}</ol>
      <p class="ruta-datos">${esc(t('ruta_datos'))}</p>`;
  } else {
    $('#ruta-pasos').innerHTML = '';
  }
}

function seguir() {
  if (!navigator.geolocation) { ruta.aviso = 'gps_necesario'; pintarRuta(); return; }
  ruta.siguiendo = true;
  ruta.llegado = false;
  pintarRuta();
  ruta.vigilante = navigator.geolocation.watchPosition(nuevaPosicion, () => {
    pararSeguimiento();
    ruta.aviso = 'gps_necesario';
    pintarRuta();
  }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 });
}

function pararSeguimiento() {
  if (ruta.vigilante != null) navigator.geolocation.clearWatch(ruta.vigilante);
  ruta.vigilante = null;
  ruta.siguiendo = false;
  ruta.cercano = null;
  if (marcadorYo && estado.pos) marcadorYo.setLatLng([estado.pos.lat, estado.pos.lon]);
}

function nuevaPosicion(p) {
  if (!ruta.activa || !ruta.datos) return;
  const pos = [p.coords.latitude, p.coords.longitude];
  marcadorYo?.setLatLng(pos);
  centrarEn(pos, Math.max(mapa.getZoom(), 17));
  if (metros(pos, ruta.destino) < 20) {
    ruta.llegado = true;
    pararSeguimiento();
    marcadorYo?.setLatLng(pos);
    pintarRuta();
    return;
  }
  ruta.cercano = puntoMasCercano(pos);
  // Desviado más de 35 m (con una señal GPS fiable): ruta nueva desde aquí, como mucho cada 15 s
  const desviado = ruta.cercano.dist > 35 && p.coords.accuracy < 50;
  ruta.aviso = desviado ? 'recalculando' : null;
  if (desviado && Date.now() - ruta.ultimaPeticion > 15000) {
    calcularRuta(pos).then(() => { if (ruta.siguiendo) ruta.cercano = puntoMasCercano(pos); pintarRuta(); });
  }
  pintarRuta();
}

function cerrarRuta() {
  if (!ruta.activa) return;
  pararSeguimiento();
  ruta.activa = false;
  capaRuta.clearLayers();
  document.body.classList.remove('en-ruta');
  $('#ruta').hidden = true;
  $('#ruta-pasos').hidden = true;
  $('#resultados').hidden = false;
  ponerHoja('medio');
}

$('#ruta').addEventListener('click', (e) => {
  if (e.target.closest('#btn-volver')) {
    const id = ruta.tienda.el.id;
    cerrarRuta();
    pintarLista(estado.resultados);
    seleccionar(id, false);
    document.querySelector(`.tienda[data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center' });
  } else if (e.target.closest('#btn-seguir')) {
    if (ruta.siguiendo) { pararSeguimiento(); pintarRuta(); } else seguir();
  }
});

// Compartir una tienda: menú del móvil (WhatsApp, etc.) o, si no hay, copiar el enlace
async function compartirTienda(r) {
  const nombre = r.el.tags.name || capitalizar(infoTipo(r.tag)[0]);
  const url = `https://www.google.com/maps/search/?api=1&query=${r.el.lat},${r.el.lon}`;
  const texto = `${nombre} · ${capitalizar(infoTipo(r.tag)[0])}`;
  if (navigator.share) {
    try { await navigator.share({ title: nombre, text: texto, url }); } catch { /* cancelado */ }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${texto}\n${url}`);
    avisoFlotante(t('copiado'));
  } catch { /* sin portapapeles */ }
}

function avisoFlotante(texto) {
  const caja = $('#aviso-flotante');
  caja.textContent = texto;
  caja.hidden = false;
  clearTimeout(avisoFlotante.temporizador);
  avisoFlotante.temporizador = setTimeout(() => { caja.hidden = true; }, 2200);
}

// =====================================================================
// 6. Confirmaciones locales
// =====================================================================
function leerConfirmaciones() {
  try { return JSON.parse(localStorage.getItem('confirmaciones')) || {}; } catch { return {}; }
}
function guardarConfirmacion(clave, tiendaId, valor) {
  const todas = leerConfirmaciones();
  const k = `${clave}|${tiendaId}`;
  if (todas[k] === valor) delete todas[k];   // pulsar otra vez lo desmarca
  else todas[k] = valor;
  guardar('confirmaciones', todas);   // si el almacenamiento está lleno, no rompe el botón
}

// =====================================================================
// Eventos
// =====================================================================
$('#form-busqueda').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('#q').value.trim();
  if (texto) buscar(texto);
});
$('#q').addEventListener('search', () => { if (!$('#q').value) irAInicio(); }); // al borrar con la ✕

document.addEventListener('click', (e) => {
  const chip = e.target.closest('button[data-q]');
  if (chip) buscar(chip.dataset.q);
});

$('#lista').addEventListener('click', (e) => {
  const li = e.target.closest('.tienda');
  if (!li) return;
  const boton = e.target.closest('button[data-conf]');
  if (boton) {
    guardarConfirmacion(estado.consulta.clave, li.dataset.id, boton.dataset.conf);
    pintarLista(estado.zona ? calcularResultados(estado.consulta, estado.zona.elementos) : estado.resultados);
    seleccionar(li.dataset.id, false);
    document.querySelector(`.tienda[data-id="${CSS.escape(li.dataset.id)}"]`)?.scrollIntoView({ block: 'center' });
    return;
  }
  const r = estado.resultados.find((x) => String(x.el.id) === li.dataset.id);
  if (e.target.closest('[data-ruta]')) { abrirRuta(r); return; }
  if (e.target.closest('[data-compartir]')) { compartirTienda(r); return; }
  if (e.target.closest('a')) return;
  seleccionar(li.dataset.id, false);
});

$('#mensaje').addEventListener('click', (e) => {
  if (!e.target.closest('#btn-abiertas')) return;
  estado.soloAbiertas = !estado.soloAbiertas;
  pintarLista(estado.resultados);
});

// =====================================================================
// Móvil: mapa a pantalla completa y hoja deslizable (como Google Maps).
// La hoja tiene tres alturas: abajo (se ve el mapa), medio y arriba (se ve la lista).
// =====================================================================
const hoja = $('#hoja');
let alturaHoja = 'medio';
const esMovil = () => innerWidth < 900;

function alturasHoja() {
  const tope = $('.cabecera').getBoundingClientRect().bottom + 8;
  return { abajo: 116, medio: Math.round(innerHeight * 0.48), arriba: Math.round(innerHeight - tope) };
}

// Mueve la hoja para que se vean "visible" píxeles; el mapa sabe cuánto queda tapado.
function moverHoja(visible, animar) {
  hoja.classList.toggle('animando', animar);
  hoja.style.transform = `translateY(${innerHeight - visible}px)`;
  document.documentElement.style.setProperty('--hoja-visible', `${visible}px`);
}

function ponerHoja(cual, animar = true) {
  if (!esMovil()) { hoja.style.transform = ''; return; }
  alturaHoja = cual;
  hoja.classList.toggle('arriba', cual === 'arriba');
  if (cual !== 'arriba') hoja.scrollTop = hoja.scrollTop; // la lista no se desplaza si la hoja no está arriba
  moverHoja(alturasHoja()[cual], animar);
}

// Arrastre con el dedo. Si la hoja está arriba y la lista no está al principio, se desplaza la lista.
let arrastre = null;
hoja.addEventListener('touchstart', (e) => {
  if (!esMovil() || e.touches.length > 1) return;
  arrastre = { y0: e.touches[0].clientY, t0: Date.now(), inicio: alturasHoja()[alturaHoja], moviendo: false };
}, { passive: true });

hoja.addEventListener('touchmove', (e) => {
  if (!arrastre) return;
  const dy = e.touches[0].clientY - arrastre.y0;
  if (!arrastre.moviendo) {
    if (Math.abs(dy) < 6) return;
    // Arriba: solo se arrastra hacia abajo y con la lista al principio; si no, se desplaza la lista
    if (alturaHoja === 'arriba' && (dy < 0 || hoja.scrollTop > 0)) { arrastre = null; return; }
    arrastre.moviendo = true;
  }
  e.preventDefault();
  const a = alturasHoja();
  moverHoja(Math.min(a.arriba, Math.max(a.abajo - 40, arrastre.inicio - dy)), false);
}, { passive: false });

hoja.addEventListener('touchend', (e) => {
  if (!arrastre?.moviendo) { arrastre = null; return; }
  const dy = e.changedTouches[0].clientY - arrastre.y0;
  const velocidad = dy / Math.max(1, Date.now() - arrastre.t0);   // px/ms, positivo hacia abajo
  const visible = arrastre.inicio - dy;
  const orden = ['abajo', 'medio', 'arriba'];
  const a = alturasHoja();
  let cual = orden.reduce((m, k) => (Math.abs(a[k] - visible) < Math.abs(a[m] - visible) ? k : m), 'medio');
  // Un gesto rápido salta a la altura siguiente aunque no haya llegado
  if (Math.abs(velocidad) > 0.5) {
    const i = orden.indexOf(alturaHoja) + (velocidad < 0 ? 1 : -1);
    cual = orden[Math.min(2, Math.max(0, i))];
  }
  arrastre = null;
  ponerHoja(cual);
  setTimeout(encuadrarSegunPantalla, 260);
});

// Tocar el asa alterna entre medio y arriba (y sube si estaba abajo)
hoja.querySelector('.hoja-asa').addEventListener('click', () => {
  ponerHoja(alturaHoja === 'arriba' ? 'medio' : 'arriba');
});

// Márgenes para encajar cosas en el mapa sin que las tapen el buscador ni la hoja
function margenesMapa() {
  if (!esMovil()) return { padding: [40, 40] };
  const arriba = $('.cabecera').getBoundingClientRect().bottom + 16;
  const abajo = Math.min(alturasHoja()[alturaHoja], innerHeight * 0.6) + 16;
  return { paddingTopLeft: [24, arriba], paddingBottomRight: [24, abajo] };
}

// Centra un punto en la parte visible del mapa
function centrarEn(latlng, zoom) {
  if (!esMovil()) { mapa.setView(latlng, zoom); return; }
  const m = margenesMapa();
  const desplazamiento = (m.paddingBottomRight[1] - m.paddingTopLeft[1]) / 2;
  const punto = mapa.project(latlng, zoom).add([0, desplazamiento]);
  mapa.setView(mapa.unproject(punto, zoom), zoom);
}

function encuadrarSegunPantalla() {
  if (ruta.activa && ruta.datos && !ruta.siguiendo) mapa.fitBounds(L.latLngBounds(ruta.datos.puntos), { ...margenesMapa(), maxZoom: 18 });
  else if (!ruta.activa && estado.consulta) encuadrar();
}

addEventListener('resize', () => {
  mapa.invalidateSize();
  ponerHoja(alturaHoja, false);
});


// =====================================================================
// Arranque
// =====================================================================
// =====================================================================
// Idioma: textos de la página, ejemplos y, si hay una búsqueda, se repite en el nuevo idioma
// =====================================================================
function aplicarIdioma() {
  document.documentElement.lang = idioma;
  document.title = t('titulo');
  document.querySelector('meta[name="description"]').content = t('descripcion');
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll('[data-t-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.tPlaceholder); });
  document.querySelectorAll('[data-t-aria-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.tAriaLabel)));
  $('#ejemplos').innerHTML = EJEMPLOS[idioma].map(([texto, q]) =>
    `<button type="button" data-q="${esc(q)}">${esc(texto)}</button>`).join('');
  if (estado.ubicacionClave) textoUbicacion(null, estado.ubicacionClave);
  marcadorYo?.setTooltipContent(t('estas_aqui'));
  $('#idioma').value = idioma;
}

$('#idioma').innerHTML = Object.entries(IDIOMAS).map(([codigo, nombre]) => `<option value="${codigo}">${nombre}</option>`).join('');
$('#idioma').addEventListener('change', (e) => {
  idioma = e.target.value;
  try { localStorage.setItem('idioma', idioma); } catch { /* sin almacenamiento: solo para esta visita */ }
  aplicarIdioma();
  if (ruta.activa) pintarRuta();
  else if (estado.consulta) buscar(estado.consulta.texto);
});
aplicarIdioma();

// La cabecera cambia de alto (formulario de dirección, sugerencias): la hoja se recoloca
new ResizeObserver(() => ponerHoja(alturaHoja, false)).observe($('.cabecera'));
ponerHoja('medio', false);

cargarDatos().catch(() => {
  $('#inicio').insertAdjacentHTML('afterbegin', `<p class="suposicion">${esc(t('datos_error'))}</p>`);
});
pedirGPS();
