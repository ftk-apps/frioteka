"""Clasifica los productos de almacén del sistema (t051) en familias y subfamilias para la app.

Entrada: lista [codigo, codbar, nombre, categoria, sub, precio, stock, unidad, tipo, presentacion, marca?]
         sacada del sistema (solo productos con stock).
Salida:  almacen.json para almacen.html.
Las familias son las que pidió Banchi el 30/11/2026. Lo que no entra en ninguna, queda afuera
(limpieza, higiene, golosinas, etc.) y se lista en el reporte.
"""
import json, re, sys
from collections import Counter, defaultdict

src, out = sys.argv[1:3]
R = json.load(open(src))
# productos de la app anterior (ALMACEN_APP, Precios almacén): se conservan sus nombres lindos y los que no tienen stock hoy
VIEJO = {}
if len(sys.argv) > 3:
    for p in json.load(open(sys.argv[3]))["productos"]:
        VIEJO[p["cod"]] = p
    ya = {r[0] for r in R}
    for c, p in VIEJO.items():
        if c not in ya and not p.get("soloGestion"):
            R.append([c, c, p["nom"].upper(), "ALMACEN", "", p["precio"], 0, "K" if p["kilo"] else "U", "ALMACEN", "", "1"])

def U(s):
    s = s.upper()
    for a, b in zip("ÁÉÍÓÚÜ", "AEIOUU"):
        s = s.replace(a, b)
    return s

EXCLUIR_CAT = {"LIMPIEZA", "HIGIENE PERSONAL", "COSMÉTICA", "GOLOSINAS"}
# SACADOS POR BANCHI (por ahora; se pueden volver a poner borrando la línea). Banchi 05/12/2026
SACADOS = {
    "7790080033199": "Crema de Leche Sancor 200 ml",
    "7790080033182": "Crema de Leche Sancor 360 ml",
    "7790080032000": "Leche Sachet Entera Sancor",
    "7790080014693": "Queso Rallado Reggianito Sancor 100 g",
    "7791337010444": "Yogur Entero c/cereal La Serenísima 159 g",
    "7794052000769": "Queso Untable Cheddar (sin marca)",
    "7794052000608": "Queso Untable Gruyere (sin marca)",
    "7794052000561": "Queso Untable Queso Azul (sin marca)",
    "7794052000615": "Queso Untable Salame (sin marca)",
    "7793913014020": "Yogur Batido Tregar Café 120 g",
    "7796953303123": "Paté Clásico (sin marca)",
    "7796953304120": "Paté a la Pimienta Verde (sin marca)",
    "7790040152977": "Budín Águila Chips 215 g",
    "7790040152953": "Budín Águila Relleno Chocolate 250 g",
    "7790040152847": "Budín Cofler Relleno DDL 250 g",
    "8135": "Mini Donas Miki Rosco",
    "8108": "Panificación Amapola",
    "7797470197448": "Pan Dulce Vainilla Marolio",
    "7792900991320": "Salsa Cli Ají Picante 300 g",
}
SACAR_MARCA = r"SANCOR|\bLIVRA\b"  # Banchi 05/12: todos los Sancor y todo Livra afuera por ahora
EXCLUIR_NOM = r"PILAS|ENCENDEDOR|CARBON VEGETAL|GAS BUTANO|FOSFORO|BOLSAS|JABON|DESOD|REXONA|ESPONJA|LAVANDINA|DETERG|PAPEL HIG|ROLLO|ALCOHOL ESTRELLA|PROTECTOR DIARIO|TOALLITA|HISOPO|PERFUMINA|SUAVIZANTE|INSECTICIDA|RAID|LYSOFORM|CEPILLO|PASTA DENTAL|LIMP ESENCIAL|PAÑUELOS|SORRENTINOS|ENSALADA|CHUPETIN|GOMITAS|ALFAJOR(?!.*TAPITAS)|\\bCARAM\\b|HALLS|QUIMYA|SERTAL|TAFIROL|NESTLE CLASSIC|CARAMELOS?\b(?!.*FLAN)|CHICLE|CHOCOARROZ|TURRON|MANTECOL|BARRITA|MUMM"

