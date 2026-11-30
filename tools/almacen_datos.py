"""Arma almacen.json (productos de almacén para las apps) desde APP CLIENTE\\datos\\ALMACEN_APP.xlsx.

ALMACEN_APP.xlsx es de Precios almacén: Apps solo lee.
La familia la pone esta herramienta por palabras clave hasta que Precios almacén sume la columna "Familia".
Uso: python3 tools/almacen_datos.py <ALMACEN_APP.xlsx> <salida.json>
"""
import json, re, sys
import openpyxl

src, out = sys.argv[1:3]
ws = openpyxl.load_workbook(src, data_only=True)["ALMACEN_APP"]
H = [c.value for c in ws[1]]
col = {h: i for i, h in enumerate(H)}

FAM = [
    ("Bebidas", r"coca|pepsi|fernet|cerveza|soda|agua mineral|jugo"),
    ("Condimentos y salsas", r"\bsal\b|piment[oó]n|ajo|or[eé]gano|nuez|pimienta|comino|perejil|mayonesa|k[eé]tchup|mostaza|salsa|vinagre|caldo"),
    ("Lácteos, fiambres y huevos", r"yogur|crema de leche|manteca|queso|muzzarella|mozzarella|cheddar|jam[oó]n|salchicha|huevo"),
    ("Panificados y masas", r"\bpan\b|pan de|pan rallado|fajita|pascualina|tapas"),
    ("Despensa", r".*"),
]

prods = []
for r in ws.iter_rows(min_row=2, values_only=True):
    cod = r[col["Código"]]
    if not cod or r[col["Precio"]] in (None, ""):
        continue
    nom = str(r[col["Nombre corto"]]).strip()
    nota = str(r[col["Nota"]] or "")
    fam = next(f for f, rx in FAM if re.search(rx, nom, re.I))
    kilo = str(r[col["Va por balanza"]] or "").lower().startswith("s")
    prods.append({
        "cod": str(cod).strip(), "nom": nom, "precio": float(r[col["Precio"]]),
        "kilo": kilo, "paso": 0.25 if kilo else 1,
        "fam": fam, "fecha": str(r[col["Fecha del precio"]] or ""),
        "enApp": str(r[col["En la app"]] or ""), "lista": str(r[col["Lista"]] or ""),
        "nota": nota, "soloGestion": "solo gestión" in nota.lower(),
    })
data = {"fuente": "APP CLIENTE\\datos\\ALMACEN_APP.xlsx (dueño: Precios almacén)",
        "fecha": max((p["fecha"] for p in prods), key=lambda f: f[6:] + f[3:5] + f[:2]) if prods else "",
        "productos": prods}
json.dump(data, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
from collections import Counter
print(len(prods), Counter(p["fam"] for p in prods), "solo Gestión:", [p["nom"] for p in prods if p["soloGestion"]])
