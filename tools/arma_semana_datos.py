"""Arma arma-tu-semana-v2.json para arma-tu-semana-nuevo.html.

Fuentes (todas de solo lectura para Apps):
  - CHEF\\PRUEBA_ARMA_TU_SEMANA.html  -> piezas, ingredientes con opciones y combinaciones (las arma Chef)
  - APP CLIENTE\\datos\\RECETAS.xlsx   -> alérgenos, estilo y minutos de cada pieza; pasos de las recetas
  - almacen.json (app de almacén) -> precio de almacén del sistema t051 + ALMACEN_APP
Los congelados NO se guardan acá: la app los lee en vivo de precios.json.

Uso: python3 tools/arma_semana_datos.py <PRUEBA.html> <RECETAS.xlsx> <almacen.json> <salida.json>
"""
import json, re, sys
import openpyxl

prueba, recetas, almacen, salida = sys.argv[1:5]
fotos_xlsx = sys.argv[5] if len(sys.argv) > 5 else None  # CHEF\FOTOS_AGRUPADAS.xlsx (opcional)

s = open(prueba, encoding="utf-8").read()
blob = re.findall(r"<script[^>]*>(.*?)</script>", s, re.S)[0]
D = json.loads(blob[blob.index("{"):blob.rstrip().rstrip(";").rindex("}") + 1])

wb = openpyxl.load_workbook(recetas, data_only=True)
H = [c.value for c in wb["PIEZAS"][1]]
col = {h: i for i, h in enumerate(H)}
for r in wb["PIEZAS"].iter_rows(min_row=2, values_only=True):
    pid = r[0]
    if pid not in D["pieces"]:
        continue
    z = D["pieces"][pid]
    z["alerg"] = "" if str(r[col["Contiene (alérgenos)"]] or "—").strip() in ("—", "-") else str(r[col["Contiene (alérgenos)"]])
    z["estilo"] = str(r[col["Estilo"]] or "")
    m = r[col["Minutos"]]
    z["min"] = int(m) if isinstance(m, (int, float)) else None
    z["dieta"] = str(r[col["Dieta"]] or z.get("dieta") or "")
# Chef 06/12 parte 2 (OK Banchi): RECETAS.xlsx manda también en las piezas.
#  - Piezas nuevas (GON, CAC01, PRE27-29, VER06-07, BAS17, SAL17…) se arman enteras desde PIEZAS + PIEZAS_INGREDIENTES + RECETAS.
#  - En las que ya estaban, cada ingrediente que cambió de nombre o es nuevo ("Grasa para cocinar (aceite o manteca)" con Manteca,
#    "Limón o jugo de limón" con Molto/Marolio/Minerva, crema de "A la mostaza"…) se toma de RECETAS; lo que no cambió queda como en PRUEBA
#    (conserva "tenés en casa" y "se puede sacar"). BAS07 queda como en PRUEBA (allá las pastas están agrupadas para la app).
#  - Nombre, etiquetas y comida de cada pieza: de PIEZAS (ej. "Revuelto de brócoli").
from collections import defaultdict, OrderedDict
RI = defaultdict(list)
for r in wb["PIEZAS_INGREDIENTES"].iter_rows(min_row=2, values_only=True):
    if r[0]:
        RI[r[0]].append(r)
def tam_de(nom):
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*(kg|k\b|g|gr|grs|ml|cc|l|lt)\b", str(nom).lower())
    if not m:
        return None
    v = float(m.group(1).replace(",", "."))
    return v * 1000 if m.group(2) in ("kg", "k", "l", "lt") else v
def grupos_de(pid):
    G = OrderedDict()
    for r in RI[pid]:
        if not r[4] or not isinstance(r[6], (int, float)):
            continue
        g = G.setdefault(r[2], OrderedDict())
        nv = str(r[3] or "Única")
        if nv in g and str(r[4]) not in [c["c"] for c in g[nv]]:
            nv = nv + " · " + str(r[5]).title()[:40]  # alternativas con la misma etiqueta: cada producto es una opción
        g.setdefault(nv, []).append({"c": str(r[4]), "q": float(r[6])})
        c = str(r[4])
        if c not in D["prods"]:
            D["prods"][c] = {"n": str(r[5]), "p": 0, "k": tam_de(r[5]) or 0, "f": "RECETAS"}
    return [{"i": i, "o": [{"nv": nv, "cs": cs} for nv, cs in g.items()], "nota": None} for i, g in G.items()]