# (familia, subfamilia, regex sobre el nombre). Gana la primera que coincide.
REGLAS = [
    ("Lácteos y huevos", "Huevos", r"MAPLE|\bHUEVOS\b"),
    ("Dulces para untar", "Mermeladas", r"MERMELADA"),
    ("Dulces para untar", "Dulce de leche", r"DULCE DE LECHE"),
    ("Dulces para untar", "Miel", r"^MIEL\b|\bMIEL (FEDE|PURA)"),
    ("Dulces para untar", "Dulces de batata y membrillo", r"DULCE (DE )?(BATATA|MEMBRILLO)"),
    ("Dulces para untar", "Pastas de maní y cremas", r"NUTELLA|PASTA (DE )?MANI|MANTEQUILLA DE MANI|PASTA MANI|PASTA DE AVELLANA"),
    ("Despensa", "Puré instantáneo", r"PURE (DE )?PAPAS?|PURE INST|PURE PAPAS"),
    ("Snacks", None, r"^(?!GALL)(?=.*(PAPAS|LAYS|DORITOS|CHEETOS|TWISTOS|SNACK|\b3D\b|PEHUAMAR|QUENTO|NACHOS|PITA CHIP|\bMANI\b|PALITOS|PISINGALLO|GARRAPIÑADA|CRUJITAS|MINI KING|BARRA|SALADIX DUO))"),
    ("Infusiones", "Cafés", r"^CAFE\b"),
    ("Lácteos y huevos", "Postres lácteos", r"ARROZ CON LECHE|\bFLAN\b"),
    ("Lácteos y huevos", "Cremas", r"CREMA DE LECHE"),
    ("Lácteos y huevos", "Quesos untables y rallados", r"QUESO (CREMA|UNTABLE|UNT\b|BLANCO|CHATEL|RALLADO)|QUESO UNT|UNTABLE|RALLADO LA QUESERA|RICOTTA|REGGIANITO"),
    ("Lácteos y huevos", "Yogures", r"YOGU|\bYOG\b"),
    ("Infusiones", "Cacao y chocolatadas", r"^(?!GALL)(?=.*(CACAO|TODDY|NESQUIK|CHOCOLATADA|LECHE CHOC))"),
    ("Lácteos y huevos", "Leches", r"\bLECHE\b"),
    ("Lácteos y huevos", "Mantecas y margarinas", r"MANTECA(?! AERO)|MARGARINA"),
    ("Galletitas, tostadas y grisines", "Tostadas y grisines", r"TOSTAD|\bTOST\b|GRISIN|CINTITAS|BIZCOCHO|TUTUCAS|(GALLETAS?|GALLE|DISCOS) DE ARROZ"),
    ("Fideos secos", None, r"FIDEO|\bFID\b|SPAGUETTI|SPAGHETTI|TAGLIATELLE|LASAGNA|TALLARIN|MOÑO|CELENT|FORATTI|DEDALITO|TIRAB|MOSTACHOL|DOBLADITO|MAC & CHEESE|RAMEN|PASTA BOX"),
    ("Despensa", "Conservas", r"ATUN|SARDIN|JUREL|CHOCLO|ARVEJA|GARBANZO|POROTO|LENTEJ|DURAZNO .*(MITAD|X ?8)|DURAZNO MOLTO|ANANA RODAJAS|PICADILLO|MORRONES"),
    ("Arroces y polentas", "Arroces", r"^(?!CONDIMENTO)(?=.*(\bARROZ\b|\bARR\b))"),
    ("Arroces y polentas", "Polentas y sémolas", r"POLENTA|SEMOLA|PRESTO PRONTA"),
    ("Tapas y masas", None, r"\bTAPA\b|TAPAS (DE )?EMP|PASCUALINA"),
    ("Panificación", None, r"VENEZIANA|BIMBO|FARGO|LACTAL|PAN HAMB|PRE PIZZA|PAN FRANCES|PAN LIVIANITO|PAN DE PAPA|PANIFICACION|BUDIN|PAN DULCE|PIONONO|DONAS"),
    ("Galletitas, tostadas y grisines", "Saladas", r"CRACKER|CRIOLLITA|SERRANITAS|GALLETAS SERRANAS|CEREALITA|TRAVIATA|\bREX\b|KESITAS|MEDIA TARDE|SALADIX|CRUJITAS"),
    ("Galletitas, tostadas y grisines", "Dulces", r"GALLE|GALLET|GALL\.|OREO|PEPAS|PEPITOS|VAINILLAS|OBLEA|TAPITAS|\bMANA\b|CHOCOLINAS|MERENGADAS|SONRISAS|FORMIS|DIVERSION|BAGLEY|ANILLOS|BOCA DE DAMA|MELBA|DUQUESA|LINCOLN|ARITOS|REDONDITOS|SMAMS"),
    ("Infusiones", "Yerbas", r"YERBA"),
    ("Infusiones", "Mate cocido", r"MATE COCIDO"),
    ("Infusiones", "Tés", r"\bTE\b"),
    ("Encurtidos", "Aceitunas", r"ACEITUNA"),
    ("Encurtidos", "Pickles y otros", r"PICKLE|PEPINILLO|AJIES EN VINAGRE|CHAMPIGNON|PALMITO|ALCAPARR"),
    ("Aderezos", "Vinagres y acetos", r"VINAGRE|ACETO"),
    ("Aderezos", "Jugo de limón", r"JUGO (DE )?LIMON (MAROLIO|MOLTO)"),
    ("Bebidas sin alcohol", "Cervezas sin alcohol", r"SIN ALCOHOL|S/ALCOHOL"),
    ("Bebidas con alcohol", "Cervezas", r"\bCERV|CERVEZA|STONE MARACUYA|SALTA CAUTIVA|ANANA FIZZ"),
    ("Bebidas con alcohol", "Vinos", r"^VINO\b|\bVINO (MALBEC|TINTO)|MALBEC|TORRONTES|CHENIN|CABERNET|SYRAH|MAS LOCO|VIEJA CHIFLADA"),
    ("Bebidas con alcohol", "Fernet y aperitivos", r"FERNET|CAMPARI|APEROL|APERITIVO|GANCIA ONE|VODKA|WHISKY|\bGIN\b|LICOR"),
    ("Bebidas sin alcohol", "Energizantes y deportivas", r"MONSTER|ROCKSTAR|SPEED|GATORADE|POWERADE|SUEROX|FULL SPORT|^ENERG"),
    ("Bebidas sin alcohol", "Aguas", r"\bAGUA\b|BIDON|H2OH|LIVRA"),
    ("Bebidas sin alcohol", "Sodas", r"\bSODA\b|SIFON"),
    ("Bebidas sin alcohol", "Jugos", r"JUGO|CEPITA|BAGGIO|CITRIC|AQUARIUS|MISION EXTRA"),
    ("Bebidas sin alcohol", "Amargos", r"^AMARGO|TERMA|TRES TORRES|GANCIA LIMON CERO"),
    ("Bebidas sin alcohol", "Gaseosas", r"COCA|PEPSI|SPRITE|FANTA|7UP|SCHWEPPES|GASEO|PRITTY|DOBLE COLA|MANAOS|RAFTING|PASO DE LOS"),
    ("Fiambres y quesos", None, r"^(?!SALSA)(?=.*(\bPATE\b|PATÉ|SALCHICHA|QUESO|CHEDDAR(?! DIP)|MUZZARELLA|SALAME))"),
    ("Aderezos", "Mayonesas", r"MAYO"),
    ("Aderezos", "Kétchup, mostaza y golf", r"KETCHUP|MOSTAZA|SALSA GOLF|BARBACOA"),
    ("Salsas", "Salsas de tomate", r"TOMATE|EXTRACTO|POMAROLA|FILETTO|TUCO|SALSA (LISTA|MOLTO|PORTUGUESA)"),
    ("Condimentos", "Especias", r"CONDIMENTO|OREGANO|PEREJIL|PIMIENTA|AJI MOLIDO|COMINO|PIMENTON|PROVENZAL|\bAJO PICADO|NUEZ MOSCADA|LAUREL|ALBAHACA LA|ROMERO|ESPECIA|CURRY|CANELA|BICARBONATO|COCO RALLADO"),
    ("Salsas", "Salsas listas", r"SALSA|GUACAMOLE|CHEDDAR DIP|ALIOLI|CHIMICHURRI"),
    ("Condimentos", "Caldos y saborizadores", r"CALDO|SABOR ALICANTE|KNORR"),
    ("Condimentos", "Sal", r"\bSAL (FINA|GRUESA)"),
    ("Despensa", "Aceites", r"ACEITE"),
    ("Despensa", "Harinas y premezclas", r"HARINA|PREMEZCLA|PREP MAMA|LEVADURA|POLVO P/HORNEAR|REBOZADOR|PAN RALLADO|BIZCOCHUELO|BROWNIE|PANCAKE"),
    ("Despensa", "Azúcar y endulzantes", r"AZUCAR|EDULC|STEVIA|SI DIET"),
    ("Despensa", "Cereales y granolas", r"COPOS|GRANOLA|CEREAL"),
    ("Despensa", "Postres y repostería", r"GELATINA|CHANTILLY|CHOCOLATE AGUILA"),
    ("Despensa", "Otros", r"PULPA DE MARACUYA|MILAS? DE QUINOA|MILA 100%"),
]
SIN_TACC = r"SIN TACC|S/TACC|SIN GLUTEN|CELIAC|\bKAPAC\b|YUKA"
PRECIO_MIN = 1

