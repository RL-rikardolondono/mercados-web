/* Decoración animada: fondo y portada del Resumen. No toca datos, cuentas ni operaciones. */
(function(){
const v=document.getElementById("vista");if(!v)return;
const quieto=matchMedia("(prefers-reduced-motion:reduce)").matches;
const c=document.createElement("canvas");c.id="cine-bg";c.setAttribute("aria-hidden","true");document.body.prepend(c);
const x=c.getContext("2d");let W,H;const ajustar=()=>{W=c.width=innerWidth;H=c.height=innerHeight;pinta(0)};
const S="$€£¥₿";const P=Array.from({length:22},(_,i)=>({x:Math.random(),y:Math.random(),v:.15+Math.random()*.35,s:S[i%S.length],t:12+Math.random()*16}));
function pinta(ms){x.clearRect(0,0,W,H);
 for(let k=0;k<3;k++){x.beginPath();x.strokeStyle=k===1?"rgba(230,193,112,.16)":"rgba(62,226,138,.11)";x.lineWidth=1.5;
  for(let i=0;i<=W;i+=14){const y=H*(.32+k*.23)+Math.sin(i/90+ms/1400+k*2)*26+Math.sin(i/31-ms/900+k)*9;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()}
 for(const p of P){const y=((p.y-ms*p.v/60000)%1+1)%1;x.fillStyle="rgba(230,193,112,.14)";x.font="700 "+p.t+"px Inter,sans-serif";x.fillText(p.s,p.x*W,y*H)}}
addEventListener("resize",ajustar);ajustar();
if(!quieto){let u=0;(function f(ms){if(ms-u>40&&!document.hidden){u=ms;pinta(ms)}requestAnimationFrame(f)})(0)}
const barras=Array.from({length:36},(_,i)=>`<i style="animation-delay:-${(i*.37%2.4).toFixed(2)}s"></i>`).join("");
const hero=`<section class="hero"><div><h1>El mundo se mueve.<em>Sígalo en vivo.</em></h1><p>Acciones, divisas, materias primas y criptomonedas en un solo tablero, con cuenta de práctica para aprender sin arriesgar dinero.</p><div class="acc"><button class="btn" data-ir="practica">Practicar sin riesgo</button><button class="btn sec" data-ir="skynet">Ver SkyNet Coin</button></div></div><div class="esc" aria-hidden="true"><div class="orb a"><i>$</i><i>€</i></div><div class="orb b"><i>₿</i><i>£</i></div><div class="moneda"><img src="logo-skc.png?v=2" alt=""></div><div class="barras">${barras}</div></div></section>`;
let puesta=null;
function poner(){const resumen=(location.hash.replace("#","")||"resumen")==="resumen";const ya=v.querySelector(".hero");
 if(!resumen){if(ya)ya.remove();return}
 if(ya||!v.querySelector(".carrusel"))return;
 if(puesta)v.prepend(puesta);else{v.insertAdjacentHTML("afterbegin",hero);puesta=v.firstElementChild}}
v.addEventListener("click",e=>{const b=e.target.closest(".hero [data-ir]");if(b){const t=document.querySelector(`#tabs button[data-t="${b.dataset.ir}"]`);if(t){t.click();scrollTo(0,0)}}});
new MutationObserver(poner).observe(v,{childList:true});addEventListener("hashchange",poner);poner();
})();
