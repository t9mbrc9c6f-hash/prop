#!/usr/bin/env python3
"""Descarga las tiendas de OpenStreetMap de una zona y las guarda troceadas en
cuadrados ("teselas") de 0,02° (~2 km), para que la app las lea como archivos
estáticos en vez de preguntar a Overpass cada vez.

Lo ejecuta GitHub Actions una vez por semana (ver .github/workflows/publicar.yml).
Uso: python3 scripts/descargar_tiendas.py CARPETA_SALIDA
"""
import json, math, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone

# Barcelona y alrededores (L'Hospitalet, Badalona, Sant Adrià, Esplugues, Cornellà...)
ZONA = {"sur": 41.30, "oeste": 2.04, "norte": 41.50, "este": 2.26}
TESELA = 0.02      # tamaño de cada archivo que descarga el móvil (debe coincidir con app.js)
BLOQUE = 0.05      # tamaño de cada consulta a Overpass (más pequeño = más llevadero para el servidor)
SERVIDORES = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
# Mismas etiquetas que guarda app.js
TAGS_UTILES = ["name", "brand", "shop", "amenity", "craft", "opening_hours", "phone", "contact:phone"]
AGENTE = "DondeLoEncuentro/1.0 (prototipo sin animo de lucro; " + \
    ("https://github.com/" + os.environ["GITHUB_REPOSITORY"] if os.environ.get("GITHUB_REPOSITORY") else "pruebas locales") + ")"


def consulta(s, o, n, e):
    return (f'[out:json][timeout:120][bbox:{s},{o},{n},{e}];('
            'nwr["shop"];'
            'nwr["amenity"~"^(pharmacy|post_office|fuel)$"];'
            'nwr["craft"~"^(watchmaker|key_cutter|shoemaker|tailor|electronics_repair)$"];'
            ');out center tags;')


def pedir(q):
    """Prueba cada servidor; si todos fallan, espera cada vez más y repite."""
    for ronda, espera in enumerate([0, 30, 90, 180, 300]):
        if espera:
            print(f"    todos ocupados, espero {espera} s", flush=True)
            time.sleep(espera)
        for url in SERVIDORES:
            try:
                req = urllib.request.Request(url, data=urllib.parse.urlencode({"data": q}).encode(),
                                             headers={"User-Agent": AGENTE})
                with urllib.request.urlopen(req, timeout=180) as r:
                    datos = json.loads(r.read())
                if "elements" not in datos or datos.get("remark"):
                    raise ValueError(datos.get("remark", "respuesta incompleta"))
                return datos["elements"]
            except Exception as err:  # saturado, tiempo agotado o respuesta no válida
                print(f"    {url.split('/')[2]}: {str(err)[:80]}", flush=True)
    raise SystemExit("Ningún servidor de Overpass respondió. Se conservan los datos de la semana anterior.")


def compactar(x):
    tags = {k: x["tags"][k] for k in TAGS_UTILES if k in x.get("tags", {})}
    lat = x.get("lat", x.get("center", {}).get("lat"))
    lon = x.get("lon", x.get("center", {}).get("lon"))
    if lat is None or lon is None:
        return None
    return {"id": f'{x["type"]}/{x["id"]}', "lat": round(lat, 6), "lon": round(lon, 6), "tags": tags}


def tesela_de(lat, lon):
    return f"{math.floor(lat / TESELA)}_{math.floor(lon / TESELA)}"


def main():
    salida = os.path.join(sys.argv[1] if len(sys.argv) > 1 else ".", "datos", "tiendas")
    os.makedirs(salida, exist_ok=True)

    elementos = {}
    s = ZONA["sur"]
    while s < ZONA["norte"] - 1e-9:
        o = ZONA["oeste"]
        while o < ZONA["este"] - 1e-9:
            n, e = round(min(s + BLOQUE, ZONA["norte"]), 4), round(min(o + BLOQUE, ZONA["este"]), 4)
            print(f"Bloque {s:.2f},{o:.2f} → {n:.2f},{e:.2f}", flush=True)
            for x in pedir(consulta(round(s, 4), round(o, 4), n, e)):
                c = compactar(x)
                if c:
                    elementos[c["id"]] = c          # un mismo local puede salir en dos bloques
            print(f"    total acumulado: {len(elementos)}", flush=True)
            time.sleep(3)                           # respiro para el servidor
            o = round(o + BLOQUE, 4)
        s = round(s + BLOQUE, 4)

    teselas = {}
    # Todas las teselas de la zona existen (aunque estén vacías), así la app sabe que están cubiertas
    for i in range(math.floor(ZONA["sur"] / TESELA), math.ceil(ZONA["norte"] / TESELA)):
        for j in range(math.floor(ZONA["oeste"] / TESELA), math.ceil(ZONA["este"] / TESELA)):
            teselas[f"{i}_{j}"] = []
    for c in elementos.values():
        k = tesela_de(c["lat"], c["lon"])
        if k in teselas:
            teselas[k].append(c)

    for k, lista in teselas.items():
        with open(os.path.join(salida, f"{k}.json"), "w", encoding="utf-8") as f:
            json.dump(lista, f, ensure_ascii=False, separators=(",", ":"))
    indice = {"fecha": datetime.now(timezone.utc).strftime("%Y-%m-%d"), "tesela": TESELA,
              "zona": ZONA, "teselas": sorted(teselas), "tiendas": len(elementos)}
    with open(os.path.join(salida, "indice.json"), "w", encoding="utf-8") as f:
        json.dump(indice, f, ensure_ascii=False)
    peso = sum(os.path.getsize(os.path.join(salida, x)) for x in os.listdir(salida))
    print(f"Listo: {len(elementos)} tiendas en {len(teselas)} teselas, {peso / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
