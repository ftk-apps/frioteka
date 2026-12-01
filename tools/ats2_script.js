<script>
/* ============================================================
   ARMÁ TU SEMANA — versión nueva por piezas (prueba, pedido de Banchi 29/11 desde FTK · Chef)
   Datos: arma-tu-semana-v2.json (se arma con tools/arma_semana_datos.py desde
          CHEF\PRUEBA_ARMA_TU_SEMANA.html + APP CLIENTE\datos\RECETAS.xlsx + ALMACEN_APP.xlsx)
   Congelados: precio en vivo de precios.json (minorista). Almacén: ALMACEN_APP.
   Lo que no está en ninguna de las dos: "precio a confirmar" (precio de Chef, oct-2026).
   ============================================================ */
var WA_NUM="5493541613373";
var DIAS=["Lunes","Martes","Miércoles","Jueves","Viernes","Sábado","Domingo"],DL=["L","M","M","J","V","S","D"];
var CARNES=["Pollo","Vaca","Cerdo","Pescado"];
var AVISO_MED="Las calorías y los valores nutricionales son aproximados. Si seguís una dieta especial, tenés celiaquía, alergias o algún problema de salud, consultá con tu médico o nutricionista antes de cambiar tu alimentación.";
var $=function(i){return document.getElementById(i);};
function fmt(n){return "$ "+Math.round(n).toLocaleString("es-AR");}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function r500(n){return Math.round(n/500)*500;}
function gr(g){g=Math.round(g);return g>=1000?String(Math.round(g/100)/10).replace(".",",")+" kg":g+" g";}
function lindo(s){s=String(s).toLowerCase().replace(/^paq\.\s*/,"");return s.charAt(0).toUpperCase()+s.slice(1);}
function img(c){return "https://files-fenovo.sfo3.cdn.digitaloceanspaces.com/imagenes-web/"+c+"/"+c+"-o1.jpg";}

/* ---------- datos ---------- */
var LISTA=window.PRECIOS||{};var PX={};(LISTA.P||[]).forEach(function(p){PX[String(p.codigo)]=p;});
var FECHA_LISTA=(LISTA.lista&&LISTA.lista.fecha)||"";
var D2={pieces:{},combos:[],prodsChef:{},almacen:{},pasos:{}};
(function(){try{var x=new XMLHttpRequest();x.open("GET","arma-tu-semana-v2.json?v="+Date.now(),false);x.send();if(x.status===200){D2=JSON.parse(x.responseText);try{localStorage.setItem("ftkAts2Dat",x.responseText);}catch(e){}}}catch(e){}
  if(!D2.combos.length){try{D2=JSON.parse(localStorage.getItem("ftkAts2Dat"))||D2;}catch(e){}}})();
var PZ=D2.pieces;
/* producto: precio de la app (congelados) > ALMACEN_APP > Chef (a confirmar) */
var PR={};
Object.keys(D2.prodsChef).forEach(function(c){var ch=D2.prodsChef[c],p=PX[c],a=D2.almacen[c];
  if(p){var K=p.unidad==="K";PR[c]={n:p.nombre,p:p.precioMinorista,k:K?1000:ch.k,src:"cong",kilo:K,paso:K?500:0,cat:p.categoria};}
  else if(a){PR[c]={n:a.n,p:a.p,k:a.kilo?1000:ch.k,src:"alm",kilo:a.kilo,paso:a.kilo?250:0,cat:"ALMACÉN"};}
  else PR[c]={n:ch.n,p:ch.p,k:ch.k,src:"conf",kilo:false,paso:0,cat:"ALMACÉN"};});
function carneOf(p){var ps=[].concat(p);for(var i=0;i<ps.length;i++){var z=PZ[ps[i]];if(!z)continue;if(z.t==="Plato único")return /pollo/i.test(z.n)?"Pollo":"Vegetariano";if(z.carne&&z.carne!=="—")return z.carne;}return "Vegetariano";}
function apOf(p){return PZ[p]&&PZ[p].ap?PZ[p].ap.split(" · "):null;}
function ketoOk(k){return String(k).indexOf("Sí")===0;}
function optCost(o){return o.cs.reduce(function(a,x){var q=PR[x.c];return a+(q?x.q/q.k*q.p:0);},0);}

/* ---------- estado ---------- */
var S0={pers:2,chicos:0,plan:"",sc:0,dias:[1,1,1,1,1,0,0],gustos:[],dieta:"",alerg:[],carnes:CARNES.slice(),apar:[]};
var ST={S:JSON.parse(JSON.stringify(S0)),plan:null,elig:[],tengo:[],budget:null,nut:false,cal:0,respondio:false};
function guardar(){try{localStorage.setItem("ftkAts2",JSON.stringify(ST));}catch(e){}}
try{var g0=JSON.parse(localStorage.getItem("ftkAts2"));if(g0&&g0.S)ST=g0;}catch(e){}
if(!ST.elig)ST.elig=[];if(!ST.tengo)ST.tengo=[];
var S=ST.S;
var VISTA="inicio",PASO=0,TAB="sem",RECV=null,PREV=null,FP="",MSEL=[],MFIL=[];

/* ---------- preguntas ---------- */
var PREG=[
 {t:"¿Cuántos comen en casa?",s:"Con esto calculamos cuánto comprar para todos.",ok:function(){return S.pers>0;},
  h:function(){return cnt("pers",S.pers,"persona"+(S.pers>1?"s":""))+cnt("chicos",S.chicos,"de ellos, chicos");}},
 {t:"¿Qué querés planificar?",s:"Podés cambiarlo cuando quieras.",ok:function(){return !!S.plan;},
  h:function(){return '<div class="opts">'+[["ac","🍽","Almuerzos y cenas","Dos comidas por día"],["a","☀️","Solo almuerzos","Una comida por día"],["c","⚡","Solo cenas rápidas","30 minutos o menos"]].map(function(x){return op("plan",x[0],x[1],x[2],x[3],S.plan===x[0]);}).join("")+'</div>';}},
 {t:"Marcá tus días",s:"Solo planificamos los días que marques.",ok:function(){return S.dias.some(Boolean);},
  h:function(){return '<div class="dias">'+DL.map(function(d,i){return '<button class="dia'+(S.dias[i]?" on":"")+'" data-dia="'+i+'">'+d+'</button>';}).join("")+'</div><div class="sub" style="text-align:center;margin-top:14px">'+nSlots()+' comida'+(nSlots()>1?"s":"")+' en la semana</div>';}},
 {t:"¿Cuántos días no querés cocinar?",s:"Esos días te ponemos platos listos: lasagnas, tartas, empanadas, pizza. Solo se calientan.",ok:function(){return true;},
  h:function(){var nd=S.dias.filter(Boolean).length;if(S.sc>nd)S.sc=nd;return cnt("sc",S.sc,S.sc===1?"día sin cocinar":"días sin cocinar")+'<div class="sub" style="text-align:center;margin-top:10px">'+(S.sc?"Son los últimos "+(S.sc>1?S.sc+" días":"día")+" que marcaste.":"Cocinás todos los días.")+'</div>';}},
 {t:"¿Qué platos te gustan más?",s:"Marcá hasta 3. Les damos prioridad.",ok:function(){return true;},
  h:function(){return '<div class="opts g2">'+[["Rápido","⚡","Rápidos"],["Liviano","🥗","Livianos"],["De toda la vida","👵","De toda la vida"],["De olla","🍲","De olla"],["Tipo delivery","🍔","Tipo delivery"],["Con mucha verdura","🥦","Con mucha verdura"],["Mucha proteína","💪","Con mucha proteína"]].map(function(x){return op("gustos",x[0],x[1],x[2],"",S.gustos.indexOf(x[0])>=0);}).join("")+'</div>';}},
 {t:"¿Comés de todo?",s:"Así sabemos qué platos mostrarte.",ok:function(){return !!S.dieta;},
  h:function(){return '<div class="opts g2">'+[["todo","😋","Sí, como de todo",""],["keto","🥑","Keto","Sin arroz, papas ni pasta"],["veg","🥕","Vegetariano",""],["vgn","🌱","Vegano","Confirmá en el envase"],["scr","🐔","Sin carne roja","Sin vaca ni cerdo"]].map(function(x){return op("dieta",x[0],x[1],x[2],x[3],S.dieta===x[0]);}).join("")+'</div>';}},
 {t:"¿Alguna alergia o restricción?",s:"Sacamos los platos que los tengan.",ok:function(){return true;},
  h:function(){return '<div class="opts g2">'+[["","✅","Ninguna"],["tacc","🌾","Sin TACC"],["leche","🥛","Sin lactosa"],["huevo","🥚","Huevo"],["soja","🫘","Soja"],["mostaza","🌭","Mostaza"],["pescado","🐟","Pescado"]].map(function(x){return op("alerg",x[0],x[1],x[2],"",x[0]?S.alerg.indexOf(x[0])>=0:!S.alerg.length);}).join("")+'</div>';}},
 {t:"¿Qué carnes comés?",s:"Lo que no marques no entra en el plan.",ok:function(){return true;},skip:function(){return S.dieta==="veg"||S.dieta==="vgn";},
  h:function(){var ic={Vaca:"🥩",Cerdo:"🍖",Pollo:"🍗",Pescado:"🐟"};return '<div class="opts g2">'+CARNES.filter(function(c){return !(S.dieta==="scr"&&(c==="Vaca"||c==="Cerdo"));}).map(function(c){return op("carnes",c,ic[c],c,"",S.carnes.indexOf(c)>=0);}).join("")+'</div>';}},
 {t:"Tocá lo que tenés en tu cocina",s:"Te mostramos solo los platos que podés hacer.",ok:function(){return S.apar.length>0;},
  h:function(){return '<div class="coc">'+cocina()+'</div><div class="opts g2">'+[["Hornallas","🔥"],["Horno","♨️"],["Microondas","📻"],["Freidora","🍟"]].map(function(x){return op("apar",x[0],x[1],x[0]==="Freidora"?"Air fryer":x[0],"",S.apar.indexOf(x[0])>=0);}).join("")+'</div>';}}
];
function op(k,v,e,t,s,on){return '<button class="op'+(on?" on":"")+'" data-k="'+k+'" data-v="'+esc(v)+'"><span class="e">'+e+'</span><span>'+t+(s?'<small>'+s+'</small>':'')+'</span></button>';}
function cnt(k,n,l){return '<div class="cnt"><div class="row"><button class="rb" data-c="'+k+'" data-d="-1">−</button><div class="n">'+n+'</div><button class="rb" data-c="'+k+'" data-d="1">+</button></div><div class="l">'+l+'</div></div>';}
function cocina(){function on(a){return S.apar.indexOf(a)>=0?" on":"";}
  var ck='<g class="ck"><circle r="13" fill="#D90812"/><path d="M-6 0l4 4 8-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  return '<svg viewBox="0 0 340 230" xmlns="http://www.w3.org/2000/svg">'+
  '<rect x="0" y="0" width="340" height="230" rx="14" fill="#EAF2FB"/><rect x="0" y="150" width="340" height="80" fill="#DCE6F2"/><rect x="0" y="140" width="340" height="12" fill="#B9C7D8"/>'+
  '<g data-ap="Microondas" class="'+on("Microondas")+'"><rect class="mk" x="20" y="30" width="110" height="70" rx="10"/><rect x="30" y="40" width="66" height="50" rx="6" fill="#9FB4CC"/><circle cx="114" cy="52" r="5" fill="#7d8ea3"/><circle cx="114" cy="72" r="5" fill="#7d8ea3"/><text x="75" y="118" text-anchor="middle" font-size="12" font-weight="800" fill="#33465c">Microondas</text><g transform="translate(128,32)">'+ck+'</g></g>'+
  '<g data-ap="Hornallas" class="'+on("Hornallas")+'"><rect class="mk" x="150" y="100" width="120" height="40" rx="8"/><ellipse cx="180" cy="120" rx="16" ry="7" fill="#3b3b3b"/><ellipse cx="240" cy="120" rx="16" ry="7" fill="#3b3b3b"/><text x="210" y="94" text-anchor="middle" font-size="12" font-weight="800" fill="#33465c">Hornallas</text><g transform="translate(268,102)">'+ck+'</g></g>'+
  '<g data-ap="Horno" class="'+on("Horno")+'"><rect class="mk" x="150" y="152" width="120" height="72" rx="8"/><rect x="162" y="166" width="96" height="46" rx="6" fill="#4a4a4a"/><rect x="172" y="174" width="76" height="30" rx="4" fill="#E8833A" opacity=".85"/><text x="210" y="194" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">Horno</text><g transform="translate(268,154)">'+ck+'</g></g>'+
  '<g data-ap="Freidora" class="'+on("Freidora")+'"><rect class="mk" x="40" y="160" width="74" height="62" rx="16"/><rect x="52" y="186" width="50" height="26" rx="6" fill="#3b3b3b"/><circle cx="77" cy="174" r="5" fill="#E8833A"/><text x="77" y="153" text-anchor="middle" font-size="12" font-weight="800" fill="#33465c">Air fryer</text><g transform="translate(112,162)">'+ck+'</g></g>'+
  '</svg>';}