CHICAS = {"de", "del", "la", "las", "el", "los", "y", "con", "sin", "al", "a", "en", "x", "p/", "c/", "s/"}
SIGLAS = {"LS": "La Serenísima", "STA": "Santa", "GALLE": "Galletitas", "GALLET": "Galletitas", "GALL.": "Galletitas", "FID.": "Fideos", "CERV": "Cerveza", "CERV.": "Cerveza",
          "GASEO": "Gaseosa", "ENERG": "Energizante", "ENERG.": "Energizante", "DESM": "desmenuzado", "TOST": "Tostadas", "YOG": "Yogur", "EDULC": "Edulcorante", "ARR": "Arroz",
          "DP": "doypack", "UNT": "untable", "NAT": "natural", "BAT": "batido", "BEB": "bebible", "ACE": "aceite", "HAMB": "hamburguesa", "TACC": "TACC", "IPA": "IPA", "APA": "APA", "DDL": "DDL", "UAT": "UAT"}
def lindo(n):
    out = []
    for i, w in enumerate(n.strip().split()):
        W = U(w)
        if W in SIGLAS: out.append(SIGLAS[W]); continue
        lw = w.lower()
        if lw in ("g", "gr", "grs", "kg", "k", "ml", "cc", "l", "lt", "lts", "u", "un", "uni", "unid", "und", "saq", "u.", "rollos", "m", "mt"):
            out.append({"gr": "g", "grs": "g", "k": "kg", "lt": "L", "lts": "L", "l": "L", "un": "u", "uni": "u", "unid": "u", "und": "u", "saq": "saquitos", "mt": "m"}.get(lw, lw)); continue
        m = re.match(r"^x(\d.*)$", lw)
        if m: out.append("x " + m.group(1)); continue
        if i and lw in CHICAS: out.append(lw); continue
        if re.match(r"^\d", w): out.append(lw.replace("gr", " g").replace("kg", " kg").replace("cc", " cc").replace("ml", " ml").replace("  ", " ") if re.match(r"^\d+[.,]?\d*(gr|g|kg|cc|ml|l|lt)$", lw) else lw); continue
        out.append(lw[:1].upper() + lw[1:])
    return " ".join(out).replace(" x ", " x ").strip()

