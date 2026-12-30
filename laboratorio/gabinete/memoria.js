// Un único pasaporte para las muestras de este navegador.
import {esDibujo} from './dibujo.js'
export const clave='klein-gabinete-local-v1'
export const premios=['luz','forma','ritmo']
export const tecnica=['Collage','Línea','Puntos']
export const sujeto=['Una pera','Una flor','Un pájaro']
export const limites=['Dos colores','Tres formas','Sin negro']
export const cartas=[
  {familia:'Mirar',nombre:'Pico de hilo',frase:'Mirar también es dibujar.',consigna:'Elegí un objeto de tu mesa. Dibujalo sin levantar el lápiz. ¿Qué descubriste al mirarlo de nuevo?'},
  {familia:'Crear',nombre:'Flor de papel',frase:'Una forma puede crecer.',consigna:'Dibujá un pétalo. Repetilo tres veces, cambiando el tamaño o la dirección. ¿Cuándo empieza a parecer una flor?'},
  {familia:'Comunicar',nombre:'Pera de tinta',frase:'Lo que dejás afuera también cuenta.',consigna:'Dibujá una pera con tres marcas. Probá una curva, una mancha y una hoja. ¿Qué parte la vuelve reconocible?'}
]
export const giros=[
  ['Línea continua','Elegí una hoja. Seguí su borde sin levantar el lápiz y terminá en una nervadura.'],
  ['Collage','Imaginá tres retazos. Dibujá sus siluetas, superponelas y buscá un animal entre los bordes.'],
  ['Aguada','Con el pincel hacé tres capas de tinta, de clara a oscura. Dejá una ventana de luz.'],
  ['Puntillismo','Dibujá una nube usando puntos. Juntalos de un lado para darle peso.'],
  ['Estampado','Inventá un sello sencillo y repetilo tres veces. Girá el último para cambiar el ritmo.'],
  ['Trama cruzada','Dibujá un rincón de tu casa con líneas paralelas. Cruzá un segundo grupo en la sombra.']
]
const entero=(v,max=2)=>Number.isInteger(v)&&v>=0&&v<=max
const opciones=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(a=>entero(a))
export const nueva=()=>({paso:0,carta:0,abiertas:[],rodillos:[0,0,0],giro:0,raspadas:[],extra:[],regalos:[],sellos:[],album:[],fotos:[],varita:false})
export const indice=([a,b,c])=>9*a+3*b+c
export const codigo=n=>[Math.floor(n/9)%3,Math.floor(n/3)%3,n%3]
export function reto([a,b,c]){
  const material=['recortes','líneas','puntos'][b]
  return 'Creá '+sujeto[a].toLocaleLowerCase('es')+' con '+material+[' de solo dos colores.',' en tres formas.',' sin usar negro.'][c]
}
export function valida(p){
  if(!p||typeof p!=='object'||typeof p.id!=='string')return false
  if(p.id==='pera')return entero(p.opcion)&&p.trazo===undefined
  if(/^maquina-(?:[0-9]|1\d|2[0-6])$/.test(p.id))return entero(p.opcion)&&entero(p.tinta)&&p.trazo===undefined
  return /^(carta-[0-2]|giro-[0-5]|paleta|libre)$/.test(p.id)&&esDibujo(p.trazo)
}
function copiaPieza(p){
  if(p.trazo)return {id:p.id,trazo:p.trazo.map(s=>s.slice())}
  return p.id==='pera'?{id:p.id,opcion:p.opcion}:{id:p.id,opcion:p.opcion,tinta:p.tinta}
}
export function normalizar(raw){
  const v=nueva()
  if(!raw||typeof raw!=='object')return v
  const items=(k,f,n=50)=>Array.isArray(raw[k])?[...new Set(raw[k].slice(0,n).filter(f))]:[]
  v.paso=entero(raw.paso,3)?raw.paso:0
  v.carta=entero(raw.carta)?raw.carta:0
  v.giro=entero(raw.giro,5)?raw.giro:0
  v.rodillos=opciones(raw.rodillos,3)?raw.rodillos.slice():[0,0,0]
  v.abiertas=items('abiertas',n=>entero(n))
  v.raspadas=items('raspadas',n=>entero(n))
  v.varita=raw.varita===true
  v.album=items('album',valida).slice(0,50).map(copiaPieza)
  v.album=v.album.filter((p,i,a)=>i===a.findIndex(q=>q.id===p.id))
  v.sellos=v.album.map(p=>p.id)
  v.extra=items('extra',n=>premios.includes(n)).slice(0,v.sellos.length)
  v.regalos=items('regalos',n=>n==='ticket'||n==='llave'&&v.sellos.length>0)
  v.fotos=items('fotos',valida,12).map(copiaPieza)
  if(v.album.length)v.paso=3
  else if(v.paso===3)v.paso=2
  return v
}
export function registrar(v,pieza){
  if(!valida(pieza))throw Error('Revisá la pieza antes de guardarla.')
  const primera=!v.sellos.includes(pieza.id)
  v.album=[copiaPieza(pieza),...v.album.filter(q=>q.id!==pieza.id)]
  if(primera)v.sellos.push(pieza.id)
  v.paso=3
  return primera
}
export const saldo=v=>v.sellos.length-v.extra.length
export function canje(v,id){
  if(!premios.includes(id)||v.extra.includes(id)||saldo(v)<1)return false
  v.extra.push(id);return true
}
export function instantanea(v,p){
  if(!valida(p)||v.fotos.length>=12||v.fotos.some(q=>JSON.stringify(q)===JSON.stringify(copiaPieza(p))))return false
  v.fotos.unshift(copiaPieza(p));return true
}
export function proxima(v){
  if(v.paso===3)return '/laboratorio/pasaporte/#serie'
  return v.paso===2?'/laboratorio/pasaporte/#ejercicio':v.paso===1?'/laboratorio/cartas/':'/#regalo'
}
export function avances(v,paso){v.paso=Math.max(v.paso,Math.min(2,paso))}
let temporal=nueva(),fallo=false
export const persistente=()=>!fallo
export function leer(){
  if(!fallo){
    try{
      const texto=localStorage.getItem(clave)
      temporal=texto&&texto.length<=1800000?normalizar(JSON.parse(texto)):nueva()
    }catch{fallo=true}
  }
  return normalizar(temporal)
}
export function cambiar(operacion){
  const v=leer()
  operacion(v)
  temporal=normalizar(v)
  if(!fallo){
    try{localStorage.setItem(clave,JSON.stringify(temporal))}catch{fallo=true}
  }
  if(typeof window!=='undefined')window.dispatchEvent(new Event('klein-progreso'))
  return temporal
}
export function reiniciar(){
  try{localStorage.removeItem(clave);fallo=false}catch{fallo=true}
  temporal=nueva()
  if(typeof window!=='undefined')window.dispatchEvent(new Event('klein-progreso'))
}
