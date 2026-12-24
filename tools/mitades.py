"""Fotos en dos mitades (idea de Banchi 12/12): cada plato = mitad izquierda del principal + mitad derecha de la guarnición.
Uso: python3 -I tools/mitades.py arma-tu-semana-v2.json tools/mitades_mapa.json
Agrega D['mit'] (lista de fotos en img/mitades/) y c['m']=[i_principal, i_guarnicion] a cada plato que tenga las dos.
Correr de nuevo cada vez que se regenera arma-tu-semana-v2.json."""
import json,re,sys
f,mf=sys.argv[1],sys.argv[2]
D=json.load(open(f));M=json.load(open(mf));P=D['pieces']
pasta=lambda p:p.startswith('PAS') or p=='BAS08' or 'polenta' in P[p]['n'].lower()
L0=D.get('mit') or [];L=L0+sorted((set(M['P'].values())|set(M['G'].values()))-set(L0));  # Banchi 24/12: las fotos nuevas van al final, así las semanas guardadas no cambian de foto
I={s:i for i,s in enumerate(L)};n=0
# Banchi 13/12: se dice "arroz blanco con chauchas", no "arroz blanco y revuelto de chauchas"
for c in D['combos']:
  c['n']=c['n'].replace('arroz blanco y revuelto de chauchas','arroz blanco con chauchas')
for c in D['combos']:
  c.pop('m',None);ps=c['p'];nm=c['n']
  if any(pasta(p) for p in ps):continue
  gu=[p for p in ps if P[p]['t'] in('Base','Verdura','Agregado') and p!='QRL']
  if not gu or not any(P[p]['t']=='Proteína' for p in ps):continue
  w=P[gu[0]]['n'].lower().split()[0][:4]
  for m in re.finditer(' con ',nm):
    if nm[m.end():].lower().startswith(w):
      pr=nm[:m.start()];g=nm[m.end()];g=g.upper()+nm[m.end()+1:]
      if pr in M['P'] and g in M['G']:c['m']=[I[M['P'][pr]],I[M['G'][g]]];n+=1
      break
D['mit']=L
s=json.dumps(D,ensure_ascii=False,separators=(',',':'))
open(f,'w').write(s);print('platos con mitades:',n,'fotos:',len(L))
