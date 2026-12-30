import {leer,cambiar,registrar,persistente,codigo,cartas,giros,tecnica,sujeto,limites,instantanea} from './memoria.js'
import {$,todos,aviso,abrirDialogo,fuentes,bajar,iluminar,verPasos,enfocar} from './comun.js'
import {trazar} from './dibujo.js'
import {estampa} from './estampas.js'
import {marca} from './marca.js'

export const peras=[[0,1,2,0,0],[0,2,2,0,0],[0,1,2,1,0]]
export const nombres=['Línea','Puntos','Trama']
export const variantes=[['Recortes','Tiras','Mosaico'],['Contorno','Trama','Gesto'],['Aire','Racimo','Sombra']]
export function tituloPieza(p){
  const [tipo,n]=p.id.split('-')
  if(tipo==='pera')return 'Una pera · '+nombres[p.opcion]
  if(tipo==='carta')return cartas[+n].nombre
  if(tipo==='giro')return giros[+n][0]
  if(tipo==='maquina'){
    const [a,b,c]=codigo(+n)
    return [sujeto[a],tecnica[b],limites[c]].join(' · ')
  }
  return tipo==='paleta'?'Tres tintas':'Dibujo libre'
}
export function figura(ctx,lado,p,i=2){
  ctx.save()
  try{
    const [tipo,n]=p.id.split('-')
    if(tipo==='pera'){
      const opciones=p.opcion===1?[0,2,1]:p.opcion===0?[2,1,0]:[0,1,2]
      estampa(ctx,lado,...peras[opciones[i]])
    }else if(tipo==='maquina'){
      const [a,b,c]=codigo(+n)
      estampa(ctx,lado,a,b,c,(p.opcion+i+1)%3,p.tinta)
    }else if(i===2)trazar(ctx,lado,p.trazo)
    else if(i===0){
      const otra=p.trazo.map(([,g,,...xy])=>[0,g,0,...xy])
      ctx.translate(lado,0);ctx.scale(-1,1)
      trazar(ctx,lado,otra)
    }else{
      for(const [x,y,c] of [[.05,.08,0],[.53,.08,1],[.29,.51,2]]){
        ctx.save();ctx.translate(lado*x,lado*y)
        trazar(ctx,lado*.42,p.trazo.map(([,g,h,...xy])=>[c,g,h,...xy]))
        ctx.restore()
      }
    }
  }finally{ctx.restore()}
}
export function pintar(canvas,pieza,i=2,lado=550){
  canvas.width=canvas.height=lado
  figura(canvas.getContext('2d'),lado,pieza,i)
}
export function polaroid(i,opacidad=''){
  return `<figure class="g-polaroid ${opacidad}"><canvas width="540" height="540" role="img" aria-label="Pieza ${i+1}"></canvas></figure>`
}

export async function poster(pieza,sola=false,cuadrada=false){
  await fuentes()
  const canvas=document.createElement('canvas')
  canvas.width=sola?1600:cuadrada?1800:2560
  canvas.height=sola?1600:cuadrada?1800:1540
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  ctx.fillStyle='#fbf6e9';ctx.fillRect(0,0,w,h)
  if(sola){figura(ctx,w,pieza);return canvas}
  ctx.save()
  ctx.fillStyle='#be0025';ctx.translate(w*.055,h*.069);ctx.scale(.96,.96)
  ctx.fill(new Path2D(marca));ctx.restore()
  ctx.fillStyle='#101011';ctx.font='700 41px "DM Sans"';ctx.textBaseline='middle'
  ctx.fillText('LABORATORIO KLEIN',w*.055+120,h*.069+52)
  ctx.textAlign='right';ctx.font='500 39px "DM Sans"';ctx.fillText('Pasaporte creativo     /     03',w*.945,h*.069+52)
  ctx.lineWidth=2;ctx.strokeStyle='#201811';ctx.beginPath();ctx.moveTo(w*.055,h*.18);ctx.lineTo(w*.945,h*.18);ctx.stroke()
  const top=cuadrada?590:352,lado=w*.272,sep=(w*.89-lado*3)/2
  for(let i=0;i<3;i++){
    ctx.save()
    ctx.translate(w*.055+(lado+sep)*i,top)
    ctx.fillStyle='#f4e5cc';ctx.fillRect(0,0,lado,lado)
    figura(ctx,lado,pieza,i)
    ctx.textAlign='center';ctx.font='italic 400 63px "Instrument Serif"';ctx.fillStyle='#101011'
    ctx.fillText('0'+(i+1),lado/2,lado+70)
    ctx.restore()
  }
  ctx.textAlign='left';ctx.font='600 118px "DM Sans"';ctx.fillStyle='#101011'
  const ancho=ctx.measureText('Mi primera').width
  ctx.fillText('Mi primera',w*.055,h-212)
  ctx.font='italic 400 155px "Instrument Serif"';ctx.fillStyle='#be0025'
  ctx.fillText('serie.',w*.055+ancho+40,h-221)
  ctx.fillStyle='#101011';ctx.font='480 41px "DM Sans"'
  if(cuadrada)ctx.fillText(tituloPieza(pieza),w*.055,h-95)
  else{ctx.textAlign='right';ctx.fillText(tituloPieza(pieza),w*.945,h-195)}
  return canvas
}

