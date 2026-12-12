# Prop (prototipo)

*Lo que necesitas, cerca de ti.* «Prop» significa «cerca» en catalán.

Escribes lo que necesitas y te muestra las tiendas cercanas (1,5 km) donde es más
probable encontrarlo. Sin backend, sin claves, sin coste.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Página. Carga Leaflet, Fuse.js y opening_hours.js desde jsDelivr |
| `idiomas.js` | Textos de la app en castellano, catalán, inglés y francés, y el idioma elegido |
| `app.js` | Toda la lógica: ubicación, descarga de la zona, búsqueda, horario, puntuación, confirmaciones |
| `catalogo.json` | 53 productos concretos con sinónimos (castellano/catalán, inglés y francés aparte), nombre y consejo en los 4 idiomas y probabilidades por tipo de tienda |
| `categorias.json` | 64 grupos de tiendas con unas 4.000 palabras y frases (castellano/catalán, inglés y francés aparte), para poder buscar casi cualquier cosa |
| `estilos.css` | Diseño claro, pensado primero para móvil |
| `scripts/descargar_tiendas.py` | Descarga las tiendas de Barcelona y alrededores y las trocea en cuadrados de ~2 km |
| `.github/workflows/publicar.yml` | Tarea de GitHub que ejecuta el script cada lunes y publica la web |

## Cómo entiende lo que buscas (sin IA)

1. **Catálogo**: si coincide con un producto concreto ("pila plana 3V"), usa sus probabilidades y su consejo.
2. **Diccionario**: si alguna palabra coincide con un tipo de tienda ("funda" → tienda de móviles).
3. **Nombre de tienda**: "Mercadona" muestra los Mercadona cercanos.
4. **Suposición**: si nada encaja, enseña bazares, grandes almacenes y ferreterías, con un aviso.

Gana la coincidencia que cubre más palabras de la búsqueda. Tolera una letra de diferencia
en palabras de 4 letras o más ("tornilos", "pilla"), y para erratas mayores usa Fuse.js.

**Idioma de la app.** El selector de la cabecera cambia toda la app a castellano, catalán, inglés
o francés: botones, mensajes, tipos de tienda, horarios, nombres de producto y consejos. La primera
vez elige el idioma del móvil, y la elección se guarda en el propio móvil.

**Otros idiomas al buscar.** Se entienden siempre los cuatro idiomas ("spoon", "cullera",
"cuillère" → cuchara). Si una palabra en inglés o francés coincide con una tienda cercana y la app
no está en ese idioma, gana la tienda ("apple" en castellano → Apple Store; en inglés → fruterías).
Si no reconoce lo escrito y la app no está en castellano, lo traduce desde el idioma elegido con
MyMemory y vuelve a interpretarlo. En castellano no traduce nunca, para no cambiar nombres de marca.

## En el móvil

Como en Google Maps: el mapa ocupa toda la pantalla, el buscador flota encima y los resultados,
la ruta y los pasos van en una hoja que se arrastra con el dedo (abajo, a media altura o arriba).
Tocar el asa la sube o la baja; tocar un pin del mapa enseña esa tienda en la hoja.
En el ordenador, la lista sigue a la izquierda y el mapa a la derecha.

## Cómo llegar (dentro de la app)

Al pulsar «Cómo llegar», la app pide la ruta a pie al servidor OSRM de FOSSGIS
(`routing.openstreetmap.de`, gratis y sin clave) y la dibuja en el mapa con el tiempo, la distancia,
la hora de llegada y los pasos. Los pasos cortos al cruzar los chaflanes se juntan en uno.
Con «Empezar», la app te sigue con el GPS: marca el paso actual y, si te desvías más de 35 m,
recalcula la ruta (como mucho una vez cada 15 s). El botón «Abrir en Google Maps» sigue ahí.

**Filtro y compartir.** «Solo abiertas» oculta las tiendas cerradas o sin horario conocido.
El botón de compartir abre el menú del móvil (WhatsApp, etc.) con un enlace a la tienda; en el
ordenador, copia el enlace.

## Velocidad

