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
        ps = [x.strip() for x in str(r[cp["Piezas"]]).split("+") if x.strip()]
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
    if p.get("precio", 0) > 0 and str(p["cod"]) in usados:
        alm[str(p["cod"])] = {"n": p["nom"], "p": float(p["precio"]), "f": p.get("fecha", ""), "kilo": bool(p.get("kilo")), "app": "Sí"}
# Chef 05/12 (CHEF-0027, OK de Banchi): polentas y leche Plenty sin precio en las apps -> precio de RECETAS "a confirmar"
#   hasta que Precios almacén las dé de alta. Ningún otro producto lleva precio propio.
A_CONFIRMAR = {"7797470002292", "7797470196137", "7797470197523", "7797470008348", "7790580138721", "7790580138738",
               "7790580126315", "7790580126322", "7790580155025", "7798125300367"}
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
json.dump(out, open(salida, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("piezas", len(D["pieces"]), "combinaciones", len(D["combos"]), "con receta", sum(1 for c in D["combos"] if c.get("r")),
      "productos", len(prods), "almacén", len(alm), "pasos", len(pasos))
