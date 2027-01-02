// SkyNet Mercados · plataforma informativa de mercados (SkyNet Genesis)
(function(){
const API="https://sgusd.apps.skynetgenesis.com/api/mercados";
const WS_CR={BTC:"btcusdt",ETH:"ethusdt",SOL:"solusdt",XRP:"xrpusdt",BNB:"bnbusdt",ADA:"adausdt",DOGE:"dogeusdt",POL:"polusdt",AVAX:"avaxusdt",LINK:"linkusdt",DOT:"dotusdt",TRX:"trxusdt",LTC:"ltcusdt",SHIB:"shibusdt",TON:"tonusdt",XLM:"xlmusdt",BCH:"bchusdt",NEAR:"nearusdt",SUI:"suiusdt"};
const WS_INV=Object.fromEntries(Object.entries(WS_CR).map(([k,v])=>[v,k]));
const KL="https://data-api.binance.vision/api/v3/klines?symbol=";
const SKC_API="https://sgusd.apps.skynetgenesis.com/api/transparencia";
const PAIS={"^GSPC":"EE. UU.","^NDX":"EE. UU.","^DJI":"EE. UU.","^GDAXI":"ALEMANIA","^FTSE":"R. UNIDO","^N225":"JAPÓN","^BVSP":"BRASIL","ICOLCAP.CL":"COLOMBIA"};
const COLOR={futuros:"#3f5e3b",etf:"#2c4a32",materias:"#55704f",divisas:"#1d3a27",indices:"#16301f",colombia:"#4a6a44"};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const S={d:null,grupo:{},vivo:{},tab:"resumen",lista:leer(),filtro:""};
function leer(){try{return JSON.parse(localStorage.getItem("skm_lista")||"null")||["BTC","ETH","^GSPC","AAPL","NVDA","COP=X","GC=F","EC"]}catch(e){return["BTC","ETH","^GSPC","AAPL"]}}
function guardar(){try{localStorage.setItem("skm_lista",JSON.stringify(S.lista))}catch(e){}}
function aviso(t){const d=document.createElement("div");d.className="toast";d.setAttribute("role","status");d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
const num=(x,dec)=>Number(x).toLocaleString("es-CO",{minimumFractionDigits:dec,maximumFractionDigits:dec});
function fmt(o,x=o.precio){const d=x>=1000?2:x>=1?2:x>=.01?4:6;const t=num(x,d);return o.unidad==="USD"?"US$ "+t:o.unidad==="COP"?"$ "+t:o.unidad==="USc"?t+" ¢":t}
const pct=c=>(c>=0?"▲ ":"▼ ")+num(Math.abs(c),2)+"%";
const abierto=o=>o.grupo==="cripto"||o.grupo==="skynet"||(o.hora&&(Date.now()-new Date(o.hora))<25*60000);
function linea(s,up,w=200,h=60,area=true){if(!s||s.length<2)return"";const mn=Math.min(...s),mx=Math.max(...s),r=mx-mn||1;
 const pts=s.map((v,i)=>[(i/(s.length-1))*w,h-3-((v-mn)/r)*(h-6)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
 const col=up?"#0a8f3a":"#c62828",id="g"+Math.random().toString(36).slice(2,8);
 return`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${area?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${w},${h}L0,${h}Z" fill="url(#${id})"/>`:""}<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg>`}
function logo(o){const bg=COLOR[o.grupo]||"#2c4a32",pt=`<span class="pt" style="background:${abierto(o)?"#13c636":"#e0362c"}"></span>`;
 if(o.simbolo==="SKC")return`<span class="logo"><img src="logo-skc.png?v=2" alt="">${pt}</span>`;
 if(o.icono)return`<span class="logo"><img src="${esc(o.icono)}" alt="" loading="lazy">${pt}</span>`;
 if(o.grupo==="acciones"||o.grupo==="etf"||["EC","CIB","AVAL"].includes(o.simbolo))return`<span class="logo" style="background:${bg}"><img src="https://financialmodelingprep.com/image-stock/${encodeURIComponent(o.simbolo)}.png" alt="" loading="lazy" onerror="this.remove()"><span style="position:absolute">${esc(o.codigo.slice(0,4))}</span>${pt}</span>`.replace('<img','<img style="position:relative;z-index:1"');
 return`<span class="logo" style="background:${bg}">${esc(String(o.codigo||o.simbolo||"").replace(/^USD/,"").slice(0,3))}${pt}</span>`}
function todos(){return S.d?[...(S.d.skynet||[]),...S.d.colombia,...S.d.indices,...S.d.acciones,...(S.d.etf||[]),...(S.d.futuros||[]),...S.d.divisas,...S.d.materias,...S.d.cripto]:[]}
const buscarO=s=>S.idx?S.idx.get(s):todos().find(o=>o.simbolo===s);
const VER=`<svg class="ver" viewBox="0 0 24 24" width="16" height="16" role="img" aria-label="Moneda oficial de SkyNet Genesis"><title>Moneda oficial de SkyNet Genesis</title><path fill="#1877f2" d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z"/><path d="M7.5 12.3l3 3 6-6.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const marca=o=>o&&(o.simbolo==="SKC"||o.simbolo==="SGUSD")?VER:"";
const norm=s=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
const ALIAS={oil:"petroleo",gold:"oro",silver:"plata",dollar:"dolar",sp500:"s&p 500",nasdaq:"nasdaq",bitcoin:"bitcoin"};
function preparar(j){for(const g of["skynet","colombia","indices","acciones","etf","futuros","divisas","materias","cripto"])(j[g]||[]).forEach(o=>{o.grupo=g;const v=S.vivo[o.simbolo];if(v&&v.precio){o.precio=v.precio;o.cambio=v.cambio}});S.d=j;S.idx=new Map();todos().forEach(o=>{if(!S.idx.has(o.simbolo))S.idx.set(o.simbolo,o)})}

// ---------- vistas ----------
function fila(o){const up=o.cambio>=0,on=S.lista.includes(o.simbolo);return`<div class="fila" tabindex="0" role="button" aria-label="Ver ${esc(o.nombre)}" data-s="${esc(o.simbolo)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(o.codigo||o.simbolo)}${marca(o)}</b><small>${esc(o.nombre)}</small></div></div><div class="gr">${linea(o.serie,up,140,36,false)}</div><div class="pr"><b>${fmt(o)}</b><small class="${up?"sube":"baja"}">${pct(o.cambio)}</small></div><button class="estrella ${on?"on":""}" data-e="${esc(o.simbolo)}" aria-label="Seguir">${on?"★":"☆"}</button></div>`}
function tabla(a,titulo,sub){return`${titulo?`<h2>${titulo}</h2>`:""}${sub?`<p class="sub">${sub}</p>`:""}<div class="cab-lista"><span>Activo</span><span>Gráfico</span><span>Precio · cambio</span><span></span></div><div class="lista">${a.map(fila).join("")}</div>`}
function tarjetaInd(o){const up=o.cambio>=0;return`<div class="ind" tabindex="0" role="button" aria-label="Ver ${esc(o.nombre)}" data-s="${esc(o.simbolo)}"><div class="t">${esc(o.codigo||o.simbolo)}${marca(o)} ${PAIS[o.simbolo]?`<span class="pais">${PAIS[o.simbolo]}</span>`:""}${o.grupo==="cripto"||o.grupo==="skynet"?'<span class="vivo" style="margin-left:auto"><i></i>vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:auto">${abierto(o)?"Abierto":"Cerrado"}</span>`}</div><div class="gr">${linea(o.serie,up,240,70)}</div><div class="p">${fmt(o)}</div><div class="c ${up?"sube":"baja"}">${pct(o.cambio)}</div></div>`}
function movimientos(){const a=[...S.d.acciones,...S.d.cripto,...S.d.colombia.filter(o=>o.unidad==="USD")].filter(o=>Number.isFinite(o.cambio));const s=[...a].sort((x,y)=>y.cambio-x.cambio);
 const chip=o=>`<button class="chip" data-s="${esc(o.simbolo)}">${esc(o.codigo)} <span class="${o.cambio>=0?"sube":"baja"}">${pct(o.cambio)}</span></button>`;
 return`<h2>Mayores movimientos</h2><p class="sub">Acciones y criptomonedas que más suben y más bajan hoy.</p><div class="chips">${s.slice(0,5).map(chip).join("")}</div><div class="chips" style="margin-top:10px">${s.slice(-5).reverse().map(chip).join("")}</div>`}
function monedasSky(){const k=buscarO("SKC");return`<h2>Portafolio</h2><p class="sub">SkyNet Coin, la moneda del ecosistema SkyNet Genesis, y el dólar digital SGUSD.</p><div class="carrusel">${k?tarjetaInd(k):""}<a class="ind sgind" href="https://sgusd.skynetgenesis.com" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="t">SGUSD${VER} <span class="estado ab" style="margin-left:auto">Estable</span></div><div class="p" style="margin-top:34px">US$ 1,00</div><div class="c" style="color:var(--ts)">Dólar digital de SkyNet Genesis · Abrir billetera →</div></a></div>`}
function productos(){return`<h2>Productos SkyNet Genesis</h2><p class="sub">Los servicios propios del ecosistema SkyNet Genesis.</p><div class="productos">
 <a class="prod" href="https://skc.skynetgenesis.com/" target="_blank" rel="noopener"><div class="cab2"><img src="logo-skc.png?v=2" alt=""><div><b>SkyNet Coin (SKC)</b><br><small style="color:var(--ts)">Moneda digital en la red Polygon</small></div></div><p>Emisión fija de 50 millones, código público y verificado. Precio en vivo y billetera propia.</p><span style="color:var(--verde);font-weight:700">Ver SkyNet Coin →</span></a>
 <a class="prod" href="https://sgusd.skynetgenesis.com" target="_blank" rel="noopener"><div class="cab2"><img src="logo-sgusd.png" alt=""><div><b>Dólar SkyNet (SGUSD)</b><br><small style="color:var(--ts)">Billetera en dólares digitales</small></div></div><p>Envíe y reciba dólares digitales al instante, con bitácora sellada en Polygon.</p><span style="color:var(--verde);font-weight:700">Abrir la billetera →</span></a>
 </div>`}
function pintar(){const v=$("#vista"),t=S.tab,q=S.filtro.trim().toLowerCase();let h="";
 if(!S.d){if(t==="practica"||t==="real"){v.innerHTML=t==="real"?real():practica()}return}
 if(q){const nq=norm(ALIAS[norm(q)]||q),vis=new Set(),r=todos().filter(o=>!vis.has(o.simbolo)&&norm(o.nombre+" "+o.codigo+" "+o.simbolo).includes(nq)&&vis.add(o.simbolo));h=r.length?tabla(r,`Resultados para «${esc(S.filtro)}»`,""):`<h2>Resultados para «${esc(S.filtro)}»</h2><div class="vacia">No encontramos activos con ese nombre.</div>`}
 else if(t==="resumen"){const ind=[S.d.indices[0],S.d.indices[1],S.d.indices[2],buscarO("BTC"),buscarO("ETH"),buscarO("COP=X"),buscarO("GC=F"),buscarO("BZ=F")].filter(Boolean);
  const mi=[buscarO("SKC"),...S.lista.filter(s=>s!=="SKC").map(buscarO)].filter(Boolean);
  h=`${monedasSky()}${productos()}<h2>Mercados hoy</h2><p class="sub">Índices, dólar, materias primas y criptomonedas. Toque cualquiera para ver su gráfica.</p><div class="carrusel">${ind.map(tarjetaInd).join("")}</div>${movimientos()}<div class="grid2"><div>${tabla(mi.slice(0,8),"Mi lista de seguimiento",'Toque la estrella <b style="color:#f5b400">★</b> en cualquier activo para seguirlo.')}</div><div>${tabla(S.d.cripto.slice(0,8),'Criptomonedas <span class="vivo"><i></i>En vivo</span>',"Precio segundo a segundo.")}</div></div>`}
 else if(t==="lista"){const mi=[buscarO("SKC"),...S.lista.filter(s=>s!=="SKC").map(buscarO)].filter(Boolean);h=mi.length?tabla(mi,"Mi lista de seguimiento","Se guarda en este navegador."):`<h2>Mi lista de seguimiento</h2><div class="vacia">Aún no sigue ningún activo. Toque la estrella ☆ junto a cualquier acción, índice o cripto.</div>`}
 else if(t==="skynet")h=monedasSky()+productos();
 else if(t==="practica")h=practica();
 else if(t==="real")h=real();
 else{const tit={etf:"Fondos cotizados (ETF)",futuros:"Futuros",acciones:"Acciones",cripto:'Criptomonedas <span class="vivo"><i></i>En vivo</span>',indices:"Índices bursátiles",divisas:"Divisas",materias:"Materias primas",colombia:"Colombia"}[t];
  const sub={etf:"Fondos que replican índices, sectores, oro, petróleo o bonos. Gráfico de los últimos 5 días.",futuros:"Contratos de futuros de índices, petróleo, gasolina, metales, bonos y divisas.",acciones:"Las empresas más negociadas del mundo. Gráfico de los últimos 5 días.",cripto:"Precio segundo a segundo; gráfico de 7 días.",indices:"Las principales bolsas del mundo. Gráfico de los últimos 5 días.",divisas:"Tasas de cambio frente al dólar.",materias:"Oro, petróleo, café y más.",colombia:"Dólar, COLCAP y acciones colombianas que cotizan en Nueva York."}[t];
  h=(t==="indices"?`<div class="carrusel" style="margin-top:24px">${S.d.indices.map(tarjetaInd).join("")}</div>`:"")+tabla(t==="divisas"?[buscarO("COP=X"),...(S.d.divisas||[])].filter(Boolean):t==="cripto"?[buscarO("SKC"),...S.d.cripto].filter(Boolean):(S.d[t]||[]),tit,sub)}
 v.innerHTML=h;cinta()}
function cinta(){const a=[...S.d.indices.slice(0,3),buscarO("COP=X"),...S.d.cripto.slice(0,4),buscarO("GC=F"),buscarO("BZ=F"),...S.d.acciones.slice(0,5)].filter(Boolean);
 const it=a.map(o=>`<span data-c="${esc(o.simbolo)}">${esc(o.codigo)}<b>${fmt(o)}</b><em class="${o.cambio>=0?"sube":"baja"}" style="font-style:normal">${pct(o.cambio)}</em></span>`).join("");$("#cinta>div").innerHTML=it+it}

// ---------- cuentas: REAL (billetera SGUSD) y PRÁCTICA (saldo virtual) ----------
const BASE="https://sgusd.apps.skynetgenesis.com/api",BANCO="https://sgusd.skynetgenesis.com";
const GOOGLE_ID="714918696893-drkuiij392taf7i4rb4nfgetabuve335.apps.googleusercontent.com"; // ID público del cliente OAuth
let E={para:"",monto:"",pin:"",nota:"",listo:"",llave:""};
try{localStorage.removeItem("skm_sesion")}catch(e){}
let SES=(()=>{try{const s=JSON.parse(sessionStorage.getItem("skm_sesion")||"null");return s&&s.token&&s.exp>Date.now()?s:null}catch(e){return null}})();
let P=null,pCargando=false,pError="",R=null,rCargando=false,rError="";
const sg=x=>(x<0?"-":"")+num(Math.abs(x),2)+" SGUSD";
const signo=x=>x>0?"+":x<0?"-":"";
const clase=x=>x>0?"sube":x<0?"baja":"neutro";
const leerMonto=v=>{v=String(v||"").trim().replace(/\s/g,"");if(/,\d{1,2}$/.test(v))v=v.replace(/\./g,"").replace(",",".");else v=v.replace(/[.,](?=\d{3}(\D|$))/g,"");const n=Number(v);return Number.isFinite(n)?Math.round(n*100)/100:NaN};
const copRef=()=>{const c=buscarO("COP=X");return c&&c.precio};
const enCop=x=>{const c=copRef();return c?"≈ $ "+num(x*c,0)+" COP":""};
function sesGuardar(s){SES=s;try{s?sessionStorage.setItem("skm_sesion",JSON.stringify(s)):sessionStorage.removeItem("skm_sesion")}catch(e){}if(!s){P=null;R=null;E={para:"",monto:"",pin:"",nota:"",listo:"",llave:""}}pintarCuenta()}
async function api(ruta,cuerpo,extra){if(SES&&SES.exp<=Date.now()){sesGuardar(null);throw new Error("Su sesión terminó. Ingrese de nuevo.")}
 let r;try{r=await fetch(BASE+ruta,{method:cuerpo?"POST":"GET",headers:Object.assign({"content-type":"application/json"},SES?{authorization:"Bearer "+SES.token}:{},extra||{}),body:cuerpo?JSON.stringify(cuerpo):undefined})}catch(e){throw new Error("Sin conexión. Revise su internet e intente de nuevo.")}
 let j={};try{j=await r.json()}catch(e){}if(r.status===401&&SES&&!ruta.startsWith("/login")){sesGuardar(null);throw new Error("Su sesión terminó. Ingrese de nuevo.")}if(!r.ok)throw new Error(j.error||"No se pudo completar. Intente de nuevo.");return j}
function pintarCuenta(){const b=$("#bCuenta");if(!b)return;b.textContent=SES?(SES.nombre||"Mi cuenta").split(" ")[0]:"Ingresar";b.classList.toggle("sec",!!SES)}
async function pCargar(){if(!SES||pCargando)return;pCargando=true;try{P=await api("/practica");pError=""}catch(e){pError=e.message}finally{pCargando=false}if(S.tab==="practica")pintar()}
async function rCargar(){if(!SES||rCargando)return;rCargando=true;try{const [y,m]=await Promise.all([api("/yo"),api("/movimientos")]);R={u:y.usuario,mov:(m.movimientos||[]).slice(0,8)};rError=""}catch(e){rError=e.message}finally{rCargando=false}if(S.tab==="real")pintar()}
function ingresoBloque(titulo,texto){return`<div class="ingreso"><h3>${titulo}</h3><p>${texto}</p><div class="acc"><button class="btn" data-auth="entrar">Ingresar con mi cuenta SGUSD</button><button class="btn sec" data-auth="crear">Abrir una cuenta</button></div></div>`}
// ----- CUENTA REAL -----
function real(){const enc=`<section class="real"><div class="real-cab"><span class="real-et">Cuenta real</span><h2>Mi cuenta SGUSD</h2><p>Aquí ve su saldo y movimientos reales y puede enviar SGUSD con su PIN. Las recargas y los retiros se hacen en la billetera SGUSD.</p></div>`;
 if(!SES)return enc+ingresoBloque("Ingrese para ver su cuenta real","Use su cuenta SGUSD.")+`</section>${pieReal()}`;
 if(!R){if(rError){const m=rError;rError="";return enc+`<div class="ingreso"><p>${esc(m)}</p><div class="acc"><button class="btn" data-irt="real">Intentar de nuevo</button></div></div></section>`}rCargar();return enc+`<p class="real-carga">Consultando su cuenta…</p></section>`}
 const u=R.u,saldo=Number(u.saldo)||0,ret=Number(u.retenido)||0;
 const mov=R.mov.map(x=>{const m=Number(x.monto)||0,ent=x.entrada;return`<div class="rmov"><span>${new Date(x.fecha).toLocaleDateString("es-CO",{day:"2-digit",month:"2-digit",year:"numeric"})}</span><span>${esc({envio:"Envío",recarga:"Recarga",deposito:"Depósito",retiro:"Retiro",pago:"Pago",comision:"Comisión",cambio:"Cambio"}[x.tipo]||x.tipo)}${ent?(x.de?" · de "+esc(x.de):""):(x.para?" · a "+esc(x.para):"")}</span><span class="${ent?"rent":"rsal"}">${ent?"+":"-"}${num(m,2)} SGUSD</span></div>`}).join("");
 return enc+`<div class="real-saldo"><div><small>Saldo disponible</small><b>${num(saldo,2)} <i>SGUSD</i></b><em>${enCop(saldo)}${copRef()?" · referencia con la tasa del día":""}</em></div>
  <div><small>Titular</small><span>${esc(u.nombre)}</span><small style="margin-top:10px">Estado</small><span>${u.congelada?"Cuenta bloqueada":u.verificado?"Verificada":"Sin verificar"}${ret?" · Retenido "+num(ret,2):""}</span></div></div>
  <div class="real-acc"><a class="btn" href="${BANCO}" target="_blank" rel="noopener">Abrir mi billetera SGUSD</a><a class="btn sec" href="https://skc.skynetgenesis.com/" target="_blank" rel="noopener">SkyNet Coin (SKC)</a></div>
  <h3 class="real-sub">Enviar SGUSD</h3><div class="aviso-real">Está en su <b>cuenta real</b>: este envío mueve dinero de verdad y no se puede deshacer desde aquí.</div>
  <form id="renv" class="ctaf renv"><label>Para (correo, celular o código SG-)<input name="para" required maxlength="120" autocomplete="off" value="${esc(E.para)}"></label><label>Monto en SGUSD<input name="monto" required inputmode="decimal" autocomplete="off" value="${esc(E.monto)}"></label><label>Nota (opcional)<input name="nota" maxlength="60" autocomplete="off" value="${esc(E.nota)}"></label><label>PIN de 6 dígitos<input name="pin" type="password" required inputmode="numeric" maxlength="6" autocomplete="off" value="${esc(E.pin)}"></label><button class="btn" type="submit" id="renvB">${E.listo?"Confirmar envío real":"Revisar envío"}</button><p class="renv-res" id="renvR" role="status">${esc(E.listo)}</p></form>
  <h3 class="real-sub">Últimos movimientos</h3>${mov?`<div class="rlista">${mov}</div>`:`<p class="real-carga">Aún no hay movimientos.</p>`}
  <div class="real-acc"><button class="btn sec" id="psalir">Cerrar sesión</button></div></section>${pieReal()}`}
async function enviarReal(){if(!E.para.trim()||!E.monto.trim()||!/^\d{6}$/.test(E.pin))return aviso("Complete destinatario, monto y su PIN de 6 dígitos");
 const m=leerMonto(E.monto);if(!Number.isFinite(m)||m<=0)return aviso("Escriba una cantidad válida, por ejemplo 25");
 const b=$("#renvB"),z=$("#renvR");
 if(!E.listo){E.listo=`Va a enviar ${num(m,2)} SGUSD reales a ${E.para.trim()}, más 0,5 % de comisión (${num(m*.005,2)}). Revise y toque «Confirmar envío real».`;E.llave=Date.now().toString(36)+Math.random().toString(36).slice(2,10);b.textContent="Confirmar envío real";z.textContent=E.listo;return}
 if(b.disabled)return;b.disabled=true;b.textContent="Enviando…";
 try{const r=await api("/enviar",{para:E.para.trim(),monto:m.toFixed(2),nota:E.nota,pin:E.pin},{"idempotency-key":E.llave});E={para:"",monto:"",pin:"",nota:"",listo:"",llave:""};aviso("Envío real hecho: "+r.codigo);R=null;pintar()}
 catch(e){aviso(e.message);E.pin="";E.listo="";if(b.isConnected){b.disabled=false;b.textContent="Revisar envío";$("#renv").pin.value="";z.textContent=e.message}}}
function pieReal(){return`<p class="aviso-leg">SGUSD es un servicio de SkyNet Genesis S.A.S. SkyNet Genesis no es una entidad vigilada por la Superintendencia Financiera de Colombia. Consulte los términos y el informe de reservas en la billetera antes de usarla.</p>`}
// ----- CUENTA DE PRÁCTICA -----
const BANDA=`<div class="banda-prac"><b>Práctica</b> Saldo virtual · no es dinero real · no se puede enviar, retirar ni cambiar por SGUSD reales</div>`;
function primeros(todas){if(!S.d)return"";const l=[buscarO("SKC"),buscarO("COP=X"),buscarO("EURCOP=X"),...(S.d.divisas||[]).filter(o=>o.simbolo!=="EURCOP=X")].filter(Boolean);
 return`<h2>Nuestra moneda y divisas</h2><p class="sub">SkyNet Coin y las principales divisas del mundo. Abra cualquiera y elija <b>Comprar en práctica</b>.</p>${tabla(todas?l:l.slice(0,6),"","")}${todas?"":`<div style="margin-top:12px"><button class="btn sec" data-irt="divisas">Ver todas las divisas</button></div>`}`}
function tarjetaPrac(){const ef=P?P.efectivo:100000,val=P?P.valor:100000,inv=P?P.pos.reduce((s,q)=>s+(+q.monto||0),0):0,act=P?P.pos.reduce((s,q)=>s+(+q.valor||0),0):0,gab=act-inv,gtot=P?P.ganancia:0,pct=P?P.ganancia_pct:0,nom=SES?(SES.nombre||"").toUpperCase():"SU NOMBRE";
 return`<div class="ptar-zona"><div class="ptar"><div class="ptar-f1"><span class="ptar-et">Práctica</span><span class="ptar-m">SkyNet Mercados</span></div>
  <div class="ptar-chip"></div><small>Disponible para invertir</small><b>${num(ef,2)} <i>SGUSD de práctica</i></b>
  <div class="ptar-f2"><span>${esc(nom)}</span><span>•••• PRÁCTICA</span></div></div>
 <div class="ptab"><div><small>Saldo inicial</small><b>100.000,00</b></div><div><small>Invertido ahora</small><b>${num(inv,2)}</b></div><div><small>Valor de sus inversiones</small><b>${num(act,2)}</b><span class="${clase(gab)}">${signo(gab)}${num(Math.abs(gab),2)} abiertas</span></div><div><small>Ganancia total</small><b class="${clase(gtot)}">${signo(gtot)}${num(Math.abs(gtot),2)}</b><span class="${clase(gtot)}">${signo(gtot)}${num(Math.abs(pct),2)} %</span></div><div class="ptab-tot"><small>Valor total de la cuenta</small><b>${num(val,2)} SGUSD</b></div></div></div>
 <p class="nota">Cifras en SGUSD de práctica (saldo virtual). Valor total = disponible + valor actual de las inversiones.${P?"":" Ejemplo con el saldo inicial: ingrese para ver el suyo."}</p>`}
function practica(){const enc=`${BANDA}<div class="pcab"><div><h2 style="margin-top:22px">Cuenta de práctica</h2><p class="sub">Aprenda con 100.000 SGUSD de práctica y precios reales de mercado. Para los cálculos, 1 SGUSD de práctica equivale a 1 US$.</p></div>`;
 if(!SES)return enc+`</div>${tarjetaPrac()}${ingresoBloque("Ingrese para practicar","La cuenta de práctica usa la misma cuenta SGUSD. El saldo de práctica es virtual y está separado de su saldo real.")}${primeros(false)}`;
 if(!P){if(pError){const m=pError;pError="";return enc+`</div><div class="vacia" style="margin-top:20px">${esc(m)}<br><br><button class="btn" data-irt="practica">Intentar de nuevo</button></div>`}pCargar();return enc+`</div><p class="sub" style="padding:30px 0">Cargando su cuenta de práctica…</p>`}

 const pos=P.pos.map(q=>{const o=buscarO(q.s)||{simbolo:q.s,codigo:q.codigo,nombre:q.nombre,grupo:q.grupo,unidad:q.unidad},cant=q.p0?q.monto/q.p0:0;
  return`<div class="pfila" data-s="${esc(q.s)}"><div class="act">${logo(o)}<div style="min-width:0"><b>${esc(q.codigo)}${marca(o)}</b><small>${esc(q.nombre)}</small></div></div><div class="n"><small>Costo</small>${sg(q.monto)}</div><div class="n"><small>Cantidad · compra → actual</small>${num(cant,cant>=100?2:6)} · ${fmt(o,q.p0)} → ${fmt(o,q.p)}</div><div class="n"><small>Valor actual</small><b>${sg(q.valor)}</b><span class="${clase(q.g)}">${signo(q.g)}${sg(Math.abs(q.g))} (${signo(q.g)}${num(Math.abs(q.gp),2)}%)</span></div><button class="btn sec pcerrar" data-cerrar="${esc(q.id)}" data-v="${q.valor}">Vender</button></div>`}).join("");
 const hist=P.hist.slice(0,12).map(x=>`<div class="hfila"><span>${new Date(x.t).toLocaleString("es-CO",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</span><b>${x.tipo==="compra"?"Compra":"Venta"} ${esc(x.codigo||x.s)}</b><span>${sg(x.monto)}</span><span class="${x.tipo==="venta"?clase(x.g||0):""}">${x.tipo==="venta"?signo(x.g||0)+sg(Math.abs(x.g||0)):"—"}</span></div>`).join("");
 return enc+`<div class="pbot"><button class="btn sec" id="preiniciar">Reiniciar</button></div></div>
 ${tarjetaPrac()}
 <h2>Mi portafolio de práctica</h2>${pos?`<div class="lista">${pos}</div>`:`<div class="vacia">Aún no tiene inversiones de práctica. Abra SkyNet Coin o cualquier divisa, acción, índice, materia prima o criptomoneda y elija <b>Comprar en práctica</b>.</div>`}
 ${hist?`<h2>Historial de práctica</h2><div class="lista">${hist}</div>`:""}
 ${primeros(false)}
 <p class="aviso-leg" style="margin-top:22px">Simulador educativo. Los resultados con saldo virtual no garantizan resultados reales. No es asesoría ni oferta de inversión.</p>`}
function pForm(o){if(!SES)return`<div class="pform">${BANDA}<b>Comprar en práctica</b><small>Ingrese con su cuenta SGUSD para usar su saldo de práctica.</small><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-auth="entrar">Ingresar</button><button class="btn sec" data-auth="crear">Abrir una cuenta</button></div></div>`;
 return`<form class="pform" id="pform">${BANDA}<label for="pmonto"><b>Comprar en práctica</b></label><small>Disponible: ${P?sg(P.efectivo):"…"}${abierto(o)?"":" · Mercado cerrado: se usa el último precio"}</small>
 <div class="prapidos">${[100,1000,5000,10000].map(v=>`<button type="button" data-monto="${v}">${num(v,0)} SGUSD</button>`).join("")}</div>
 <div class="pfila2"><input id="pmonto" type="text" inputmode="decimal" autocomplete="off" placeholder="Monto en SGUSD de práctica"><button class="btn" id="pcomprar" type="submit">Comprar (práctica)</button></div><small id="pprev"></small></form>`}
function pPrev(){const o=buscarO(detS),m=leerMonto(($("#pmonto")||{}).value),z=$("#pprev");if(!z||!o)return;z.textContent=m>=10&&o.precio?`Recibiría ≈ ${num(m/o.precio,m/o.precio>=100?2:6)} ${o.codigo} a ${fmt(o)}`:""}
async function pComprar(){const o=buscarO(detS),s0=detS,m=leerMonto(($("#pmonto")||{}).value);if(!o)return;if(!Number.isFinite(m))return aviso("Escriba una cantidad válida, por ejemplo 1.000");if(m<10)return aviso("El mínimo es 10 SGUSD de práctica");
 const b=$("#pcomprar");if(b.disabled)return;b.disabled=true;b.textContent="Comprando…";$$("#pform [data-monto]").forEach(x=>x.disabled=true);
 try{P=await api("/practica/comprar",{s:o.simbolo,monto:m});aviso(`Compra de práctica registrada: ${sg(m)} en ${o.codigo}`);if(detS===s0){cerrar();irA("practica")}else if(S.tab==="practica")pintar()}
 catch(e){aviso(e.message);if(!SES&&detS===s0){const z=$("#pzona");if(z)z.innerHTML=pForm(o)}}
 finally{if(b.isConnected){b.disabled=false;b.textContent="Comprar (práctica)";$$("#pform [data-monto]").forEach(x=>x.disabled=false)}}}
async function pCerrar(btn){const id=btn.dataset.cerrar;if(btn.disabled)return;if(!btn.dataset.ok){btn.dataset.ok="1";btn.textContent=`¿Vender por ${sg(+btn.dataset.v||0)}? Toque otra vez`;btn.classList.remove("sec");setTimeout(()=>{if(btn.isConnected&&!btn.disabled){delete btn.dataset.ok;btn.textContent="Vender";btn.classList.add("sec")}},4000);return}
 btn.disabled=true;btn.textContent="Vendiendo…";try{P=await api("/practica/cerrar",{id});const h=P.hist[0];aviso(`Venta de práctica: recibió ${sg(h?h.monto:0)} (${signo(h?h.g:0)}${sg(Math.abs(h?h.g:0))})`);pintar()}catch(e){aviso(e.message);if(btn.isConnected){btn.disabled=false;btn.textContent="Vender"}}}
function irA(t){if(!$(`#tabs [data-t="${t}"]`))t="resumen";S.tab=t;S.filtro="";const q=$("#q");if(q)q.value="";$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));if(location.hash!=="#"+t)history.replaceState(null,"","#"+t);pintar();window.scrollTo({top:0,behavior:"smooth"})}
window.addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(h&&h!==S.tab)irA(h)});
setInterval(()=>{if(document.hidden||!SES||S.filtro||$("#velo").classList.contains("on")||$("#velo2").classList.contains("on"))return;if(S.tab==="practica")pCargar();else if(S.tab==="real"&&!E.monto&&!E.pin&&!E.para)rCargar()},30000);
// ----- ingresar (la cuenta se abre en la billetera SGUSD) -----
function modalCuenta(modo){const m=$("#cta");
 if(modo==="crear"){m.innerHTML=`<div class="top"><b style="font-size:20px">Abrir una cuenta SGUSD</b><button class="x" id="ctaX" aria-label="Cerrar">✕</button></div>
  <p class="sub" style="margin:8px 0 14px">Las cuentas se abren en la billetera SGUSD, con sus términos y la política de tratamiento de datos personales (Ley 1581 de 2012). Con la misma cuenta podrá consultar su saldo real y usar la cuenta de práctica aquí.</p>
  <a class="btn" style="display:block;text-align:center" href="${BANCO}/#registro" target="_blank" rel="noopener">Ir a la billetera SGUSD para abrir la cuenta</a>
  <p class="sub" style="margin-top:14px;text-align:center">¿Ya tiene cuenta? <a href="#" data-auth="entrar">Ingresar</a></p>`}
 else{m.innerHTML=`<div class="top"><b style="font-size:20px">Ingresar</b><button class="x" id="ctaX" aria-label="Cerrar">✕</button></div>
  <p class="sub" style="margin:6px 0 14px">Use el correo y la contraseña de su cuenta SGUSD. El PIN solo se pide al enviar dinero real.</p>
  ${GOOGLE_ID?'<div id="gbtn" class="gbtn"></div><p class="sub gsep">o con correo y contraseña</p>':""}
  <form id="ctaF" class="ctaf"><label>Correo<input name="email" type="email" autocomplete="email" required></label><label>Contraseña<input name="clave" type="password" autocomplete="current-password" required></label><button class="btn" type="submit" id="ctaB">Ingresar</button></form>
  <p class="sub" style="margin-top:14px;text-align:center">¿No tiene cuenta? <a href="#" data-auth="crear">Abrir una cuenta</a></p>`}
 m.dataset.modo=modo;if(modo!=="crear")botonGoogle();$("#velo2").classList.add("on");document.body.style.overflow="hidden";setTimeout(()=>{const i=m.querySelector("input,a.btn");i&&i.focus()},50)}
function botonGoogle(){if(!GOOGLE_ID)return;const pon=()=>{const z=$("#gbtn");if(!z||!window.google)return;google.accounts.id.initialize({client_id:GOOGLE_ID,callback:entrarGoogle});google.accounts.id.renderButton(z,{theme:"outline",size:"large",text:"signin_with",locale:"es",width:280})};
 if(window.google&&google.accounts)return pon();let s=$("#gsi");if(!s){s=document.createElement("script");s.id="gsi";s.src="https://accounts.google.com/gsi/client";s.async=true;s.onerror=()=>{s.remove();aviso("No se pudo cargar Google. Use correo y contraseña.")};document.head.appendChild(s)}s.addEventListener("load",pon)}
async function entrarGoogle(g){try{const r=await api("/google",{credential:g.credential});sesGuardar({token:r.token,nombre:r.usuario.nombre,exp:Date.now()+110*60000});await tras()}catch(e){aviso(e.message)}}
// Después de entrar, el usuario elige a qué cuenta pasa.
async function tras(){P=null;R=null;
 if($("#velo").classList.contains("on")&&detS){cerrarCuenta();aviso("Sesión iniciada");await pCargar();const o=buscarO(detS);if(o)$("#pzona").innerHTML=pForm(o);return}
 const m=$("#cta");m.innerHTML=`<div class="top"><b style="font-size:20px">¿A qué cuenta quiere entrar?</b><button class="x" id="ctaX" aria-label="Cerrar">✕</button></div>
 <div class="elegir"><button class="btn" data-ir="practica">Cuenta de práctica<small>Saldo virtual, sin riesgo</small></button><button class="btn sec" data-ir="real">Cuenta real<small>Está ingresando a su cuenta real: dinero de verdad</small></button></div>`;
 $("#velo2").classList.add("on");document.body.style.overflow="hidden"}
function cerrarCuenta(){$("#velo2").classList.remove("on");$("#cta").innerHTML="";if(!$("#velo").classList.contains("on"))document.body.style.overflow=""}
function pasoCodigo(r){const m=$("#cta");
 m.innerHTML=`<div class="top"><b style="font-size:20px">Código de verificación</b><button class="x" id="ctaX" aria-label="Cerrar">✕</button></div>
 <p class="sub" style="margin:6px 0 14px">Le enviamos un código de 6 dígitos a <b>${esc(r.correo||"su correo")}</b>. Vence en 10 minutos. Si no llega, revise la carpeta de spam.</p>
 <form id="ctaC" class="ctaf"><label>Código<input name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required placeholder="000000" style="text-align:center;font-size:24px;letter-spacing:8px"></label><button class="btn" type="submit" id="ctaB">Verificar e ingresar</button></form>`;
 m.dataset.reto=r.reto;setTimeout(()=>{const i=m.querySelector("input");i&&i.focus()},50)}
async function enviarCodigo(f){const b=$("#ctaB");if(b.disabled)return;const c=String(new FormData(f).get("codigo")||"").replace(/\D/g,"");if(c.length!==6)return aviso("Escriba los 6 dígitos del código");b.disabled=true;b.textContent="Verificando…";
 try{const r=await api("/login/codigo",{reto:$("#cta").dataset.reto,codigo:c});sesGuardar({token:r.token,nombre:r.usuario.nombre,exp:Date.now()+110*60000});await tras()}
 catch(e){aviso(e.message);if(/venció|Demasiados/.test(e.message))modalCuenta("entrar");else if(b.isConnected){b.disabled=false;b.textContent="Verificar e ingresar"}}}
async function enviarCuenta(f){const d=Object.fromEntries(new FormData(f)),b=$("#ctaB");b.disabled=true;b.textContent="Verificando…";
 try{let r=await api("/login",{email:d.email,clave:d.clave});f.reset();if(r.paso==="codigo"){pasoCodigo(r);return}sesGuardar({token:r.token,nombre:r.usuario.nombre,exp:Date.now()+110*60000});
  await tras()}
 catch(e){aviso(e.message);if(b.isConnected){b.disabled=false;b.textContent="Ingresar"}}}

// ---------- detalle con gráfica grande ----------
let detS=null,detR="1mo";
function abrir(sim){const o=buscarO(sim);if(!o)return;detS=sim;detR=o.grupo==="cripto"?"1d":"1mo";const on=S.lista.includes(sim);
 $("#det").innerHTML=`<div class="top">${logo(o)}<div><b style="font-size:18px">${esc(o.codigo)}</b><br><small style="color:var(--ts)">${esc(o.nombre)}</small></div><button class="x" id="cerrar" aria-label="Cerrar">✕</button></div>
 <div class="precio" id="dp">${fmt(o)}</div><div id="dc" class="${o.cambio>=0?"sube":"baja"}" style="font-weight:700">${pct(o.cambio)} ${o.grupo==="cripto"?'<span class="vivo" style="margin-left:8px"><i></i>En vivo</span>':`<span class="estado ${abierto(o)?"ab":""}" style="margin-left:8px">${abierto(o)?"Mercado abierto":"Mercado cerrado"}</span>`}</div>
 <div class="rangos" id="rangos">${[["1d","1D"],["5d","1S"],["1mo","1M"],["6mo","6M"],["1y","1A"],["5y","5A"]].map(r=>`<button data-r="${r[0]}" class="${r[0]===detR?"on":""}">${r[1]}</button>`).join("")}</div>
 <div id="graf"><p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p></div>
 <div class="datos">${o.max52?`<div><small>${o.grupo==="cripto"?"Máximo histórico":"Máximo 52 semanas"}</small><b>${fmt(o,o.max52)}</b></div>`:""}${o.min52?`<div><small>Mínimo 52 semanas</small><b>${fmt(o,o.min52)}</b></div>`:""}${o.capitalizacion?`<div><small>Capitalización</small><b>US$ ${num(o.capitalizacion/1e9,1)} mil millones</b></div>`:""}<div><small>Tipo</small><b>${{acciones:"Acción",etf:"Fondo (ETF)",futuros:"Futuro",skynet:"Moneda SkyNet",cripto:"Criptomoneda",indices:"Índice",divisas:"Divisa",materias:"Materia prima",colombia:"Colombia"}[o.grupo]}</b></div></div>
 <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">${S.tab==="practica"?'<button class="btn" id="pinvertir">Comprar en práctica</button>':o.simbolo==="SKC"?'<a class="btn" href="https://skc.skynetgenesis.com/#comprar" target="_blank" rel="noopener">Cómo comprar SKC</a>':""}<button class="btn sec" id="seguir">${on?"★ En mi lista":"☆ Agregar a mi lista"}</button></div><div id="pzona"></div>
 <p class="aviso-leg">${o.simbolo==="SKC"?"SKC es un criptoactivo emitido por SkyNet Genesis. No es un valor, un depósito ni una inversión garantizada, y su precio puede bajar hasta cero. ":""}Información de referencia con posible retraso. No es asesoría ni oferta de inversión.</p>`;
 $("#velo").classList.add("on");document.body.style.overflow="hidden";cargarGraf()}
function cerrar(){$("#velo").classList.remove("on");document.body.style.overflow="";detS=null}
async function cargarGraf(){const o=buscarO(detS);if(!o)return;const g=$("#graf");let pts=[];
 try{if(o.grupo==="cripto"){const p={"1d":["5m",288],"5d":["30m",336],"1mo":["4h",180],"6mo":["1d",183],"1y":["1d",365],"5y":["1w",260]}[detR];
   const k=await (await fetch(KL+(WS_CR[o.simbolo]||"btcusdt").toUpperCase()+"&interval="+p[0]+"&limit="+p[1])).json();if(o.simbolo==="USDT")throw 0;pts=k.map(x=>[x[0],+x[4]])}
  else{const j=await (await fetch(API+"/serie?s="+encodeURIComponent(o.simbolo)+"&r="+detR)).json();pts=j.puntos||[]}}catch(e){pts=(o.serie||[]).map((v,i)=>[i,v])}
 if(detS!==o.simbolo)return;if(pts.length<2&&o.serie&&o.serie.length>1)pts=o.serie.map((v,i)=>[i,v]);if(pts.length<2){g.innerHTML='<p class="sub" style="padding-top:110px;text-align:center">Gráfica no disponible por ahora.</p>';return}
 g._pts=pts;dibujar()}
function dibujar(){const g=$("#graf");if(!g||!g._pts)return;const pts=g._pts,W=700,H=280,vs=pts.map(p=>p[1]),mn=Math.min(...vs),mx=Math.max(...vs),r=mx-mn||1,up=vs[vs.length-1]>=vs[0],col=up?"#0a8f3a":"#c62828";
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
 w.onmessage=e=>{try{const d=JSON.parse(e.data).data,sim=WS_INV[d.s.toLowerCase()];if(!sim)return;const precio=+d.c,o0=+d.o,ca=o0?((precio-o0)/o0)*100:0;
  const prev=S.vivo[sim]&&S.vivo[sim].precio;S.vivo[sim]={precio,cambio:ca};const o=buscarO(sim);if(!o)return;o.precio=precio;o.cambio=ca;
  if(o.serie&&o.serie.length){o.serie[o.serie.length-1]=precio}
  $$(`[data-s="${sim}"]`).forEach(el=>{const b=el.querySelector(".pr b,.p"),c=el.querySelector(".pr small,.c");if(b){b.textContent=fmt(o);if(prev&&prev!==precio){b.classList.remove("up","dn");b.classList.add(precio>prev?"up":"dn");clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove("up","dn"),700)}}if(c){c.textContent=pct(ca);c.className=c.className.replace(/sube|baja/,"")+" "+(ca>=0?"sube":"baja")}});
  $$(`#cinta [data-c="${sim}"]`).forEach(s=>{s.querySelector("b").textContent=fmt(o);const em=s.querySelector("em");em.textContent=pct(ca);em.className=ca>=0?"sube":"baja"});
  if(detS===sim){$("#dp").textContent=fmt(o);const dc=$("#dc");dc.firstChild.textContent=pct(ca)+" ";dc.className=ca>=0?"sube":"baja";const g=$("#graf");if(g&&g._pts&&detR==="1d"){g._pts[g._pts.length-1][1]=precio}}
 }catch(_){}};w.onopen=()=>{espWS=4000};w.onclose=()=>{if(document.hidden)return;setTimeout(conectar,espWS);espWS=Math.min(espWS*2,60000)};S.ws=w}catch(e){}}
let espWS=4000;
document.addEventListener("visibilitychange",()=>{if(document.hidden){try{S.ws&&S.ws.close()}catch(e){}}else{cargar(false);conectar()}});
async function cargar(primera){try{const j=await (await fetch(API)).json();if(!j||!j.acciones)throw 0;const ant=S.d&&S.d.actualizado;preparar(j);if(primera||ant!==j.actualizado){if(!$("#velo").classList.contains("on"))pintar()}}catch(e){if(primera)$("#vista").innerHTML='<p class="sub" style="padding:40px 0">Los mercados no están disponibles en este momento. Intente de nuevo en unos minutos.</p>'}}

// ---------- eventos ----------
document.addEventListener("click",e=>{const est=e.target.closest("[data-e]");if(est){e.stopPropagation();const s=est.dataset.e,i=S.lista.indexOf(s);if(i>=0){S.lista.splice(i,1);aviso("Quitado de su lista")}else{S.lista.push(s);aviso("Agregado a su lista")}guardar();pintar();return}
 const t=e.target.closest("#tabs button");if(t){S.tab=t.dataset.t;S.filtro="";$("#q").value="";$$("#tabs button").forEach(b=>b.classList.toggle("on",b===t));history.replaceState(null,"","#"+S.tab);pintar();window.scrollTo({top:0,behavior:"smooth"});return}
 if(e.target.id==="cerrar"||e.target.id==="velo")return cerrar();
 if(e.target.id==="pinvertir"){const o=buscarO(detS);if(o){$("#pzona").innerHTML=pForm(o);if(SES&&!P)pCargar().then(()=>{const z=$("#pzona");if(z&&z.querySelector("#pform"))z.innerHTML=pForm(o)});setTimeout(()=>{const i=$("#pmonto");i&&i.focus()},80)}return}
 const mr=e.target.closest("[data-monto]");if(mr){$("#pmonto").value=num(+mr.dataset.monto,0);pPrev();return}
 const pc=e.target.closest("[data-cerrar]");if(pc){e.stopPropagation();return pCerrar(pc)}
 const au=e.target.closest("[data-auth]");if(au){e.preventDefault();return modalCuenta(au.dataset.auth)}
 if(e.target.id==="bCuenta"){if(SES)irA("real");else modalCuenta("entrar");return}
 const el=e.target.closest("[data-ir]");if(el){cerrarCuenta();irA(el.dataset.ir);pintar();return}
 if(e.target.id==="ctaX"||e.target.id==="velo2")return cerrarCuenta();
 if(e.target.id==="psalir"){sesGuardar(null);aviso("Sesión cerrada");pintar();return}
 if(e.target.id==="preiniciar"){const b=e.target;if(!b.dataset.ok){b.dataset.ok="1";b.textContent="Volver a 100.000 y borrar inversiones e historial: toque otra vez";setTimeout(()=>{if(b.isConnected){delete b.dataset.ok;b.textContent="Reiniciar"}},5000);return}api("/practica/reiniciar",{}).then(r=>{P=r;aviso("Cuenta de práctica reiniciada");pintar()}).catch(x=>aviso(x.message));return}
 const ir=e.target.closest("[data-irt]");if(ir){irA(ir.dataset.irt);return}

 const r=e.target.closest("#rangos button");if(r){detR=r.dataset.r;$$("#rangos button").forEach(b=>b.classList.toggle("on",b===r));$("#graf").innerHTML='<p class="sub" style="padding-top:110px;text-align:center">Cargando gráfica…</p>';cargarGraf();return}
 if(e.target.id==="seguir"){const s=detS,i=S.lista.indexOf(s);if(i>=0)S.lista.splice(i,1);else S.lista.push(s);guardar();const on=S.lista.includes(s);e.target.textContent=on?"★ En mi lista":"☆ Agregar a mi lista";e.target.classList.toggle("sec",on);pintar();return}
 const f=e.target.closest("[data-s]");if(f&&!e.target.closest("#det")&&!e.target.closest("#cta"))abrir(f.dataset.s)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if($("#velo2").classList.contains("on"))cerrarCuenta();else cerrar();return}
 if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches(".fila,.ind,.pfila")){e.preventDefault();abrir(e.target.dataset.s)}});