/* ---------- motor (lógica de Chef, PRUEBA_ARMA_TU_SEMANA.html) ---------- */
function eq(){var ch=Math.min(S.chicos,S.pers);return (S.pers-ch)+ch*0.6;}
function slotsDef(todas){var s=[],on=[];S.dias.forEach(function(x,i){if(x)on.push(i);});var sc=on.slice(on.length-Math.min(S.sc||0,on.length));
  on.forEach(function(i){var l=sc.indexOf(i)>=0;if(S.plan==="ac"){s.push({dia:i,com:"Almuerzo",sc:l});s.push({dia:i,com:"Cena",sc:l});}else s.push({dia:i,com:S.plan==="a"?"Almuerzo":"Cena",sc:l});});return (!todas&&ST.maxCom&&ST.maxCom<s.length)?s.slice(0,ST.maxCom):s;}
function nSlots(){return slotsDef().length;}
var ALERG_TXT={leche:/leche/i,huevo:/huevo|mayonesa/i,soja:/soja/i,mostaza:/mostaza/i,pescado:/pescado/i};
/* filtros: los de las preguntas (o, en "Elijo yo", los de esa pantalla) */
function filtros(menu){var f={keto:S.dieta==="keto",tacc:S.alerg.indexOf("tacc")>=0,alerg:S.alerg.filter(function(a){return a!=="tacc";}),
  apar:S.apar.length?S.apar:["Hornallas","Horno","Microondas","Freidora"],carnes:null,veg:S.dieta==="veg"||S.dieta==="vgn",vgn:S.dieta==="vgn",rap:S.plan==="c",cal:ST.nut?ST.cal:0};
  if(f.veg)f.carnes=["Vegetariano"];else if(S.dieta==="scr")f.carnes=S.carnes.filter(function(c){return c!=="Vaca"&&c!=="Cerdo";}).concat("Vegetariano");else f.carnes=S.carnes.concat("Vegetariano");
  if(menu){f.rap=MFIL.indexOf("rap")>=0;if(MFIL.indexOf("tacc")>=0)f.tacc=true;if(MFIL.indexOf("keto")>=0)f.keto=true;if(MFIL.indexOf("frei")>=0)f.frei=true;}
  return f;}
function variant(c,F){
  var ps=c.p.slice(),drop={},name=c.n;(c.drop||[]).forEach(function(d){drop[d]=1;});
  if(F.carnes.indexOf(carneOf(ps))<0)return null;
  /* platos listos "sin gluten" solo si pidió sin TACC (regla de Chef) */
  if(!F.tacc&&ps.some(function(p){return PZ[p].t==="Plato listo"&&/sin gluten|sin tacc|natufans/i.test(PZ[p].n);}))return null;
  var listo=!!c.listo;
  if(F.veg){for(var i=0;i<ps.length;i++){var dz=String(PZ[ps[i]].dieta||"");if(/^No vegetariana/i.test(dz)&&!(ps[i]==="PRE07"&&Object.keys(drop).some(function(k){return /Jamón/.test(k);})))return null;}}
  if(F.vgn&&!ps.every(function(p){return /vegana/i.test(PZ[p].dieta||"");}))return null;
  if(F.keto){
    if(ps.some(function(p){return p.charAt(0)==="U"||PZ[p].t==="Salsa"||((PZ[p].t==="Sopa"||PZ[p].t==="Plato listo"||PZ[p].t==="Plato completo")&&!ketoOk(PZ[p].keto));}))return null;
    for(var j=0;j<ps.length;j++){var z=PZ[ps[j]];if((z.t==="Proteína"||z.t==="Preparación")&&!ketoOk(z.keto)&&!/sin /.test(z.keto))return null;
      if(/sin arvejas/.test(z.keto))drop[ps[j]+":Arvejas"]=1;if(/sin azúcar/.test(z.keto))drop[ps[j]+":Azúcar"]=1;}
    var hasVer=ps.some(function(p){return PZ[p].t==="Verdura";}),cambio=false;
    ps=[].concat.apply([],ps.map(function(p){var z=PZ[p];if(z.t==="Agregado"){cambio=true;return [];}
      if(z.t==="Base"&&!ketoOk(z.keto)){cambio=true;return hasVer?[]:["VER03"];}return [p];}));
    if(cambio){var gq=ps.filter(function(p){return ["Proteína","Preparación"].indexOf(PZ[p].t)<0;}).map(function(p){return PZ[p].n.toLowerCase();});
      name=(c.n.indexOf("Pasta con salsa bolognesa")===0?"Salsa bolognesa":c.n.split(" con ")[0])+(gq.length?" con "+gq.join(" y "):"");}
  }
  var v={n:name,base:c.n,p:ps,drop:drop,rec:!!c.rec,keto:F.keto,pro:(PZ[ps[0]].t==="Salsa"&&ps[1])?ps[1]:ps[0],r:c.r||null,listo:listo};
  var nut=nutOf(v,null);v.kcal=nut[0];v.prot=nut[1];
  if(F.tacc&&!ps.every(function(p){return PZ[p].tacc;}))return null;
  for(var a=0;a<F.alerg.length;a++){var re=ALERG_TXT[F.alerg[a]];if(re&&ps.some(function(p){return re.test(PZ[p].alerg||"");}))return null;}
  if(F.cal&&v.kcal>F.cal)return null;
  if(!ps.every(function(p){var x=apOf(p);return !x||x.some(function(y){return F.apar.indexOf(y)>=0;});}))return null;
  if(F.frei&&!ps.some(function(p){var x=apOf(p);return x&&x.indexOf("Freidora")>=0;}))return null;
  v.min=Math.max.apply(null,ps.map(function(p){return PZ[p].min||0;}));
  if(F.rap&&v.min>30)return null;
  v.cmin=costOf(v,{},"min");v.cmax=costOf(v,{},"max");
  v.gusto=puntGusto(v);
  return v;}
function puntGusto(v){var g=0;S.gustos.forEach(function(x){if(x==="Mucha proteína"){if(v.prot>=35)g++;}else if(x==="Con mucha verdura"){if(v.p.some(function(p){return PZ[p].ver;}))g++;}else if(v.p.some(function(p){return String(PZ[p].estilo||"").indexOf(x)===0;}))g++;});return g;}
function defOff(v){var o=[];v.p.forEach(function(p){PZ[p].ings.forEach(function(g,i){if(g.off)o.push(p+":"+i);});});return o;}
function ings(v){var out=[];v.p.forEach(function(p){PZ[p].ings.forEach(function(g,i){if(v.drop[p+":"+g.i])return;out.push({p:p,i:i,k:p+":"+i,g:g});});});return out;}
function costOf(v,sel,mode,off){var t=0;ings(v).forEach(function(x){if(x.g.casa||(off&&off.indexOf(x.k)>=0))return;var o=x.g.o;
  var j=mode==="min"?0:mode==="max"?o.length-1:(sel[x.k]||0);t+=optCost(o[Math.min(j,o.length-1)]);});return t;}