def tamano(n):
    n = U(n).replace(",", ".")
    m = re.search(r"(\d+(?:\.\d+)?)\s*(KG|K\b|KILO|GR|G\b|ML|CC|LTS?|LT|L\b)", n)
    if not m:
        return ""
    v, u = float(m.group(1)), m.group(2)
    if u in ("KG", "K", "KILO"):
        return f"{v:g} kg"
    if u in ("GR", "G"):
        return f"{v/1000:g} kg".replace(".", ",") if v >= 1000 else f"{v:g} g".replace(".", ",")
    if u in ("ML", "CC"):
        return f"{v/1000:g} L".replace(".", ",") if v >= 1000 else f"{v:g} ml"
    return f"{v:g} L".replace(".", ",")

MARCAS = ["COCA COLA", "SPRITE", "FANTA", "PEPSI", "7UP", "SCHWEPPES", "MANAOS", "PRITTY", "DOBLE COLA", "RAFTING", "PASO DE LOS T",
          "VILLAVICENCIO", "VILLA DEL SUR", "GLACIAR", "ECO DE LOS ANDES", "H2OH", "LIVRA", "SALDAN", "BAGGIO", "CITRIC", "CLIGHT", "TANG", "AQUARIUS",
          "MONSTER", "ROCKSTAR", "GATORADE", "SUEROX", "TERMA", "TRES TORRES", "HEINEKEN", "QUILMES", "BRAHMA", "SCHNEIDER", "IMPERIAL", "CORONA", "361",
          "STELLA", "ANDES", "SANTA FE", "CORDOBA", "AMSTEL", "MILLER", "MICHELOB", "PATAGONIA", "BUDWEISER", "BRUL",
          "SANTA JULIA", "TRUMPETER", "COLON", "CAFAYATE", "LOPEZ", "NAMPE", "EL BAUTISMO", "CAZADOR", "OVEJA BLACK",
          "LA SERENISIMA", "LS ", "TREGAR", "SANCOR", "MILKAUT", "LA PAULINA", "YOGURISIMO", "ARMONIA", "LA MANCHITA",
          "MOLTO", "MAROLIO", "SANTA ISABEL", "STA ISABEL", "LUCCHETTI", "MATARAZZO", "DON VICENTE", "YUKA", "ARCOR", "EL DIQUE", "GALLO",
          "LA CANASTA", "LA CAMPAGNOLA", "ALICANTE", "NATURA", "HELLMANNS", "HEINZ", "CADA DIA", "VANOLI", "CLI", "TAU",
          "OREO", "TERRABUSI", "TRAVIATA", "CEREALITAS", "CRIOLLITAS", "SERRANITAS", "SALADIX", "MANA", "TODDY", "BAGLEY", "TOSTEX", "RIERA",
          "NAT TOST", "RISKY", "MAURI", "DDLN", "SMAMS", "LENNY", "FANTOCHE", "DON SATUR", "PASEO",
          "LAYS", "DORITOS", "CHEETOS", "TWISTOS", "PEHUAMAR", "QUENTO", "KING", "RICKYSIMOS", "3D",
          "LA VIRGINIA", "CABRALES", "LA PLANTA", "LPC", "CANARIAS", "PLAYADITO", "ROSAMONTE", "UNION", "MAÑANITA", "ANDRESITO", "CBSE", "VERDEFLOR", "LITORAL",
          "ESNAOLA", "BC ", "DULCOR", "NUTELLA", "CROPPERS", "MOLE",
          "VENEZIANA", "BIMBO", "FARGO", "LACTAL", "DON YEYO", "CUMANA", "BAHIA", "CANUELAS", "CAÑUELAS", "COCINERO", "LEGITIMO", "PISI", "EL GRIEGO",
          "BLANCAFLOR", "BONAFIDE", "NESQUIK", "DANICA", "PRIMER PREMIO", "SYS", "CHATEL", "MILKA", "COFLER", "9 DE ORO", "EGRAN", "LEDESMA", "CACHAMAI", "COSMICO", "LA CASONA", "PANCHIN", "SISI", "BRANCA", "BUHERO", "LA VIRG", "LV", "CHOCOLINAS", "MELBA", "PEPITOS", "MAGGI", "STAR LION", "GARCIA", "CHEETOS", "PRODEMAN", "SALDAN", "AGUILA", "CAROLA", "BONAFIDE", "LA BOLLERIA", "MIKI ROSCO", "FIRENZE", "MI PAN", "PUREZA", "DULCY", "SI DIET", "HILERET", "ROYAL", "AGUILA", "KNORR", "PALADINI", "ADLER", "TONADITA", "STA MARIA", "SANTA MARIA"]

