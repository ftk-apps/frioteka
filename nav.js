/* ============================================================
   NAVEGACIÓN DE LA TIENDA FRIOTEKA (Chef 05/12, OK de Banchi)
   - Tab bar fija abajo: Inicio · Armá tu semana · ¿Qué comemos hoy? · Combo Salvador · Mi pedido (con número de productos).
   - Menú ☰ (drawer lateral) solo para lo secundario: Mis favoritos, Mis pedidos, Cómo funciona,
     Locales y horarios (por dirección), Ayuda por WhatsApp. No repite lo de la tab bar.
   - Bottom sheet (se cierra deslizando hacia abajo): FTKNAV.sheet({t, h, foot, onClose}).
   - Segmented control: clase .seg (botones .on).
   - Salvador flota arriba de la tab bar (y arriba del botón grande de abajo, si hay).
   Uso en cada página: <script src="nav.js?v=..."></script> y FTKNAV.init("inicio"|"ats"|"hoy"|"combo"|"pedido"|"").
   Un botón con atributo data-nav-menu abre el menú.
   ============================================================ */
(function(){
  var V="20261225c",WA="5493541613373";
  var TABS=[["inicio","🏠","Inicio","tienda-nuevo.html"],["ats","📅","Armá tu semana","arma-tu-semana-nuevo.html"],
    /* Banchi 13/12: "¿Qué comemos hoy?" sale de la barra: hacía lo mismo que las sugerencias de "Elijo yo" */["combo","🎉","Combo Salvador","combos-nuevo.html"],["pedido","🛒","Mi pedido","pedido-nuevo.html"]];
  /* Locales: al público siempre por dirección (nunca por número) */
  var LOCALES=[{dir:"Av. Ramón J. Cárcano 619",h:"Lunes a sábado de 9 a 15 y de 17 a 21:30 · Domingos y feriados de 10 a 14 y de 17 a 21"},
    {dir:"Av. San Martín 1211",h:"Lunes a sábado de 9:30 a 13:30 y de 17 a 21 · Domingos y feriados de 10 a 14"}];
  var css=":root{--navH:calc(66px + env(safe-area-inset-bottom))}"+
    "body{padding-bottom:calc(var(--navH) + 24px)!important}"+
    ".foot,.bar{bottom:var(--navH)!important}"+
    ".ftk-nav{position:fixed;left:0;right:0;bottom:0;max-width:520px;margin:0 auto;height:var(--navH);padding-bottom:env(safe-area-inset-bottom);background:#fff;display:flex;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(0,0,0,.08);z-index:45;font-family:Nunito,sans-serif}"+
    ".ftk-nav a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-decoration:none;color:#6F6F6F;font-size:10.5px;font-weight:800;line-height:1.08;text-align:center;position:relative;padding:4px 1px 0;min-width:0;letter-spacing:-.1px;-webkit-tap-highlight-color:transparent}"+
    ".ftk-nav a span{font-size:20px;line-height:1.15}.ftk-nav a.on .ico2{color:#D90812}.ftk-nav a i{font-style:normal;display:block;max-width:76px;height:23px;overflow:hidden}"+
    ".ftk-nav a.on{color:#D90812}"+
    /* Banchi 19/12: la rayita de la pestaña se desliza de la pestaña anterior a la nueva */".ftk-ind{position:absolute;top:0;left:0;height:3px;border-radius:0 0 3px 3px;background:#D90812;pointer-events:none;transition:transform .3s cubic-bezier(.2,.8,.3,1),width .3s,background .3s}"+
    ".ftk-nav b{position:absolute;top:5px;left:50%;margin-left:6px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#D90812;color:#fff;font-size:11px;line-height:18px;font-weight:800}"+
    ".ftk-nav b:empty{display:none}"+
    /* Banchi 25/12: Combo Salvador va igual que las otras pestañas (sin píldora mostaza), con icono de línea */
    ""+
    ""+
    ".ftk-velo{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:70;opacity:0;pointer-events:none;transition:opacity .2s}.ftk-velo.on{opacity:1;pointer-events:auto}"+
    ".ftk-dr{position:fixed;top:0;bottom:0;left:0;width:82%;max-width:320px;background:#fff;z-index:80;transform:scale(.4);opacity:0;visibility:hidden;transform-origin:var(--ox,24px) var(--oy,28px);transition:transform .22s cubic-bezier(.2,.8,.3,1),opacity .16s,visibility 0s .22s;overflow-y:auto;padding:18px 14px 30px;font-family:Nunito,sans-serif;box-shadow:4px 0 22px rgba(0,0,0,.15)}.ftk-dr.on{transform:none;opacity:1;visibility:visible;transition:transform .22s cubic-bezier(.2,.8,.3,1),opacity .16s}"+
    ".ftk-dr h2{font-family:'Fredoka One',Nunito,sans-serif;font-weight:400;color:#D90812;font-size:24px;margin:2px 4px 14px;display:flex;justify-content:space-between;align-items:center}"+
    ".ftk-dr h2 button,.ftk-sh .cab .x{border:0;background:#F4F2EF;width:36px;height:36px;border-radius:50%;font-size:18px;cursor:pointer;color:#1F1F1F}"+
    ".ftk-it{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:14px 8px;font:inherit;font-size:16px;font-weight:700;color:#1F1F1F;text-align:left;text-decoration:none;border-bottom:1px solid #E7E3DE;cursor:pointer}"+
    ".ftk-it i{font-style:normal;font-size:22px;width:28px;text-align:center}.ftk-it em{margin-left:auto;font-style:normal;color:#6F6F6F}"+
    ".ftk-sh{position:fixed;left:50%;bottom:0;transform:translate(-50%,105%);width:100%;max-width:520px;max-height:92vh;background:#F4F2EF;z-index:75;border-radius:22px 22px 0 0;transition:transform .25s;display:flex;flex-direction:column;font-family:Nunito,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.2)}"+
    ".ftk-sh.on{transform:translate(-50%,0)}.ftk-sh.drag{transition:none}"+
    ".ftk-sh .cab{padding:8px 16px 8px;touch-action:none;cursor:grab}.ftk-sh .asa{width:44px;height:5px;border-radius:3px;background:#CFC9C2;margin:0 auto 8px}"+
    ".ftk-sh .cab div{display:flex;justify-content:space-between;align-items:center;gap:10px}.ftk-sh .cab h3{margin:0;font-family:'Fredoka One',Nunito,sans-serif;font-weight:400;font-size:21px;color:#1F1F1F}"+
    ".ftk-sh .cue{overflow-y:auto;padding:4px 14px 16px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}"+
    ".ftk-sh .pie{padding:10px 14px calc(14px + env(safe-area-inset-bottom));border-top:1px solid #E7E3DE;background:#F4F2EF}.ftk-sh .pie:empty{display:none}"+
    ".ftk-sh .pie .foot{position:static!important;padding:0;background:none}"+
    ".ftk-card{background:#fff;border-radius:16px;padding:14px;margin-bottom:10px;font-size:15px;line-height:1.45}.ftk-card b{font-weight:800}.ftk-card small{display:block;color:#6F6F6F;font-weight:600;margin-top:2px}"+
    ".ftk-det{margin-top:6px;font-size:14px}.ftk-det summary{cursor:pointer;font-weight:800;padding:10px 0}.ftk-det>div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px dashed #E7E3DE}.ftk-det small{display:block;color:#6F6F6F;font-size:12px;font-weight:600}.ftk-det b{white-space:nowrap}"+
    ".ftk-btn{display:block;box-sizing:border-box;width:100%;border:0;border-radius:14px;padding:14px;font:inherit;font-size:16px;font-weight:800;background:#D90812;color:#fff;text-align:center;text-decoration:none;cursor:pointer;margin-top:8px}.ftk-btn.sec{background:#fff;color:#D90812;border:2px solid #D90812}"+
    /* segmented control */
    ".seg{display:flex;background:#E9E5E0;border-radius:999px;padding:4px;gap:4px;margin:6px 0 12px}"+
    ".seg button{flex:1;border:0;background:none;border-radius:999px;padding:12px 6px;font:inherit;font-size:15px;font-weight:800;color:#6F6F6F;cursor:pointer;line-height:1.15}"+
    ".seg button.on{background:#fff;color:#D90812;box-shadow:0 2px 8px rgba(0,0,0,.1)}"+
    ".seg button small{display:block;font-size:11.5px;font-weight:700;color:#8a8a8a;margin-top:2px}"+
    /* Salvador arriba de la tab bar (y del botón grande de abajo si hay) */
    "body.ftk-foot{padding-bottom:calc(var(--navH) + var(--footH,86px) + 24px)!important}"+
    /* con una hoja abierta, la etiqueta "Precios al…" no tapa su botón */
    "body.ftk-shon [data-ftk-mov]{display:none!important}"+
    ".salv{bottom:calc(var(--navH) + 14px)!important}body.ftk-foot .salv{bottom:calc(var(--navH) + var(--footH,72px) + 12px)!important}"+
    /* snackbar (Chef 05/12): uno solo, arriba de la tab bar (y del botón grande); mientras está, Salvador sube para no quedar tapado */
    ".ftk-snk{position:fixed;left:50%;bottom:calc(var(--navH) + 12px);transform:translate(-50%,16px);width:calc(100% - 24px);max-width:496px;background:#262626;color:#fff;border-radius:14px;padding:6px 6px 6px 16px;min-height:50px;display:flex;align-items:center;gap:10px;font-family:Nunito,sans-serif;font-size:14.5px;font-weight:700;line-height:1.3;z-index:85;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;box-shadow:0 8px 24px rgba(0,0,0,.25)}"+
    ".ftk-snk.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}.ftk-snk span{flex:1;padding:8px 0}"+
    ".ftk-snk button{border:0;background:none;color:#E0A526;font:inherit;font-weight:800;font-size:15px;padding:10px 12px;border-radius:10px;cursor:pointer;white-space:nowrap}.ftk-snk button:empty{display:none}"+
    "body.ftk-foot .ftk-snk{bottom:calc(var(--navH) + var(--footH,72px) + 10px)}"+
    "body.ftk-snkon .salv{bottom:calc(var(--navH) + 22px + var(--snkH,56px))!important}body.ftk-snkon.ftk-foot .salv{bottom:calc(var(--navH) + var(--footH,72px) + 20px + var(--snkH,56px))!important}"+
    /* Banchi 19/12 (BASE_DE_APPS): borrar = mantener apretado; si soltás antes, no pasa nada */
    ":where([data-hold]){position:relative}[data-hold]{overflow:hidden;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:manipulation}"+
    "[data-hold]:after{content:'';position:absolute;left:0;top:0;bottom:0;width:100%;background:currentColor;opacity:.2;transform:scaleX(0);transform-origin:left;pointer-events:none;border-radius:inherit}"+
    "[data-hold].ftk-hold:after{transform:scaleX(1);transition:transform .7s linear}"+
    /* botón de enviar: se vuelve barra de progreso y queda bloqueado hasta que termina */
    ".ftk-env{position:relative;overflow:hidden;cursor:progress;opacity:1!important}.ftk-env .ftk-envb{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,255,255,.32);transition:width 9s cubic-bezier(.05,.6,.3,1)}.ftk-env .ftk-envt{position:relative}"+
    "@media (prefers-reduced-motion:reduce){.ftk-snk{transition:none;transform:translate(-50%,0)}.ftk-dr,.ftk-dr.on,.ftk-ind{transition:none}[data-hold].ftk-hold:after{transition:none;transform:scaleX(1);opacity:.35}.ftk-env .ftk-envb{transition:none;width:100%;opacity:.5}}";
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  function $(id){return document.getElementById(id);}
  function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function fmt(n){return "$"+Math.round(n).toLocaleString("es-AR");}
  var ACT="",velo,dr,sh,shClose=null;
  function nProductos(){try{var r=window.FTKCAR&&FTKCAR.resumen();if(!r)return 0;return r.cong.length+r.alm.length+r.ats.length+r.combos.length;}catch(e){return 0;}}
  function pintarBadge(){var b=$("ftkBadge");if(b){var n=nProductos(),t=n?String(n):"";if(b.textContent!==t)b.textContent=t;}}
  function marcar(t){ACT=t;var n=$("ftkNav");if(!n)return;[].forEach.call(n.querySelectorAll("a"),function(a){a.classList.toggle("on",a.dataset.t===t);});moverInd(t,false);}
  /* rayita de la pestaña: arranca donde estaba la pestaña anterior (aunque sea otra página) y se desliza */
  function moverInd(t,desde){var n=$("ftkNav"),ind=$("ftkInd");if(!n||!ind)return;var a=n.querySelector('a[data-t="'+t+'"]');
    if(!a){ind.style.visibility="hidden";return;}ind.style.visibility="";
    function poner(el,anim){var w=el.offsetWidth*.56;ind.style.transition=anim?"":"none";ind.style.width=w+"px";ind.style.transform="translateX("+(el.offsetLeft+(el.offsetWidth-w)/2)+"px)";}
    var prev=null;try{prev=sessionStorage.getItem("ftkTabAnt");}catch(e){}
    var pa=desde&&prev&&prev!==t?n.querySelector('a[data-t="'+prev+'"]'):null;
    ind.classList.toggle("combo",t==="combo");
    if(pa){poner(pa,false);void ind.offsetWidth;requestAnimationFrame(function(){poner(a,true);});}else poner(a,!desde);
    try{sessionStorage.setItem("ftkTabAnt",t);}catch(e){}}
  function montar(){
    velo=document.createElement("div");velo.className="ftk-velo";document.body.appendChild(velo);
    velo.onclick=function(){cerrarMenu();cerrarSheet();};
    var nav=document.createElement("nav");nav.className="ftk-nav";nav.id="ftkNav";nav.setAttribute("aria-label","Secciones");
    nav.innerHTML=TABS.map(function(t){return '<a href="'+t[3].replace(/(\.html)/,"$1?v="+V)+'" data-t="'+t[0]+'" aria-label="'+t[2]+'"><span>'+t[1]+'</span><i>'+t[2]+'</i>'+(t[0]==="pedido"?'<b id="ftkBadge"></b>':'')+'</a>';}).join("");
    nav.insertAdjacentHTML("beforeend",'<i class="ftk-ind" id="ftkInd" aria-hidden="true"></i>');document.body.appendChild(nav);window.addEventListener("resize",function(){moverInd(ACT,false);});
    /* en la misma página (Armá tu semana ↔ ¿Qué comemos hoy?) no se recarga: avisa a la página */
    nav.addEventListener("click",function(e){var a=e.target.closest("a");if(!a)return;var t=a.dataset.t;
      if(FTKNAV.onTab&&FTKNAV.onTab(t)===true){e.preventDefault();marcar(t);}});
    dr=document.createElement("aside");dr.className="ftk-dr";dr.setAttribute("aria-label","Menú");
    dr.innerHTML='<h2>FRIOTEKA<button aria-label="Cerrar menú" data-ftk="cerrar">✕</button></h2>'+itemsHtml();
    document.body.appendChild(dr);
    sh=document.createElement("section");sh.className="ftk-sh";sh.setAttribute("role","dialog");
    sh.innerHTML='<div class="cab"><div class="asa"></div><div><h3 id="ftkShT"></h3><button class="x" aria-label="Cerrar" data-ftk="cerrarSheet">✕</button></div></div><div class="cue" id="ftkShB"></div><div class="pie" id="ftkShP"></div>';
    document.body.appendChild(sh);
    arrastre();
    document.addEventListener("click",function(e){var t=e.target.closest("[data-ftk],[data-nav-menu]");if(!t)return;
      if(t.hasAttribute("data-nav-menu")){e.preventDefault();abrirMenu(t);return;}
      var k=t.dataset.ftk;
      if(k==="cerrar"){cerrarMenu();return;}
      if(k==="cerrarSheet"){cerrarSheet();return;}
      if(k==="pedidos"){cerrarMenu();misPedidos();return;}
      if(k==="como"){cerrarMenu();comoFunciona();return;}
      if(k==="locales"){cerrarMenu();locales();return;}
      if(k==="repetir"){repetir(+t.dataset.i);return;}
      if(k==="tour"){cerrarSheet();try{var s=JSON.parse(localStorage.getItem("ftkSalvador")||"{}");s.tour={};s.una={};s.off=0;localStorage.setItem("ftkSalvador",JSON.stringify(s));}catch(x){}
        location.href="tienda-nuevo.html?v="+V;return;}
      if(k==="fav"){cerrarMenu();if(FTKNAV.onFav&&FTKNAV.onFav()===true)return;location.href="arma-tu-semana-nuevo.html?v="+V+"#favoritos";return;}});
    /* ¿hay un botón grande fijo abajo? Salvador sube para no taparlo */
    /* se revisa en el próximo cuadro (sin bucles: solo cambia la clase si hace falta) */
    var pend=false;function revisar(){pend=false;var fh=0,f=false;[].forEach.call(document.querySelectorAll(".foot,.bar"),function(x){var r=x.getBoundingClientRect();var ok=r.height>=30&&r.top>window.innerHeight/2&&getComputedStyle(x).display!=="none"&&x.children.length&&!x.closest(".ftk-sh");if(ok){f=true;fh=Math.max(fh,Math.round(r.height));}});
      /* alto real del botón de abajo: Salvador y el aviso se ponen arriba de él */
      var fv=fh?fh+"px":"";if(document.body.style.getPropertyValue("--footH")!==fv){if(fv)document.body.style.setProperty("--footH",fv);else document.body.style.removeProperty("--footH");}
      [].forEach.call(document.body.children,function(pb){if(pb.tagName==="DIV"&&!pb.dataset.ftkMov&&pb.style.position==="fixed"&&/precios/i.test(pb.textContent)){pb.dataset.ftkMov=1;pb.style.bottom="calc(var(--navH) + 3px)";}});
      if(document.body.classList.contains("ftk-foot")!==f)document.body.classList.toggle("ftk-foot",f);pintarBadge();
      /* lector de pantalla: avisa que se mantiene apretado */[].forEach.call(document.querySelectorAll("[data-hold]:not([aria-description])"),function(x){x.setAttribute("aria-description","Mantené apretado para "+(x.dataset.hold||"confirmar"));});}
    var mo=new MutationObserver(function(){if(!pend){pend=true;requestAnimationFrame(revisar);}});
    mo.observe(document.body,{childList:true,subtree:true});revisar();
    window.addEventListener("storage",pintarBadge);window.addEventListener("pageshow",pintarBadge);
    var oc=window.FTKCAR&&FTKCAR.onCambio;if(window.FTKCAR)FTKCAR.onCambio=function(){if(oc)oc();pintarBadge();};
    pintarBadge();}
  function itemsHtml(){
    return '<button class="ftk-it" data-ftk="fav"><i>❤️</i>Mis favoritos<em>›</em></button>'+
      '<button class="ftk-it" data-ftk="pedidos"><i>🧾</i>Mis pedidos y recetas<em>›</em></button>'+
      '<button class="ftk-it" data-ftk="como"><i>💡</i>Cómo funciona<em>›</em></button>'+
      '<button class="ftk-it" data-ftk="locales"><i>📍</i>Locales y horarios<em>›</em></button>'+
      '<a class="ftk-it" href="https://wa.me/'+WA+'?text='+encodeURIComponent("Hola FRIOTEKA, necesito ayuda con mi pedido")+'" target="_blank" rel="noopener"><i>💬</i>Ayuda por WhatsApp<em>›</em></a>';}
  function abrirMenu(btn){/* Banchi 19/12: el menú crece desde el botón que tocaste */if(btn&&btn.getBoundingClientRect){var r=btn.getBoundingClientRect();dr.style.setProperty("--ox",Math.round(r.left+r.width/2)+"px");dr.style.setProperty("--oy",Math.round(r.top+r.height/2)+"px");}dr.classList.add("on");velo.classList.add("on");}
  function cerrarMenu(){if(!dr)return;dr.classList.remove("on");if(!sh.classList.contains("on"))velo.classList.remove("on");}
  /* ---------- bottom sheet ---------- */
  function sheet(o){$("ftkShT").textContent=o.t||"";$("ftkShB").innerHTML=o.h||"";$("ftkShP").innerHTML=o.foot||"";shClose=o.onClose||null;
    if(!o.keep)$("ftkShB").scrollTop=0;sh.style.transform="";sh.classList.add("on");velo.classList.add("on");document.body.style.overflow="hidden";document.body.classList.add("ftk-shon");return $("ftkShB");}
  function cerrarSheet(sinAviso){if(!sh||!sh.classList.contains("on"))return;sh.classList.remove("on");sh.style.transform="";if(!dr.classList.contains("on"))velo.classList.remove("on");
    document.body.style.overflow="";document.body.classList.remove("ftk-shon");var f=shClose;shClose=null;if(f&&!sinAviso)f();}
  function arrastre(){var y0=null,x0=0,dy=0,desdeCue=false,cue=null;
    function ini(e){var t=e.touches?e.touches[0]:e;cue=$("ftkShB");desdeCue=!!e.target.closest(".cue");
      if(desdeCue&&cue.scrollTop>0){y0=null;return;}y0=t.clientY;x0=t.clientX;dy=0;}
    function mov(e){if(y0==null)return;var t=e.touches?e.touches[0]:e;dy=t.clientY-y0;
      /* deslizar de costado (sacar un producto) no mueve la hoja */
      if(Math.abs(t.clientX-x0)>Math.abs(dy)&&!sh.classList.contains("drag")){y0=null;sh.style.transform="";return;}
      if(dy<=0){if(desdeCue){y0=null;}sh.style.transform="";return;}
      if(desdeCue&&cue.scrollTop>0){y0=null;return;}
      sh.classList.add("drag");sh.style.transform="translate(-50%,"+dy+"px)";if(e.cancelable)e.preventDefault();}
    function fin(){if(y0==null)return;sh.classList.remove("drag");if(dy>90)cerrarSheet();else sh.style.transform="";y0=null;}
    sh.addEventListener("touchstart",ini,{passive:true});sh.addEventListener("touchmove",mov,{passive:false});sh.addEventListener("touchend",fin);
    sh.querySelector(".cab").addEventListener("mousedown",function(e){ini(e);var m=function(ev){mov(ev);},u=function(){fin();document.removeEventListener("mousemove",m);document.removeEventListener("mouseup",u);};
      document.addEventListener("mousemove",m);document.addEventListener("mouseup",u);});}
  /* ---------- snackbar: FTKNAV.snack(texto, deshacer) — si viene una función, muestra "Deshacer" ---------- */
  var snk=null,snkT=null,snkU=null;
  function snack(txt,deshacer){if(!snk){snk=document.createElement("div");snk.className="ftk-snk";snk.setAttribute("role","status");snk.setAttribute("aria-live","polite");
      snk.innerHTML='<span></span><button type="button"></button>';document.body.appendChild(snk);
      snk.querySelector("button").onclick=function(){var f=snkU;ocultar();if(f)f();};}
    clearTimeout(snkT);snkU=typeof deshacer==="function"?deshacer:null;
    snk.querySelector("span").textContent=txt;snk.querySelector("button").textContent=snkU?"Deshacer":"";
    /* con una hoja abierta (ej. el resumen del pedido) va arriba de su botón de abajo */
    var hojaP=sh&&sh.classList.contains("on")&&$("ftkShP");snk.style.bottom=hojaP?(hojaP.offsetHeight+12)+"px":"";
    snk.classList.add("on");document.body.style.setProperty("--snkH",snk.offsetHeight+"px");document.body.classList.add("ftk-snkon");snkT=setTimeout(ocultar,snkU?4000:3200);}
  function ocultar(){clearTimeout(snkT);snkU=null;if(snk)snk.classList.remove("on");document.body.classList.remove("ftk-snkon");}
  /* ---------- Mis pedidos (se guardan en este celular al enviar) ---------- */
  function leerPed(){try{return JSON.parse(localStorage.getItem("ftkMisPedidos")||"[]");}catch(e){return [];}}
  function guardarPedido(p){var L=leerPed();L.unshift(p);try{localStorage.setItem("ftkMisPedidos",JSON.stringify(L.slice(0,20)));}catch(e){}}
  /* Banchi 25/12: en cada pedido queda lo que compró y, si llevó platos, su menú con las recetas */
  function nPlatos(p){var a=p.carrito&&p.carrito.ats;return a&&a.semana?a.semana.length:0;}
  function btnMenu(p){return nPlatos(p)?'<a class="ftk-btn" data-ftk="menu" href="'+esc("arma-tu-semana-nuevo.html?v="+V+"#pedido="+encodeURIComponent(p.id||p.fecha))+'">👨‍🍳 Ver mi menú y las recetas</a>':'';}
  function compra(p){return p.items&&p.items.length?'<details class="ftk-det"><summary>🧾 Lo que compré ('+p.items.length+')</summary>'+p.items.map(function(x){return '<div><span>✔ '+esc(x.n)+'<small>Cód. '+esc(x.c)+' · '+esc(x.q)+'</small></span><b>'+fmt(x.s)+'</b></div>';}).join("")+'</details>':'<small>'+esc(p.resumen||"")+'</small>';}
  function misPedidos(){var L=leerPed();
    sheet({t:"Mis pedidos y recetas",h:L.length?L.map(function(p,i){return '<div class="ftk-card"><b>'+esc(p.fecha)+' · '+fmt(p.total)+'</b>'+compra(p)+btnMenu(p)+
      (p.carrito?'<button class="ftk-btn sec" data-ftk="repetir" data-i="'+i+'">🔁 Repetir este pedido</button>':'')+'</div>';}).join(""):
      '<div class="ftk-card">Todavía no hiciste pedidos desde este celular. Cuando mandes uno, lo vas a ver acá con lo que compraste y las recetas de tus platos.</div>'});}
  function repetir(i){var p=leerPed()[i];if(!p||!p.carrito)return;
    var hay=nProductos();if(hay&&!confirm("Ya tenés productos en tu pedido. ¿Los reemplazamos por los de este pedido?"))return;
    try{localStorage.setItem("ftkCarrito",JSON.stringify(p.carrito));}catch(e){}location.href="pedido-nuevo.html?v="+V;}
  function comoFunciona(){
    sheet({t:"Cómo funciona",h:[["🛒","Elegí","Congelados, almacén, combos armados o tu semana de comidas. Todo va al mismo pedido."],
      ["📅","Armá tu semana","Contestás unas preguntas y Salvador te arma las comidas con lo que vendemos, con el precio de cada plato."],
      ["📲","Mandá el pedido","En Mi pedido ponés tus datos y lo mandás por WhatsApp. Te confirmamos desde el local."],
      ["🚚","Recibilo","Envío gratis desde $70.000 dentro de Villa Carlos Paz. Si no, el envío y armado es $5.000. También podés retirarlo."]]
      .map(function(x){return '<div class="ftk-card"><b>'+x[0]+' '+x[1]+'</b><small>'+x[2]+'</small></div>';}).join("")+
      '<button class="ftk-btn sec" data-ftk="tour">👨‍🍳 Que Salvador me lo explique de nuevo</button>'});}
  function locales(){
    sheet({t:"Locales y horarios",h:LOCALES.map(function(l){var q=encodeURIComponent(l.dir+", Villa Carlos Paz, Córdoba");
      return '<div class="ftk-card"><b>📍 '+esc(l.dir)+'</b><small>Villa Carlos Paz</small><div style="margin-top:8px;font-size:14px">🕐 '+esc(l.h)+'</div>'+
        '<a class="ftk-btn sec" href="https://www.google.com/maps/search/?api=1&query='+q+'" target="_blank" rel="noopener">Cómo llegar</a></div>';}).join("")});}
  /* ---------- Banchi 19/12 (BASE_DE_APPS): BORRAR = MANTENER APRETADO ----------
     Todo botón con data-hold="<qué hace>" (ej. data-hold="sacar") pide mantenerlo apretado ~0,7 s.
     Si se suelta antes, no pasa nada (y Salvador avisa cómo es). Al completarse, el botón hace su click de siempre. */
  var HOLD_MS=700,HEL=null,HX=0,HY=0;
  function holdIni(el){if(el._ht||el.disabled)return;HEL=el;el.classList.add("ftk-hold");
    el._ht=setTimeout(function(){el._ht=null;el.classList.remove("ftk-hold");HEL=null;el._holdOk=true;try{if(navigator.vibrate)navigator.vibrate(25);}catch(e){}el.click();},HOLD_MS);}
  function holdFin(el,avisar){if(!el||!el._ht)return;clearTimeout(el._ht);el._ht=null;el.classList.remove("ftk-hold");HEL=null;
    if(avisar)snack("Mantené apretado para "+(el.dataset.hold||"confirmar"));}
  window.addEventListener("pointerdown",function(e){var el=e.target.closest&&e.target.closest("[data-hold]");if(!el||e.button>0)return;HX=e.clientX;HY=e.clientY;holdIni(el);},true);
  window.addEventListener("pointermove",function(e){if(HEL&&(Math.abs(e.clientX-HX)>14||Math.abs(e.clientY-HY)>14))holdFin(HEL,false);},true);
  window.addEventListener("pointerup",function(){if(HEL)holdFin(HEL,true);},true);
  window.addEventListener("pointercancel",function(){if(HEL)holdFin(HEL,false);},true);
  window.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest("[data-hold]"))e.preventDefault();},true);
  window.addEventListener("keydown",function(e){if(e.repeat||(e.key!=="Enter"&&e.key!==" "))return;var el=e.target.closest&&e.target.closest("[data-hold]");if(!el)return;e.preventDefault();holdIni(el);},true);
  window.addEventListener("keyup",function(e){if(e.key!=="Enter"&&e.key!==" ")return;if(HEL)holdFin(HEL,true);},true);
  /* el click normal (un toque) no hace nada: solo pasa el que llega al completar el apretado */
  window.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest("[data-hold]");if(!el)return;
    if(el._holdOk){el._holdOk=false;return;}e.preventDefault();e.stopImmediatePropagation();},true);
  /* ---------- BOTÓN DE ENVIAR CON PROGRESO ----------
     FTKNAV.enviarCon(boton, trabajo, texto): el botón se vuelve barra de progreso y queda bloqueado hasta que
     termina "trabajo" (promesa; si devuelve false o falla, el botón vuelve y avisa en palabras simples). Evita pedidos duplicados. */
  function enviarCon(btn,trabajo,txt){if(!btn||btn.dataset.env==="1")return Promise.resolve(false);
    var html0=btn.innerHTML;btn.dataset.env="1";btn.disabled=true;btn.setAttribute("aria-busy","true");btn.classList.add("ftk-env");
    btn.innerHTML='<span class="ftk-envb"></span><span class="ftk-envt">'+esc(txt||"Mandando tu pedido…")+'</span>';
    var b=btn.querySelector(".ftk-envb");requestAnimationFrame(function(){requestAnimationFrame(function(){b.style.width="92%";});});
    return Promise.resolve().then(trabajo).then(function(ok){if(ok===false)throw new Error("no");
      b.style.transition="width .25s";b.style.width="100%";return new Promise(function(r){setTimeout(function(){r(true);},300);});})
      ["catch"](function(){btn.innerHTML=html0;btn.disabled=false;btn.removeAttribute("aria-busy");btn.classList.remove("ftk-env");delete btn.dataset.env;
        snack("No se pudo mandar el pedido. Revisá tu internet y tocá de nuevo.");return false;});}
  /* guarda el pedido web (datos/pendientes) con tope de 12 s: true si quedó guardado */
  function guardarWeb(pend){if(!window._guardarPendienteCliente)return Promise.resolve(false);
    return Promise.race([Promise.resolve(window._guardarPendienteCliente(pend)).then(function(r){return r!==false;},function(){return false;}),
      new Promise(function(r){setTimeout(function(){r(false);},12000);})]);}
  window.FTKNAV={V:V,init:function(t){if(!dr)montar();ACT=t||"";var n=$("ftkNav");if(n)[].forEach.call(n.querySelectorAll("a"),function(a){a.classList.toggle("on",a.dataset.t===ACT);});moverInd(ACT,true);},marcar:marcar,sheet:sheet,cerrarSheet:cerrarSheet,abierto:function(){return !!(sh&&sh.classList.contains("on"));},
    abrirMenu:abrirMenu,cerrarMenu:cerrarMenu,itemsHtml:itemsHtml,guardarPedido:guardarPedido,btnMenu:btnMenu,snack:snack,enviarCon:enviarCon,guardarWeb:guardarWeb,badge:pintarBadge,onTab:null,onFav:null};
})();
