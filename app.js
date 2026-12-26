// SkyNet Mercados · plataforma informativa de mercados (SkyNet Genesis)
(function(){
const API="https://sgusd.apps.skynetgenesis.com/api/mercados";
const WS_CR={BTC:"btcusdt",ETH:"ethusdt",SOL:"solusdt",XRP:"xrpusdt",BNB:"bnbusdt",ADA:"adausdt",DOGE:"dogeusdt",POL:"polusdt",AVAX:"avaxusdt",LINK:"linkusdt",DOT:"dotusdt",TRX:"trxusdt",LTC:"ltcusdt",SHIB:"shibusdt",TON:"tonusdt",XLM:"xlmusdt",BCH:"bchusdt",NEAR:"nearusdt",SUI:"suiusdt"};
const KL="https://data-api.binance.vision/api/v3/klines?symbol=";
const SKC_API="https://sgusd.apps.skynetgenesis.com/api/transparencia";
const PAIS={"^GSPC":"EE. UU.","^NDX":"EE. UU.","^DJI":"EE. UU.","^GDAXI":"ALEMANIA","^FTSE":"R. UNIDO","^N225":"JAPÓN","^BVSP":"BRASIL","ICOLCAP.CL":"COLOMBIA"};
const COLOR={futuros:"#7c3aed",etf:"#0f766e",materias:"#b7791f",divisas:"#2563eb",indices:"#111827",colombia:"#0e9f6e"};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={d:null,grupo:{},vivo:{},tab:"resumen",lista:leer(),filtro:""};
function leer(){try{return JSON.parse(localStorage.getItem("skm_lista")||"null")||["BTC","ETH","^GSPC","AAPL","NVDA","COP=X","GC=F","EC"]}catch(e){return["BTC","ETH","^GSPC","AAPL"]}}
function guardar(){try{localStorage.setItem("skm_lista",JSON.stringify(S.lista))}catch(e){}}
function aviso(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
const num=(x,dec)=>Number(x).toLocaleString("es-CO",{minimumFractionDigits:dec,maximumFractionDigits:dec});
function fmt(o,x=o.precio){const d=x>=1000?2:x>=1?2:x>=.01?4:6;const t=num(x,d);return o.unidad==="USD"?"US$ "+t:o.unidad==="COP"?"$ "+t:o.unidad==="USc"?t+" ¢":t}
const pct=c=>(c>=0?"▲ ":"▼ ")+num(Math.abs(c),2)+"%";
const abierto=o=>o.grupo==="cripto"||o.grupo==="skynet"||(o.hora&&(Date.now()-new Date(o.hora))<25*60000);
function linea(s,up,w=200,h=60,area=true){if(!s||s.length<2)return"";const mn=Math.min(...s),mx=Math.max(...s),r=mx-mn||1;
 const pts=s.map((v,i)=>[(i/(s.length-1))*w,h-3-((v-mn)/r)*(h-6)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 const col=up?"#0eb24c":"#e0362c",id="g"+Math.random().toString(36).slice(2,8);
 return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${area?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${id})"/>`:""}<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`}
function logo(o){const bg=COLOR[o.grupo]||"#374151",pt=`<span class="pt" style="background:${abierto(o)?"#13c636":"#e0362c"}"></span>`;
 if(o.simbolo==="SKC")return`<span class="logo"><img src="logo-skc.png" alt="">${pt}</span>`;
 if(o.icono)return`<span class="logo"><img src="${esc(o.icono)}" alt="" loading="lazy">${pt}</span>`;
 if(o.grupo==="acciones"||o.grupo==="etf"||["EC","CIB","AVAL"].includes(o.simbolo))return`<span class="logo" style="background:${bg}"><img src="https://financialmodelingprep.com/image-stock/${encodeURIComponent(o.simbolo)}.png" alt="" loading="lazy" onerror="this.remove()"><span style="position:absolute">${esc(o.codigo.slice(0,4))}</span>${pt}</span>`.replace('<img','<img style="position:relative;z-index:1"');
 return`<span class="logo" style="background:${bg}">${esc((o.codigo||o.simbolo).replace(/^USD/,"").slice(0,4))}${pt}</span>`}
function todos(){return S.d?[...(S.d.skynet||[]),...S.d.colombia,...S.d.indices,...S.d.acciones,...(S.d.etf||[]),...(S.d.futuros||[]),...S.d.divisas,...S.d.materias,...S.d.cripto]:[]}
const buscarO=s=>todos().find(o=>o.simbolo===s);
function preparar(j){for(const g of["skynet","colombia","indices","acciones","etf","futuros","divisas","materias","cripto"])(j[g]||[]).forEach(o=>{o.grupo=g;const v=S.vivo[o.simbolo];if(v&&v.precio){o.precio=v.precio;o.cambio=v.cambio}});S.d=j}

// ---------- vistas ----------
function fila(o){const up=o.cambio>=0,on=S.lista.includes(o.simbolo);return`<div class="fila" data-s="${esc(o.simbolo)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(o.codigo||o.simbolo)}</b><small>${esc(o.nombre)}</small></div></div><div class="gr">${linea(o.serie,up,140,36,false)}</div><div class="pr"><b>${fmt(o)}</b><small class="${up?"sube":"baja"}">${pct(o.cambio)}</small></div><button class="estrella ${on?"on":""}" data-e="${esc(o.simbolo)}" aria-label="Seguir">${on?"★":"☆"}</button></div>`}
function tabla(a,titulo,sub){return`${titulo?`<h2>${titulo}</h2>`:""}${sub?`<p class="sub">${sub}</p>`:""}<div class="cab-lista"><span>Activo</span><span>Gráfico</span><span>Precio · cambio</span><span></span></div><div class="lista">${a.map(fila).join("")}</div>`}
function tarjetaInd(o){const up=o.cambio>=0;return`<div class="ind" data-s="${esc(o.simbolo)}"><div class="t">${esc(o.codigo||o.simbolo)} ${PAIS[o.simbolo]?`<span class="pais">${PAIS[o.simbolo]}</span>`:""}${o.grupo==="cripto"||o.grupo==="skynet"?'<span class="vivo" style="margin-left:auto"><i></i>vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:auto">${abierto(o)?"Abierto":"Cerrado"}</span>`}</div><div class="gr">${linea(o.serie,up,240,70)}</div><div class="p">${fmt(o)}</div><div class="c ${up?"sube":"baja"}">${pct(o.cambio)}</div></div>`}
function movimientos(){const a=[...S.d.acciones,...S.d.cripto,...S.d.colombia.filter(o=>o.unidad==="USD")].filter(o=>Number.isFinite(o.cambio));const s=[...a].sort((x,y)=>y.cambio-x.cambio);
 const chip=o=>`<button class="chip" data-s="${esc(o.simbolo)}">${esc(o.codigo)} <span class="${o.cambio>=0?"sube":"baja"}">${pct(o.cambio)}</span></button>`;
 return`<h2>Mayores movimientos</h2><p class="sub">Acciones y criptomonedas que más suben y más bajan hoy.</p><div class="chips">${s.slice(0,5).map(chip).join("")}</div><div class="chips" style="margin-top:10px">${s.slice(-5).reverse().map(chip).join("")}</div>`}
function monedasSky(){const k=buscarO("SKC");return`<h2>Nuestras monedas</h2><p class="sub">Practique primero con el dinero de la casa: SGUSD de práctica y SkyNet Coin.</p><div class="carrusel">${k?tarjetaInd(k):""}<div class="ind sgind" data-irt="practica"><div class="t">SGUSD <span class="estado ab" style="margin-left:auto">Estable</span></div><div class="p" style="margin-top:34px">1,00 US$</div><div class="c" style="color:var(--ts)">Practique con 100.000 SGUSD →</div></div></div>`}
function productos(){return`<h2>Productos SkyNet Genesis</h2><p class="sub">Los servicios propios del ecosistema SkyNet Genesis.</p><div class="productos">
 <a class="prod" href="https://skc.skynetgenesis.com/" target="_blank" rel="noopener"><div class="cab2"><img src="logo-skc.png" alt=""><div><b>SkyNet Coin (SKC)</b><br><small style="color:var(--ts)">Moneda digital en la red Polygon</small></div></div><p>Emisión fija de 50 millones, código público y verificado. Precio en vivo y billetera propia.</p><span style="color:var(--verde);font-weight:700">Ver SkyNet Coin →</span></a>
 <a class="prod" href="https://sgusd.skynetgenesis.com" target="_blank" rel="noopener"><div class="cab2"><img src="logo-sgusd.png" alt=""><div><b>Dólar SkyNet (SGUSD)</b><br><small style="color:var(--ts)">Billetera en dólares digitales</small></div></div><p>Envíe y reciba dólares digitales al instante, respaldados 1 a 1 y con bitácora sellada en Polygon.</p><span style="color:var(--verde);font-weight:700">Abrir la billetera →</span></a>
 </div>`}
function pintar(){if(!S.d)return;const v=$("#vista"),t=S.tab,q=S.filtro.trim().toLowerCase();let h="";
 if(q){const r=todos().filter(o=>(o.nombre+" "+o.codigo+" "+o.simbolo).toLowerCase().includes(q));h=tabla(r,`Resultados para «${esc(S.filtro)}»`,r.length?"":"No encontramos activos con ese nombre.")}
 else if(t==="resumen"){const ind=[S.d.indices[0],S.d.indices[1],S.d.indices[2],buscarO("BTC"),buscarO("ETH"),buscarO("COP=X"),buscarO("GC=F"),buscarO("BZ=F")].filter(Boolean);
  const mi=S.lista.map(buscarO).filter(Boolean);
  h=`${monedasSky()}${productos()}<h2>Mercados hoy</h2><p class="sub">Índices, dólar, materias primas y criptomonedas. Toque cualquiera para ver su gráfica.</p><div class="carrusel">${ind.map(tarjetaInd).join("")}</div>${movimientos()}<div class="grid2"><div>${tabla(mi.slice(0,8),"Mi lista de seguimiento",'Toque la estrella <b style="color:#f5b400">★</b> en cualquier activo para seguirlo.')}</div><div>${tabla(S.d.cripto.slice(0,8),'Criptomonedas <span class="vivo"><i></i>En vivo</span>',"Precio segundo a segundo.")}</div></div>`}
 else if(t==="lista"){const mi=S.lista.map(buscarO).filter(Boolean);h=mi.length?tabla(mi,"Mi lista de seguimiento","Se guarda en este navegador."):`<h2>Mi lista de seguimiento</h2><div class="vacia">Aún no sigue ningún activo. Toque la estrella ☆ junto a cualquier acción, índice o cripto.</div>`}
 else if(t==="skynet")h=monedasSky()+productos();
 else if(t==="practica")h=practica();
 else{const tit={etf:"Fondos cotizados (ETF)",futuros:"Futuros",acciones:"Acciones",cripto:'Criptomonedas <span class="vivo"><i></i>En vivo</span>',indices:"Índices bursátiles",divisas:"Divisas",materias:"Materias primas",colombia:"Colombia"}[t];
  const sub={etf:"Fondos que replican índices, sectores, oro, petróleo o bonos. Gráfico de los últimos 5 días.",futuros:"Contratos de futuros de índices, petróleo, gasolina, metales, bonos y divisas.",acciones:"Las empresas más negociadas del mundo. Gráfico de los últimos 5 días.",cripto:"Precio segundo a segundo; gráfico de 7 días.",indices:"Las principales bolsas del mundo. Gráfico de los últimos 5 días.",divisas:"Tasas de cambio frente al dólar.",materias:"Oro, petróleo, café y más.",colombia:"Dólar, COLCAP y acciones colombianas que cotizan en Nueva York."}[t];
  h=(t==="indices"?`<div class="carrusel" style="margin-top:24px">${S.d.indices.map(tarjetaInd).join("")}</div>`:"")+tabla(t==="divisas"?[buscarO("COP=X"),...(S.d.divisas||[])].filter(Boolean):(S.d[t]||[]),tit,sub)}
 v.innerHTML=h;cinta()}
function cinta(){const a=[...S.d.indices.slice(0,3),buscarO("COP=X"),...S.d.cripto.slice(0,4),buscarO("GC=F"),buscarO("BZ=F"),...S.d.acciones.slice(0,5)].filter(Boolean);
 const it=a.map(o=>`<span data-c="${esc(o.simbolo)}">${esc(o.codigo)}<b>${fmt(o)}</b><em class="${o.cambio>=0?"sube":"baja"}" style="font-style:normal">${pct(o.cambio)}</em></span>`).join("");$("#cinta>div").innerHTML=it+it}

// ---------- cuenta de práctica con SGUSD virtuales (cuenta SGUSD) ----------
const BASE="https://sgusd.apps.skynetgenesis.com/api";
let SES=(()=>{try{const s=JSON.parse(localStorage.getItem("skm_sesion")||"null");return s&&s.token&&s.exp>Date.now()?s:null}catch(e){return null}})();
let P=null,pCargando=false,pError="";
const sg=x=>(x<0?"−":"")+num(Math.abs(x),2)+" SGUSD";
function sesGuardar(s){SES=s;try{s?localStorage.setItem("skm_sesion",JSON.stringify(s)):localStorage.removeItem("skm_sesion")}catch(e){}pintarCuenta()}
async function api(ruta,cuerpo){const r=await fetch(BASE+ruta,{method:cuerpo?"POST":"GET",headers:Object.assign({"content-type":"application/json"},SES?{authorization:"Bearer "+SES.token}:{}),body:cuerpo?JSON.stringify(cuerpo):undefined});
 let j={};try{j=await r.json()}catch(e){}if(r.status===401&&SES&&ruta.startsWith("/practica")){sesGuardar(null);P=null;throw new Error("Su sesión venció. Entre de nuevo.")}if(!r.ok)throw new Error(j.error||"No se pudo completar. Intente de nuevo.");return j}
function pintarCuenta(){const b=$("#bCuenta");if(!b)return;b.textContent=SES?(SES.nombre||"Mi cuenta").split(" ")[0]:"Entrar";b.classList.toggle("sec",!!SES)}
async function pCargar(){if(!SES||pCargando)return;pCargando=true;try{P=await api("/practica");pError=""}catch(e){pError=e.message}finally{pCargando=false}if(S.tab==="practica")pintar()}
function invitar(){return`<div class="pinv"><div><span class="pchip">Gratis · sin riesgo</span><h2 style="margin-top:10px">Aprenda a invertir con 100.000 SGUSD de práctica</h2><p class="sub">Cree su cuenta SkyNet (la misma del banco SGUSD) y practique con precios reales: SkyNet Coin, acciones, índices, oro, petróleo y criptomonedas. El saldo de práctica no es dinero real y no se puede enviar ni retirar.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:16px"><button class="btn" data-auth="crear">Crear cuenta gratis</button><button class="btn sec" data-auth="entrar">Ya tengo cuenta</button></div></div></div>${primeros()}`}
function primeros(){if(!S.d)return"";const l=[buscarO("SKC"),buscarO("COP=X"),buscarO("EURCOP=X"),...(S.d.divisas||[]).filter(o=>o.simbolo!=="EURCOP=X")].filter(Boolean);
 return`<h2>Empiece aquí: nuestra moneda y divisas</h2><p class="sub">SkyNet Coin primero y luego las monedas del mundo. Toque cualquiera y luego <b>Invertir (práctica)</b>.</p>${tabla(l,"","")}`}
function practica(){if(!SES)return invitar();if(!P){if(pError){const m=pError;pError="";return`<div class="vacia" style="margin-top:30px">${esc(m)}<br><br><button class="btn" data-irt="practica">Intentar de nuevo</button></div>`}pCargar();return`<p class="sub" style="padding:40px 0">Cargando su cuenta de práctica…</p>`}
 const up=P.ganancia>=0,skc=buscarO("SKC");
 const pos=P.pos.map(q=>{const o=buscarO(q.s)||{simbolo:q.s,codigo:q.codigo,nombre:q.nombre,grupo:q.grupo,unidad:q.unidad},s=q.g>=0;
  return`<div class="pfila" data-s="${esc(q.s)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(q.codigo)}</b><small>${esc(q.nombre)}</small></div></div><div class="n"><small>Invertido</small>${sg(q.monto)}</div><div class="n"><small>Compra → ahora</small>${fmt(o,q.p0)} → ${fmt(o,q.p)}</div><div class="n"><small>Valor</small><b>${sg(q.valor)}</b><span class="${s?"sube":"baja"}">${s?"+":""}${sg(q.g)} (${s?"+":""}${num(q.gp,2)}%)</span></div><button class="btn sec pcerrar" data-cerrar="${esc(q.id)}">Cerrar</button></div>`}).join("");
 const hist=P.hist.slice(0,12).map(x=>{const s=(x.g||0)>=0;return`<div class="hfila"><span>${new Date(x.t).toLocaleString("es-CO",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</span><b>${x.tipo==="compra"?"Compra":"Venta"} ${esc(x.codigo||x.s)}</b><span>${sg(x.monto)}</span><span class="${x.tipo==="venta"?(s?"sube":"baja"):""}">${x.tipo==="venta"?(s?"+":"")+sg(x.g):"—"}</span></div>`}).join("");
 return`<div class="pcab"><div><span class="pchip">SGUSD de práctica · sin riesgo</span><h2 style="margin-top:10px">Cuenta de práctica de ${esc((SES.nombre||"").split(" ")[0])}</h2><p class="sub">1 SGUSD = 1 dólar. Este saldo es virtual: no es dinero real y no se puede enviar ni retirar.</p></div><div style="display:flex;gap:8px"><button class="btn sec" id="preiniciar">Reiniciar</button><button class="btn sec" id="psalir">Salir</button></div></div>
 <div class="presumen"><div class="ptotal"><small>Valor de la cuenta</small><b>${sg(P.valor)}</b><span class="${up?"sube":"baja"}">${up?"▲":"▼"} ${up?"+":""}${sg(P.ganancia)} (${up?"+":""}${num(P.ganancia_pct,2)}%)</span></div><div><small>Disponible</small><b>${sg(P.efectivo)}</b></div><div><small>Invertido</small><b>${sg(P.invertido)}</b></div><div><small>Ganancia abierta</small><b class="${P.abierta>=0?"sube":"baja"}">${P.abierta>=0?"+":""}${sg(P.abierta)}</b></div></div>
 ${primeros()}
 <h2>Mi portafolio</h2>${pos?`<div class="lista">${pos}</div>`:`<div class="vacia">Aún no tiene inversiones. Abra SkyNet Coin o cualquier acción, índice, materia prima o cripto y toque <b>Invertir</b>.</div>`}
 <div style="margin:22px 0 0;display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-irt="skynet">Monedas SkyNet</button><button class="btn sec" data-irt="acciones">Acciones</button><button class="btn sec" data-irt="cripto">Cripto</button></div>
 ${hist?`<h2>Historial</h2><div class="lista">${hist}</div>`:""}
 <p class="aviso-leg" style="margin-top:22px">Simulador educativo con SGUSD de práctica. Los resultados virtuales no garantizan resultados reales. No es asesoría ni oferta de inversión.</p>`}
function pForm(o){if(!SES)return`<div class="pform"><b>Practique con 100.000 SGUSD de práctica</b><small>Cree su cuenta SkyNet gratis o entre con la suya.</small><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-auth="crear">Crear cuenta</button><button class="btn sec" data-auth="entrar">Entrar</button></div></div>`;
 return`<div class="pform" id="pform"><b>Invertir con SGUSD de práctica</b><small>Disponible: ${P?sg(P.efectivo):"…"}${abierto(o)?"":" · Mercado cerrado: se usa el último precio"}</small>
 <div class="prapidos">${[100,1000,5000,10000].map(v=>`<button data-monto="${v}">${num(v,0)} SGUSD</button>`).join("")}</div>
 <div class="pfila2"><input id="pmonto" type="number" min="10" step="10" inputmode="decimal" placeholder="Cantidad en SGUSD"><button class="btn" id="pcomprar">Comprar</button></div></div>`}
async function pComprar(){const o=buscarO(detS),m=parseFloat(($("#pmonto")||{}).value);if(!(m>=10))return aviso("El mínimo es 10 SGUSD");const b=$("#pcomprar");b.disabled=true;
 try{P=await api("/practica/comprar",{s:o.simbolo,monto:m});aviso(`Compró ${sg(m)} de ${o.codigo} (práctica)`);cerrar();irA("practica")}catch(e){aviso(e.message)}finally{if(b.isConnected)b.disabled=false}}
async function pCerrar(id){try{const ant=P&&P.pos.find(q=>q.id===id);P=await api("/practica/cerrar",{id});const h=P.hist[0];aviso(`Inversión cerrada: ${h&&h.g>=0?"+":""}${sg(h?h.g:0)}`);pintar()}catch(e){aviso(e.message)}}
function irA(t){S.tab=t;S.filtro="";const q=$("#q");if(q)q.value="";$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));history.replaceState(null,"","#"+t);pintar();window.scrollTo({top:0,behavior:"smooth"})}
setInterval(()=>{if(S.tab==="practica"&&SES&&!S.filtro&&!$("#velo").classList.contains("on")&&!$("#velo2").classList.contains("on"))pCargar()},20000);
// ---------- entrar / crear cuenta (cuenta SGUSD) ----------
function modalCuenta(modo){const m=$("#cta");const c=modo==="crear";
 m.innerHTML=`<div class="top"><b style="font-size:20px">${c?"Crear cuenta SkyNet":"Entrar a su cuenta"}</b><button class="x" id="ctaX" aria-label="Cerrar">✕</button></div>
 <p class="sub" style="margin:6px 0 14px">${c?"Es la misma cuenta del banco SGUSD: con ella practica en Mercados y usa su billetera.":"Use el correo y la contraseña de su cuenta SGUSD."}</p>
 <form id="ctaF" class="ctaf">${c?`<label>Nombre completo<input name="nombre" autocomplete="name" required minlength="3"></label>`:""}
 <label>Correo<input name="email" type="email" autocomplete="email" required></label>
 ${c?`<label>Celular<input name="celular" inputmode="tel" autocomplete="tel" required placeholder="Ej. 3001234567"></label><label>País<select name="pais" required>${["Colombia","Venezuela","Ecuador","Perú","México","Panamá","Estados Unidos","España","Otro"].map(p=>`<option>${p}</option>`).join("")}</select></label>`:""}
 <label>Contraseña<input name="clave" type="password" autocomplete="${c?"new-password":"current-password"}" required ${c?'minlength="10"':""}></label>
 ${c?`<label>PIN de 6 números <small>(para confirmar envíos en su billetera)</small><input name="pin" type="password" inputmode="numeric" pattern="\\d{6}" maxlength="6" required></label>
 <label class="chk"><input type="checkbox" name="acepta" required> Acepto los <a href="https://sgusd.skynetgenesis.com/#terminos" target="_blank" rel="noopener">términos y el tratamiento de datos</a></label>`:""}
 <button class="btn" type="submit" id="ctaB">${c?"Crear cuenta":"Entrar"}</button></form>
 <p class="sub" style="margin-top:14px;text-align:center">${c?'¿Ya tiene cuenta? <a href="#" data-auth="entrar">Entrar</a>':'¿No tiene cuenta? <a href="#" data-auth="crear">Crear una gratis</a>'}</p>`;
 m.dataset.modo=modo;$("#velo2").classList.add("on");document.body.style.overflow="hidden";setTimeout(()=>{const i=m.querySelector("input");i&&i.focus()},50)}
function cerrarCuenta(){$("#velo2").classList.remove("on");if(!$("#velo").classList.contains("on"))document.body.style.overflow=""}
async function enviarCuenta(f){const d=Object.fromEntries(new FormData(f)),modo=$("#cta").dataset.modo,b=$("#ctaB");b.disabled=true;b.textContent="Un momento…";
 try{if(modo==="crear"){await api("/registro",{nombre:d.nombre,email:d.email,celular:d.celular,pais:d.pais,clave:d.clave,pin:d.pin,acepta:!!d.acepta})}
  const r=await api("/login",{email:d.email,clave:d.clave});sesGuardar({token:r.token,nombre:r.usuario.nombre,exp:Date.now()+110*60000});
  cerrarCuenta();aviso(modo==="crear"?"¡Cuenta creada! Tiene 100.000 SGUSD de práctica":"Bienvenido");P=null;
  if($("#velo").classList.contains("on")&&detS){await pCargar();const o=buscarO(detS);if(o)$("#pzona").innerHTML=pForm(o)}else irA("practica")}
 catch(e){aviso(e.message);b.disabled=false;b.textContent=modo==="crear"?"Crear cuenta":"Entrar"}}

// ---------- detalle con gráfica grande ----------
let detS=null,detR="1mo";
function abrir(sim){const o=buscarO(sim);if(!o)return;detS=sim;detR=o.grupo==="cripto"?"1d":"1mo";const on=S.lista.includes(sim);
 $("#det").innerHTML=`<div class="top">${logo(o)}<div><b style="font-size:18px">${esc(o.codigo)}</b><br><small style="color:var(--ts)">${esc(o.nombre)}</small></div><button class="x" id="cerrar" aria-label="Cerrar">✕</button></div>
 <div class="precio" id="dp">${fmt(o)}</div><div id="dc" class="${o.cambio>=0?"sube":"baja"}" style="font-weight:700">${pct(o.cambio)} ${o.grupo==="cripto"?'<span class="vivo" style="margin-left:8px"><i></i>En vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:8px">${abierto(o)?"Mercado abierto":"Mercado cerrado"}</span>`}</div>
 <div class="rangos" id="rangos">${[["1d","1D"],["5d","1S"],["1mo","1M"],["6mo","6M"],["1y","1A"],["5y","5A"]].map(r=>`<button data-r="${r[0]}" class="${r[0]===detR?"on":""}">${r[1]}</button>`).join("")}</div>
 <div id="graf"><p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p></div>
 <div class="datos">${o.max52?`<div><small>${o.grupo==="cripto"?"Máximo histórico":"Máximo 52 semanas"}</small><b>${fmt(o,o.max52)}</b></div>`:""}${o.min52?`<div><small>Mínimo 52 semanas</small><b>${fmt(o,o.min52)}</b></div>`:""}${o.capitalizacion?`<div><small>Capitalización</small><b>US$ ${num(o.capitalizacion/1e9,1)} mil millones</b></div>`:""}<div><small>Tipo</small><b>${{acciones:"Acción",etf:"Fondo (ETF)",futuros:"Futuro",skynet:"Moneda SkyNet",cripto:"Criptomoneda",indices:"Índice",divisas:"Divisa",materias:"Materia prima",colombia:"Colombia"}[o.grupo]}</b></div></div>
 <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn" id="pinvertir">Invertir (práctica)</button><button class="btn sec" id="seguir">${on?"★ En mi lista":"☆ Agregar a mi lista"}</button></div><div id="pzona"></div>
 <p class="aviso-leg">Información de referencia con posible retraso. No es asesoría ni oferta de inversión.</p>`;
 $("#velo").classList.add("on");document.body.style.overflow="hidden";cargarGraf()}
function cerrar(){$("#velo").classList.remove("on");document.body.style.overflow="";detS=null}
async function cargarGraf(){const o=buscarO(detS);if(!o)return;const g=$("#graf");let pts=[];
 try{if(o.grupo==="cripto"){const p={"1d":["5m",288],"5d":["30m",336],"1mo":["4h",180],"6mo":["1d",183],"1y":["1d",365],"5y":["1w",260]}[detR];
   const k=await (await fetch(KL+(WS_CR[o.simbolo]||"btcusdt").toUpperCase()+"&interval="+p[0]+"&limit="+p[1])).json();if(o.simbolo==="USDT")throw 0;pts=k.map(x=>[x[0],+x[4]])}
  else{const j=await (await fetch(API+"/serie?s="+encodeURIComponent(o.simbolo)+"&r="+detR)).json();pts=j.puntos||[]}}catch(e){pts=(o.serie||[]).map((v,i)=>[i,v])}
 if(detS!==o.simbolo)return;if(pts.length<2){g.innerHTML='<p class="sub" style="padding-top:110px;text-align:center">Gráfica no disponible por ahora.</p>';return}
 g._pts=pts;dibujar()}
function dibujar(){const g=$("#graf");if(!g||!g._pts)return;const pts=g._pts,W=700,H=280,vs=pts.map(p=>p[1]),mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,up=vs[vs.length-1]>=vs[0],col=up?"#0eb24c":"#e0362c";
 const X=i=>(i/(pts.length-1))*W,Y=v=>H-14-((v-mn)/r)*(H-34);const d=pts.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(p[1]).toFixed(1)).join("");const o=buscarO(detS);
 g.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="${W}" y1="${Y(vs[0])}" y2="${Y(vs[0])}" stroke="#d6dae0" stroke-dasharray="4 5" vector-effect="non-scaling-stroke"/><path d="${d}L${W},${H}L0,${H}Z" fill="url(#gg)"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke" style="stroke-dasharray:3000;stroke-dashoffset:3000;animation:dib 1.2s ease-out forwards"/><line id="cur" x1="0" x2="0" y1="0" y2="${H}" stroke="#9aa1ab" vector-effect="non-scaling-stroke" style="display:none"/><circle id="cpt" r="4" fill="${col}" style="display:none"/></svg><div class="tip" id="tip" style="display:none"></div><style>@keyframes dib{to{stroke-dashoffset:0}}</style>`;
 const svg=g.querySelector("svg"),cur=g.querySelector("#cur"),cpt=g.querySelector("#cpt"),tip=g.querySelector("#tip");
 const mover=e=>{const b=svg.getBoundingClientRect(),x=((e.touches?e.touches[0].clientX:e.clientX)-b.left)/b.width,i=Math.max(0,Math.min(pts.length-1,Math.round(x*(pts.length-1)))),p=pts[i];
  cur.setAttribute("x1",X(i));cur.setAttribute("x2",X(i));cur.style.display="";cpt.setAttribute("cx",X(i));cpt.setAttribute("cy",Y(p[1]));cpt.style.display="";
  const f=p[0]>1e11?new Date(p[0]).toLocaleString("es-CO",detR==="1d"||detR==="5d"?{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}:{day:"numeric",month:"short",year:"numeric"}):"";
  tip.style.display="";tip.style.left=(x*100)+"%";tip.textContent=fmt(o,p[1])+(f?" · "+f:"")};
 svg.addEventListener("mousemove",mover);svg.addEventListener("touchmove",mover,{passive:true});svg.addEventListener("mouseleave",()=>{cur.style.display="none";cpt.style.display="none";tip.style.display="none"})}

// ---------- en vivo ----------
function conectar(){try{const w=new WebSocket("wss://data-stream.binance.vision/stream?streams="+Object.values(WS_CR).map(s=>s+"@miniTicker").join("/"));
 w.onmessage=e=>{try{const d=JSON.parse(e.data).data,sim=Object.keys(WS_CR).find(k=>WS_CR[k]===d.s.toLowerCase());if(!sim)return;const precio=+d.c,o0=+d.o,ca=o0?((precio-o0)/o0)*100:0;
  const prev=S.vivo[sim]&&S.vivo[sim].precio;S.vivo[sim]={precio,cambio:ca};const o=buscarO(sim);if(!o)return;o.precio=precio;o.cambio=ca;
  if(o.serie&&o.serie.length){o.serie[o.serie.length-1]=precio}
  $$(`[data-s="${sim}"]`).forEach(el=>{const b=el.querySelector(".pr b,.p"),c=el.querySelector(".pr small,.c");if(b){b.textContent=fmt(o);if(prev&&prev!==precio){b.classList.remove("up","dn");void b.offsetWidth;b.classList.add(precio>prev?"up":"dn");clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove("up","dn"),700)}}if(c){c.textContent=pct(ca);c.className=c.className.replace(/sube|baja/,"")+" "+(ca>=0?"sube":"baja")}});
  $$(`#cinta [data-c="${sim}"]`).forEach(s=>{s.querySelector("b").textContent=fmt(o);const em=s.querySelector("em");em.textContent=pct(ca);em.className=ca>=0?"sube":"baja"});
  if(detS===sim){$("#dp").textContent=fmt(o);const dc=$("#dc");dc.firstChild.textContent=pct(ca)+" ";dc.className=ca>=0?"sube":"baja";const g=$("#graf");if(g&&g._pts&&detR==="1d"){g._pts[g._pts.length-1][1]=precio}}
 }catch(_){}};w.onclose=()=>setTimeout(conectar,4000)}catch(e){}}
async function cargar(primera){try{const j=await (await fetch(API)).json();if(!j||!j.acciones)throw 0;const ant=S.d&&S.d.actualizado;preparar(j);if(primera||ant!==j.actualizado){if(!$("#velo").classList.contains("on"))pintar()}}catch(e){if(primera)$("#vista").innerHTML='<p class="sub" style="padding:40px 0">Los mercados no están disponibles en este momento. Intente de nuevo en unos minutos.</p>'}}

// ---------- eventos ----------
document.addEventListener("click",e=>{const est=e.target.closest("[data-e]");if(est){e.stopPropagation();const s=est.dataset.e,i=S.lista.indexOf(s);if(i>=0){S.lista.splice(i,1);aviso("Quitado de su lista")}else{S.lista.push(s);aviso("Agregado a su lista")}guardar();pintar();return}
 const t=e.target.closest("#tabs button");if(t){S.tab=t.dataset.t;S.filtro="";$("#q").value="";$$("#tabs button").forEach(b=>b.classList.toggle("on",b===t));history.replaceState(null,"","#"+S.tab);pintar();window.scrollTo({top:0,behavior:"smooth"});return}
 if(e.target.id==="cerrar"||e.target.id==="velo")return cerrar();
 if(e.target.id==="pinvertir"){const o=buscarO(detS);if(o){$("#pzona").innerHTML=pForm(o);if(SES&&!P)pCargar().then(()=>{const z=$("#pzona");if(z&&z.querySelector("#pform"))z.innerHTML=pForm(o)});setTimeout(()=>{const i=$("#pmonto");i&&i.focus()},80)}return}
 const mr=e.target.closest("[data-monto]");if(mr){$("#pmonto").value=mr.dataset.monto;return}
 if(e.target.id==="pcomprar")return pComprar();
 const pc=e.target.closest("[data-cerrar]");if(pc){e.stopPropagation();return pCerrar(pc.dataset.cerrar)}
 const au=e.target.closest("[data-auth]");if(au){e.preventDefault();return modalCuenta(au.dataset.auth)}
 if(e.target.id==="bCuenta"){if(SES)irA("practica");else modalCuenta("entrar");return}
 if(e.target.id==="ctaX"||e.target.id==="velo2")return cerrarCuenta();
 if(e.target.id==="psalir"){sesGuardar(null);P=null;aviso("Sesión cerrada");pintar();return}
 if(e.target.id==="preiniciar"){const b=e.target;if(!b.dataset.ok){b.dataset.ok="1";b.textContent="¿Seguro? Toque otra vez";b.classList.remove("sec");setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent="Reiniciar";b.classList.add("sec")}},4000);return}api("/practica/reiniciar",{}).then(r=>{P=r;aviso("Cuenta de práctica reiniciada");pintar()}).catch(x=>aviso(x.message));return}
 const ir=e.target.closest("[data-irt]");if(ir){irA(ir.dataset.irt);return}

 const r=e.target.closest("#rangos button");if(r){detR=r.dataset.r;$$("#rangos button").forEach(b=>b.classList.toggle("on",b===r));$("#graf").innerHTML='<p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p>';cargarGraf();return}
 if(e.target.id==="seguir"){const s=detS,i=S.lista.indexOf(s);if(i>=0)S.lista.splice(i,1);else S.lista.push(s);guardar();const on=S.lista.includes(s);e.target.textContent=on?"★ En mi lista":"☆ Agregar a mi lista";e.target.classList.toggle("sec",on);pintar();return}
 const f=e.target.closest("[data-s]");if(f&&!e.target.closest("#det")&&!e.target.closest("#cta"))abrir(f.dataset.s)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){cerrarCuenta();cerrar()}});
document.addEventListener("submit",e=>{if(e.target.id==="ctaF"){e.preventDefault();enviarCuenta(e.target)}});
pintarCuenta();
$("#q").addEventListener("input",e=>{S.filtro=e.target.value;pintar()});
const h=location.hash.slice(1);if(h&&$(`#tabs [data-t="${h}"]`)){S.tab=h;$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===h))}
cargar(true).then(conectar);setInterval(()=>cargar(false),60000);
})();
