import {$,todos,dos,aviso,enlace,fuentes,bajar,verPasos,iluminar} from './comun.js'
import {sobre} from './sobre.js'
import {ilustracion} from './arte.js'
import {cartas,leer,cambiar,avances} from './memoria.js'
import {marca} from './marca.js'

function hoja(contexto,frase,x,y,tope,paso){
  let linea=''
  for(const palabra of frase.split(' ')){
    if(linea&&contexto.measureText(linea+' '+palabra).width>tope){
      contexto.fillText(linea,x,y)
      linea='';y+=paso
    }
    linea+=(linea?' ':'')+palabra
  }
  contexto.fillText(linea,x,y)
}
export async function descargarCarta(n){
  const carta=cartas[n]
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260" width="1440" height="624">${ilustracion(n)}</svg>`)
  await Promise.all([fuentes(),img.decode()])
  const c=document.createElement('canvas')
  c.width=1500;c.height=2020
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fcf6eb';ctx.fillRect(0,0,c.width,c.height)
  ctx.strokeStyle='#ab772f';ctx.lineWidth=3;ctx.strokeRect(56,56,1388,1908)
  ctx.fillStyle='#c09951';ctx.save();ctx.translate(1235,132);ctx.scale(1.09,1.09);ctx.fill(new Path2D(marca));ctx.restore()
  ctx.fillStyle='#101011';ctx.font='700 36px "DM Sans"'
  ctx.fillText(`LABORATORIO KLEIN   /   CARTA 0${n+1} DE 03`,155,203)
  ctx.drawImage(img,112,306,1276,553)
  ctx.fillStyle='#be0025';ctx.font='italic 400 152px "Instrument Serif"'
  ctx.fillText(carta.nombre+'.',140,1078)
  ctx.fillStyle='#101011';ctx.font='500 64px "DM Sans"'
  hoja(ctx,carta.consigna,150,1235,1160,79)
  ctx.font='600 130px Caveat';ctx.fillText('Caro',135,1700)
  ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(155,1780);ctx.lineTo(1345,1780);ctx.stroke()
  ctx.font='600 42px "DM Sans"';ctx.fillText(carta.familia+'    ·    '+carta.frase,155,1875)
  await bajar(c,'Klein-Carta-'+dos(n+1)+'-'+carta.familia)
}

export function montar(raiz){
  const pedido=['#mirar','#crear','#comunicar'].indexOf(location.hash)
  let n=pedido>=0?pedido:leer().carta
  let abierto=false
  raiz.innerHTML=`<section class="g-carta">
    <button type="button" class="g-sobre" aria-label="Romper el sello y abrir la carta" aria-expanded="false" aria-controls="carta-contenido">${sobre()}</button>
    <div class="g-misiva">
      <p class="g-kicker" id="numero-carta"></p>
      <h1>Una carta <i>de Carolina.</i></h1>
      <div id="antes-carta"><p class="g-consigna">Tocá el sello para abrir el sobre. Hay tres maneras de empezar.</p>
      <button class="g-boton" id="deslacrar">Abrir la carta ${enlace}</button></div>
      <div id="carta-contenido" hidden>
        <p class="g-consigna" aria-live="polite"></p><div class="g-caro" aria-label="Caro">Caro</div>
        <div class="g-carta-act"><button class="g-boton" id="practicar">Probar la consigna ${enlace}</button><button class="g-sub" id="guardar-carta">Guardar la carta</button></div>
      </div>
      <div class="g-cambio" role="group" aria-label="Elegí una carta">
       ${cartas.map(({familia},i)=>`<button data-eleccion="${i}" aria-pressed="false">${familia}</button>`).join('')}
      </div>
    </div>
  </section>
  <div class="g-zocalo" data-pasos="sobre"></div>
  <div class="g-probar"><a href="/laboratorio/pasaporte/">Una pera, tres miradas →</a><a href="/laboratorio/taller/">La máquina de ideas →</a><a href="/laboratorio/gabinete/#cartas">Mi colección →</a></div>`
  const paquete=$('.g-sobre')
  function pintar(){
    $('#guardar-carta').textContent='Guardar la carta'
    $('#numero-carta').textContent='Carta '+dos(n+1)+' / 03'
    $('.lkso-tinta',paquete).innerHTML=ilustracion(n)
    $('#carta-contenido .g-consigna').textContent=cartas[n].consigna
    todos('[data-eleccion]').forEach((boton,i)=>boton.setAttribute('aria-pressed',String(i===n)))
    paquete.setAttribute('aria-expanded',String(abierto))
    paquete.setAttribute('aria-label',abierto?cartas[n].nombre+'. Ver la siguiente carta':'Romper el sello y abrir la carta')
  }
  pintar()
  function mostrar(i=n){
    const otra=abierto&&i!==n
    const mover=document.activeElement===$('#deslacrar')
    n=i;abierto=true
    pintar()
    paquete.classList.add('lk-abierto')
    if(otra){
      paquete.classList.remove('lk-otra')
      requestAnimationFrame(()=>requestAnimationFrame(()=>paquete.classList.add('lk-otra')))
    }
    $('#antes-carta').hidden=true;$('#carta-contenido').hidden=false
    cambiar(v=>{avances(v,2);v.carta=n;if(!v.abiertas.includes(n))v.abiertas.push(n)})
    avisarCarta()
    if(mover)$('#practicar').focus({preventScroll:true})
  }
  function avisarCarta(){aviso(cartas[n].nombre+'. '+cartas[n].consigna)}
  paquete.onclick=()=>mostrar(abierto?(n+1)%3:n)
  $('#deslacrar').onclick=()=>mostrar()
  todos('[data-eleccion]').forEach((b,i)=>b.onclick=()=>mostrar(i))
  $('#guardar-carta').onclick=async e=>{
    const boton=e.currentTarget,guardada=n
    try{
      await descargarCarta(guardada)
      if(guardada!==n)return
      iluminar(boton);boton.textContent='Volver a descargar ↓'
    }catch{aviso('La descarga no se completó. Volvé a intentarlo.');boton.textContent='Reintentar la descarga'}
  }
  $('#practicar').onclick=async()=>{
    const {estudio}=await import('./pasaporte.js')
    estudio(raiz,'carta-'+n,cartas[n].nombre,cartas[n].consigna,'lapiz',()=>{montar(raiz);$('.g-sobre').click();$('#practicar').focus()})
  }
  verPasos(false)
  if(pedido>=0)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!abierto&&paquete.isConnected)mostrar(n)}))
}
