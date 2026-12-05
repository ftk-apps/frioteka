"""Arma vianda.json (precio de una vianda en la zona) desde CHEF\\PRECIOS_VIANDAS.xlsx.

Chef releva los precios todas las mañanas. Se toma la última "Fecha relevada" y, de esa fecha,
el menor y el mayor "Por comida $" (redondeados a $100). La app Armá tu semana lo usa en
"cada plato te sale $X" y en las frases de Salvador.

Uso: python3 tools/vianda_datos.py <PRECIOS_VIANDAS.xlsx> <vianda.json>
"""
import json, sys, datetime
import openpyxl

xlsx, salida = sys.argv[1:3]
ws = openpyxl.load_workbook(xlsx, data_only=True)["PRECIOS"]
H = [c.value for c in ws[1]]
iF, iP, iL = H.index("Fecha relevada"), H.index("Por comida $"), H.index("Lugar")

def fecha(v):
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.date() if isinstance(v, datetime.datetime) else v
    try:
        return datetime.datetime.strptime(str(v).strip(), "%d/%m/%Y").date()
    except Exception:
        return None

filas = [(fecha(r[iF]), r[iP], r[iL]) for r in ws.iter_rows(min_row=2, values_only=True)]
filas = [f for f in filas if f[0] and isinstance(f[1], (int, float)) and f[1] > 0]
ult = max(f[0] for f in filas)
pr = [f[1] for f in filas if f[0] == ult]
out = {"min": int(round(min(pr) / 100) * 100), "max": int(round(max(pr) / 100) * 100),
       "fecha": ult.strftime("%d/%m/%Y"), "lugares": sorted({f[2] for f in filas if f[0] == ult}),
       "fuente": "CHEF\\PRECIOS_VIANDAS.xlsx"}
json.dump(out, open(salida, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(out)
