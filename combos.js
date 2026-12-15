/* ============================================================
   PROMOS Y COMBOS DE COMBO SALVADOR — un solo lugar (Chef 05/12, OK de Banchi)
   Lo usan combos-nuevo.html (Combo Salvador) y la franja de promos de Armá tu semana.
   Precio: "precio" fijo lo pasa Precios almacén (CHEF-0036). Mientras sea null, el precio es la suma
   de los productos a precio minorista y se marca "estimado". Nunca se inventa un precio:
   si falta el precio de un producto, la promo no se muestra.
   Todo con código. Necesita precios.js y carrito.js antes.
   ============================================================ */
(function(){
  var PX={};(window.PRECIOS&&window.PRECIOS.P||[]).forEach(function(p){PX[String(p.codigo)]=p;});
  var ALM=null;
  function alm(){if(ALM)return ALM;ALM={};
    try{var x=new XMLHttpRequest();x.open("GET","almacen.json?v="+Date.now(),false);x.send();
      if(x.status===200)JSON.parse(x.responseText).productos.forEach(function(p){if(!p.fuera)ALM[p.cod]=p;});}catch(e){}
    return ALM;}
  function lindo(n){return String(n).toLowerCase().replace(/^paq\.?\s*/,"").replace(/\b\w/,function(c){return c.toUpperCase();});}
  /* componente: c = código, q = cantidad. Primero congelados; almacén se carga solo si hace falta */
  function comp(c,q){c=String(c);if(PX[c])return {c:c,n:lindo(PX[c].nombre),q:q,p:+PX[c].precioMinorista,src:"cong"};
    var A=alm();if(A[c])return {c:c,n:A[c].nom,q:q,p:+A[c].precio,src:"alm",kilo:!!A[c].kilo};return null;}
  function armar(lista){var it=[];for(var i=0;i<lista.length;i++){var x=comp(lista[i][0],lista[i][1]);if(!x||!(x.p>0))return null;if(x.q>0)it.push(x);}return it;}
  /* Precios oficiales (PRECIOS ALMACEN-0027, 12/12/2026): cargados en el sistema de 051 · Cárcano y 045 · San Martín con su código 92xx.
     "suelto" = lo que sale comprado suelto, según PRECIOS ALMACEN (para mostrar cuánto ahorra). Los precios los define SOLO Precios almacén: no se calculan acá.
     El modo evento (combos-nuevo.html) sigue con precios sueltos. */
  var PROMOS=[
   {id:"p-hamb12",cod:"9205",n:"Combo Hamburguesas x12",e:"🍔",pitch:"Doce hamburguesas Swift con su pan. Sacás del freezer, a la plancha y en 10 minutos comen todos.",l:[[1564,1],[2713,2]],pp:6,precio:28990,suelto:33970},
   {id:"p-hamb24",cod:"9206",n:"Combo Hamburguesas x24",e:"🍔",pitch:"Para la juntada grande o para tener el freezer resuelto un mes.",l:[[1564,2],[2713,4]],pp:12,precio:57990,suelto:67940},
   {id:"p-pizza",cod:"9207",n:"Promo 2 pizzas XG muzza",e:"🍕",pitch:"Dos pizzas grandes de muzzarella: al horno 12 minutos y listo.",l:[[2449,2]],pp:4,precio:12590,suelto:13998},
   {id:"p-tarta",cod:"9208",n:"Promo 2 tartas",e:"🥧",pitch:"Jamón y queso + verdura. Una para hoy y otra para cuando no tengas ganas de cocinar.",l:[[2442,1],[2439,1]],pp:4,precio:9990,suelto:11598}];
  var COMBOS=[
   {id:"c-pasta",cod:"9209",n:"Combo Pasta del domingo",e:"🍝",pitch:"Ravioles, la salsa y el queso rallado. No pensás nada: hervís, salseás y a la mesa.",l:[[3410,2],["7797470199121",1],["7790398100132",1]],pp:4,precio:9990,suelto:11560},
   {id:"c-pizza",cod:"9203",n:"Combo Noche de pizza",e:"🍕",pitch:"Dos pizzas grandes, aros de cebolla y una Coca bien fría. Plan resuelto.",l:[[2449,2],[3039,1],["7790895000997",1]],pp:4,precio:23990,suelto:28288},
   {id:"c-mila",cod:"9204",n:"Combo Milanesa con papas",e:"🥩",pitch:"El clásico de siempre: milanesas de carne y papas bastón. Directo del freezer.",l:[[3620,1],[3053,1]],pp:3,precio:19990,suelto:23380}];
  /* precio de una promo/combo: {p, est} o null si falta algún precio */
  function precio(d){var it=armar(d.l);if(!it)return null;var pc=window.FTKCAR?FTKCAR.precioCombo({n:d.n,precio:d.precio,pp:d.pp,items:it}):null;
    return pc?{p:pc.p,est:pc.est,items:it,ahorro:d.precio>0&&d.suelto>d.precio?d.suelto-d.precio:0}:null;}
  function def(id){return PROMOS.concat(COMBOS).filter(function(d){return d.id===id;})[0];}
  window.FTKCOMBOS={PROMOS:PROMOS,COMBOS:COMBOS,comp:comp,armar:armar,precio:precio,def:def};
})();