HP0 = [c.value for c in wb["PIEZAS"][1]]
cq = {h: i for i, h in enumerate(HP0)}
nuevas, cambiadas = [], []
for r in wb["PIEZAS"].iter_rows(min_row=2, values_only=True):
    pid = r[0]
    if not pid:
        continue
    et = str(r[cq["Etiquetas"]] or "")
    if pid not in D["pieces"]:
        num = lambda h: float(r[cq[h]]) if isinstance(r[cq[h]], (int, float)) else 0
        D["pieces"][pid] = {"t": str(r[cq["Tipo"]]), "n": str(r[cq["Nombre"]]), "ap": str(r[cq["Aparato"]] or ""),
            "keto": str(r[cq["Keto"]] or "No"), "tacc": "Sin TACC" in et, "carne": str(r[cq["Carne"]] or "—"),
            "dieta": str(r[cq["Dieta"]] or ""), "nut": [num("kcal"), num("Proteínas g"), num("Grasas g"), num("Carbohidratos g"), num("Fibra g"), num("Sodio mg")],
            "ver": str(r[cq["Tipo"]]) == "Verdura", "ps": "", "cj": "", "ings": grupos_de(pid),
            "alerg": "" if str(r[cq["Contiene (alérgenos)"]] or "—").strip() in ("—", "-") else str(r[cq["Contiene (alérgenos)"]]),
            "estilo": str(r[cq["Estilo"]] or ""), "min": int(r[cq["Minutos"]]) if isinstance(r[cq["Minutos"]], (int, float)) else None}
        nuevas.append(pid)
    else:
        z = D["pieces"][pid]
        z["n"] = str(r[cq["Nombre"]] or z["n"])
        if pid != "BAS07" and RI[pid]:
            nuevo = grupos_de(pid)
            viejo = {g["i"]: g for g in z["ings"]}
            if [g["i"] for g in nuevo] != [g["i"] for g in z["ings"] if not g.get("casa")]:
                z["ings"] = [viejo.get(g["i"], g) for g in nuevo] + [g for g in z["ings"] if g.get("casa") and g["i"] not in [x["i"] for x in nuevo]]
                cambiadas.append(pid)
    z = D["pieces"][pid]
    z["et"] = [x.strip() for x in et.split("·") if x.strip()]
    z["com"] = str(r[cq["Comida"]] or "")
    # Chef 12/12: franja de precio de cada pieza (Barata/Intermedia/Cara) y cocciones de cada proteína para "Elijo yo"
    if "Franja de precio" in cq:
        z["fr"] = {"Barata": 0, "Intermedia": 1, "Cara": 2}.get(str(r[cq["Franja de precio"]] or "").strip())
    if "Cocción (Elijo yo)" in cq and r[cq["Cocción (Elijo yo)"]]:
        z["coc"] = [x.strip() for x in str(r[cq["Cocción (Elijo yo)"]]).split("·") if x.strip()]
print("piezas nuevas", nuevas, "· con ingredientes al día", len(cambiadas))

D["pieces"]["PRE03"]["alerg"] = "Leche · Mostaza"  # Chef 06/12: ahora lleva crema
for r in wb["PLATOS_UNICOS"].iter_rows(min_row=2, values_only=True):
    if r[0] in D["pieces"]:
        D["pieces"][r[0]]["min"] = int(r[3]) if isinstance(r[3], (int, float)) else None
        D["pieces"][r[0]]["receta"] = str(r[16])

# Chef 05/12 (parte 2): la lista de platos manda RECETAS.xlsx, hoja PLATOS (nombre, piezas, estilo, solo si hay chicos).
#   PRUEBA.html aporta las piezas (ingredientes, pasos) y, para los platos que ya estaban, "rec", "drop" y "listo".
if "PLATOS" in wb.sheetnames:
    HP = [c.value for c in wb["PLATOS"][1]]
    cp = {h: i for i, h in enumerate(HP)}
    viejos = {c["n"]: c for c in D["combos"]}
    nuevos, faltan = [], []
    for r in wb["PLATOS"].iter_rows(min_row=2, values_only=True):
        n = str(r[cp["Plato"]] or "").strip()
        if not n:
            continue
        ps = [x.strip() for x in str(r[cp["Piezas"]]).split("+") if x.strip() and x.strip() != "ARZ"]
        if any(x not in D["pieces"] for x in ps):
            faltan.append(n); continue
        v = viejos.get(n, {})
        c = {"n": n, "p": ps, "rec": v.get("rec", False), "drop": v.get("drop", []),
             "es": [x.strip() for x in str(r[cp["Estilo del plato"]] or "").split("·") if x.strip()]}
        if v.get("listo") or (len(ps) == 1 and D["pieces"][ps[0]].get("t") == "Plato listo"):
            c["listo"] = 1
        if str(r[cp["Solo si hay chicos"]] or "").strip().lower() in ("sí", "si", "x", "1", "true"):
            c["kids"] = 1
        nuevos.append(c)
    print("platos de RECETAS", len(nuevos), "· nuevos", sum(1 for c in nuevos if c["n"] not in viejos),
          "· sacados", len(set(viejos) - {c["n"] for c in nuevos}), "· sin pieza", faltan)
    D["combos"] = nuevos