function nutOf(v,off){var n=[0,0,0,0,0,0];v.p.forEach(function(p){var z=PZ[p];var main=-1;z.ings.some(function(g,i){if(!g.casa){main=i;return true;}});
  if(off&&off.indexOf(p+":"+main)>=0)return;(z.nut||[]).forEach(function(x,i){n[i]+=+x||0;});});return n.map(Math.round);}
function eligible(F){var seen={},out=[];D2.combos.forEach(function(c){var v=variant(c,F);if(v&&!seen[v.n]){seen[v.n]=1;out.push(v);}});return out;}
function pick(list,n,key,desc){var s=list.slice().sort(function(a,b){return (desc?b[key]-a[key]:a[key]-b[key])||(b.rec-a.rec);});var o=[],up={},un={};
  s.forEach(function(v){if(o.length<n&&!up[v.pro]){o.push(v);up[v.pro]=1;un[v.n]=1;}});
  s.forEach(function(v){if(o.length<n&&!un[v.n]){o.push(v);un[v.n]=1;}});
  for(var i=0;o.length<n&&s.length;i++)o.push(s[i%s.length]);return o;}
function slotCost(s){return costOf(s.v,s.sel,"sel",s.off);}
function totalMenu(){return (ST.plan||[]).reduce(function(a,s){return a+slotCost(s);},0)*eq()+ST.elig.reduce(function(a,e){return a+slotCost(e)*e.pp;},0);}
function totalPlan(sl){return sl.reduce(function(a,s){return a+slotCost(s);},0)*eq();}
function nuevoSlot(v,base){return {v:v,sel:{},off:defOff(v),dia:base?base.dia:null,com:base?base.com:null,sc:!!(base&&base.sc)};}
/* para cada lugar del menú: los días sin cocinar solo platos listos */
function poolDe(E,d){if(d&&d.sc){var L=E.filter(function(c){return c.listo;});return L.length?L:E;}return E;}
/* arma el menú que entra en la plata: primero platos (sin repetir proteína), después marcas */

/* guardar sin perder qué plato era (las variantes se recalculan) */
function serial(s){return {n:s.v.n,sel:s.sel,off:s.off,dia:s.dia,com:s.com,pp:s.pp,sc:s.sc};}
function revivir(arr,F){var E=eligible(F),ix={};E.forEach(function(v){ix[v.n]=v;});var all=null;
  return (arr||[]).map(function(s){var v=ix[s.n];if(!v){if(!all){all={};eligible(filtrosAbiertos()).forEach(function(x){all[x.n]=x;});}v=all[s.n];}
    return v?{v:v,sel:s.sel||{},off:s.off||[],dia:s.dia,com:s.com,pp:s.pp,sc:!!s.sc}:null;}).filter(Boolean);}
function filtrosAbiertos(){return {keto:false,tacc:false,alerg:[],apar:["Hornallas","Horno","Microondas","Freidora"],carnes:CARNES.concat("Vegetariano"),veg:false,vgn:false,rap:false,cal:0};}
function guardarTodo(){var p=ST.plan,e=ST.elig;ST.plan=p?p.map(serial):null;ST.elig=e.map(serial);guardar();ST.plan=p;ST.elig=e;}
(function(){if(ST.plan&&ST.plan.length&&ST.plan[0].n){ST.plan=revivir(ST.plan,filtros());}if(ST.elig.length&&ST.elig[0].n){ST.elig=revivir(ST.elig,filtrosAbiertos());}})();

/* ---------- pedido en paquetes enteros ---------- */
/* ---------- paquetes: el monto es lo que se paga en caja (CHEF-0005, Banchi 30/11) ---------- */
var DESP_RE=/(^|\s)SAL (FINA|GRUESA|ENTREFINA)|^SAL\b|ACEITE|LA CANASTA|CALDO|AZ[UÚ]CAR|MAYONESA|KETCHUP|MOSTAZA|SALSA DE SOJA|PAN RALLADO|^HAR(\.|INA)/;
function esDesp(c){var p=PR[c];return !!p&&DESP_RE.test(String(p.n).toUpperCase());}
function excl(c){return !PR[c]||ST.tengo.indexOf(c)>=0||(ST.desp!==false&&esDesp(c));}
/* lo que hay que comprar (en g o unidades) para usar q: paquetes enteros o de a 500/250 g */
function compra(c,q){var p=PR[c];if(p.kilo)return Math.max(p.paso,Math.ceil(q/p.paso-1e-9)*p.paso);return Math.max(1,Math.ceil(q/p.k-1e-6))*p.k;}
function pc(c,q){if(q<=1e-9||excl(c))return 0;var p=PR[c];return p.kilo?p.p*compra(c,q)/1000:compra(c,q)/p.k*p.p;}
function valor(c,q){var p=PR[c];return p?q/p.k*p.p:0;}
function usoDe(s,mult){var u={};ings(s.v).forEach(function(x){if(x.g.casa||s.off.indexOf(x.k)>=0)return;var o=x.g.o[Math.min(s.sel[x.k]||0,x.g.o.length-1)];o.cs.forEach(function(c){u[c.c]=(u[c.c]||0)+c.q*mult;});});return u;}
function addU(m,u){for(var c in u)m[c]=(m[c]||0)+u[c];return m;}
function pedM(m){var t=0;for(var c in m)t+=pc(c,m[c]);return t;}
function marg(m,u){var d=0;for(var c in u)d+=pc(c,(m[c]||0)+u[c])-pc(c,m[c]||0);return d;}
function mapaDe(plan,conPlus){var m={},pp=eq();(plan||[]).forEach(function(s){addU(m,usoDe(s,pp));});ST.elig.forEach(function(e){addU(m,usoDe(e,e.pp));});
  if(conPlus)for(var c in (ST.plus||{}))m[c]=(m[c]||0)+ST.plus[c];return m;}
function pedOf(plan){return pedM(mapaDe(plan,true));}
/* arma las comidas pensando en los paquetes: cada plato se elige por lo que SUMA al pedido (si usa lo que ya sobra, suma poco) */
function build(E,def,B){var sl=[],m=mapaDe([],true),cnt={},names={},pp=eq(),n=def.length;
  for(var i=0;i<n;i++){var cur=pedM(m),rem=B==null?0:B-cur,t=B==null?0:rem/(n-i),best=null,bs=Infinity,bu=null,pool=poolDe(E,def[i]);
    pool.forEach(function(c){if(names[c.n]&&pool.length>n)return;var k=cnt[c.pro]||0;if(k>=2&&pool.length>n*3)return;
      var u=usoDe({v:c,sel:{},off:defOff(c)},pp),d=marg(m,u);
      var s0=B==null?d:Math.abs(d-t)+(d>rem+1?1e9+d:0);
      if(k)s0+=B==null?d*0.3+400:t*0.4+400;
      s0+=-(c.rec?50:0)-(c.gusto||0)*400+((i*7919+c.n.length*104729)%97);
      if(s0<bs){bs=s0;best=c;bu=u;}});
    if(!best)break;sl.push(nuevoSlot(best,def[i]));addU(m,bu);names[best.n]=1;cnt[best.pro]=(cnt[best.pro]||0)+1;}
  return sl;}
function rango(E){var def=slotsDef(),L=build(E,def,null),lo=Math.max(500,Math.ceil(pedOf(L)/500)*500);
  var H=pick(E,def.length,"cmax",1).map(function(v,i){var s=nuevoSlot(v,def[i]);ings(v).forEach(function(x){if(!x.g.casa)s.sel[x.k]=x.g.o.length-1;});return s;});
  var hi=Math.max(lo+500,Math.ceil(pedOf(H)/500)*500);return {lo:lo,hi:hi,L:L};}
/* cuántas comidas alcanzan con B (para el aviso "con $X no llegás") */
function alcanza(E,B){var def=slotsDef(true),k=def.length;while(k>0&&pedOf(build(E,def.slice(0,k),null))>B)k--;return k;}
function armar(E){ST.plus={};var R=rango(E),B=ST.budget,def=slotsDef();
  var sl=build(E,def,B);if(pedOf(sl)>B||B<=R.lo*1.03)sl=R.L.map(function(s){return nuevoSlot(s.v,s);});
  /* marcas mejores, por producto: si el arroz se usa en 3 platos se cambia en los 3, mientras el pedido no pase el monto */
  var up=true,guard=0;while(up&&guard++<200){up=false;var cand={};
    sl.forEach(function(s){ings(s.v).forEach(function(x){if(x.g.casa)return;var j=s.sel[x.k]||0;if(j+1<x.g.o.length)cand[x.k+"|"+j]={k:x.k,j:j};});});
    var base=pedOf(sl),opts=[];
    Object.keys(cand).forEach(function(key){var c=cand[key],tg=sl.filter(function(s){return (s.sel[c.k]||0)===c.j&&ings(s.v).some(function(x){return x.k===c.k;});});
      tg.forEach(function(s){s.sel[c.k]=c.j+1;});var d=pedOf(sl)-base;tg.forEach(function(s){s.sel[c.k]=c.j;});opts.push({c:c,tg:tg,d:d});});
    opts.sort(function(a,b){return a.d-b.d;});
    for(var q=0;q<opts.length;q++){var o=opts[q];if(base+o.d<=B){o.tg.forEach(function(s){s.sel[o.c.k]=o.c.j+1;});up=true;break;}}}
  ST.plan=sl;}
/* con lo que sobra de los paquetes: comidas extra y "sumando una sola cosa, te sale otro plato" */
function sobras(){var m=mapaDe(ST.plan,true),u=mapaDe(ST.plan,false),L={};
  for(var c in m){if(excl(c)){L[c]=Infinity;continue;}L[c]=compra(c,m[c])-(u[c]||0);}return L;}