**Barcelona y alrededores** (de Esplugues y Cornellà a Badalona): cada lunes, GitHub descarga
todas las tiendas de OpenStreetMap en sus servidores y las publica junto a la web, troceadas en
cuadrados de ~2 km (`datos/tiendas/`, unos 5–8 MB en total). El móvil solo baja los 2–6 cuadrados
que tiene alrededor: **menos de un segundo**, sin depender de Overpass.

**Fuera de esa zona**, la app pregunta a Overpass en directo, como antes: puede tardar de 30 s a
1-2 min porque los servidores gratuitos suelen estar saturados. Prueba tres servidores y reintenta
esperando 5, 15 y 30 s.

En los dos casos, las tiendas de tu zona se guardan **7 días** en el móvil (`localStorage`), y cada
búsqueda tarda milisegundos.

Para cubrir otra ciudad, cambia `ZONA` en `scripts/descargar_tiendas.py` (cada 0,1° × 0,1° más
son unos 25 archivos y algo más de tiempo de descarga semanal).

## Probar en local

```bash
python3 -m http.server 8123
```

Abre http://localhost:8123 (con `file://` no funciona porque el navegador no deja leer los `.json`).

## Publicar en GitHub Pages

1. Crea un repositorio **público** en GitHub y sube todo el contenido de la carpeta (incluidas
   `scripts/` y `.github/`; la carpeta `.claude/` no hace falta). La rama debe llamarse `main`.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Ve a la pestaña **Actions → Publicar web → Run workflow**. La primera vez tarda unos
   15–30 minutos (descarga todas las tiendas). Las siguientes, al subir cambios, 1 minuto.
4. Estará en `https://<tu-usuario>.github.io/<repositorio>/`. Es HTTPS, así que el móvil
   podrá pedir el permiso de ubicación.

A partir de ahí se actualiza sola cada lunes. Los datos de tiendas se publican con la web,
pero no se guardan en el historial del repositorio, así que no se acumulan versiones viejas.
Si una semana Overpass no responde, se publica con los datos de la semana anterior.

En local no hay cuadrados preparados (salvo que ejecutes `python3 scripts/descargar_tiendas.py .`),
así que la app usa Overpass en directo.

## Puntuación

- Cercanía = 1 − distancia / 1500 m
- Puntuación = probabilidad × (0,3 + 0,7 × cercanía), × 1,2 si está abierta
- «Lo tenían» × 1,5 · «No lo tenían» × 0,3 (solo en este dispositivo; pulsar otra vez desmarca)
- Tiempo andando = distancia en línea recta × 1,3 a 5 km/h

## Uso responsable de servicios públicos

- **Photon** (photon.komoot.io, gratis, datos de OpenStreetMap): sugiere direcciones mientras escribes,
  como Google Maps. Espera 0,3 s después de la última tecla para no saturarlo, prioriza lo que está
  cerca y prueba también el nombre en catalán ("plaza cataluña" → "plaça catalunya").
- **Nominatim**: solo de respaldo, si Photon no responde al pulsar «Usar». Máximo 1 petición por
  segundo y se identifica por el Referer de la página.
- **Overpass**: una descarga semanal desde GitHub, por bloques y con pausas, identificada con
  el nombre del proyecto. En la app, solo fuera de la zona preparada: una descarga por zona cada
  7 días, con reintentos espaciados.
- **Teselas OSM**: con atribución visible.
- **OSRM de FOSSGIS** (rutas a pie, gratis y sin clave): una petición al pulsar «Cómo llegar» y,
  si te desvías, como mucho una cada 15 s.
- **MyMemory** (traductor gratuito, sin clave): solo cuando no se entiende lo escrito. Unas 5.000
  letras al día por dispositivo; cada traducción se guarda en el móvil y no se vuelve a pedir.

## Derechos

Todos los derechos reservados (ver `LICENSE`): el código se puede ver, pero no reutilizar sin permiso.
La web publicada lleva el JavaScript y el CSS comprimidos y ofuscados, lo que dificulta copiarlos;
ninguna web se puede proteger del todo, porque el navegador de quien la usa descarga el código.
Los datos de tiendas son de OpenStreetMap (licencia ODbL) y siempre llevan su atribución.

## Limitaciones conocidas

- Los festivos están fijados a Cataluña.
- Las probabilidades y palabras clave son estimaciones a revisar.
- La calidad depende de lo que haya en OpenStreetMap (horarios, tipos de tienda).