let preparada=false
export function guardarObra(pieza){
  preparada=false
  cambiar(v=>{preparada=registrar(v,pieza)})
  location.hash='serie'
}
export async function recuerdo(boton,pieza){
  let sumada=false
  const v=cambiar(s=>{sumada=instantanea(s,pieza)})
  const repetida=v.fotos.some(p=>JSON.stringify(p)===JSON.stringify(pieza))
  const texto=sumada?'Instantánea guardada en tu álbum':repetida?'Esta versión ya está en tu álbum':'Tu álbum tiene 12 piezas. Hacé lugar en la cámara.'
  boton.textContent=texto
  if(sumada)iluminar(boton,true)
  aviso(texto)
}
async function compartir(pieza){
  const modal=abrirDialogo('Compartir mi serie',`<p>Prepará una versión cuadrada para guardar en tu dispositivo. Vos decidís si querés mostrarla. Desde acá no se envía nada.</p><div class="g-social"></div><button class="g-boton" disabled>Descargar versión cuadrada ↓</button>`)
  const lienzo=await poster(pieza,false,true)
  if(!modal.open)return
  $('.g-social',modal).append(lienzo)
  const b=$('.g-boton',modal)
  b.disabled=false;b.onclick=()=>bajar(lienzo,'Klein-Mi-serie-cuadrada')
}
export function montar(raiz){
  const v=leer(),p=v.album[0]
  if(!p){location.replace('/laboratorio/pasaporte/');return}
  const nombre=tituloPieza(p)
  const volver=p.id==='pera'?'/laboratorio/pasaporte/#ejercicio':p.id.startsWith('maquina-')?'/laboratorio/taller/':p.id.startsWith('carta-')?'/laboratorio/cartas/':'/laboratorio/gabinete/#caja'
  raiz.innerHTML=`<section class="g-serie">
    <div class="g-cortina" aria-hidden="true"><span></span><span></span></div>
    <div class="g-medalla" data-pasos="premio"></div>
    <h1>Tu primera <i>serie</i><span>.</span></h1>
    <div class="g-trio">${[0,1,2].map(i=>polaroid(i)).join('')}</div>
    <div class="g-acciones"><button class="g-boton" id="descargar-serie">Descargar mi lámina ↓</button><button class="g-sub" id="compartir-serie">Compartir ↗</button></div>
    <p class="g-discreto">Solo se guarda en este navegador. Compartir es opcional.</p>
    <div class="g-logro" role="status">
      <p>${nombre}. ${p.trazo?'A la izquierda, un reflejo. En el centro, una repetición. A la derecha, tu dibujo original.':'La última pieza es tu versión.'}</p>
      <p>${preparada?'Sumaste un sello y tu jardín creció.':'Tu versión está en la vitrina.'} ${v.sellos.length===1?'La llave dorada ya está lista.':''}</p>
      <div class="g-acciones"><button class="g-boton g-sec" id="foto-serie">Guardar instantánea</button>
      <a class="g-boton g-sec" href="/laboratorio/gabinete/#llave">Ver mis recursos ↗</a></div>
      <div class="g-probar"><a href="${volver}">Volver a practicar</a><a href="/laboratorio/gabinete/#camara">Ver el álbum</a><a href="/laboratorio/gabinete/#telon">Mi exposición</a></div>
    </div>
  </section>`
  preparada=false
  verPasos()
  todos('.g-trio canvas',raiz).forEach((c,i)=>{
    pintar(c,p,i,760)
    c.setAttribute('aria-label',nombre+', '+(i===2?'tu versión':'variación '+(i+1)))
  })
  $('#descargar-serie').onclick=async()=>bajar(await poster(p),'Klein-Mi-primera-serie')
  $('#compartir-serie').onclick=()=>compartir(p)
  $('#foto-serie').onclick=e=>recuerdo(e.currentTarget,p)
  if(!persistente())$('.g-discreto').textContent='Descargá tu lámina antes de salir. Este navegador no permite conservarla.'
  aviso('Tres de tres. Tu serie está lista.')
  enfocar(raiz)
}