function disp(L,c){return L[c]!==undefined?L[c]:(excl(c)?Infinity:0);}
function extras(E){var L=sobras(),out=[],used={},pp=eq();(ST.plan||[]).forEach(function(s){used[s.v.n]=1;});ST.elig.forEach(function(s){used[s.v.n]=1;});
  for(var it=0;it<30;it++){var best=null,bv=0;
    E.forEach(function(c){var off=defOff(c),sel={},tmp={},ok=true,val=0;
      ings(c).forEach(function(x){if(!ok||x.g.casa||off.indexOf(x.k)>=0)return;var f=-1;
        for(var j=0;j<x.g.o.length&&f<0;j++)if(x.g.o[j].cs.every(function(cc){return disp(L,cc.c)-(tmp[cc.c]||0)>=cc.q*pp-1e-6;}))f=j;
        if(f<0){ok=false;return;}sel[x.k]=f;x.g.o[f].cs.forEach(function(cc){tmp[cc.c]=(tmp[cc.c]||0)+cc.q*pp;if(isFinite(disp(L,cc.c)))val+=valor(cc.c,cc.q*pp);});});
      if(!ok||val<200)return;var sc=val*(used[c.n]?0.5:1);if(sc>bv){bv=sc;best={c:c,sel:sel,tmp:tmp};}});
    if(!best)break;for(var cc in best.tmp)if(isFinite(disp(L,cc)))L[cc]=disp(L,cc)-best.tmp[cc];
    out.push({v:best.c,sel:best.sel,off:defOff(best.c),rep:!!used[best.c.n]});used[best.c.n]=1;}
  var casi=[],seen={};out.forEach(function(o){seen[o.v.n]=1;});
  E.forEach(function(c){if(seen[c.n])return;var off=defOff(c),miss=null,ok=true,val=0;
    ings(c).forEach(function(x){if(!ok||x.g.casa||off.indexOf(x.k)>=0)return;var f=null;
      x.g.o.some(function(o){if(o.cs.every(function(cc){return disp(L,cc.c)>=cc.q*pp-1e-6;})){f=o;return true;}return false;});
      if(f){f.cs.forEach(function(cc){if(isFinite(disp(L,cc.c)))val+=valor(cc.c,cc.q*pp);});return;}
      if(miss){ok=false;return;}var bo=null,bc=Infinity;
      x.g.o.forEach(function(o){var cost=0,buy={};o.cs.forEach(function(cc){var need=Math.max(0,cc.q*pp-Math.max(0,disp(L,cc.c)));if(need>0){var b=compra(cc.c,need);buy[cc.c]=b;cost+=pc(cc.c,b);}});if(cost<bc){bc=cost;bo=buy;}});
      miss={i:x.g.i,cost:bc,buy:bo};});
    if(ok&&miss&&val>=200&&miss.cost>0)casi.push({v:c,miss:miss});});
  casi.sort(function(a,b){return a.miss.cost-b.miss.cost;});var ci=[],cn={};casi.forEach(function(x){if(ci.length<4&&!cn[x.miss.i]){cn[x.miss.i]=1;ci.push(x);}});
  return {out:out,casi:ci};}
/* lo que se muestra arriba: pagás, cuántos platos y cuánto sale cada uno (regla 6 bis) */
var XC=null;
function resumen(){var hay=(ST.plan&&ST.plan.length)||ST.elig.length,X=hay?extras(eligible(filtros())):{out:[],casi:[]};XC=X;var P=pedido();
  var nPl=(ST.plan||[]).length,platos=nPl*S.pers+ST.elig.reduce(function(a,e){return a+e.pp;},0)+X.out.length*S.pers;
  return {P:P,X:X,nPl:nPl,com:nPl+ST.elig.length+X.out.length,platos:platos,prom:platos?P.total/platos:0};}
function txtPlatos(R){return 'Son '+R.platos+' platos: '+(R.nPl?R.nPl+' comida'+(R.nPl>1?"s":"")+' de tu menú':'')+(ST.elig.length?(R.nPl?' + ':'')+ST.elig.length+' elegida'+(ST.elig.length>1?"s":""):'')+(R.X.out.length?' + '+R.X.out.length+' comida'+(R.X.out.length>1?"s":"")+' extra con lo que sobra de los paquetes':'')+', para '+S.pers+' persona'+(S.pers>1?"s":"")+'.';}
function pedido(){var m=mapaDe(ST.plan,true),casa={},despCasa=[];
  (ST.plan||[]).concat(ST.elig).forEach(function(s){ings(s.v).forEach(function(x){if(x.g.casa)casa[x.g.i]=1;});});
  var rows=[];Object.keys(m).forEach(function(c){var p=PR[c],q=m[c];if(!p||q<=1e-9)return;
    if(ST.desp!==false&&esDesp(c)){despCasa.push(lindo(p.n));return;}
    var b=compra(c,q),cant,unid,txt;
    if(p.kilo){cant=b/1000;unid="kg";txt="usás "+gr(q)+" → "+String(cant).replace(".",",")+" kg (por peso)";}
    else{cant=Math.round(b/p.k);unid="u";txt="usás "+(p.k<=12?Math.round(q*10)/10+" u.":gr(q))+" → "+cant+" paquete"+(cant>1?"s":"");}
    rows.push({c:c,p:p,q:q,cant:cant,unid:unid,txt:txt,sub:p.p*cant,tengo:ST.tengo.indexOf(c)>=0,desp:esDesp(c),plus:!!(ST.plus&&ST.plus[c])});});
  rows.sort(function(a,b){var oa=a.p.src==="cong"?0:a.p.src==="alm"?1:2,ob=b.p.src==="cong"?0:b.p.src==="alm"?1:2;return (a.desp-b.desp)||oa-ob||(a.p.cat<b.p.cat?-1:a.p.cat>b.p.cat?1:0)||b.sub-a.sub;});
  var total=rows.reduce(function(a,r){return a+(r.tengo?0:r.sub);},0),conf=rows.filter(function(r){return r.p.src==="conf"&&!r.tengo;}).length;
  return {rows:rows,total:total,conf:conf,casa:Object.keys(casa).sort(),despCasa:despCasa.sort()};}

/* ---------- pantallas ---------- */
function usa(v){var u=[],F=filtros();v.p.forEach(function(p){var a=apOf(p);if(!a)return;var x=a.filter(function(y){return F.apar.indexOf(y)>=0;})[0];if(x&&u.indexOf(x)<0)u.push(x);});return u.map(function(x){return x==="Freidora"?"Air fryer":x;});}
function codPrincipal(v){var c=null;v.p.some(function(p){return PZ[p].ings.some(function(g){if(g.o&&/^\d{4}$/.test(g.o[0].cs[0].c)&&PX[g.o[0].cs[0].c]){c=g.o[0].cs[0].c;return true;}});});return c;}
function emo(v){var c=carneOf(v.pro);return {Pollo:"🍗",Vaca:"🥩",Cerdo:"🍖",Pescado:"🐟",Vegetariano:"🥗"}[c]||"🍽";}
function foto(v,cl){var c=codPrincipal(v);return '<div class="'+cl+'">'+(c?'<img src="'+img(c)+'" alt="" onerror="this.parentNode.textContent=\''+emo(v)+'\'">':emo(v))+'</div>';}
function chipsPlato(v,s){var h='<div class="chips">';if(s&&s.sc)h+='<span class="chip">😌 Día sin cocinar</span>';if(v.listo)h+='<span class="chip">🔥 Plato listo, solo calentar</span>';if(v.rec)h+='<span class="chip">⭐ Recomendada</span>';if(v.keto)h+='<span class="chip g">Keto</span>';
  h+='<span class="chip gr">Se hace en: '+esc(usa(v).join(" + "))+'</span>';if(ST.nut){var n=nutOf(v,s?s.off:null);h+='<span class="chip gr">'+n[0]+' kcal</span><span class="chip gr">'+n[1]+' g proteína</span>';}return h+'</div>';}
function hayEspecial(){return S.dieta==="keto"||S.alerg.indexOf("tacc")>=0||(ST.nut&&ST.cal)||MFIL.indexOf("keto")>=0||MFIL.indexOf("tacc")>=0;}

function pintar(){
  var m=$("main"),pie=$("pie");window.scrollTo(0,0);
  $("bCero").style.visibility="visible";
  if(VISTA==="quiz"){
    var q=PREG[PASO];$("bar").style.display="block";$("barI").style.width=((PASO+1)/(PREG.length+1)*100)+"%";
    $("tit").innerHTML="Armá tu semana<small>Pregunta "+(PASO+1)+" de "+PREG.length+"</small>";
    $("bAtras").style.visibility="visible";$("bCero").style.visibility=(PASO>0||tieneAlgo())?"visible":"hidden";
    m.innerHTML='<div class="q"><h2>'+q.t+'</h2><div class="sub">'+q.s+'</div>'+q.h()+'</div>';
    var ult=PASO===PREG.length-1;
    pie.innerHTML='<div class="foot"><button class="big" id="bSig"'+(q.ok()?"":" disabled")+'>'+(ult?"Ver cuánto sale 💸":"Continuar")+'</button></div>';return;}
  $("bar").style.display="none";
  if(VISTA==="presu"){pintarPresu(m,pie);return;}
  if(VISTA==="receta"){pintarReceta(m,pie);return;}
  if(VISTA==="lista"){pintarLista(m,pie);return;}
  if(VISTA==="pedido"){pintarPedido(m,pie);return;}
  if(VISTA==="listo"){$("tit").innerHTML="¡Pedido enviado!<small>FRIOTEKA</small>";$("bAtras").style.visibility="visible";pie.innerHTML="";
    m.innerHTML='<div class="listo"><div class="e">🎉</div><h2 class="ff" style="font-size:26px;margin:10px 0">'+esc(PREV.nombre)+', ¡ya lo tenemos!</h2><p style="color:var(--gris);font-weight:600">Tu pedido llegó al local. Terminá de confirmarlo por WhatsApp.</p><p class="ff" style="font-size:24px;color:var(--rojo);margin:14px 0">'+fmt(PREV.total)+'</p><button class="big sec" id="bVolverSem">Volver a mi semana</button></div>';return;}
  if(VISTA==="inicio"){$("tit").innerHTML="Armá tu semana<small>FRIOTEKA</small>";$("bAtras").style.visibility=tieneAlgo()?"visible":"hidden";$("bCero").style.visibility=tieneAlgo()?"visible":"hidden";pie.innerHTML="";
    m.innerHTML='<div class="q"><h2>¿Cómo armamos tu semana?</h2><div class="sub">Te decimos qué cocinar con productos FRIOTEKA y cuánto gastás.</div></div>'+
      '<button class="ini" id="bIniQ"><span class="e">🍳</span><span><b>Armala vos</b><small>Contestás unas preguntas, elegís cuánto gastar y te armamos las comidas.</small></span></button>'+
      '<button class="ini" id="bIniM"><span class="e">🍽</span><span><b>Elijo yo qué comer</b><small>¿Qué tenés ganas de comer hoy? Mirá los platos y elegí.</small></span></button>';return;}
  $("tit").innerHTML=(TAB==="menu"?"Elijo yo":"Tu semana")+"<small>FRIOTEKA</small>";$("bAtras").style.visibility="hidden";
  pie.innerHTML=(TAB==="menu"&&ST.elig.length?'<div class="foot" style="bottom:66px;background:none;padding-bottom:6px"><button class="big" data-ir="lista">🛒 Ver pedido · '+ST.elig.length+' plato'+(ST.elig.length>1?"s":"")+' elegido'+(ST.elig.length>1?"s":"")+'</button></div>':'')+'<div class="tabs">'+[["sem","📅","Mi semana"],["menu","🍽","Elijo yo"],["pre","⚙️","Preferencias"]].map(function(t){return '<button data-tab="'+t[0]+'" class="'+(TAB===t[0]?"on":"")+'"><span>'+t[1]+'</span>'+t[2]+'</button>';}).join("")+'</div>';
  if(TAB==="sem")pintarSemana(m);else if(TAB==="menu")pintarMenu(m);else pintarPrefs(m);}
