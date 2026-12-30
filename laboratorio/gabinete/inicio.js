const $=s=>document.querySelector(s)
const formulario=$('#quote')
const pie=$('#contacto'),ticket=pie?.querySelector('.ticket')
function presupuesto(){
  if(!ticket||!formulario||$('#lk-consulta'))return
  if(!window.HTMLDialogElement){location.hash='contacto';return}
  const volver=document.activeElement
  const modal=document.createElement('dialog')
  modal.id='lk-consulta'
  modal.setAttribute('aria-labelledby','ticket-title')
  modal.innerHTML='<div class="lk-cerrar"><button type="button" autofocus>Cerrar &nbsp; ×</button></div>'
  const ancla=document.createComment('Ticket de presupuesto')
  ticket.before(ancla)
  modal.append(ticket);document.body.append(modal)
  modal.querySelector('button').onclick=()=>modal.close()
  modal.addEventListener('close',()=>{
    ancla.replaceWith(ticket);modal.remove()
    if(volver?.isConnected)volver.focus({preventScroll:true})
  },{once:true})
  modal.addEventListener('click',e=>{
    if(e.target!==modal)return
    const r=modal.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
  })
  modal.showModal();modal.scrollTop=0
}
// Papel perforado. Una sucesión irregular de pequeñas fibras y el último tirón.
// El buffer se genera solo con una activación de la persona, sin cargar audio.
function papel(muestras,hz,azar=Math.random){
  // Al avanzar la rotura las fibras ceden más rápido. El último borde hace un chasquido.
  let bajo=0,roce=0,grano=0
  const grave=1-Math.exp(-2700/hz),medio=1-Math.exp(-10800/hz),agudo=1-Math.exp(-41200/hz)
  for(let i=0;i<muestras.length;){
    const t=i/muestras.length,fin=t>.85
    const paso=fin?muestras.length-i:Math.ceil(hz*(.007+.012*(1-t)+azar()*.009))
    const pulso=fin?1.12:(.58+azar()*.55)*Math.min(1,.75+2*t)
    const caida=Math.exp(-(fin?7:5)/paso)
    let punta=1
    for(let j=0;j<paso&&i<muestras.length;j++,i++){
      const ruido=azar()*2-1
      bajo+=grave*(ruido-bajo)
      roce+=medio*(ruido-roce)
      grano+=agudo*(ruido-grano)
      const fibra=punta+(fin?0:.16)
      muestras[i]=(.41*(roce-bajo)+.21*(grano-roce)+.5*bajo)*fibra*pulso*Math.min(1,i/24)
      punta*=caida
    }
  }
}
function rasgar(){
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  let ctx
  const cerrar=()=>{if(ctx && ctx.state!=='closed')ctx.close().catch(()=>{})}
  try{
    ctx=new Audio({latencyHint:'interactive'})
    if(ctx.state==='suspended')ctx.resume().catch(cerrar)
    const hz=ctx.sampleRate,datos=ctx.createBuffer(1,Math.ceil(hz*.265),hz)
    papel(datos.getChannelData(0),hz)
    const fuente=ctx.createBufferSource()
    fuente.buffer=datos
    fuente.connect(ctx.destination)
    fuente.onended=cerrar
    fuente.start()
  }catch{cerrar()}
}
let pendiente
const caminos=$('#caminos')
function recomponer(){
  clearTimeout(pendiente)
  pendiente=null
  caminos?.querySelector('.lk-corte')?.classList.remove('lk-corte')
}
window.addEventListener('pagehide',recomponer)
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return
  const enlace=e.target.closest('#caminos a,[data-presupuesto],.brief')
  if(!enlace)return
  const consultar=enlace.matches('[data-presupuesto],.brief')
  const boleto=enlace.closest('#caminos article')
  if(!boleto||document.documentElement.dataset.efectos!=='si'){
    if(consultar){e.preventDefault();presupuesto()}
    return
  }
  e.preventDefault()
  if(pendiente)return
  recomponer()
  boleto.classList.add('lk-corte')
  pendiente=setTimeout(()=>{
    pendiente=null
    if(consultar){
      presupuesto()
      $('#lk-consulta')?.addEventListener('close',recomponer,{once:true})
    }else{
      location.assign(enlace.href)
      if(enlace.hash)window.setTimeout(()=>boleto.classList.remove('lk-corte'),700)
    }
  },360)
  if(e.isTrusted)rasgar()
})


const titulo=$('#juntas h2')
function destellar(){
  if(!titulo?.animate||document.documentElement.dataset.efectos!=='si'||titulo.querySelector('.lk-luz'))return
  // Posiciones en relación con las dos líneas de la pregunta, incluso en el teléfono.
  const luces=[[-2,22,45,-8,-15],[15,5,24,-3,-18],[38,43,27,2,-15],
    [72,3,39,6,-16],[99,34,53,9,-13],[58,66,40,12,-9],
    [49,92,23,7,10],[-1,85,26,-8,9]]
  luces.forEach(([x,y,tam,dx,dy],i)=>{
    const luz=document.createElement('span')
    luz.className='lk-luz'
    luz.setAttribute('aria-hidden','true')
    luz.style.left=x+'%';luz.style.top=y+'%';luz.style.fontSize=tam+'%'
    titulo.append(luz)
    const brillo=luz.animate([
      {transform:'translate(-50%,-50%) rotate(-18deg) scale(.08)',opacity:0},
      {transform:'translate(-50%,-50%) rotate(0deg) scale(1.1)',opacity:1,offset:.39},
      {transform:'translate('+(-50+dx*2)+'%,'+(-50+dy*2)+'%) rotate(18deg) scale(.08)',opacity:0}
    ],{duration:545+(i%3)*67,delay:i*61,easing:'ease-out',fill:'both'})
    brillo.finished.catch(()=>{}).finally(()=>luz.remove())
  })
}
titulo?.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')destellar()})
titulo?.addEventListener('click',destellar)
window.addEventListener('klein-efectos',()=>{
  if(document.documentElement.dataset.efectos==='no')titulo?.querySelectorAll('.lk-luz').forEach(l=>l.remove())
})
$('#juntas')?.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))destellar()})

function observar(elemento,funcion,margen='0px',una=true){
  if(!elemento)return
  if(!('IntersectionObserver' in window))return funcion(true)
  const obs=new IntersectionObserver(([entrada])=>{
    if(!entrada.isIntersecting&&una)return
    if(una)obs.disconnect()
    funcion(entrada.isIntersecting)
  },{rootMargin:margen})
  obs.observe(elemento)
}
const obs=$('[data-abrir-regalo]')
let carga
function mostrar(){
  if(carga)return carga
  for(const archivo of ['papel','caja']){
    const css=document.createElement('link')
    css.rel='stylesheet';css.href=new URL('./'+archivo+'.css',import.meta.url)
    document.head.append(css)
  }
  carga=import('./caja.js').then(({preparar})=>preparar()).catch(()=>{
    $('#caja').innerHTML='<a class="lk-pill" href="/laboratorio/cartas/">Ir a las cartas ↗</a>'
    return null
  })
  return carga
}
obs?.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  e.preventDefault()
  const abrir=await mostrar()
  if(abrir)abrir()
  else location.assign(obs.href)
})
observar($('#caja'),mostrar,'420px 0px')
