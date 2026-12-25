/* ============================================================
   PORTADA CON FOTOS QUE VAN PASANDO (Banchi 25/12)
   Inicio y Armá tu semana. Cambia cada 5 segundos, de a una: cada foto se baja recién antes de mostrarla.
   Para cambiar una foto: la lista L (archivos de img/menus). Arranca con una distinta cada vez que se abre.
   Con "reducir movimiento" en el celular queda una sola.
   Uso: FTKPORTADA(elemento .hero)
   ============================================================ */
(function(){
  var L=["milanesa-de-carne-a-la-napolitana-con-papas-noisette","fideos-al-huevo-con-salsa-bolognesa","hamburguesas-con-lechuga-y-tomate-con-papas-noisette","langostinos-al-ajillo-con-arroz-blanco","pizza-muzzarella","costeleta-de-cerdo-a-la-plancha-con-papas-finitas-air-fryer-y-brocoli","raviolon-de-verdura-con-salsa-portuguesa","solomillo-de-cerdo-braseado-con-cebolla-pimiento-y-papas"];
  var i=0,T=null,quieto=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  try{i=(+localStorage.getItem("ftkPortada")||0)%L.length;localStorage.setItem("ftkPortada",(i+1)%L.length);}catch(e){}
  var st=document.createElement("style");
  st.textContent=".hero>.hf{position:absolute!important;inset:0;z-index:0!important;background:center/cover no-repeat;opacity:0;transition:opacity 1.1s ease}.hero:before{z-index:1}.hero>*:not(.hf){position:relative;z-index:2}.hero>.hf.on{opacity:1;animation:hfz 7s linear both}@keyframes hfz{from{transform:scale(1)}to{transform:scale(1.07)}}@media (prefers-reduced-motion:reduce){.hero>.hf{transition:none}.hero>.hf.on{animation:none}}";
  document.head.appendChild(st);
  window.FTKPORTADA=function(el){if(!el)return;clearTimeout(T);var c=[0,1].map(function(){var d=document.createElement("div");d.className="hf";d.setAttribute("aria-hidden","true");el.insertBefore(d,el.firstChild);return d;}),k=0;
    function luego(ms){T=setTimeout(poner,ms);}
    function poner(){if(!el.isConnected)return;if(document.hidden){luego(1500);return;}
      var u="img/menus/"+L[i]+".webp?v=1",im=new Image();
      im.onload=function(){if(!el.isConnected)return;i=(i+1)%L.length;c[k].style.backgroundImage="url("+u+")";c[k].classList.add("on");c[1-k].classList.remove("on");k=1-k;if(!quieto)luego(5000);};
      im.onerror=function(){i=(i+1)%L.length;if(!quieto)luego(5000);};im.src=u;}
    poner();};
})();
