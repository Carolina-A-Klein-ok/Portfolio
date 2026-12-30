import {estampa} from './estampas.js'
import {peras,nombres,variantes,polaroid,guardarObra} from './galeria.js'
import {dibujar} from './dibujo.js'
import {leer,cambiar,avances,sujeto,indice,reto} from './memoria.js'
import {$,todos,flecha,iluminar,aviso,verPasos,enfocar,hojaEstilos} from './comun.js'

const inicio=()=>cambiar(v=>avances(v,2))
const nota='<p class="g-privacidad">Al guardar, tu versión quedará en este navegador. En una PC compartida, podés reiniciar tu pasaporte al salir.</p>'
export function estudio(raiz,id,titulo,consigna,herramienta,volver){
  inicio()
  hojaEstilos('dibujo')
  document.body.dataset.vista='dibujo'
  raiz.innerHTML=`<section id="g-dibujo"></section><div class="g-zocalo" data-pasos="normal"></div>${nota}`
  dibujar($('#g-dibujo'),{titulo,consigna,herramienta,guardar:trazo=>guardarObra({id,trazo}),volver:()=>{
    document.body.dataset.vista=document.body.dataset.escena
    volver()
    verPasos(false)
  }})
  verPasos()
  enfocar(raiz)
}

export function practica(raiz,rodillos=null,volver=null){
  inicio()
  document.body.dataset.vista='practica'
  const [a,b,c]=rodillos||[0,1,2],esMaquina=rodillos!==null
  const id=esMaquina?'maquina-'+indice(rodillos):'pera'
  const guardada=leer().album.find(p=>p.id===id)
  const rotulos=esMaquina?variantes[b]:nombres
  let tinta=guardada?.tinta??0,opcion=guardada?.opcion??2
  raiz.innerHTML=`<section class="g-practica">
    <div class="g-mesa">
      <h1>${sujeto[a]}, <i>tres miradas</i><span>.</span></h1>
      <div class="g-carton">${polaroid(0)}${polaroid(1)}</div>
    </div>
    <div class="g-prueba">
      <div data-pasos="practica"></div>
      <div><h2>${esMaquina?'Elegí tu versión.':'Línea, puntos o trama.'}</h2>
      <p>${esMaquina?reto(rodillos):'Elegí cómo dibujarías la tercera pera.'}</p></div>
      <div class="g-opciones" role="group" aria-label="Elegí una versión">${rotulos.map((titulo,i)=>`<button class="g-opcion" aria-pressed="${opcion===i}" data-variante="${i}"><canvas aria-hidden="true" width="360" height="360"></canvas><span>${titulo}</span></button>`).join('')}</div>
      ${esMaquina?`<div class="g-gamas" role="group" aria-label="Elegí las tintas">${['Cobalto','Índigo','Verde'].map((color,i)=>`<button aria-pressed="${i===tinta}" data-gama="${i}">${color}</button>`).join('')}</div>`:''}
      <button class="g-boton" id="guardar-version">Guardar mi versión ${flecha}</button>
    </div>
  </section>${nota}
  <div class="g-probar">${volver?'<button class="g-sub" id="volver-desafio">← Volver a la máquina</button>':'<a href="/laboratorio/taller/">Probar la máquina →</a>'}
    <a href="/laboratorio/cartas/">Dibujar a mano →</a><a href="/laboratorio/gabinete/">Ver el Gabinete →</a></div>`
  function pintar(canvas,i){
    const ctx=canvas.getContext('2d')
    ctx.clearRect(0,0,canvas.width,canvas.height)
    if(esMaquina)estampa(ctx,canvas.width,a,b,c,i,tinta)
    else estampa(ctx,canvas.width,...peras[i])
  }
  function variantesActuales(){
    todos('.g-carton canvas',raiz).forEach((canvas,i)=>{
      const otra=esMaquina?(opcion+1+i)%3:i
      pintar(canvas,otra)
      canvas.setAttribute('aria-label',sujeto[a]+', '+rotulos[otra])
    })
    todos('.g-opcion canvas',raiz).forEach(pintar)
  }
  variantesActuales()
  todos('.g-opcion',raiz).forEach((boton,i)=>boton.onclick=()=>{
    opcion=i
    todos('.g-opcion',raiz).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    if(esMaquina)variantesActuales()
    iluminar(boton);aviso('Tu elección es '+rotulos[i])
  })
  todos('[data-gama]',raiz).forEach((boton,i)=>boton.onclick=()=>{
    tinta=i
    todos('[data-gama]',raiz).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    variantesActuales();iluminar($('.g-opcion[aria-pressed="true"]'))
  })
  if(volver)$('#volver-desafio').onclick=()=>{
    document.body.dataset.vista='taller'
    volver();enfocar(raiz)
  }
  $('#guardar-version').onclick=()=>guardarObra(esMaquina?{id,opcion,tinta}:{id,opcion})
  verPasos()
  enfocar(raiz)
}
export function montar(raiz){practica(raiz)}
