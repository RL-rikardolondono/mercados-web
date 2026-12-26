// SkyNet Mercados · plataforma informativa de mercados (SkyNet Genesis)
(function(){
const API="https://sgusd.apps.skynetgenesis.com/api/mercados";
const WS_CR={BTC:"btcusdt",ETH:"ethusdt",SOL:"solusdt",XRP:"xrpusdt",BNB:"bnbusdt",ADA:"adausdt",DOGE:"dogeusdt",POL:"polusdt"};
const KL="https://data-api.binance.vision/api/v3/klines?symbol=";
const SKC_API="https://sgusd.apps.skynetgenesis.com/api/transparencia";
const PAIS={"^GSPC":"EE. UU.","^NDX":"EE. UU.","^DJI":"EE. UU.","^GDAXI":"ALEMANIA","^FTSE":"R. UNIDO","^N225":"JAPÓN","^BVSP":"BRASIL","ICOLCAP.CL":"COLOMBIA"};
const COLOR={materias:"#b7791f",divisas:"#2563eb",indices:"#111827",colombia:"#0e9f6e"};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={d:null,grupo:{},vivo:{},tab:"resumen",lista:leer(),filtro:""};
function leer(){try{return JSON.parse(localStorage.getItem("skm_lista")||"null")||["BTC","ETH","^GSPC","AAPL","NVDA","COP=X","GC=F","EC"]}catch(e){return["BTC","ETH","^GSPC","AAPL"]}}
function guardar(){try{localStorage.setItem("skm_lista",JSON.stringify(S.lista))}catch(e){}}
function aviso(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
const num=(x,dec)=>Number(x).toLocaleString("es-CO",{minimumFractionDigits:dec,maximumFractionDigits:dec});
function fmt(o,x=o.precio){const d=x>=1000?2:x>=1?2:x>=.01?4:6;const t=num(x,d);return o.unidad==="USD"?"US$ "+t:o.unidad==="COP"?"$ "+t:o.unidad==="USc"?t+" ¢":t}
const pct=c=>(c>=0?"▲ ":"▼ ")+num(Math.abs(c),2)+"%";
const abierto=o=>o.grupo==="cripto"||(o.hora&&(Date.now()-new Date(o.hora))<25*60000);
function linea(s,up,w=200,h=60,area=true){if(!s||s.length<2)return"";const mn=Math.min(...s),mx=Math.max(...s),r=mx-mn||1;
 const pts=s.map((v,i)=>[(i/(s.length-1))*w,h-3-((v-mn)/r)*(h-6)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 const col=up?"#0eb24c":"#e0362c",id="g"+Math.random().toString(36).slice(2,8);
 return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${area?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${id})"/>`:""}<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`}
function logo(o){const bg=COLOR[o.grupo]||"#374151",pt=`<span class="pt" style="background:${abierto(o)?"#13c636":"#e0362c"}"></span>`;
 if(o.icono)return`<span class="logo"><img src="${esc(o.icono)}" alt="" loading="lazy">${pt}</span>`;
 if(o.grupo==="acciones"||["EC","CIB","AVAL"].includes(o.simbolo))return`<span class="logo" style="background:${bg}"><img src="https://financialmodelingprep.com/image-stock/${encodeURIComponent(o.simbolo)}.png" alt="" loading="lazy" onerror="this.remove()"><span style="position:absolute">${esc(o.codigo.slice(0,4))}</span>${pt}</span>`.replace('<img','<img style="position:relative;z-index:1"');
 return`<span class="logo" style="background:${bg}">${esc((o.codigo||o.simbolo).replace(/^USD/,"").slice(0,4))}${pt}</span>`}
function todos(){return S.d?[...S.d.colombia,...S.d.indices,...S.d.acciones,...S.d.divisas,...S.d.materias,...S.d.cripto]:[]}
const buscarO=s=>todos().find(o=>o.simbolo===s);
function preparar(j){for(const g of["colombia","indices","acciones","divisas","materias","cripto"])(j[g]||[]).forEach(o=>{o.grupo=g;const v=S.vivo[o.simbolo];if(v&&v.precio){o.precio=v.precio;o.cambio=v.cambio}});S.d=j}

// ---------- vistas ----------
function fila(o){const up=o.cambio>=0,on=S.lista.includes(o.simbolo);return`<div class="fila" data-s="${esc(o.simbolo)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(o.codigo||o.simbolo)}</b><small>${esc(o.nombre)}</small></div></div><div class="gr">${linea(o.serie,up,140,36,false)}</div><div class="pr"><b>${fmt(o)}</b><small class="${up?"sube":"baja"}">${pct(o.cambio)}</small></div><button class="estrella ${on?"on":""}" data-e="${esc(o.simbolo)}" aria-label="Seguir">${on?"★":"☆"}</button></div>`}
function tabla(a,titulo,sub){return`${titulo?`<h2>${titulo}</h2>`:""}${sub?`<p class="sub">${sub}</p>`:""}<div class="cab-lista"><span>Activo</span><span>Gráfico</span><span>Precio · cambio</span><span></span></div><div class="lista">${a.map(fila).join("")}</div>`}
function tarjetaInd(o){const up=o.cambio>=0;return`<div class="ind" data-s="${esc(o.simbolo)}"><div class="t">${esc(o.codigo||o.simbolo)} ${PAIS[o.simbolo]?`<span class="pais">${PAIS[o.simbolo]}</span>`:""}${o.grupo==="cripto"?'<span class="vivo" style="margin-left:auto"><i></i>vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:auto">${abierto(o)?"Abierto":"Cerrado"}</span>`}</div><div class="gr">${linea(o.serie,up,240,70)}</div><div class="p">${fmt(o)}</div><div class="c ${up?"sube":"baja"}">${pct(o.cambio)}</div></div>`}
function movimientos(){const a=[...S.d.acciones,...S.d.cripto,...S.d.colombia.filter(o=>o.unidad==="USD")].filter(o=>Number.isFinite(o.cambio));const s=[...a].sort((x,y)=>y.cambio-x.cambio);
 const chip=o=>`<button class="chip" data-s="${esc(o.simbolo)}">${esc(o.codigo)} <span class="${o.cambio>=0?"sube":"baja"}">${pct(o.cambio)}</span></button>`;
 return`<h2>Mayores movimientos</h2><p class="sub">Acciones y criptomonedas que más suben y más bajan hoy.</p><div class="chips">${s.slice(0,5).map(chip).join("")}</div><div class="chips" style="margin-top:10px">${s.slice(-5).reverse().map(chip).join("")}</div>`}
function productos(){return`<h2>Productos SkyNet Genesis</h2><p class="sub">Los servicios propios del ecosistema SkyNet Genesis.</p><div class="productos">
 <a class="prod" href="https://sgusd.skynetgenesis.com/moneda/" target="_blank" rel="noopener"><div class="cab2"><img src="logo-skc.png" alt=""><div><b>SkyNet Coin (SKC)</b><br><small style="color:var(--ts)">Moneda digital en la red Polygon</small></div></div><p>Emisión fija de 50 millones, código público y verificado. Precio en vivo y billetera propia.</p><span style="color:var(--verde);font-weight:700">Ver SkyNet Coin →</span></a>
 <a class="prod" href="https://sgusd.skynetgenesis.com" target="_blank" rel="noopener"><div class="cab2"><img src="logo-sgusd.png" alt=""><div><b>Dólar SkyNet (SGUSD)</b><br><small style="color:var(--ts)">Billetera en dólares digitales</small></div></div><p>Envíe y reciba dólares digitales al instante, respaldados 1 a 1 y con bitácora sellada en Polygon.</p><span style="color:var(--verde);font-weight:700">Abrir la billetera →</span></a>
 </div>`}
function pintar(){if(!S.d)return;const v=$("#vista"),t=S.tab,q=S.filtro.trim().toLowerCase();let h="";
 if(q){const r=todos().filter(o=>(o.nombre+" "+o.codigo+" "+o.simbolo).toLowerCase().includes(q));h=tabla(r,`Resultados para «${esc(S.filtro)}»`,r.length?"":"No encontramos activos con ese nombre.")}
 else if(t==="resumen"){const ind=[S.d.indices[0],S.d.indices[1],S.d.indices[2],buscarO("BTC"),buscarO("ETH"),buscarO("COP=X"),buscarO("GC=F"),buscarO("BZ=F")].filter(Boolean);
  const mi=S.lista.map(buscarO).filter(Boolean);
  h=`${productos()}<h2>Mercados hoy</h2><p class="sub">Índices, dólar, materias primas y criptomonedas. Toque cualquiera para ver su gráfica.</p><div class="carrusel">${ind.map(tarjetaInd).join("")}</div>${movimientos()}<div class="grid2"><div>${tabla(mi.slice(0,8),"Mi lista de seguimiento",'Toque la estrella <b style="color:#f5b400">★</b> en cualquier activo para seguirlo.')}</div><div>${tabla(S.d.cripto.slice(0,8),'Criptomonedas <span class="vivo"><i></i>En vivo</span>',"Precio segundo a segundo.")}</div></div>`}
 else if(t==="lista"){const mi=S.lista.map(buscarO).filter(Boolean);h=mi.length?tabla(mi,"Mi lista de seguimiento","Se guarda en este navegador."):`<h2>Mi lista de seguimiento</h2><div class="vacia">Aún no sigue ningún activo. Toque la estrella ☆ junto a cualquier acción, índice o cripto.</div>`}
 else if(t==="skynet")h=productos();
 else if(t==="practica")h=practica();
 else{const tit={acciones:"Acciones",cripto:'Criptomonedas <span class="vivo"><i></i>En vivo</span>',indices:"Índices bursátiles",divisas:"Divisas",materias:"Materias primas",colombia:"Colombia"}[t];
  const sub={acciones:"Las empresas más negociadas del mundo. Gráfico de los últimos 5 días.",cripto:"Precio segundo a segundo; gráfico de 7 días.",indices:"Las principales bolsas del mundo. Gráfico de los últimos 5 días.",divisas:"Tasas de cambio frente al dólar.",materias:"Oro, petróleo, café y más.",colombia:"Dólar, COLCAP y acciones colombianas que cotizan en Nueva York."}[t];
  h=(t==="indices"?`<div class="carrusel" style="margin-top:24px">${S.d.indices.map(tarjetaInd).join("")}</div>`:"")+tabla(S.d[t]||[],tit,sub)}
 v.innerHTML=h;cinta()}
function cinta(){const a=[...S.d.indices.slice(0,3),buscarO("COP=X"),...S.d.cripto.slice(0,4),buscarO("GC=F"),buscarO("BZ=F"),...S.d.acciones.slice(0,5)].filter(Boolean);
 const it=a.map(o=>`<span data-c="${esc(o.simbolo)}">${esc(o.codigo)}<b>${fmt(o)}</b><em class="${o.cambio>=0?"sube":"baja"}" style="font-style:normal">${pct(o.cambio)}</em></span>`).join("");$("#cinta>div").innerHTML=it+it}

// ---------- cuenta de práctica (dinero virtual) ----------
const INI=100000;
function pLeer(){try{const p=JSON.parse(localStorage.getItem("skm_practica")||"null");if(p&&Array.isArray(p.pos))return p}catch(e){}return{efectivo:INI,pos:[],hist:[],desde:Date.now()}}
let P=pLeer();
function pGuardar(){try{localStorage.setItem("skm_practica",JSON.stringify(P))}catch(e){}}
const usd=x=>(x<0?"−":"")+"US$ "+num(Math.abs(x),2);
function pVal(q){const o=buscarO(q.s);const p=o&&o.precio?o.precio:q.p0;const v=q.monto*(p/q.p0);return{o,p,v,g:v-q.monto,gp:(p/q.p0-1)*100}}
function pTotales(){let inv=0,val=0;P.pos.forEach(q=>{const r=pVal(q);inv+=q.monto;val+=r.v});const tot=P.efectivo+val;return{inv,val,tot,g:tot-INI,gp:(tot/INI-1)*100,abierta:val-inv}}
function practica(){const T=pTotales(),up=T.g>=0;
 const pos=P.pos.map(q=>{const r=pVal(q),o=r.o||{simbolo:q.s,codigo:q.s,nombre:q.s,grupo:""},s=r.g>=0;
  return`<div class="pfila" data-s="${esc(q.s)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(o.codigo||q.s)}</b><small>${esc(o.nombre||"")}</small></div></div><div class="n"><small>Invertido</small>${usd(q.monto)}</div><div class="n"><small>Compra → ahora</small>${fmt(o,q.p0)} → ${fmt(o,r.p)}</div><div class="n"><small>Valor</small><b>${usd(r.v)}</b><span class="${s?"sube":"baja"}">${s?"+":""}${usd(r.g)} (${s?"+":""}${num(r.gp,2)}%)</span></div><button class="btn sec pcerrar" data-cerrar="${esc(q.id)}">Cerrar</button></div>`}).join("");
 const hist=P.hist.slice(-12).reverse().map(x=>{const o=buscarO(x.s)||{codigo:x.s},s=(x.g||0)>=0;return`<div class="hfila"><span>${new Date(x.t).toLocaleString("es-CO",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</span><b>${x.tipo==="compra"?"Compra":"Venta"} ${esc(o.codigo||x.s)}</b><span>${usd(x.monto)}</span><span class="${x.tipo==="venta"?(s?"sube":"baja"):""}">${x.tipo==="venta"?(s?"+":"")+usd(x.g):"—"}</span></div>`}).join("");
 return`<div class="pcab"><div><span class="pchip">Dinero virtual · sin riesgo</span><h2 style="margin-top:10px">Cuenta de práctica</h2><p class="sub">Aprenda a invertir con US$ 100.000 virtuales y precios reales del mercado. Nada de esto es dinero real.</p></div><button class="btn sec" id="preiniciar">Reiniciar</button></div>
 <div class="presumen"><div class="ptotal"><small>Valor de la cuenta</small><b>${usd(T.tot)}</b><span class="${up?"sube":"baja"}">${up?"▲":"▼"} ${up?"+":""}${usd(T.g)} (${up?"+":""}${num(T.gp,2)}%)</span></div><div><small>Disponible</small><b>${usd(P.efectivo)}</b></div><div><small>Invertido</small><b>${usd(T.inv)}</b></div><div><small>Ganancia abierta</small><b class="${T.abierta>=0?"sube":"baja"}">${T.abierta>=0?"+":""}${usd(T.abierta)}</b></div></div>
 <h2>Mi portafolio</h2>${pos?`<div class="lista">${pos}</div>`:`<div class="vacia">Aún no tiene inversiones. Abra cualquier acción, índice, materia prima o cripto y toque <b>Invertir</b>.</div>`}
 <div style="margin:22px 0 0"><button class="btn" data-irt="acciones">Buscar en qué invertir</button></div>
 ${hist?`<h2>Historial</h2><div class="lista">${hist}</div>`:""}
 <p class="aviso-leg" style="margin-top:22px">Simulador educativo. Los resultados con dinero virtual no garantizan resultados reales. No es asesoría ni oferta de inversión.</p>`}
function pForm(o){return`<div class="pform" id="pform"><b>Invertir con dinero de práctica</b><small>Disponible: ${usd(P.efectivo)}${abierto(o)?"":" · Mercado cerrado: se usa el último precio"}</small>
 <div class="prapidos">${[100,1000,5000,10000].map(v=>`<button data-monto="${v}">US$ ${num(v,0)}</button>`).join("")}</div>
 <div class="pfila2"><span>US$</span><input id="pmonto" type="number" min="10" step="10" inputmode="decimal" placeholder="Cantidad"><button class="btn" id="pcomprar">Comprar</button></div></div>`}
function pComprar(){const o=buscarO(detS),m=Math.round(parseFloat(($("#pmonto")||{}).value)*100)/100;if(!o||!o.precio)return aviso("Precio no disponible");
 if(!(m>=10))return aviso("El mínimo es US$ 10");if(m>P.efectivo+1e-9)return aviso("No tiene suficiente dinero de práctica");
 P.efectivo=Math.round((P.efectivo-m)*100)/100;P.pos.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),s:o.simbolo,monto:m,p0:o.precio,t:Date.now()});P.hist.push({tipo:"compra",s:o.simbolo,monto:m,p:o.precio,t:Date.now()});pGuardar();
 aviso(`Compró ${usd(m)} de ${o.codigo} (práctica)`);cerrar();S.tab="practica";$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==="practica"));history.replaceState(null,"","#practica");pintar()}