function tieneAlgo(){return !!((ST.plan&&ST.plan.length)||ST.elig.length);}

function pintarPresu(m,pie){$("tit").innerHTML="¿Cuánto querés gastar?<small>FRIOTEKA</small>";$("bAtras").style.visibility="visible";
  var E=eligible(filtros());
  if(!E.length){m.innerHTML='<div class="vacio">😕 Con esas respuestas o con lo que tenés para cocinar todavía no tenemos platos.<br>Probá sacando un filtro o sumando un aparato.<br><br><button class="big" id="bRe">Cambiar respuestas</button></div>';pie.innerHTML="";return;}
  var R=rango(E),sug=r500((R.lo+R.hi)/2);if(ST.budget==null||ST.budget>R.hi)ST.budget=sug;
  var n=nSlots(),poco=ST.budget<R.lo,M=poco?alcanza(E,ST.budget):0;
  m.innerHTML='<div class="q"><h2>¿Cuánto querés gastar?</h2><div class="sub">Para '+n+' comida'+(n>1?"s":"")+' para '+S.pers+' persona'+(S.pers>1?"s":"")+', con lo que elegiste. Es lo que pagás en caja: el pedido en paquetes enteros. Nunca te armamos un pedido que pase ese monto.</div></div>'+
   '<div class="card"><div class="rango"><div><small>Lo más barato</small><b>'+fmt(R.lo)+'</b></div><div style="text-align:right"><small>Lo más caro</small><b>'+fmt(R.hi)+'</b></div></div>'+
   '<div class="monto" id="mto">'+fmt(ST.budget)+'</div><input type="range" id="rng" min="'+R.lo+'" max="'+Math.max(R.hi,R.lo+500)+'" step="500" value="'+Math.max(R.lo,ST.budget)+'" aria-label="Cuánto querés gastar">'+
   '<div class="money"><input id="bin" inputmode="numeric" value="'+ST.budget+'" aria-label="Monto"><button class="cam" id="bSug">Sugerido '+fmt(sug)+'</button></div>'+
   '<div class="meta" style="margin-top:8px">Con más plata subimos las marcas y elegimos platos más completos. Lo que sobra de los paquetes lo convertimos en comidas extra.</div></div>'+
   (poco?'<div class="aviso">💸 Con '+fmt(ST.budget)+' no llegás a '+n+' comida'+(n>1?"s":"")+'; '+(M?'te alcanza para '+M+'.':'no alcanza para ninguna con estas respuestas.')+'<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">'+(M?'<button class="cam" id="bHacerM" data-m="'+M+'">Hacer '+M+' comida'+(M>1?"s":"")+'</button>':'')+'<button class="cam" id="bSubir">Subir a '+fmt(R.lo)+'</button></div></div>':'')+
   (ST.maxCom?'<div class="aviso">🍽 Armamos '+n+' comida'+(n>1?"s":"")+', las que alcanzan con tu monto. <button class="cam" id="bTodas">Volver a todas</button></div>':'')+
   '<div class="meta" style="margin:4px 4px 0">'+E.length+' platos posibles para tus respuestas.</div>';
  pie.innerHTML='<div class="foot"><button class="big" id="bArmar">Armar mi semana 🍳</button></div>';
  $("rng").oninput=function(){ST.budget=+this.value;$("mto").textContent=fmt(ST.budget);$("bin").value=ST.budget;};
  $("bin").onchange=function(){var v=+String(this.value).replace(/\D/g,"");ST.budget=Math.min(R.hi,v||R.lo);pintar();};
  $("bSug").onclick=function(){ST.budget=sug;pintar();};}

function platoCard(s,i,kind){var v=s.v,c=slotCost(s)*(kind==="e"?1:1);
  return '<div class="pl" data-slot="'+kind+i+'">'+foto(v,"ph")+'<div style="flex:1;min-width:0"><div class="meta">'+(kind==="e"?"Elegido · para "+s.pp+" persona"+(s.pp>1?"s":""):esc(s.com||""))+'</div><div class="nm">'+esc(v.n)+'</div>'+chipsPlato(v,s)+
   '<div class="meta">'+(v.min?"⏱ "+v.min+" min · ":"")+fmt(c)+' el plato (1 persona)</div>'+
   (kind==="e"?'<div class="ep"><button data-ep="'+i+'" data-d="-1">−</button><span>'+s.pp+' persona'+(s.pp>1?"s":"")+'</span><button data-ep="'+i+'" data-d="1">+</button><button class="sacar" data-saca="'+i+'">Sacar</button></div>':'<button class="cam" data-cam="'+i+'">🔄 Cambiar plato</button>')+'</div></div>';}