document.addEventListener("input",e=>{if(e.target.id==="pmonto")pPrev();if(e.target.closest&&e.target.closest("#renv")){E[e.target.name]=e.target.value;if(E.listo){E.listo="";$("#renvB").textContent="Revisar envío";$("#renvR").textContent=""}}});
document.addEventListener("submit",e=>{if(e.target.id==="ctaF"){e.preventDefault();enviarCuenta(e.target)}if(e.target.id==="ctaC"){e.preventDefault();enviarCodigo(e.target)}if(e.target.id==="pform"){e.preventDefault();pComprar()}if(e.target.id==="renv"){e.preventDefault();enviarReal()}});
pintarCuenta();
let tq;$("#q").addEventListener("input",e=>{clearTimeout(tq);tq=setTimeout(()=>{S.filtro=e.target.value;pintar()},150)});
const h=location.hash.slice(1);if(h&&$(`#tabs [data-t="${h}"]`)){S.tab=h;$$("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t===h))}
cargar(true).then(conectar);setInterval(()=>cargar(false),60000);
})();

(function(){const t=document.getElementById("tabs");if(!t)return;const f=()=>t.classList.toggle("mas",t.scrollWidth-t.clientWidth-t.scrollLeft>4);t.addEventListener("scroll",f,{passive:true});addEventListener("resize",f);setTimeout(f,300)})();