def marca(n):
    u = " " + U(n) + " "
    for m in MARCAS:
        if re.search(r"(?<![A-Z0-9])" + re.escape(U(m).strip()) + r"(?![A-Z0-9])", u):
            nm = m.strip().title().replace("Ls", "La Serenísima").replace("Sta ", "Santa ").replace("Cañuelas", "Cañuelas")
            return {"Coca Cola": "Coca-Cola", "La Serenísima": "La Serenísima", "Lpc": "La Planta", "Cbse": "CBSé", "Bc": "BC", "La Virg": "La Virginia", "Lv": "La Virginia", "Sys": "SyS", "Lenny": "Lenny's", "Ddln": "DDLN", "9 De Oro": "9 de Oro", "Cbsé": "CBSé", "La Serenisima": "La Serenísima"}.get(nm, nm)
    return ""

prods, fuera = [], []
for c, b, n, cat, sub, p, s, uni, tipo, pres, _ in R:
    p = float(p or 0)
    u = U(n)
    if str(c) in SACADOS or re.search(SACAR_MARCA, u):
        fuera.append((c, n, cat, "sacado por Banchi"))
        continue
    if (cat in EXCLUIR_CAT or re.search(EXCLUIR_NOM, u)) and not re.match(r"FLAN|TAPITAS", u):
        fuera.append((c, n, cat, "excluido"))
        continue
    fam = sb = None
    for F, S, rx in REGLAS:
        if re.search(rx, u):
            fam, sb = F, S
            break
    if not fam:
        if cat == "BEBIDAS SIN ALCOHOL": fam, sb = "Bebidas sin alcohol", "Otras"
        elif cat == "BEBIDAS CON ALCOHOL": fam, sb = "Bebidas con alcohol", "Otras"
        elif cat in ("GALLETITAS DULCES",): fam, sb = "Galletitas, tostadas y grisines", "Dulces"
        elif cat in ("GALLETITAS SALADAS",): fam, sb = "Galletitas, tostadas y grisines", "Saladas"
        elif cat == "PANIFICADOS": fam, sb = "Panificación", None
    if not fam:
        fuera.append((c, n, cat, "sin familia"))
        continue
    if p < PRECIO_MIN:
        fuera.append((c, n, cat, "sin precio"))
        continue
    # Banchi 30/11: fiambres y quesos ya no por kilo (van como paquete al vacío)
    if uni == "K" and fam == "Fiambres y quesos":
        fuera.append((c, n, cat, "por kilo (va al vacío)"))
        continue
    t = tamano(n)
    if fam in ("Fideos secos", "Panificación", "Tapas y masas", "Snacks", "Fiambres y quesos"):
        sb = None
    if p < 1: continue
    prods.append({"cod": c, "nom": VIEJO[c]["nom"] if c in VIEJO else lindo(n), "precio": p, "fam": fam, "sub": sb or "", "marca": marca(n), "tam": t,
                  "kilo": uni == "K", "paso": 0.25 if uni == "K" else 1, "sinTacc": bool(re.search(SIN_TACC, u)),
                  "fecha": "30/11/2026"})

