"""Suma ALMACEN_APP.xlsx (Precios almacén) encima de almacen.json (sistema t051, armado con almacen_familias.py).

Para cada fila con "En la app" = Sí (las "En veremos" y "solo gestión" no entran):
  - si el código ya está: precio y fecha de la planilla, más sellos, info y etiqueta (OFERTA / DESTACADO)
  - si es nuevo: se agrega con familia y subfamilia por palabras clave ("Categoría app" = Limpieza -> familia Limpieza)
Sellos (PRECIOS ALMACEN-0021): ⭐ premium · 🌾 sin TACC · ✡ kosher · 💪 alto en proteínas · 🤝 precio amigo · 🍳 receta · ⚠ exceso.
ALMACEN_APP.xlsx es de Precios almacén: Apps solo lee.
Uso: python3 tools/almacen_app_merge.py <almacen.json> <ALMACEN_APP.xlsx> <salida.json>
"""
import json, re, sys
import openpyxl

base, src, out = sys.argv[1:4]
D = json.load(open(base, encoding="utf-8"))
P = {p["cod"]: p for p in D["productos"]}
MARCAS = sorted({p.get("marca", "") for p in D["productos"] if p.get("marca")}, key=len, reverse=True)

ws = openpyxl.load_workbook(src, data_only=True)["ALMACEN_APP"]
H = [c.value for c in ws[1]]
col = {h: i for i, h in enumerate(H)}
def v(r, h):
    i = next((col[k] for k in col if k and k.startswith(h)), None)
    return r[i] if i is not None else None

def fam_de(nom, cat, kilo=False):
    n = nom.lower()
    if cat == "Lácteos":  # PRECIOS ALMACEN 17/12: categoría nueva
        sub = "Yogures" if "yogur" in n else "Cremas" if re.search(r"\bcrema\b", n) else "Mantecas y margarinas" if "manteca" in n else "Leches"
        return "Lácteos y huevos", sub
    if cat == "Limpieza":
        sub = "Detergentes" if "detergente" in n else "Repelentes" if "repelente" in n else "Pañuelos" if "pañuelo" in n else "Otros"
        return "Limpieza", sub
    if re.match(r"sal\b|salero", n):  # Banchi 24/12
        return "Condimentos", "Sal"
    if "vinagre" in n:
        return "Aderezos", "Vinagres y acetos"
    if re.match(r"aceite|roc[ií]o", n):
        return "Despensa", "Aceites"
    for rx, f, s in [(r"\barroz", "Arroces y polentas", "Arroces"), (r"polenta", "Arroces y polentas", "Polentas"),
                     (r"fideo", "Fideos secos", "Fideos"), (r"tomate|salsa", "Salsas", "Salsas de tomate"),
(r"jam[oó]n|queso|salame|mortadela", "Fiambres y quesos", "Por kilo" if kilo else "Envasados"),
                                          (r"\bleche\b", "Lácteos y huevos", "Leches"), (r"jugo de lim", "Condimentos", "Jugo de limón"),
                     (r"palmito|anan|durazno|poroto|at[uú]n|pat[eé]|picadillo", "Despensa", "Conservas")]:
        if re.search(rx, n):
            return f, s
    return "Despensa", "Otros"

nuevos, cambios, etiq = [], [], []
for r in ws.iter_rows(min_row=2, values_only=True):
    cod = str(v(r, "Código") or "").strip()
    if not cod or v(r, "Precio") in (None, ""):
        continue
    nota = str(v(r, "Nota") or "")
    if str(v(r, "En la app") or "").strip().lower() != "sí" or "solo gestión" in nota.lower():
        continue
    nom = str(v(r, "Nombre corto")).strip()
    sellos = str(v(r, "Sellos") or "").strip()
    info = str(v(r, "Info") or "").strip()
    et = "Oferta" if "OFERTA" in nota.upper() else "Destacado" if "DESTACADO" in nota.upper() else ""
    kilo = str(v(r, "Va por balanza") or "").lower().startswith("s")
    p = P.get(cod)
    if not p:
        f, s = fam_de(nom, str(v(r, "Categoría app") or ""), kilo)
        m = re.search(r"(\d+(?:[.,]\d+)?)\s*(kg|g|ml|cc|L|cm³)\b", nom)
        p = {"cod": cod, "nom": nom, "precio": 0, "fam": f, "sub": s,
             "marca": next((x for x in MARCAS if re.search(r"\b" + re.escape(x) + r"\b", nom, re.I)), ""),
             "tam": (m.group(1) + " " + m.group(2)) if m else "", "kilo": kilo, "paso": 0.25 if kilo else 1,
             "sinTacc": False, "fecha": ""}
        P[cod] = p
        D["productos"].append(p)
        nuevos.append(nom)
    elif float(p["precio"]) != float(v(r, "Precio")):
        cambios.append((nom, p["precio"], v(r, "Precio")))
    p["precio"] = float(v(r, "Precio"))
    p["fecha"] = str(v(r, "Fecha del precio") or p.get("fecha", ""))
    if p["fam"] == "Limpieza":  # "sin TACC" no aplica a lo que no se come
        sellos = sellos.replace("🌾", "")
    if sellos:
        p["sellos"] = sellos
        if "🌾" in sellos:
            p["sinTacc"] = True
    if info:
        p["info"] = info
    if et:
        p["etq"] = et
        etiq.append((nom, et))

D["fuente"] = D.get("fuente", "") + " + APP CLIENTE\\datos\\ALMACEN_APP.xlsx (Precios almacén)"
D["fecha"] = max((p.get("fecha") or "" for p in D["productos"]), key=lambda f: f[6:] + f[3:5] + f[:2])
json.dump(D, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(D["productos"]), "productos · nuevos", len(nuevos), "· precio cambiado", len(cambios), "· con etiqueta", etiq)
for c in cambios:
    print("  precio:", c)
for n in nuevos:
    print("  nuevo:", n, "→", P[next(k for k, x in P.items() if x["nom"] == n)]["fam"])
