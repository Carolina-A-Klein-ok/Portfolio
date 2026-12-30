import {libro,combinar,pagina,etiqueta} from './maquina.js'
import {$,todos,enlace,iluminar,verPasos,reducir,enfocar} from './comun.js'
import {leer,cambiar,reto,avances} from './memoria.js'

export function montar(raiz,abierto=false){
  // Conservamos el progreso de quienes empezaron con el diseño anterior.
  let hojas=leer().rodillos
  raiz.innerHTML=`<section class="lm-lienzo">
    <div class="lm-cuaderno">${libro(hojas)}</div>
    <div class="lm-llamada">
      <h1>La máquina <i>de ideas.</i></h1>
      <p id="lm-reto" role="status"></p>
      <div class="lm-acciones">
        <button id="lm-abrir" class="g-boton">Combinar ideas ${enlace}</button>
        <button id="lm-iniciar" class="g-boton" hidden>Empezar el desafío ${enlace}</button>
        <button id="lm-otra" class="g-sub" hidden>Otra combinación</button>
      </div>
    </div>
  </section><div data-pasos="normal" class="g-zocalo"></div>
  <nav class="g-probar" aria-label="Más propuestas"><a href="/laboratorio/cartas/">Abrir una carta →</a><a href="/laboratorio/pasaporte/">Una pera, tres miradas →</a><a href="/laboratorio/gabinete/#hoy">Una idea para hoy →</a></nav>`
  const tapas=todos('.lm-solapa',raiz)
  const inicio=$('#lm-abrir'),practicar=$('#lm-iniciar'),otra=$('#lm-otra')
  let ocupada=false
  function proponer(){
    const foco=document.activeElement===inicio
    inicio.hidden=true
    practicar.hidden=otra.hidden=false
    if(foco)practicar.focus({preventScroll:true})
    $('#lm-reto').textContent=reto(hojas)
  }
  function pasar(i){
    const todas=i===undefined
    const nueva=combinar(hojas,i)
    for(const [k,tapa] of tapas.entries()){
      if(!todas&&k!==i)continue
      const hoja=$('.lm-hoja',tapa),previa=$('.lm-previa',tapa)
      if(previa)previa.remove()
      const plantilla=document.createElement('template')
      plantilla.innerHTML=pagina(k,nueva[k])
      hoja.before(plantilla.content)
      tapa.setAttribute('aria-label',etiqueta(k,nueva[k]))
      if(reducir()||!hoja.animate)hoja.remove()
      else{
        hoja.classList.add('lm-previa')
        const fase=todas?35*k:0
        const vuelta=hoja.animate([
          {transform:'rotateX(0deg)',opacity:1},
          {transform:'rotateX(76deg)',opacity:1,offset:.63},
          {transform:'rotateX(129deg)',opacity:0}
        ],{duration:310,delay:fase,easing:'cubic-bezier(.42,.07,.26,1)',fill:'both'})
        vuelta.finished.catch(()=>{}).finally(()=>hoja.remove())
        iluminar(tapa,true)
      }
    }
    hojas=nueva
    cambiar(v=>{v.rodillos=hojas.slice();avances(v,2)})
    proponer()
  }
  if(abierto)proponer()
  tapas.forEach((t,k)=>t.onclick=()=>pasar(k))
  otra.onclick=inicio.onclick=()=>pasar()
  practicar.onclick=async()=>{
    if(ocupada)return
    ocupada=true
    try{
      const {practica}=await import('./pasaporte.js')
      if(!practicar.isConnected)return
      practica(raiz,hojas.slice(),()=>montar(raiz,true))
      enfocar(raiz)
    }finally{ocupada=false}
  }
  verPasos(false)
}