# subfamilias automáticas por tipo para familias sin subfamilia fija
def sub_auto(p):
    u = U(p["nom"])
    f = p["fam"]
    if f == "Fideos secos":
        if p["sinTacc"] or re.search(r"PROTEICO|YUKA|ARROZ", u): return "Sin TACC y especiales"
        return "Listos para preparar" if re.search("RAMEN|MAC &|PASTA BOX", u) else "Fideos"
    if f == "Panificación":
        if re.search("HAMB|PANCHO", u): return "Pan de hamburguesa y pancho"
        if re.search("PIZZA|FAJITA", u): return "Prepizzas y fajitas"
        if re.search("BUDIN|PAN DULCE|PIONONO|DONAS", u): return "Budines y pan dulce"
        return "Panes"
    if f == "Tapas y masas":
        return "Pascualinas" if "PASCUALINA" in u else "Tapas de empanadas"
    if f == "Snacks":
        if "BARRA" in u: return "Barras de cereal y proteicas"
        if re.search(r"MANI|GARRAPI", u): return "Maní"
        if "PISINGALLO" in u: return "Pochoclo"
        if re.search("PAPAS|LAYS|DORITOS|PEHUAMAR|BATATAS|MINI KING", u): return "Papas fritas y chips"
        return "Palitos, crujitas y otros"
    if f == "Fiambres y quesos":
        if "SALCHICHA" in u: return "Salchichas"
        if re.search(r"\bPATE\b|PATÉ", u): return "Paté"
        return "Fiambres" if u.startswith("SALAME") else "Quesos"
    return p["sub"]
