import {$,enlazarPasos,verPasos,enfocar} from './comun.js'
import {definiciones} from './arte.js'
import {leer} from './memoria.js'
const pagina=document.body.dataset.escena
const obra=$('#obra')
document.body.insertAdjacentHTML('afterbegin',definiciones())
enlazarPasos()
let turno=0
async function abrir(primerIngreso=false){
  const vez=++turno
  $('.g-anuncio').textContent=''
  const escena=location.hash==='#serie'&&leer().album.length?'serie':pagina
  document.body.dataset.vista=escena
  const preparar={
    cartas:()=>import('./cartas.js'),
    taller:()=>import('./taller.js'),
    pasaporte:()=>import('./pasaporte.js'),
    gabinete:()=>import('./armario.js'),
    serie:()=>import('./galeria.js')
  }
  try{
    const {montar}=await preparar[escena]()
    if(vez!==turno)return
    await montar(obra)
    verPasos(false)
    if(!primerIngreso)enfocar(obra)
  }catch(e){
    if(vez!==turno)return
    obra.innerHTML='<div class="g-preparar"><h1>Volvé a abrir el taller.</h1><p>La práctica no pudo cargarse.</p><a href="/laboratorio/">Ver los recursos gratuitos →</a></div>'
    console.error('No se pudo abrir la práctica.',e.message)
  }
}
addEventListener('hashchange',()=>abrir())
addEventListener('pageshow',e=>{if(e.persisted)abrir(true)})
abrir(true)