# Chef 06/12 (OK Banchi): RECETAS.xlsx es más nuevo que PRUEBA.html.
#  - Paso a paso, consejos y aparato de cada pieza salen de la hoja RECETAS cuando tiene esa pieza (ej. verduras VER01-05 con hervor corto).
#  - "A la mostaza" (PRE03) es con salsa: ingredientes de PIEZAS_INGREDIENTES (crema de leche + mostaza + cebolla, en sartén).
#  - ARZ "Para el arroz (sugerido)" (LEEME 05/12): manteca SYS 8 g (puesta), aceite de oliva Il Olivo 1067 7 ml o mayonesa Cada Día 15 g por persona.
#    No va en la lista de platos: la app lo suma sola a todo plato con arroz blanco (BAS01), como el queso rallado.
HR0 = [c.value for c in wb["RECETAS"][1]]
cr0 = {h: i for i, h in enumerate(HR0)}
for r in wb["RECETAS"].iter_rows(min_row=2, values_only=True):
    pid = str(r[0] or "")
    nuevo = "Pasos por etapas" in cr0 and r[cr0["Pasos por etapas"]]
    if pid in D["pieces"] and (r[cr0["Paso a paso"]] or nuevo):
        z = D["pieces"][pid]
        z["ps"] = str(r[cr0["Paso a paso"]] or "").strip()
        z["cj"] = str(r[cr0["Consejos de cocina"]] or "").strip()
        # formato nuevo de receta (Chef 13/12, OK Banchi): por qué sale rico, etapas con título, opcional, tip, listo cuando, otras formas
        if nuevo:
            g = lambda h: str(r[cr0[h]] or "").strip() if h in cr0 else ""
            z["eta"] = [x.strip() for x in str(r[cr0["Pasos por etapas"]]).split("\n") if x.strip()]
            z["pq"], z["op"], z["tip"], z["lc"] = g("Por qué sale rico"), g("Opcional"), g("Tip de Salvador"), g("Está listo cuando")
            z["of"] = [x.strip() for x in g("Otras formas").split("·") if x.strip()]
        if r[cr0["Aparato"]]:
            z["ap"] = str(r[cr0["Aparato"]])
def ings_de(pid):
    G = {}
    for r in wb["PIEZAS_INGREDIENTES"].iter_rows(min_row=2, values_only=True):
        if r[0] != pid or not r[4]:
            continue
        g = G.setdefault(r[2], {"i": r[2], "o": [], "nota": None})
        o = next((x for x in g["o"] if x["nv"] == r[3]), None)
        if not o:
            o = {"nv": r[3], "cs": []}; g["o"].append(o)
        o["cs"].append({"c": str(r[4]), "q": float(r[6])})
    return list(G.values())
D["pieces"]["PRE03"]["dieta"] = "Vegetariana"  # lleva crema de leche
D["pieces"]["ARZ"] = {"t": "Agregado", "n": "Para el arroz (sugerido)", "ap": "", "keto": "No", "tacc": False, "carne": None,
    "dieta": "Vegetariana", "alerg": "Leche · Huevo", "estilo": "", "min": None, "nut": [57, 0.1, 6.5, 0, 0, 1], "ver": False,
    "ings": [{"i": "Para el arroz", "o": [{"nv": "Manteca", "cs": [{"c": "7798344910286", "q": 8}]},
                                          {"nv": "Aceite de oliva", "cs": [{"c": "1067", "q": 7}]},
                                          {"nv": "Mayonesa", "cs": [{"c": "7791866000572", "q": 15}]}], "nota": None}],
    "ps": "Al arroz recién hecho sumale la manteca (o el aceite de oliva o la mayonesa) y mezclá.", "cj": ""}

# pasos de las recetas: por N° (1..13) o por ID de preparación (PRE10..)
HR = [c.value for c in wb["RECETAS"][1]]
cr = {h: i for i, h in enumerate(HR)}
pasos = {}
for r in wb["RECETAS"].iter_rows(min_row=2, values_only=True):
    if r[0] is None:
        continue
    txt = str(r[cr["Paso a paso"]] or "")
    pasos[str(r[0])] = {
        "n": str(r[cr["Receta"]]),
        "pasos": [re.sub(r"^\s*\d+[\.\)]\s*", "", x).strip() for x in txt.split("\n") if x.strip()],
        "consejos": str(r[cr["Consejos de cocina"]] or ""),
        "dura": str(r[cr["Cuánto dura"]] or ""),
        "casa": str(r[cr["Tenés que tener en casa"]] or ""),
        "alerg": str(r[cr["Contiene (alérgenos)"]] or ""),
        "min": r[cr["Minutos"]],
        "dif": str(r[cr["Dificultad"]] or ""),
    }
