/* ============================================================
   CARRITO ÚNICO FRIOTEKA (prueba, OK de Banchi 04/12)
   Un solo pedido para Congelados + Almacén + Armá tu semana.
   Se guarda en el celular del cliente (localStorage "ftkCarrito").
   - cong: { "3006": 2, "T8148": 1 }           congelados y TOGO, por unidad (minorista)
   - alm:  { "779...": {c, n, p, kilo, cant} }  almacén (precio del sistema al sumarlo; "Mi pedido" lo refresca)
   - ats:  { rows:[{c,n,cant,unid,p,sub}], platos, prom, semana:[...], pers, freezer:[...] }
   - combos: { "<id>": {n, cant, precio (fijo de Precios almacén o null = estimado), pp (personas), items:[{c,n,q,p,src}]} }  (Combo Salvador)
   Precios de congelados y TOGO: siempre de precios.json (precios.js).
   ============================================================ */
(function(){
  var KEY="ftkCarrito";
  /* Banchi 02/01: si pasan 3 horas sin usar la tienda, la próxima vez arranca de cero (pedido, semana y platos elegidos).
     Quedan: sus datos, Mis pedidos y recetas, favoritos, puntajes, freezer y la semana pasada. El pedido vive solo en este celular: quien abre el link no lo ve. */
  var USO="ftkUso",LIMITE=3*3600*1000,uT=0;
  function marcarUso(){uT=Date.now();try{localStorage.setItem(USO,String(uT));}catch(e){}}
  function vencido(){var u=0;try{u=+localStorage.getItem(USO)||0;}catch(e){return false;}return Date.now()-u>LIMITE;}
  function reiniciar(){try{localStorage.removeItem(KEY);var s=JSON.parse(localStorage.getItem("ftkAts2"));
    if(s){s.plan=null;s.elig=[];s.tengo=[];s.needDesp=[];s.plus={};s.budget=null;s.ppE=null;
      var env=s.pendUlt&&s.enviadoDesdeCarrito&&s.enviadoDesdeCarrito>=s.pendUlt.t;if(!env)s.pendUlt=null;
      if(!env&&!s.ult){delete s.S;s.respondio=false;}/* nunca compró: también las preguntas de cero (la página pone las de fábrica) */
      localStorage.setItem("ftkAts2",JSON.stringify(s));}}catch(e){}}
  if(vencido())reiniciar();marcarUso();
  ["pointerdown","keydown"].forEach(function(ev){document.addEventListener(ev,function(){if(Date.now()-uT>30000&&!vencido())marcarUso();},true);});
  /* la dejó abierta y vuelve más tarde */
  function volvio(){if(document.visibilityState!=="hidden"&&vencido()){reiniciar();marcarUso();location.reload();}}
  document.addEventListener("visibilitychange",volvio);window.addEventListener("pageshow",volvio);window.addEventListener("focus",volvio);
  var LISTA=window.PRECIOS||{},PX={},TX={};
  (LISTA.P||[]).forEach(function(p){PX[String(p.codigo)]=p;});
  (LISTA.TOGO||[]).forEach(function(t){TX["T"+t.codigo]=t;});
  /* Banchi 31/12: TOGO · elaboraciones sacado por el momento (también de un carrito viejo). Para que vuelva: true acá y en cliente-nuevo.html */
  var VER_TOGO=false;
  function leer(){var c=null;try{c=JSON.parse(localStorage.getItem(KEY));}catch(e){}c=c||{};c.cong=c.cong||{};if(!VER_TOGO)Object.keys(c.cong).forEach(function(k){if(k.charAt(0)==="T")delete c.cong[k];});/* Banchi 31/12: lo que se sacó de la tienda (Cool Mind 9 y 12 mm) sale también de un carrito viejo */Object.keys(c.cong).forEach(function(k){if(PX[k]&&PX[k].sinStock/* Banchi 31/12: nada sin stock */)delete c.cong[k];});c.alm=c.alm||{};c.ats=c.ats||null;c.combos=c.combos||{};return c;}
  function guardar(c){try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}if(window.FTKCAR&&FTKCAR.onCambio)FTKCAR.onCambio();}
  function precioCong(k){if(TX[k])return +TX[k].precioMin||0;var p=PX[k];return p?(+p.precioMinorista||0):0;}
  function nombreCong(k){if(TX[k])return TX[k].nombre;var p=PX[k];return p?p.nombre:k;}
  function codCong(k){return TX[k]?String(TX[k].codigoMin||TX[k].codigo):k;}
  /* resumen de todo el carrito: secciones, total y unidades */
  /* precio de un componente de combo: congelados siempre de precios.json; almacén, el guardado al sumarlo */
  function precioItem(it){if(it.src==="cong"){var p=precioCong(String(it.c));if(p)return p;}return +it.p||0;}
  function precioCombo(cb){var est=cb.items.reduce(function(a,it){return a+precioItem(it)*it.q;},0);return {p:cb.precio>0?cb.precio:est,est:!(cb.precio>0),suma:est};}
  function resumen(){var c=leer(),cong=[],alm=[],ats=[],combos=[],t=0,n=0;
    Object.keys(c.cong).forEach(function(k){var q=c.cong[k];if(!(q>0))return;var p=precioCong(k);if(!p)return;
      cong.push({k:k,c:codCong(k),n:nombreCong(k),cant:q,unid:(PX[k]&&PX[k].unidad==="K")?"kg":"u",p:p,sub:p*q,togo:!!TX[k]});t+=p*q;n+=q;});
    Object.keys(c.alm).forEach(function(k){var a=c.alm[k];if(!a||!(a.cant>0)||!(a.p>0))return;
      alm.push({k:k,c:k,n:a.n,cant:a.cant,unid:a.kilo?"kg":"u",p:a.p,sub:a.p*a.cant,kilo:!!a.kilo});t+=a.p*a.cant;n+=a.kilo?1:a.cant;});
    if(c.ats&&c.ats.rows)c.ats.rows.forEach(function(r){ats.push(r);t+=r.sub;n+=r.unid==="kg"?1:r.cant;});
    Object.keys(c.combos).forEach(function(k){var cb=c.combos[k];if(!(cb.cant>0))return;
      var D=window.FTKCOMBOS&&FTKCOMBOS.def(k);if(D){cb.precio=D.precio;cb.cod=D.cod||null;cb.n=D.n;cb.suelto=D.suelto||0;}var pc=precioCombo(cb);
      combos.push({k:k,cod:cb.cod||null,suelto:cb.suelto||0,n:cb.n,cant:cb.cant,p:pc.p,sub:pc.p*cb.cant,estimado:pc.est,pp:cb.pp||0,suma:pc.suma,items:cb.items.map(function(it){return {c:it.c,n:it.n,q:it.q,p:precioItem(it),src:it.src};})});t+=pc.p*cb.cant;n+=cb.cant;});
    return {cong:cong,alm:alm,ats:ats,combos:combos,atsInfo:c.ats,total:t,n:Math.round(n*100)/100};}
  function fmt(n){return "$"+Math.round(n).toLocaleString("es-AR");}
  /* (Chef 06/12, REGLAS 11.15, OK Banchi) el cliente ve UN solo total: los productos. El envío no se suma ni aparece como línea aparte; se coordina con el asesor */
  function envio(t){return 0;}
  function avisoEnvio(t){return null;}
  window.FTKCAR={
    leer:leer,guardar:guardar,resumen:resumen,avisoEnvio:avisoEnvio,envio:envio,fmt:fmt,
    setCong:function(obj){var c=leer();c.cong={};for(var k in obj)if(obj[k]>0)c.cong[k]=obj[k];guardar(c);},
    getCong:function(){return JSON.parse(JSON.stringify(leer().cong));},
    setAlm:function(obj){var c=leer();c.alm=obj||{};guardar(c);},
    getAlm:function(){return JSON.parse(JSON.stringify(leer().alm));},
    setAts:function(a){var c=leer();c.ats=a;guardar(c);},
    precioCombo:function(cb){return precioCombo(cb);},
    addCombo:function(id,cb,d){var c=leer(),x=c.combos[id];if(x){x.cant+=(d||1);if(x.cant<=0)delete c.combos[id];}else if((d||1)>0){cb.cant=d||1;c.combos[id]=cb;}guardar(c);},
    cantCombo:function(id){var x=leer().combos[id];return x?x.cant:0;},
    vaciar:function(){guardar({cong:{},alm:{},ats:null,combos:{}});},
    /* barra fija "🏠 Inicio · Mi pedido $X" para las páginas que no la tienen */
    onCambio:null
  };
})();
