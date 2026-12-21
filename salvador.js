/* ============================================================
   SALVADOR, el chef de FRIOTEKA (Chef 05/12, OK de Banchi).
   Personaje, poses, tour de 12 globitos y frases: TODO CLAUDE\CHEF\PERSONAJE_CHEF.xlsx
   Va abajo a la derecha, con globito; se puede cerrar y vuelve solo cuando hay algo útil.
   Imágenes: img/salvador/chef-<pose>.webp (las 7 de Chef/Banchi 05/12, achicadas a 300 px, ~5 KB c/u). Si no cargan: ícono 👨‍🍳.
   Poses: saluda, explica, piensa, ok, cocina, freezer, guino.
   ============================================================ */
(function(){
  var K="ftkSalvador",st={};try{st=JSON.parse(localStorage.getItem(K))||{};}catch(e){}
  st.tour=st.tour||{};st.una=st.una||{};st.vistas=st.vistas||{};st.frases=st.frases||{};
  /* Banchi 20/12: Salvador habla menos. Un solo consejo por pantalla, cada pantalla habla solo la primera vez
     y ninguna frase automática se repite. Si el cliente toca a Salvador, le vuelve a decir lo último. */
  var dichoAca=false;
  function yaDicha(t){var k=String(t).slice(0,60);if(st.frases[k])return true;st.frases[k]=1;guardar();return false;}
  function guardar(){try{localStorage.setItem(K,JSON.stringify(st));}catch(e){}}
  var TOUR={
    1:["saluda","¡Hola! Soy Salvador, el chef de FRIOTEKA 👨‍🍳. Te ayudo a armar tus comidas de la semana con lo que vendemos, y te digo cuánto te sale cada plato."],
    2:["explica","Acá elegís: congelados, almacén, combos o \"Armá tu semana\". Si no sabés qué comer, en \"Elijo yo\" te tiro 5 ideas."],
    3:["explica","Contame cuántas comidas querés y para cuántas personas. ¿Almuerzo, cena o las dos?"],
    4:["piensa","¿Qué te gusta más? ¿Comés de todo, sin TACC, vegetariano, keto? ¿Hay chicos? Así no te propongo nada que no va."],
    5:["explica","¿Tenés horno, air fryer, microondas? Te armo recetas que puedas hacer con lo que tenés."],
    6:["explica","Movés la barrita y te digo qué menú sale con esa plata. Lo que ves es lo que pagás en caja."],
    7:["ok","¡Listo! Este es tu menú. Tocá un plato para cambiarlo, sacarle algo o ver el paso a paso."],
    8:["guino","Mirá: cada plato te sale {prom} 😉"],
    9:["freezer","Lo que te sobra de los paquetes queda en el freezer. La semana que viene te armo el menú con eso y gastás menos."],
    10:["explica","Este es tu pedido, todo con código. Si ya tenés algo en casa, tocá \"Ya lo tengo\"."],
    11:["ok","¿Te gustó un plato? Guardalo en favoritos y te lo vuelvo a ofrecer."],
    12:["saluda","Cualquier cosa me tocás acá abajo. ¡A cocinar!"]
  };
  /* Globito por pantalla (Chef 05/12, hoja "POR PANTALLA" de PERSONAJE_CHEF.xlsx): nunca repite el título; al cambiar de pantalla
     cambian frase e imagen; pantalla que no está en la hoja = sin globito. Frases tal cual las escribió Chef. */
  var PANT={
    "Entrada a Armá tu semana":["saluda","¡Hola! Soy Salvador. Vos decime qué te gusta y yo te armo la semana. ¿Dale?"],
    "¿Cuántos comen en casa?":["explica","¿Para cuántos cocino? Así te compro justo, ni de más ni de menos."],
    "¿Hay chicos?":["piensa","¿Hay bajitos en la mesa? Les guardo algo que les guste."],
    "¿Qué querés planificar?":["explica","¿Almorzás en casa, cenás o las dos? Contame y te lo armo."],
    "Marcá tus días":["explica","Avisame qué días querés y te armo la semana."],
    "¿Tenés poco tiempo?":["guino","¿Llegás con la lengua afuera? Tranqui, te tiro cosas que salen en un ratito."],
    "¿Comés de todo?":["piensa","Es tu momento: decí lo que te gusta y lo hacemos."],
    "¿Qué platos te gustan más?":["ok","¿Carne, pollo, pastas? Tocá lo que más te tira y le doy con eso."],
    "¿Qué carnes comés?":["piensa","¿Vaca, pollo, cerdo o pescado? Marcá lo que va, y lo que no, ni lo traigo."],
    "¿Alguna alergia o restricción?":["piensa","¿Te cuidás de algo? Tocá de qué te tenés que cuidar y ni lo nombro."],
    "¿Con qué cocinás?":["cocina","Tocá lo que tenés en tu cocina, decime con qué lo calentás y te tiro la mejor opción."],
    "¿Cuánto querés gastar?":["explica","Acordate que es el pedido completo: siempre sobra algo, que va al freezer y te adelanta la semana que viene."],
    "Armando el menú (carga)":["cocina","Bancame un toque que estoy picando la cebolla…"],
    "Menú listo":["ok","¡Ahí está tu semana! Si algo no te cierra, tocalo y te lo cambio."],
    "Plato abierto / paso a paso":["guino","Leelo todo antes de arrancar y prendé el horno primero, hacé caso."],
    "Pedido":["explica","Esto es lo que te llevás. Si algo ya lo tenés en casa, sacalo."],
    "Pedido enviado":["ok","¡Listo el pollo! Mañana te pregunto cómo te salió."],
    "¿Qué comemos hoy?":["piensa","¿Cuántos son hoy? Decime y te tiro 5 ideas para ya."],
    "Combo Salvador":["guino","¿Cumple o juntada? Acá tenés todo armado, solo elegís."]
  };
  var pantAct=null;
  var DIA=["Domingo de promo y de pastas. ¿Fideos con tuco?","¡Arrancamos la semana! ¿Te armo el menú?","Martes de promo 🔥 ¿Ya viste lo de hoy?","Mitad de semana. ¿Cómo vas con el freezer?","Jueves: ¿algo rápido para la cena?","¡Viernes! Hoy es un lindo día para una picadita 😄","Sábado: hoy se cocina con tiempo. ¿Algo de olla?"];
  var css=".salv{position:fixed;right:max(12px,calc(50vw - 248px));bottom:92px;z-index:60;pointer-events:none;display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:300px;font-family:Nunito,sans-serif}"+
    ".salv-b,.salv-i{pointer-events:auto}.salv-b{background:#fff;border-radius:18px 18px 4px 18px;box-shadow:0 6px 22px rgba(0,0,0,.18);padding:12px 32px 12px 14px;font-size:14px;font-weight:700;line-height:1.4;color:#1F1F1F;position:relative}"+
    ".salv-b small{display:block;color:#D90812;font-weight:800;font-size:11px;margin-bottom:2px}"+
    ".salv-x{position:absolute;top:4px;right:6px;border:0;background:none;font-size:16px;color:#888;width:26px;height:26px;cursor:pointer}"+
    ".salv-bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.salv-bt button{border:0;border-radius:999px;padding:7px 12px;font:inherit;font-weight:800;font-size:13px;background:#FDEBEC;color:#D90812;cursor:pointer}"+
    ".salv-off{display:block;border:0;background:none;color:#999;font:inherit;font-size:11px;font-weight:700;margin-top:6px;padding:0;cursor:pointer}"+
    ".salv-i{width:64px;height:64px;border-radius:50%;background:#fff;border:3px solid #D90812;box-shadow:0 4px 14px rgba(0,0,0,.2);display:flex;align-items:center;justify-content:center;font-size:30px;cursor:pointer;overflow:hidden;padding:0}"+
    ".salv-i img{width:100%;height:100%;object-fit:cover;object-position:50% 10%;transform:scale(1.3);transform-origin:50% 20%}";
  var root,bub,ico,ultimo=null,timer=null,sinImg=false;try{sinImg=sessionStorage.getItem("ftkSalvSinImg")==="1";}catch(e){}
  function montar(){if(root)return;var s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
    root=document.createElement("div");root.className="salv";root.innerHTML='<div class="salv-b" hidden></div><button class="salv-i" aria-label="Salvador, el chef de FRIOTEKA"></button>';
    document.body.appendChild(root);bub=root.firstChild;ico=root.lastChild;pose("saluda");
    ico.onclick=function(){if(!bub.hidden){bub.hidden=true;return;}if(ultimo)mostrar(ultimo,true);else mostrar({t:"¿Te ayudo? Si no sabés qué comer, te tiro 5 ideas en \"Elijo yo\".",p:"piensa"},true);};}
  function pose(p){if(!ico)return;if(sinImg){ico.textContent="👨‍🍳";return;}
    ico.innerHTML='<img alt="" src="img/salvador/chef-'+p+'.webp">';ico.firstChild.onerror=function(){sinImg=true;try{sessionStorage.setItem("ftkSalvSinImg","1");}catch(e){}ico.textContent="👨‍🍳";};}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  /* Banchi 13/12 (a prueba): modo "franja" = lo que dice Salvador va arriba del contenido, sin tapar botones y sin cerrar. Se prueba con ?salv=franja */
  var FRANJA=/[?&]salv=franja/.test(location.search)||st.modo==="franja";if(/[?&]salv=franja/.test(location.search)){st.modo="franja";guardar();}if(/[?&]salv=nube/.test(location.search)){st.modo="";FRANJA=false;guardar();}
  var fr=null;
  function franja(m){if(!fr){var s=document.createElement("style");s.textContent=".salvf{display:flex;gap:10px;align-items:center;background:#fff;border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,.08);padding:8px 12px;margin:10px 12px 0;font-family:Nunito,sans-serif;font-size:13.5px;font-weight:700;line-height:1.35;color:#1F1F1F}.salvf img{width:40px;height:40px;border-radius:50%;border:2px solid #D90812;object-fit:cover;object-position:50% 10%;flex:none}.salvf b{color:#D90812}.salvf .salv-bt{margin-top:6px}";document.head.appendChild(s);
      fr=document.createElement("div");fr.className="salvf";var mn=document.getElementById("main")||document.querySelector("main")||document.getElementById("lista");if(mn&&mn.parentNode)mn.parentNode.insertBefore(fr,mn);else document.body.appendChild(fr);}
    fr.innerHTML='<img alt="" src="img/salvador/chef-'+(m.p||"explica")+'.webp" onerror="this.remove()"><div><b>Salvador:</b> '+esc(m.t)+(m.b&&m.b.length?'<div class="salv-bt">'+m.b.map(function(x,i){return '<button data-i="'+i+'">'+esc(x.t)+'</button>';}).join("")+'</div>':'')+'</div>';
    fr.hidden=false;fr.onclick=function(e){var b=e.target.closest("button");if(b&&b.dataset.i!=null){var f=m.b[+b.dataset.i].fn;if(f)f();}};}
  function mostrar(m,forzar){montar();if(st.off&&!forzar)return;ultimo=m;
    if(!forzar){var conBotones=m.b&&m.b.length;if(dichoAca&&!conBotones)return;if(!conBotones&&yaDicha(m.t))return;dichoAca=true;}if(FRANJA){if(root)root.style.display="none";franja(m);return;}pose(m.p||"explica");
    bub.innerHTML='<small>Salvador, el chef de FRIOTEKA</small>'+esc(m.t)+(m.b&&m.b.length?'<div class="salv-bt">'+m.b.map(function(x,i){return '<button data-i="'+i+'">'+esc(x.t)+'</button>';}).join("")+'</div>':'')+
      '<button class="salv-x" aria-label="Cerrar">✕</button>'+(st.off?'<button class="salv-off" data-on="1">Volver a mostrar consejos</button>':'<button class="salv-off" data-off="1">No mostrar más consejos</button>');
    bub.hidden=false;clearTimeout(timer);
    /* el globito se va solo para no tapar la pantalla (los que tienen botones esperan un poco más) */
    timer=setTimeout(function(){bub.hidden=true;},m.b&&m.b.length?15000:6000);
    bub.onclick=function(e){var t=e.target.closest("button");if(!t)return;
      if(t.className==="salv-x"){bub.hidden=true;return;}
      if(t.dataset.off){st.off=1;guardar();bub.hidden=true;return;}
      if(t.dataset.on){st.off=0;guardar();bub.hidden=true;return;}
      if(t.dataset.i!=null){bub.hidden=true;var f=m.b[+t.dataset.i].fn;if(f)f();}};}
  window.SALVADOR={
    decir:function(t,p,b){mostrar({t:t,p:p,b:b});},
    /* paso del tour: cada globito sale una sola vez */
    paso:function(n,vars){if(st.tour[n]||st.off)return false;var x=TOUR[n];if(!x)return false;var t=x[1].replace(/\{(\w+)\}/g,function(a,k){return vars&&vars[k]!=null?vars[k]:"";}).replace(/\s+$/,"");
      st.tour[n]=1;guardar();mostrar({t:t,p:x[0]});return true;},
    /* algo que se dice una sola vez (por clave) */
    unaVez:function(k,t,p,b){if(st.una[k]||st.off)return false;st.una[k]=1;guardar();mostrar({t:t,p:p,b:b});return true;},
    /* saludo del día: una vez por día */
    saludoDelDia:function(){var hoy=new Date().toDateString();if(st.dia===hoy||st.off)return false;st.dia=hoy;guardar();mostrar({t:DIA[new Date().getDay()],p:"saluda"});return true;},
    tip:function(t){mostrar({t:t,p:"guino"});},
    /* globito de la pantalla: sale cada vez que se entra a otra pantalla; si la pantalla no está en la hoja, no dice nada */
    pantalla:function(k,vars){if(k===pantAct)return false;pantAct=k;dichoAca=false;var x=PANT[k];montar();
      if(!x){bub.hidden=true;if(fr)fr.hidden=true;ultimo=null;pose("saluda");return false;}
      if(st.off){pose(x[0]);ultimo={t:x[1].replace("$X",vars&&vars.X||"$X"),p:x[0]};return false;}
      if(st.vistas[k]){bub.hidden=true;if(fr)fr.hidden=true;pose(x[0]);ultimo={t:x[1].replace("$X",vars&&vars.X||"$X"),p:x[0]};return false;}
      st.vistas[k]=1;guardar();mostrar({t:x[1].replace("$X",vars&&vars.X||"$X"),p:x[0]});return true;},
    montar:montar
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",montar);else montar();
})();
