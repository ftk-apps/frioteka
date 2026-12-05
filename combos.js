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
      if(x.status===200)JSON.parse(x.responseText).productos.forEach(function(p){ALM[p.cod]=p;});}catch(e){}
    return ALM;}
  function lindo(n){return String(n).toLowerCase().replace(/^paq\.?\s*/,"").replace(/\b\w/,function(c){return c.toUpperCase();});}
  /* componente: c = código, q = cantidad. Primero congelados; almacén se carga solo si hace falta */
  function comp(c,q){c=String(c);if(PX[c])return {c:c,n:lindo(PX[c].nombre),q:q,p:+PX[c].precioMinorista,src:"cong"};
    var A=alm();if(A[c])return {c:c,n:A[c].nom,q:q,p:+A[c].precio,src:"alm"};return null;}
  function armar(lista){var it=[];for(var i=0;i<lista.length;i++){var x=comp(lista[i][0],lista[i][1]);if(!x||!(x.p>0))return null;if(x.q>0)it.push(x);}return it;}
  var PROMOS=[
   {id:"p-hamb12",n:"Hamburguesas x12",e:"🍔",pitch:"Doce hamburguesas Swift con su pan. Sacás del freezer, a la plancha y en 10 minutos comen todos.",l:[[1564,1],[2713,2]],pp:6,precio:null},
   {id:"p-hamb24",n:"Hamburguesas x24",e:"🍔",pitch:"Para la juntada grande o para tener el freezer resuelto un mes.",l:[[1564,2],[2713,4]],pp:12,precio:null},
   {id:"p-pizza",n:"Promo pizza",e:"🍕",pitch:"Dos pizzas grandes de muzzarella: al horno 12 minutos y listo.",l:[[2449,2]],pp:4,precio:null},
   {id:"p-tarta",n:"Promo tarta",e:"🥧",pitch:"Jamón y queso + verdura. Una para hoy y otra para cuando no tengas ganas de cocinar.",l:[[2442,1],[2439,1]],pp:4,precio:null}];
  var COMBOS=[
   {id:"c-pasta",n:"Pasta del domingo",e:"🍝",pitch:"Ravioles, la salsa y el queso rallado. No pensás nada: hervís, salseás y a la mesa.",l:[[3410,2],["7797470199121",1],["7790398100132",1]],pp:4,precio:null},
   {id:"c-pizza",n:"Noche de pizza",e:"🍕",pitch:"Dos pizzas grandes, aros de cebolla y una Coca bien fría. Plan resuelto.",l:[[2449,2],[3039,1],["7790895000997",1]],pp:4,precio:null},
   {id:"c-mila",n:"Milanesa con papas",e:"🥩",pitch:"El clásico de siempre: milanesas de carne y papas bastón. Directo del freezer.",l:[[3620,1],[3053,1]],pp:3,precio:null}];
  /* precio de una promo/combo: {p, est} o null si falta algún precio */
  function precio(d){var it=armar(d.l);if(!it)return null;var pc=window.FTKCAR?FTKCAR.precioCombo({n:d.n,precio:d.precio,pp:d.pp,items:it}):null;
    return pc?{p:pc.p,est:pc.est,items:it}:null;}
  function def(id){return PROMOS.concat(COMBOS).filter(function(d){return d.id===id;})[0];}
  window.FTKCOMBOS={PROMOS:PROMOS,COMBOS:COMBOS,comp:comp,armar:armar,precio:precio,def:def};
})();