for p in prods:
    p["sub"] = sub_auto(p) or "Otros"

ORDEN = ["Lácteos y huevos", "Fiambres y quesos", "Panificación", "Tapas y masas", "Fideos secos", "Arroces y polentas", "Salsas", "Aderezos",
         "Condimentos", "Encurtidos", "Despensa", "Galletitas, tostadas y grisines", "Dulces para untar", "Infusiones", "Snacks",
         "Bebidas sin alcohol", "Bebidas con alcohol"]
prods.sort(key=lambda p: (ORDEN.index(p["fam"]), p["sub"], p["marca"], p["nom"]))
# SUMADOS A MANO por Banchi (05/12/2026): están en el sistema pero no entraban (sin stock el día de la lectura)
SUMADOS = [
    {
        "cod": "2560",
        "nom": "Pan Bimbo",
        "precio": 3990.0,
        "marca": "Bimbo",
        "tam": "",
        "fam": "Panificación",
        "sub": "",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "3333",
        "nom": "Pan de hamburguesa XL Bimbo x 4",
        "precio": 4790.0,
        "marca": "Bimbo",
        "tam": "x 4",
        "fam": "Panificación",
        "sub": "",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "3334",
        "nom": "Pan de hamburguesa de papa Bimbo x 4",
        "precio": 4200.0,
        "marca": "Bimbo",
        "tam": "x 4",
        "fam": "Panificación",
        "sub": "",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "7793890262643",
        "nom": "Pan Fargo Cereal y Semillas x 400 g",
        "precio": 3472.0,
        "marca": "Fargo",
        "tam": "400 g",
        "fam": "Panificación",
        "sub": "",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "7795293202110",
        "nom": "Pan Lactal Salvado Don Yeyo x 600 g",
        "precio": 2800.0,
        "marca": "Don Yeyo",
        "tam": "600 g",
        "fam": "Panificación",
        "sub": "",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "7798092610018",
        "nom": "Sal Parrisal con especias pote 400 g",
        "precio": 2390.0,
        "marca": "Parrisal",
        "tam": "400 g",
        "fam": "Condimentos",
        "sub": "Sal",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    },
    {
        "cod": "614143438899",
        "nom": "Sal Parrisal bolsa 400 g",
        "precio": 1490.0,
        "marca": "Parrisal",
        "tam": "400 g",
        "fam": "Condimentos",
        "sub": "Sal",
        "kilo": false,
        "paso": 1,
        "sinTacc": false,
        "fecha": "05/12/2026"
    }
]
_ya = {p["cod"] for p in prods}
for _p in SUMADOS:
    if _p["cod"] not in _ya:
        prods.append(dict(_p))
json.dump({"fuente": "Sistema t051 (Almacén y Pesables, solo con stock), leído el 30/11/2026", "fecha": "30/11/2026", "familias": ORDEN, "productos": prods},
          open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
cnt = Counter(p["fam"] for p in prods)
for f in ORDEN:
    subs = Counter(p["sub"] for p in prods if p["fam"] == f)
    print(f"{f}: {cnt[f]}  ", dict(subs))
print("sin TACC:", sum(p["sinTacc"] for p in prods), "| fuera:", Counter(x[3] for x in fuera))
json.dump(fuera, open(out.replace(".json", "_fuera.json"), "w", encoding="utf-8"), ensure_ascii=False)