function pintarSemana(m){
  var hayPlan=!!(ST.plan&&ST.plan.length);
  if(!hayPlan&&!ST.elig.length){m.innerHTML='<div class="vacio">Todavía no tenés platos.<br><br><button class="big" id="bIniQ">🍳 Armala vos</button><div style="height:10px"></div><button class="big sec" data-tab="menu">🍽 Elijo yo qué comer</button></div>';return;}
  var R=resumen(),P=R.P;
  var h='<div class="tot"><div class="t1">Pagás</div><div class="t2">'+fmt(P.total)+'</div><div class="t3"><b>Son '+R.platos+' platos</b> · cada plato, en promedio, <b>'+fmt(R.prom)+'</b></div><div class="t3">'+esc(txtPlatos(R).replace(/^Son \d+ platos: /,""))+'</div>'+
    '<button class="lc" data-ir="lista"><span>🛒 Ver el pedido en paquetes enteros</span><span>›</span></button></div>';
    '<button class="lc" data-ir="lista"><span>🛒 Pedido en paquetes enteros</span><span>'+fmt(P.total)+' ›</span></button></div>';
  h+='<button class="nutb'+(ST.nut?" on":"")+'" id="bNut">'+(ST.nut?"Calorías y proteínas: se muestran (tocá para ocultar)":"¿Te interesan las calorías y proteínas?")+'</button>';
  if(ST.nut)h+='<div class="fils" id="cal">'+[[0,"Sin tope"],[500,"Hasta 500 kcal"],[600,"Hasta 600"],[700,"Hasta 700"],[850,"Hasta 850"]].map(function(x){return '<button class="fil'+(ST.cal===x[0]?" on":"")+'" data-cal="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div><div class="meta" style="margin:0 4px 8px">Tope de calorías por comida. Cambia los platos de la semana.</div>';
  if(hayEspecial())h+='<div class="aviso">ℹ️ '+AVISO_MED+'</div>';
  if(hayPlan&&ST.budget&&P.total>ST.budget+1)h+='<div class="aviso">💸 Tu pedido se pasa '+fmt(P.total-ST.budget)+' de tu monto ('+fmt(ST.budget)+')'+(ST.elig.length||ST.tengo.length||Object.keys(ST.plus||{}).length?' por los cambios que hiciste.':': es lo más barato que encontramos con estas respuestas.')+'</div>';
  if(hayPlan)h+='<button class="cam" id="bMonto" style="margin:0 4px 4px">✏️ Cambiar el monto</button>';
  if(ST.elig.length){h+='<div class="dlab">🍽 Elegidos por vos</div>';ST.elig.forEach(function(e,i){h+=platoCard(e,i,"e");});h+='<button class="cam" data-tab="menu" style="margin:0 4px 6px">＋ Elegir más platos</button>';}
  var dAnt=-1;(ST.plan||[]).forEach(function(s,i){if(s.dia!==dAnt){h+='<div class="dlab">'+DIAS[s.dia]+'</div>';dAnt=s.dia;}h+=platoCard(s,i,"p");});
  if(R.X.out.length){h+='<div class="dlab">🎁 Con lo que te sobra: '+R.X.out.length+' comida'+(R.X.out.length>1?"s":"")+' más</div><div class="meta" style="margin:-2px 4px 6px">No suman al pedido: salen de lo que queda de los paquetes.</div>';
    R.X.out.forEach(function(x){h+='<div class="pl" data-ver="'+esc(x.v.n)+'">'+foto(x.v,"ph")+'<div style="flex:1;min-width:0"><div class="meta">Comida extra'+(x.rep?" · otra vez":"")+'</div><div class="nm">'+esc(x.v.n)+'</div><div class="meta">Ya está pagada con tu pedido</div></div></div>';});}
  if(R.X.casi.length){h+='<div class="dlab">➕ Sumando una sola cosa, te sale otro plato</div>';
    R.X.casi.forEach(function(x,i){h+='<div class="pl" style="cursor:default">'+foto(x.v,"ph")+'<div style="flex:1;min-width:0"><div class="nm">'+esc(x.v.n)+'</div><div class="meta">Te falta: '+esc(x.miss.i)+'</div><button class="cam" data-plus="'+i+'">Sumar '+fmt(x.miss.cost)+'</button></div></div>';});}
  h+='<div style="height:10px"></div>'+(hayPlan?'<button class="big sec" id="bOtra">🔀 Otra semana con la misma plata</button>':'<button class="big sec" id="bIniQ">🍳 Que me armen la semana</button>')+'<div style="height:10px"></div><button class="big" data-ir="lista">Ver pedido y comprar</button>';
  m.innerHTML=h;}

var GRUPOS=[
 {t:"¿Carne, pollo o pescado?",c:[["Pollo","🍗","Pollo"],["Vaca","🥩","Carne de vaca"],["Cerdo","🍖","Cerdo"],["Pescado","🐟","Pescado y atún"],["Vegetariano","🥗","Vegetariano"]],f:function(v,k){return carneOf(v.p)===k;}},
 {t:"¿Con qué?",c:[["arroz","🍚","Con arroz"],["papas","🍟","Con papas"],["pure","🥔","Con puré"],["pasta","🍝","Pastas y ñoquis"],["polenta","🌽","Con polenta"],["verdura","🥦","Con verdura"],["sopa","🍲","Sopas"],["listo","🔥","Platos listos"],["unico","🌮","Plato único"]],
  f:function(v,k){var ps=v.p,T=function(t){return ps.some(function(p){return PZ[p].t===t;});};
   if(k==="arroz")return ps.some(function(p){return /^BAS(01|10|11)$/.test(p);})||ps.indexOf("PRE21")>=0||ps.indexOf("PRE23")>=0;
   if(k==="papas")return ps.some(function(p){return /^BAS0[2-5]$/.test(p);});
   if(k==="pure")return ps.some(function(p){return p==="BAS06"||p==="BAS09"||p==="PRE12"||p==="PRE20";});
   if(k==="pasta")return ps.some(function(p){return p==="BAS07"||p==="BAS08";});
   if(k==="polenta")return ps.some(function(p){return p==="BAS12"||p==="BAS13"||p==="PRE25";});
   if(k==="verdura")return T("Verdura")||T("Agregado");
   if(k==="sopa")return T("Sopa");
   if(k==="listo")return !!v.listo;
   return ps[0].charAt(0)==="U"||T("Plato completo");}}];
var FILS=[["rap","⚡ 30 min o menos"],["tacc","🌾 Sin TACC"],["keto","🥑 Keto"],["frei","🍟 Air fryer"]];
function eligEn(n){for(var i=0;i<ST.elig.length;i++)if(ST.elig[i].v.n===n)return i;return -1;}
function pintarMenu(m){var E=eligible(filtros(true)),A=E.filter(function(v){return GRUPOS.every(function(g){var sel=g.c.filter(function(c){return MSEL.indexOf(c[0])>=0;});return !sel.length||sel.some(function(c){return g.f(v,c[0]);});});});
  A.sort(function(a,b){return (b.rec-a.rec)||(a.cmin-b.cmin);});
  var h='<div class="q"><h2>¿Qué tenés ganas de comer hoy?</h2><div class="sub">Tocá lo que te tiente y vamos filtrando.</div></div>';
  GRUPOS.forEach(function(g){h+='<div class="dlab">'+g.t+'</div><div class="opts g2">'+g.c.map(function(c){var n=E.filter(function(v){return g.f(v,c[0]);}).length;return '<button class="op mini'+(MSEL.indexOf(c[0])>=0?" on":"")+'" data-cat="'+c[0]+'"><span class="e">'+c[1]+'</span><span>'+c[2]+'<small>'+n+' plato'+(n!==1?"s":"")+'</small></span></button>';}).join("")+'</div>';});
  h+='<div class="fils">'+FILS.map(function(f){return '<button class="fil'+(MFIL.indexOf(f[0])>=0?" on":"")+'" data-fil="'+f[0]+'">'+f[1]+'</button>';}).join("")+'</div>';
  if(hayEspecial())h+='<div class="aviso">ℹ️ '+AVISO_MED+'</div>';
  h+='<div class="dlab">'+(A.length?A.length+' plato'+(A.length>1?"s":""):"No hay platos con todo eso junto")+(MSEL.length||MFIL.length?' · <button class="cam" id="bLimpiar" style="padding:0">Borrar filtros</button>':'')+'</div>';
  A.slice(0,60).forEach(function(v){var i=eligEn(v.n);
    h+='<div class="pl" data-ver="'+esc(v.n)+'">'+foto(v,"ph")+'<div style="flex:1;min-width:0"><div class="nm">'+esc(v.n)+'</div>'+chipsPlato(v,null)+'<div class="meta">'+(v.min?"⏱ "+v.min+" min · ":"")+'desde '+fmt(v.cmin)+' x porción</div>'+
     (i>=0?'<div class="ep"><button data-ep="'+i+'" data-d="-1">−</button><span>'+ST.elig[i].pp+' persona'+(ST.elig[i].pp>1?"s":"")+'</span><button data-ep="'+i+'" data-d="1">+</button><button class="sacar" data-saca="'+i+'">Sacar</button></div>':'<button class="quiero" data-quiero="'+esc(v.n)+'">＋ Lo quiero</button>')+'</div></div>';});
  if(A.length>60)h+='<div class="meta" style="text-align:center;margin:8px">Hay '+(A.length-60)+' más: elegí un filtro para verlos.</div>';
  if(!A.length)h+='<div class="vacio">Probá sacando algún filtro.</div>';
  if(ST.elig.length)h+='<div style="height:70px"></div>';
  m.innerHTML=h;}

function pintarPrefs(m){var nm={ac:"Almuerzos y cenas",a:"Solo almuerzos",c:"Solo cenas rápidas"},dt={todo:"Como de todo",keto:"Keto",veg:"Vegetariano",vgn:"Vegano",scr:"Sin carne roja"},al={tacc:"Sin TACC",leche:"Sin lactosa",huevo:"Huevo",soja:"Soja",mostaza:"Mostaza",pescado:"Pescado"};
  if(!ST.respondio){m.innerHTML='<div class="vacio">Todavía no contestaste las preguntas.<br><br><button class="big" id="bRe">🍳 Contestar las preguntas</button></div>';return;}
  var rows=[["Personas",S.pers+(S.chicos?" ("+S.chicos+" chicos)":"")],["Qué planifico",nm[S.plan]||"—"],["Días",DL.filter(function(d,i){return S.dias[i];}).join(" ")],["Monto",ST.budget?fmt(ST.budget):"—"],["Me gustan",S.gustos.join(", ")||"—"],["Dieta",dt[S.dieta]||"—"],["Restricciones",S.alerg.map(function(a){return al[a];}).join(", ")||"Ninguna"],["Carnes",(S.dieta==="veg"||S.dieta==="vgn")?"—":S.carnes.join(", ")||"Ninguna"],["Cocina",S.apar.map(function(a){return a==="Freidora"?"Air fryer":a;}).join(", ")]];
  m.innerHTML='<div class="card"><h3>Tus respuestas</h3>'+rows.map(function(r){return '<div class="pref"><b>'+r[0]+'</b><span>'+esc(r[1])+'</span></div>';}).join("")+'</div><button class="big" id="bRe">✏️ Cambiar respuestas</button><div style="height:10px"></div><button class="big sec" id="bBorrar">Empezar de cero</button>';}

function slotDe(id){return id.charAt(0)==="e"?ST.elig[+id.slice(1)]:ST.plan[+id.slice(1)];}
function pintarReceta(m,pie){var s=RECV.id?slotDe(RECV.id):null,v=s?s.v:RECV.v,kind=RECV.id?RECV.id.charAt(0):null,mult=kind==="e"?s.pp:kind==="p"?eq():S.pers;
  if(!s)s={v:v,sel:{},off:defOff(v)};
  $("tit").innerHTML="Receta<small>FRIOTEKA</small>";$("bAtras").style.visibility="visible";
  var nut=nutOf(v,s.off),ps=D2.pasos[v.r]||null;
  var h=foto(v,"hero")+'<h2 class="ff" style="font-size:23px;line-height:1.15;margin:0 2px 8px">'+esc(v.n)+'</h2>'+chipsPlato(v,s)+
   '<div class="kpis"><div class="kpi"><b>'+(v.min||"—")+'</b><span>minutos</span></div><div class="kpi"><b>'+fmt(slotCost(s)).replace("$ ","$")+'</b><span>el plato (1 persona)</span></div><div class="kpi"><b>'+String(Math.round(mult*10)/10).replace(".",",")+'</b><span>porciones</span></div><div class="kpi"><b>'+fmt(slotCost(s)*mult).replace("$ ","$")+'</b><span>los '+String(Math.round(mult*10)/10).replace(".",",")+' platos</span></div></div>';
  h+='<div class="card"><h3>Ingredientes</h3><div class="meta" style="margin:-4px 0 6px">Cantidades para '+String(Math.round(mult*10)/10).replace(".",",")+' porciones. Podés sacar cualquier ingrediente o cambiar la marca.</div>';
  v.p.forEach(function(p){var z=PZ[p];h+='<div class="pz">'+esc(z.t)+': '+esc(z.n)+'</div>';
    ings(v).filter(function(x){return x.p===p;}).forEach(function(x){
      if(x.g.casa){h+='<div class="ing"><div class="mi">🏠</div><div class="x">'+esc(x.g.i)+'<small>Tenés que tener en casa</small></div></div>';return;}
      var off=s.off.indexOf(x.k)>=0,o=x.g.o,j=Math.min(s.sel[x.k]||0,o.length-1),cur=o[j],q=cur.cs.reduce(function(a,c){return a+c.q;},0)*mult,c0=cur.cs[0].c,P0=PR[c0];
      var ic=/^\d{4}$/.test(c0)&&PX[c0]?'<img src="'+img(c0)+'" alt="" onerror="this.parentNode.textContent=\'❄\'">':'🧂';
      h+='<div class="ing'+(off?" off":"")+'"><div class="mi">'+ic+'</div><div class="x">'+esc(x.g.i)+' · '+(P0&&P0.k<=12?Math.round(q*10)/10+" u.":gr(q))+
        '<small>'+cur.cs.map(function(c){return 'Cód. '+esc(c.c)+' '+esc(lindo(PR[c.c].n))+(PR[c.c].src==="conf"?' <span class="conf">precio a confirmar</span>':'');}).join(" + ")+'</small>'+
        (o.length>1&&!off?'<select data-sel="'+esc(x.k)+'" aria-label="Marca de '+esc(x.g.i)+'">'+o.map(function(op,i){return '<option value="'+i+'"'+(i===j?" selected":"")+'>'+esc(op.nv)+' · '+esc(op.cs.map(function(c){return lindo(PR[c.c].n);}).join(" + "))+' · '+fmt(optCost(op)*mult)+'</option>';}).join("")+'</select>':'')+
        '</div><button class="x2" data-off="'+esc(x.k)+'">'+(off?"Volver a poner":"Sacar")+'</button></div>';});});
  h+='</div>';
  if(ST.nut)h+='<div class="card"><h3>Por porción (aprox.)</h3><div class="kpis" style="margin:0"><div class="kpi"><b>'+nut[0]+'</b><span>kcal</span></div><div class="kpi"><b>'+nut[1]+' g</b><span>proteínas</span></div><div class="kpi"><b>'+nut[2]+' g</b><span>grasas</span></div><div class="kpi"><b>'+nut[3]+' g</b><span>carbohidr.</span></div></div></div>';
  if(ps){h+='<div class="card"><h3>Paso a paso</h3>'+(ps.n!==v.n?'<div class="meta" style="margin:-4px 0 6px">Receta: '+esc(ps.n)+'</div>':'')+ps.pasos.map(function(p,i){return '<div class="paso"><b>'+(i+1)+'</b><p>'+esc(p)+'</p></div>';}).join("")+'</div>';
    if(ps.consejos)h+='<div class="card"><h3>👩‍🍳 Consejos</h3><div style="font-size:14px;line-height:1.5">'+esc(ps.consejos)+'</div></div>';
    h+='<div class="card"><h3>Para tener en cuenta</h3><div style="font-size:14px;line-height:1.5">'+(ps.alerg?'<b>Contiene:</b> '+esc(ps.alerg)+'<br>':'')+(ps.dura?'<b>Cuánto dura:</b> '+esc(ps.dura):'')+'</div></div>';}
  else{var al=v.p.map(function(p){return PZ[p].alerg;}).filter(Boolean);h+='<div class="card"><h3>Paso a paso</h3><div style="font-size:14px;color:var(--gris);font-weight:600">Esta combinación todavía no tiene el paso a paso escrito. Lo está preparando FRIOTEKA.</div>'+(al.length?'<div style="font-size:14px;margin-top:8px"><b>Contiene:</b> '+esc(al.join(" · "))+'</div>':'')+'</div>';}
  m.innerHTML=h;
  pie.innerHTML=kind==="p"?'<div class="foot"><button class="big sec" data-cam="'+RECV.id.slice(1)+'">🔄 Cambiar plato</button></div>':kind==="e"?'<div class="foot"><button class="big sec" data-saca="'+RECV.id.slice(1)+'">✓ Elegido · Sacar</button></div>':'<div class="foot"><button class="big" data-quiero="'+esc(v.n)+'">＋ Lo quiero</button></div>';}

function pintarLista(m,pie){var R=resumen(),P=R.P;
  $("tit").innerHTML="Tu pedido<small>FRIOTEKA</small>";$("bAtras").style.visibility="visible";
  var h='<div class="tot"><div class="t1">Total del pedido</div><div class="t2">'+fmt(P.total)+'</div><div class="t3">En paquetes enteros · precios del día'+(FECHA_LISTA?" ("+FECHA_LISTA+")":"")+'</div></div>'+
   '<div class="aviso">👀 <b>Ojo con el total:</b> no es el precio de un plato. Con este pedido comen <b>'+R.platos+' platos</b> ('+R.com+' comida'+(R.com>1?"s":"")+' para '+S.pers+' persona'+(S.pers>1?"s":"")+') a <b>'+fmt(R.prom)+'</b> cada uno en promedio.</div>'+
   (ST.budget&&ST.plan&&ST.plan.length&&P.total>ST.budget+1?'<div class="aviso">💸 Te pasás '+fmt(P.total-ST.budget)+' de tu monto ('+fmt(ST.budget)+').</div>':'')+
   '<button class="nutb'+(ST.desp!==false?" on":"")+'" id="bDesp">'+(ST.desp!==false?'✅ Ya tengo aceite, sal y condimentos (no se suman)':'⬜ Ya tengo aceite, sal y condimentos — tocá si ya los tenés')+'</button>';
  if(P.conf)h+='<div class="aviso">🧂 '+P.conf+' producto'+(P.conf>1?"s":"")+' de almacén tiene'+(P.conf>1?"n":"")+' el precio a confirmar: el local te lo confirma.</div>';
  var sec="";
  P.rows.forEach(function(r){var s2=r.p.src==="cong"?"❄ "+lindo(r.p.cat):"🧂 Almacén";if(s2!==sec){sec=s2;h+='<div class="sec">'+sec+'</div>';}
    h+='<div class="li'+(r.tengo?" ok":"")+'"><div class="x">'+esc(lindo(r.p.n))+'<small>Cód. '+esc(r.c)+' · '+r.txt+'</small>'+(r.p.src==="conf"?'<span class="conf">precio a confirmar</span>':'')+(r.desp?'<span class="conf">despensa, te dura varias semanas</span>':'')+(r.plus?'<span class="conf">sumado para otro plato</span>':'')+'</div><div style="text-align:right"><div class="pr">'+(r.tengo?"—":fmt(r.sub))+'</div><button class="ten" data-ten="'+esc(r.c)+'">'+(r.tengo?"Lo llevo":"Ya lo tengo")+'</button></div></div>';});
  var enCasa=P.despCasa.concat(P.casa);
  if(enCasa.length)h+='<div class="sec">🏠 Tenés que tener en casa</div><div class="card" style="font-size:14px;font-weight:600">'+esc(enCasa.join(" · "))+'<div class="meta" style="margin-top:6px">No suma al total.</div></div>';
  m.innerHTML=h;
  pie.innerHTML='<div class="foot"><button class="big" data-ir="pedido"'+(P.rows.some(function(r){return !r.tengo;})?"":" disabled")+'>🛍 Hacer mi pedido · '+fmt(P.total)+'</button></div>';}

function pintarPedido(m,pie){var R=resumen(),P=R.P;
  $("tit").innerHTML="Hacer mi pedido<small>FRIOTEKA</small>";$("bAtras").style.visibility="visible";
  var d=ST.datos||{},n=P.rows.filter(function(r){return !r.tengo;}).length;
  m.innerHTML='<div class="tot"><div class="t1">Tu pedido</div><div class="t2">'+fmt(P.total)+'</div><div class="t3">'+n+' productos · son '+R.platos+' platos, '+fmt(R.prom)+' cada uno en promedio</div></div>'+
   '<div class="card"><div class="campo"><label>Tu nombre *</label><input id="fNom" value="'+esc(d.nombre||"")+'" autocomplete="name"></div>'+
   '<div class="campo"><label>Dirección de entrega *</label><input id="fDir" value="'+esc(d.dir||"")+'" placeholder="Calle, número, barrio" autocomplete="street-address"></div>'+
   '<div class="campo"><label>Teléfono</label><input id="fTel" value="'+esc(d.tel||"")+'" inputmode="tel" autocomplete="tel"></div>'+
   '<div class="campo"><label>Forma de pago *</label><div class="opts g2">'+[["efectivo","💵","Efectivo"],["transferencia","🏦","Transferencia"]].map(function(x){return op("fp",x[0],x[1],x[2],"",FP===x[0]);}).join("")+'</div></div>'+
   '<div class="err" id="err">Completá nombre, dirección y forma de pago.</div></div>';
  pie.innerHTML='<div class="foot"><button class="big" id="bEnviar">Enviar pedido por WhatsApp</button></div>';}
function fecha(){var d=new Date();return {fecha:d.toLocaleDateString("es-AR",{day:"2-digit",month:"2-digit",year:"numeric"}),hora:d.toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit"})};}
function enviar(){var val=function(i){return $(i).value.trim();};var nombre=val("fNom"),dir=val("fDir"),tel=val("fTel");
  if(!nombre||!dir||!FP){$("err").style.display="block";return;}
  ST.datos={nombre:nombre,dir:dir,tel:tel};var R=resumen(),P=R.P,rows=P.rows.filter(function(r){return !r.tengo;});
  var m="🍳 *ARMÁ TU SEMANA — PEDIDO FRIOTEKA*\n📋 "+nombre+"\n📍 "+dir+"\n";if(tel)m+="📱 "+tel+"\n";
  m+="💳 "+FP.charAt(0).toUpperCase()+FP.slice(1)+"\n👥 "+S.pers+" persona"+(S.pers>1?"s":"")+(S.chicos?" ("+S.chicos+" chicos)":"")+"\n\n";
  var items=rows.map(function(r){m+="• ["+r.c+"] "+r.p.n+" x"+String(r.cant).replace(".",",")+r.unid+" = "+fmt(r.sub)+(r.p.src==="conf"?" (precio a confirmar)":"")+"\n";
    return {cod:r.c,nom:r.p.n,cant:r.cant,unid:r.unid,precio:r.p.p,subtotal:r.sub,aConfirmar:r.p.src==="conf"};});
  m+="\n💰 *TOTAL: "+fmt(P.total)+"*"+(P.conf?" (con "+P.conf+" precio"+(P.conf>1?"s":"")+" a confirmar)":"")+"\n🍽 Son "+R.platos+" platos ("+R.com+" comidas × "+S.pers+" personas) · "+fmt(R.prom)+" cada plato en promedio\n";
  var sem=(ST.plan||[]).map(function(s){return {dia:DIAS[s.dia],comida:s.com,receta:s.v.n};}).concat(ST.elig.map(function(e){return {dia:"Elegido",comida:"Para "+e.pp+" persona"+(e.pp>1?"s":""),receta:e.v.n};}));
  m+="\n📅 *Mi semana:*\n"+sem.map(function(s){return s.dia==="Elegido"?"• Elegido ("+s.comida.toLowerCase()+"): "+s.receta:"• "+s.dia+" "+s.comida.toLowerCase()+": "+s.receta;}).join("\n");
  if(R.X.out.length)m+="\n\n🎁 *Con lo que sobra:* "+R.X.out.map(function(x){return x.v.n;}).join(" · ");
  var enCasa=P.despCasa.concat(P.casa);if(enCasa.length)m+="\n\n🏠 Tengo en casa: "+enCasa.join(", ");
  var f=fecha();
  var pend={id:Date.now(),origen:"cliente-web",armaTuSemana:true,version:"piezas",personas:S.pers,chicos:S.chicos,fecha:f.fecha,hora:f.hora,cliente:nombre,dir:dir,tel:tel,fpago:FP,total:P.total,montoElegido:ST.budget||null,platos:R.platos,promedioPlato:Math.round(R.prom),extras:R.X.out.map(function(x){return x.v.n;}),items:items,semana:sem,estado:"pendiente"};
  if(window._guardarPendienteCliente)window._guardarPendienteCliente(pend);
  window.open("https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(m),"_blank");
  PREV={nombre:nombre,total:P.total};guardarTodo();VISTA="listo";pintar();}

/* ---------- eventos ---------- */
function toggle(arr,v,max){var i=arr.indexOf(v);if(i>=0)arr.splice(i,1);else{if(max&&arr.length>=max)return;arr.push(v);}}
function sig(d){var p=PASO+d;while(p>=0&&p<PREG.length&&PREG[p].skip&&PREG[p].skip())p+=d;return p;}
function rearmar(){var E=eligible(filtros());if(!E.length){ST.plan=[];return;}var R=rango(E);if(ST.budget==null||ST.budget<R.lo||ST.budget>R.hi)ST.budget=r500((R.lo+R.hi)/2);armar(E);}
function cambiar(i){var E=poolDe(eligible(filtros()),ST.plan[i]),used={},usedP={};ST.plan.forEach(function(s){used[s.v.n]=1;usedP[s.v.pro]=1;});
  var cur=-1;E.forEach(function(v,k){if(v.n===ST.plan[i].v.n)cur=k;});
  for(var d=1;d<=E.length;d++){var c=E[(cur+d+E.length)%E.length];if((!used[c.n]&&(!usedP[c.pro]||d>E.length/2))||E.length<=ST.plan.length){ST.plan[i]=nuevoSlot(c,ST.plan[i]);break;}}}
function repintarQuieto(){var y=window.scrollY;pintar();window.scrollTo(0,y);}
document.addEventListener("click",function(e){
  var t=e.target.closest("button,[data-slot],[data-ver],g[data-ap]");if(!t)return;
  if(t.dataset.ap){toggle(S.apar,t.dataset.ap);pintar();return;}
  if(t.dataset.k){var k=t.dataset.k,v=t.dataset.v;
    if(k==="gustos")toggle(S.gustos,v,3);
    else if(k==="alerg"){if(!v)S.alerg=[];else toggle(S.alerg,v);}
    else if(k==="carnes"||k==="apar")toggle(S[k],v);
    else if(k==="fp"){FP=v;document.querySelectorAll("[data-k=fp]").forEach(function(b){b.classList.toggle("on",b.dataset.v===v);});return;}
    else S[k]=v;
    if(k==="dieta"&&v==="scr")S.carnes=S.carnes.filter(function(c){return c!=="Vaca"&&c!=="Cerdo";});
    if(k==="dieta"&&(v==="todo"||v==="keto")&&!S.carnes.length)S.carnes=CARNES.slice();
    ST.budget=null;ST.maxCom=null;pintar();return;}
  if(t.dataset.c){var c=t.dataset.c;S[c]=Math.max(c==="pers"?1:0,Math.min(c==="pers"?12:c==="sc"?S.dias.filter(Boolean).length:S.pers,(S[c]||0)+(+t.dataset.d)));if(S.chicos>S.pers)S.chicos=S.pers;ST.budget=null;ST.maxCom=null;pintar();return;}
  if(t.dataset.dia!=null){S.dias[+t.dataset.dia]=S.dias[+t.dataset.dia]?0:1;ST.budget=null;ST.maxCom=null;pintar();return;}
  if(t.id==="bSig"){if(PASO>=PREG.length-1){ST.respondio=true;VISTA="presu";}else PASO=sig(1);pintar();return;}
  if(t.id==="bArmar"){var E=eligible(filtros());armar(E);ST.tengo=[];guardarTodo();VISTA="sem";TAB="sem";pintar();return;}
  if(t.id==="bAtras"){if(VISTA==="quiz"){if(PASO>0)PASO=sig(-1);else VISTA=tieneAlgo()?"sem":"inicio";}else if(VISTA==="presu"){VISTA="quiz";PASO=PREG.length-1;}else if(VISTA==="pedido")VISTA="lista";else{if(VISTA==="receta"&&RECV&&RECV.desde)TAB=RECV.desde;VISTA="sem";}pintar();return;}
  if(t.id==="bIniQ"||t.id==="bRe"){VISTA="quiz";PASO=0;pintar();return;}
  if(t.id==="bIniM"){VISTA="sem";TAB="menu";pintar();return;}
  if(t.id==="bMonto"){VISTA="presu";pintar();return;}
  if(t.id==="bNut"){ST.nut=!ST.nut;if(!ST.nut&&ST.cal){ST.cal=0;rearmar();}guardarTodo();repintarQuieto();return;}
  if(t.dataset.cal!=null){ST.cal=+t.dataset.cal;if(ST.plan&&ST.plan.length)rearmar();guardarTodo();repintarQuieto();return;}
  if(t.dataset.cat){toggle(MSEL,t.dataset.cat);repintarQuieto();return;}
  if(t.dataset.fil){toggle(MFIL,t.dataset.fil);repintarQuieto();return;}
  if(t.id==="bLimpiar"){MSEL=[];MFIL=[];pintar();return;}
  if(t.dataset.quiero){var vn=t.dataset.quiero;if(eligEn(vn)<0){var E2=eligible(filtros(VISTA!=="receta"||TAB==="menu")).concat(eligible(filtrosAbiertos())),vv=null;E2.some(function(x){if(x.n===vn){vv=x;return true;}});
      if(vv){var ns=nuevoSlot(vv,null);ns.pp=S.pers;ST.elig.push(ns);}}guardarTodo();if(VISTA==="receta"){RECV={id:"e"+eligEn(vn),desde:RECV.desde};}repintarQuieto();return;}
  if(t.dataset.saca!=null){ST.elig.splice(+t.dataset.saca,1);guardarTodo();if(VISTA==="receta"){VISTA="sem";}repintarQuieto();return;}
  if(t.dataset.ep!=null){var ee=ST.elig[+t.dataset.ep];ee.pp=Math.max(1,Math.min(12,ee.pp+(+t.dataset.d)));guardarTodo();repintarQuieto();return;}
  if(t.dataset.cam!=null){cambiar(+t.dataset.cam);guardarTodo();if(VISTA==="receta")RECV={id:"p"+t.dataset.cam,desde:"sem"};repintarQuieto();return;}
  if(t.dataset.off){var s=slotDe(RECV.id)||null;if(s){var ix=s.off.indexOf(t.dataset.off);if(ix>=0)s.off.splice(ix,1);else s.off.push(t.dataset.off);guardarTodo();}repintarQuieto();return;}
  if(t.dataset.ten){toggle(ST.tengo,t.dataset.ten);guardarTodo();repintarQuieto();return;}
  if(t.dataset.slot){RECV={id:t.dataset.slot,desde:TAB};VISTA="receta";pintar();return;}
  if(t.dataset.ver){var vn2=t.dataset.ver,i2=eligEn(vn2);if(i2>=0){RECV={id:"e"+i2,desde:"menu"};}else{var vx=null;eligible(filtros(true)).some(function(x){if(x.n===vn2){vx=x;return true;}});RECV={v:vx,desde:"menu"};}VISTA="receta";pintar();return;}
  if(t.dataset.ir){VISTA=t.dataset.ir;pintar();return;}
  if(t.dataset.tab){TAB=t.dataset.tab;VISTA="sem";pintar();return;}
  if(t.id==="bOtra"){var E3=eligible(filtros());E3.forEach(function(v){v.gusto+=Math.random()*1.5;});armar(E3);guardarTodo();pintar();return;}
  if(t.id==="bCero"||t.id==="bBorrar"){if(tieneAlgo()&&!confirm("¿Empezar de cero? Se borra tu semana, los platos elegidos y tus respuestas."))return;FP="";MSEL=[];MFIL=[];ST={S:JSON.parse(JSON.stringify(S0)),plan:null,elig:[],tengo:[],budget:null,nut:false,cal:0,respondio:false};S=ST.S;guardar();VISTA="inicio";PASO=0;pintar();return;}
  if(t.id==="bEnviar"){enviar();return;}
  if(t.id==="bDesp"){ST.desp=ST.desp===false;guardarTodo();repintarQuieto();return;}
  if(t.dataset.plus!=null){var cx=XC&&XC.casi[+t.dataset.plus];if(cx){ST.plus=ST.plus||{};for(var pc0 in cx.miss.buy)ST.plus[pc0]=(ST.plus[pc0]||0)+cx.miss.buy[pc0];guardarTodo();}repintarQuieto();return;}
  if(t.id==="bHacerM"){ST.maxCom=+t.dataset.m;pintar();return;}
  if(t.id==="bSubir"){ST.maxCom=null;ST.budget=rango(eligible(filtros())).lo;pintar();return;}
  if(t.id==="bTodas"){ST.maxCom=null;ST.budget=null;pintar();return;}
  if(t.id==="bVolverSem"){VISTA="sem";TAB="sem";pintar();return;}
});
document.addEventListener("change",function(e){var t=e.target;if(t.dataset.sel&&RECV&&RECV.id){var s=slotDe(RECV.id);s.sel[t.dataset.sel]=+t.value;guardarTodo();repintarQuieto();}});
if(tieneAlgo()){VISTA="sem";}
pintar();
</script>