rec_por_nombre = {}
for r in wb["COMBINACIONES"].iter_rows(min_row=2, values_only=True):
    if r[0]:
        rec_por_nombre[str(r[1]).strip()] = str(r[3])
for c in D["combos"]:
    if c["n"] in rec_por_nombre:
        c["r"] = rec_por_nombre[c["n"]]
    elif len(c["p"]) == 1 and D["pieces"][c["p"][0]].get("receta"):
        c["r"] = D["pieces"][c["p"][0]]["receta"]
    else:  # preparación nueva con pasos propios (PRE10..)
        pre = [p for p in c["p"] if p.startswith("PRE") and p in pasos]
        if pre:
            c["r"] = pre[0]

# almacén: almacen.json de la app de almacén (precios del sistema t051 + ALMACEN_APP de Precios almacén)
alm = {}
usados = set(D["prods"])  # solo el almacén que usan las recetas (archivo más liviano)
for p in json.load(open(almacen, encoding="utf-8"))["productos"]:
    if p.get("precio", 0) > 0 and not p.get("fuera") and str(p["cod"]) in usados:
        alm[str(p["cod"])] = {"n": p["nom"], "p": float(p["precio"]), "f": p.get("fecha", ""), "kilo": bool(p.get("kilo")), "app": "Sí"}
# Chef 05/12 (CHEF-0027, OK de Banchi): polentas y leche Plenty sin precio en las apps -> precio de RECETAS "a confirmar"
#   hasta que Precios almacén las dé de alta. Ningún otro producto lleva precio propio.
A_CONFIRMAR = {"7797470002292", "7797470196137", "7797470197523", "7797470008348", "7790580138721", "7790580138738",
               "7790580126315", "7790580126322", "7790580155025", "7798125300367"}
# Banchi 23/12: si el nombre de Chef no trae el tamaño (ej. "AJI MOLIDO LA CANASTA"), se toma del nombre del almacén ("x 25 g")
for c, v in D["prods"].items():
    if not v.get("k") and c in alm:
        v["k"] = tam_de(alm[c]["n"]) or 0
prods = {c: dict({"n": v["n"], "k": v["k"]}, **({"w": 1} if v.get("w") else {}), **({"pc": v["p"]} if c in A_CONFIRMAR and v.get("p") else {}))
         for c, v in D["prods"].items()}
# Chef 05/12 (CHEF-0017): el paso a paso va en cada pieza (ps/cj); el de la receta entera queda solo si alguna pieza no lo tiene
con_ps = {k for k, z in D["pieces"].items() if z.get("ps")}
if all(any(p in con_ps for p in c["p"]) for c in D["combos"]):
    for k in pasos:
        pasos[k]["pasos"] = []
        pasos[k]["consejos"] = ""
out = {"fuente": "piezas y combinaciones: CHEF\\PRUEBA_ARMA_TU_SEMANA.html · alérgenos, estilo y pasos: APP CLIENTE\\datos\\RECETAS.xlsx · almacén: almacen.json (sistema t051 + ALMACEN_APP)",
       "pieces": D["pieces"], "combos": D["combos"], "prodsChef": prods, "almacen": alm, "pasos": pasos}
# Chef 12/12: fotos agrupadas por lo que se ve en el plato (FOTOS_AGRUPADAS.xlsx): cada plato lleva "f" (N° de foto)
# y "fotos" dice qué archivo(s) de img/menus tiene cada N° (los que ya están hechos y subidos)
if fotos_xlsx:
    import unicodedata, os
    def _slug(n):
        t = unicodedata.normalize("NFKD", n).encode("ascii", "ignore").decode().lower()
        return re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    wf = openpyxl.load_workbook(fotos_xlsx, read_only=True, data_only=True)
    fotos = {}
    for r in list(wf["FOTOS"].iter_rows(values_only=True))[1:]:
        if r[0] and r[4]:
            ar = ["img/menus/" + _slug(n.strip()) + ".webp" for n in str(r[4]).split(" · ") if n.strip()]
            ar = [a for a in ar if os.path.exists(os.path.join(os.path.dirname(salida) or ".", a)) or os.path.exists(a)]
            if ar: fotos[str(int(r[0]))] = ar
    pf = {str(r[0]): int(r[1]) for r in list(wf["PLATO_FOTO"].iter_rows(values_only=True))[1:] if r[0] and r[1]}
    for c in out["combos"]:
        if c["n"] in pf: c["f"] = pf[c["n"]]
    out["fotos"] = fotos
    print("fotos: platos con N°", sum(1 for c in out["combos"] if "f" in c), "· N° con archivo", len(fotos))
json.dump(out, open(salida, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("piezas", len(D["pieces"]), "combinaciones", len(D["combos"]), "con receta", sum(1 for c in D["combos"] if c.get("r")),
      "productos", len(prods), "almacén", len(alm), "pasos", len(pasos))
