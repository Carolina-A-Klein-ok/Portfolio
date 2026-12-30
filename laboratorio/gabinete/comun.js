import {leer,persistente,clave,proxima} from './memoria.js'
import {insignia} from './arte.js'
export const $=(selector,raiz=document)=>raiz.querySelector(selector)
export const todos=(selector,raiz=document)=>[...raiz.querySelectorAll(selector)]
export const reducir=()=>document.documentElement.dataset.efectos
  ?document.documentElement.dataset.efectos==='no':matchMedia('(prefers-reduced-motion:reduce)').matches
export const enlace='<span aria-hidden="true">↗</span>'
export const flecha='<span aria-hidden="true">→</span>'
export const dos=n=>String(n).padStart(2,'0')
export function aviso(texto){
  const nodo=$('.g-anuncio')
  if(nodo)nodo.textContent=texto
}
export function iluminar(el,grande=false){
  if(!el||reducir()||!el.animate)return
  el.querySelectorAll('.g-destello-ef').forEach(q=>q.remove())
  const a=document.createElement('span')
  a.className='g-destello-ef'
  a.setAttribute('aria-hidden','true')
  el.appendChild(a)
  a.animate([{transform:'scale(.18) rotate(-20deg)',opacity:0},{transform:'scale('+(grande?1.8:1)+') rotate(0)',opacity:1,offset:.42},{transform:'scale(.45) rotate(26deg)',opacity:0}],{duration:385,easing:'ease-out'}).finished.catch(()=>{}).finally(()=>a.remove())
}
export function paso(estilo='normal',v=leer()){
  const n=Math.max(1,v.paso)
  const largo=['taller','carta-grande','practica'].includes(estilo)
  const marca=['inicio','taller','premio','gabinete'].includes(estilo)
  const barras=['Descubrí','Probá','Guardá']
    .map((titulo,i)=>`<span class="g-etapa${i<n?' g-obtenida':''}${i===n-1?' g-reciente':''}"><span class="g-tramo"></span>${largo?`<span class="g-etiqueta">${titulo}</span>`:''}</span>`).join('')
  const cuenta=`<span class="g-num">${largo?'Paso ':''}${n} de 3</span>`
  const href=estilo==='premio'||estilo==='practica'?'/laboratorio/gabinete/':proxima(v)
  return `<a class="g-pasos g-pasos-${estilo}" href="${href}" aria-label="Pasaporte creativo, paso ${n} de 3. ${href.endsWith('gabinete/')?'Ver el Gabinete':n===3?'Ver mi serie':'Continuar'}. Compartir es opcional.">
    ${marca?insignia:''}<span class="g-titulo-pasos"><strong>Pasaporte <i>creativo</i></strong>${!['sobre','gabinete'].includes(estilo)?cuenta:''}</span>
    <span class="g-tramos" aria-hidden="true">${barras}</span>${['sobre','gabinete'].includes(estilo)?cuenta:''}</a>`
}
export function verPasos(brillar=true){
  const v=leer()
  for(const caja of todos('[data-pasos]')){
    if(caja.dataset.etapa===String(v.paso))continue
    caja.dataset.etapa=String(v.paso)
    caja.innerHTML=paso(caja.dataset.pasos,v)
    // Una vuelta completa incluso si el cursor solo pasa un instante por la marca.
    const marca=$('.g-insignia',caja)
    if(marca){
      const girar=()=>{if(!reducir())marca.classList.add('g-giro')}
      const terminar=()=>marca.classList.remove('g-giro')
      marca.addEventListener('pointerenter',girar)
      marca.addEventListener('animationend',terminar)
      marca.addEventListener('animationcancel',terminar)
      marca.parentElement.addEventListener('focus',e=>{if(e.target.matches(':focus-visible'))girar()})
    }
    if(brillar)iluminar($('.g-reciente .g-tramo',caja),true)
  }
  document.body.classList.toggle('g-volatil',!persistente())
}
export function enlazarPasos(){
  const update=()=>verPasos()
  window.addEventListener('klein-progreso',update)
  window.addEventListener('pageshow',()=>verPasos(false))
  window.addEventListener('storage',e=>{if(!e.key||e.key===clave)update()})
  verPasos(false)
}
export function abrirDialogo(titulo,interior,alCerrar){
  const dialog=document.createElement('dialog')
  dialog.className='g-modal'
  dialog.setAttribute('aria-label',titulo)
  dialog.innerHTML=`<div class="g-marco-modal"><button class="g-cerrar" aria-label="Cerrar" type="button" autofocus>×</button><h2>${titulo}</h2>${interior}</div>`
  dialog.querySelector('.g-cerrar').onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>{dialog.remove();alCerrar?.()},{once:true})
  document.body.append(dialog);dialog.showModal()
  return dialog
}
export function enfocar(raiz){
  const nodo=raiz.querySelector('h1')||raiz
  nodo.tabIndex=-1;nodo.focus({preventScroll:true})
  scrollTo({top:0,behavior:'instant'})
}
export function hojaEstilos(nombre){
  if(document.querySelector('link[data-hoja="'+nombre+'"]'))return
  const link=document.createElement('link')
  link.rel='stylesheet';link.href=new URL('./'+nombre+'.css',import.meta.url)
  link.dataset.hoja=nombre
  document.head.append(link)
}
export async function fuentes(){
  await Promise.all(['600 48px "DM Sans"','italic 400 72px "Instrument Serif"','600 44px Caveat'].map(f=>document.fonts.load(f).catch(()=>{})))
}
export async function bajar(canvas,nombre){
  const blob=await new Promise(r=>canvas.toBlob(r,'image/png'))
  if(!blob){aviso('No se pudo preparar la imagen. Probá de nuevo.');return false}
  const link=document.createElement('a')
  link.href=URL.createObjectURL(blob);link.download=nombre+'.png'
  document.body.appendChild(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  aviso('Se preparó '+nombre+'.png para descargar.')
  return true
}