function pCerrar(id){const i=P.pos.findIndex(q=>q.id===id);if(i<0)return;const q=P.pos[i],r=pVal(q);P.efectivo=Math.round((P.efectivo+r.v)*100)/100;P.pos.splice(i,1);P.hist.push({tipo:"venta",s:q.s,monto:Math.round(r.v*100)/100,p:r.p,g:Math.round(r.g*100)/100,t:Date.now()});pGuardar();aviso(`Posición cerrada: ${r.g>=0?"+":""}${usd(r.g)}`);pintar()}
setInterval(()=>{if(S.tab==="practica"&&!S.filtro&&!$("#velo").classList.contains("on"))pintar()},3000);

// ---------- detalle con gráfica grande ----------
let detS=null,detR="1mo";
function abrir(sim){const o=buscarO(sim);if(!o)return;detS=sim;detR=o.grupo==="cripto"?"1d":"1mo";const on=S.lista.includes(sim);
 $("#det").innerHTML=`<div class="top">${logo(o)}<div><b style="font-size:18px">${esc(o.codigo)}</b><br><small style="color:var(--ts)">${esc(o.nombre)}</small></div><button class="x" id="cerrar" aria-label="Cerrar">✕</button></div>
 <div class="precio" id="dp">${fmt(o)}</div><div id="dc" class="${o.cambio>=0?"sube":"baja"}" style="font-weight:700">${pct(o.cambio)} ${o.grupo==="cripto"?'<span class="vivo" style="margin-left:8px"><i></i>En vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:8px">${abierto(o)?"Mercado abierto":"Mercado cerrado"}</span>`}</div>
 <div class="rangos" id="rangos">${[["1d","1D"],["5d","1S"],["1mo","1M"],["6mo","6M"],["1y","1A"],["5y","5A"]].map(r=>`<button data-r="${r[0]}" class="${r[0]===detR?"on":""}">${r[1]}</button>`).join("")}</div>
 <div id="graf"><p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p></div>
 <div class="datos">${o.max52?`<div><small>${o.grupo==="cripto"?"Máximo histórico":"Máximo 52 semanas"}</small><b>${fmt(o,o.max52)}</b></div>`:""}${o.min52?`<div><small>Mínimo 52 semanas</small><b>${fmt(o,o.min52)}</b></div>`:""}${o.capitalizacion?`<div><small>Capitalización</small><b>US$ ${num(o.capitalizacion/1e9,1)} mil millones</b></div>`:""}<div><small>Tipo</small><b>${{acciones:"Acción",cripto:"Criptomoneda",indices:"Índice",divisas:"Divisa",materias:"Materia prima",colombia:"Colombia"}[o.grupo]}</b></div></div>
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
 if(e.target.id==="pinvertir"){const o=buscarO(detS);if(o){$("#pzona").innerHTML=pForm(o);setTimeout(()=>{const i=$("#pmonto");i&&i.focus()},50)}return}
 const mr=e.target.closest("[data-monto]");if(mr){$("#pmonto").value=mr.dataset.monto;return}
 if(e.target.id==="pcomprar")return pComprar();
 const pc=e.target.closest("[data-cerrar]");if(pc){e.stopPropagation();return pCerrar(pc.dataset.cerrar)}
 if(e.target.id==="preiniciar"){const b=e.target;if(!b.dataset.ok){b.dataset.ok="1";b.textContent="¿Seguro? Toque otra vez";b.classList.remove("sec");setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent="Reiniciar";b.classList.add("sec")}},4000);return}P={efectivo:INI,pos:[],hist:[],desde:Date.now()};pGuardar();aviso("Cuenta de práctica reiniciada");pintar();return}
 const ir=e.target.closest("[data-irt]");if(ir){const b=$(`#tabs [data-t="${ir.dataset.irt}"]`);b&&b.click();return}

 const r=e.target.closest("#rangos button");if(r){detR=r.dataset.r;$$("#rangos button").forEach(b=>b.classList.toggle("on",b===r));$("#graf").innerHTML='<p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p>';cargarGraf();return}
 if(e.target.id==="seguir"){const s=detS,i=S.lista.indexOf(s);if(i>=0)S.lista.splice(i,1);else S.lista.push(s);guardar();const on=S.lista.includes(s);e.target.textContent=on?"★ En mi lista":"☆ Agregar a mi lista";e.target.classList.toggle("sec",on);pintar();return}
 const f=e.target.closest("[data-s]");if(f&&!e.target.closest("#det"))abrir(f.dataset.s)});
document.addEventListener("keydown",e=>{if(e.key==="Escape")cerrar()});
$("#q").addEventListener("input",e=>{S.filtro=e.target.value;pintar()});
const h=location.hash.slice(1);if(h&&$(`#tabs [data-t="${h}"]`)){S.tab=h;$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===h))}
cargar(true).then(conectar);setInterval(()=>cargar(false),60000);
})();
