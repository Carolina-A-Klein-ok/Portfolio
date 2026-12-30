// Quince objetos organizados en tres familias. Todos los regalos son muestras locales.
import {$,todos,enlace,reducir,abrirDialogo,aviso,hojaEstilos,verPasos,fuentes,bajar,iluminar,enfocar} from './comun.js'
import {leer,cambiar,avances,canje,saldo,instantanea,cartas,giros,reiniciar} from './memoria.js'
import {miniatura} from './miniaturas.js'
import {cromo} from './arte.js'
const grupos=[['descubrir','Descubrir'],['crear','Crear'],['celebrar','Celebrar']]
const breves={
  regalo:'Regalo',sobre:'Carta',llave:'Llave',maquina:'Máquina de ideas',hoy:'Una idea para hoy',
  varita:'Varita',caja:'Herramientas',cartas:'Colección',paleta:'Paleta',camara:'Instantánea',
  ticket:'Ticket dorado',trofeo:'Trofeo',sellos:'Sellos',jardin:'Jardín',telon:'Exposición'
}
const gabinete=[
  ['regalo','Regalo sorpresa','Tres cartas ilustradas para empezar.','/#regalo'],
  ['sobre','Sobre secreto','Una consigna de Carolina para dibujar.','/laboratorio/cartas/'],
  ['llave','Llave dorada','Una plantilla para experimentar con tramas.'],
  ['maquina','Máquina de ideas','Un objeto, una técnica y un límite.','/laboratorio/taller/'],
  ['hoy','Una idea para hoy','Seis ejercicios para soltar la mano.'],
  ['varita','Varita creativa','Un trazo de luz descubre una herramienta.'],
  ['caja','Caja de herramientas','Un instrumento por cada desafío diferente.'],
  ['cartas','Cartas coleccionables','Mirar, crear y comunicar.'],
  ['paleta','Paleta misteriosa','Raspá las tres muestras para ver sus tintas.'],
  ['camara','Cámara instantánea','Hacé una copia de tu obra y mirá cómo cambió.'],
  ['ticket','Ticket dorado','Una hoja de señaladores para recortar.'],
  ['trofeo','Trofeo de autor','Una vitrina para tus primeros hitos.'],
  ['sellos','Sellos de papel','Canjealos por láminas para imprimir.'],
  ['jardin','Jardín creativo','Tu jardín crece con cada práctica nueva.'],
  ['telon','El gran telón','Abrí tu exposición de tres piezas.']
]
const entregas={
  llave:['El peso de la trama','Practicá tres maneras de dibujar la luz con líneas.'],
  ticket:['Tres marcapáginas','Recortá un señalador para cada lectura.'],
  luz:['Una escena, tres luces','Doce tonos para contar una misma escena.'],
  forma:['Un pájaro en piezas','Mirá cómo un ave se construye con formas sencillas.'],
  ritmo:['Una tira, tres tiempos','Una pequeña historia en un acordeón de papel.']
}
const ruta=i=>'#'+grupos[i][0]
const boton=(id,nombre,estilo='')=>`<button id="${id}" class="g-boton ${estilo}">${nombre}</button>`
const invitacion=`<a class="g-boton" href="/laboratorio/pasaporte/">Hacer la primera práctica ${enlace}</a>`
const titulo=n=>{
  const partes=n.split(' '),corte=partes.length>3?2:1
  if(partes.length===1)return `<h2>${n}<i>.</i></h2>`
  return `<h2>${partes.slice(0,corte).join(' ')} <i>${partes.slice(corte).join(' ')}.</i></h2>`
}
const describe=(n,texto)=>titulo(n)+`<p>${texto}</p>`
const tam=t=>t===1?'1 sello':t+' sellos'
const inicial=()=>'<p class="ga-nota">Recurso gratuito para usar en casa.</p>'
const nivel=v=>Math.min(12,v.sellos.length)
function pie(){
  return `<div class="ga-pie">
   <div data-pasos="gabinete"></div>
   <div class="ga-enlaces"><p>Los dibujos quedan en este navegador, a la vista de quien use este perfil. No se envían a ningún servidor.</p><button id="ga-limpiar" class="g-sub">Reiniciar pasaporte</button></div>
  </div>`
}
export async function montar(raiz){
  hojaEstilos('miniaturas')
  const v=leer(),ancla=location.hash.slice(1)
  const hash=ancla==='ruleta'?'hoy':ancla==='fichas'?'sellos':ancla
  const indice=gabinete.findIndex(r=>r[0]===hash)
  const fila=indice<0?Math.max(0,grupos.findIndex(g=>g[0]===hash)):Math.floor(indice/5)
  const links=grupos.map(([k,t],n)=>`<a href="#${k}" ${n===fila?'aria-current="page"':''}>${t}</a>`).join('')
  const seccion=indice<0?null:gabinete[indice]
  const id=seccion?.[0]
  document.body.dataset.vista=seccion?'objeto':'gabinete'
  const regreso=$('.g-top .g-gab')
  if(regreso){
    regreso.hidden=!seccion
    regreso.href='/laboratorio/gabinete/'+ruta(fila)
  }
  raiz.innerHTML=`<div class="ga-pagina">
    <h1 class="g-oculto">${seccion?seccion[1]:'Gabinete de curiosidades. '+grupos[fila][1]}</h1>
    ${!seccion?`<div class="ga-indice">
       <nav aria-label="Familias del Gabinete">${links}</nav>
       <div class="ga-saldo"><a href="#sellos"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M1 3H35V33H1Z" stroke="currentColor" fill="none" stroke-dasharray="3 2" stroke-width="2"/><use href="#lk-marca" fill="currentColor" x="4" y="4" width="28" height="28"/></svg><span>${tam(saldo(v))}</span></a></div>
    </div><div class="ga-grupo">${gabinete.slice(5*fila,5*fila+5).map(([k,t,d,u])=>`
      <a href="${u||'#'+k}" class="ga-puerta" aria-describedby="ayuda-${k}">
       <div class="ga-muestra">${miniatura(k,nivel(v))}</div><h2>${breves[k]}</h2><span class="ga-ayuda" id="ayuda-${k}">${d}</span>
      </a>`).join('')}</div>`:`<section class="ga-objeto" data-objeto="${id}">
       <div class="ga-ilustra">${id==='hoy'?'':miniatura(id,nivel(v))}</div>
       <div class="ga-panel"></div>
     </section>`}
     <div id="ga-resumen">${pie()}</div>
   </div>`
  $('#ga-limpiar').onclick=()=>{
    const modal=abrirDialogo('¿Empezar de nuevo?',
     `<p>Vas a borrar las cartas abiertas, los sellos, las láminas desbloqueadas, el álbum y las versiones de este navegador. Las descargas se conservan. Si querés guardar las imágenes, descargalas primero.</p>
     ${boton('ga-mantener','Conservar todo','g-sec')}${boton('ga-reiniciar','Borrar mi pasaporte')}`)
    $('#ga-mantener',modal).onclick=()=>modal.close()
    $('#ga-reiniciar',modal).onclick=()=>{reiniciar();modal.close();location.replace('/laboratorio/gabinete/')}
  }
  if(id){
    const visual=$('.ga-ilustra'),panel=$('.ga-panel')
    if(seccion[3])panel.innerHTML=describe(seccion[1],seccion[2])+`<a href="${seccion[3]}" class="g-boton">Empezar ${enlace}</a>`
    else{
      const abrir={llave:usarRegalo,ticket:usarRegalo,hoy,varita:varita,caja:caja,cartas:coleccion,paleta:paleta,camara:camara,trofeo:trofeo,sellos,jardin:jardin,telon:telon}
      await abrir[id]({raiz,visual,panel,v,id})
    }
  }
  todos('.ga-puerta').forEach(a=>{a.addEventListener('pointerenter',()=>iluminar($('.ga-muestra',a)));a.addEventListener('focus',()=>iluminar($('.ga-muestra',a)))})
  verPasos(false)
}
function resumen(v){
  const nodo=$('.ga-saldo span')
  if(nodo)nodo.textContent=tam(saldo(v))
  verPasos()
}
function animar(elemento,fin=360){
  if(reducir()||!elemento.animate)return
  elemento.animate([{transform:'rotate(0) scale(1)'},{transform:'rotate('+fin*.7+'deg) scale(1.1)',offset:.64},{transform:'rotate('+fin+'deg) scale(1)'}],{duration:375,easing:'ease-out'})
}
function guia(id){
  return `<button data-imprimir="${id}" class="g-boton">Descargar lámina ↓</button><p class="ga-nota">PNG · A4 vertical · Ajustar al área imprimible</p>`
}
function impresiones(panel){
  for(const b of todos('[data-imprimir]',panel))b.onclick=async()=>{
    const id=b.dataset.imprimir,v=leer()
    if(![...v.regalos,...v.extra].includes(id)){aviso('Abrí el recurso primero.');return}
    b.disabled=true
    try{
      const [{lamina}]=await Promise.all([import('./extras.js'),fuentes()])
      const c=document.createElement('canvas')
      lamina(id,c)
      if(await bajar(c,'Klein-'+id+'-A4'))b.textContent='Volver a descargar ↓'
    }catch{b.textContent='Reintentar la descarga'}
    finally{b.disabled=false}
  }
}
function usarRegalo({id,v,panel,visual}){
  const llave=id==='llave'
  function estado(){
    const esta=leer().regalos.includes(id)
    panel.innerHTML=`<p class="g-kicker">${llave?'Llave dorada':'Ticket dorado · N.º 007'}</p>`+
     (esta?describe(...entregas[id])+guia(id):
      llave&&!v.sellos.length?describe('La primera llave','Guardá tu primera versión para abrir la plantilla de tramas.')+invitacion:
      describe(llave?'Una puerta nueva':'Un ticket para leer',llave?'Terminaste un desafío. Girá la llave para abrir la plantilla.':'Este ticket de colección abre tres señaladores. No es una reserva ni un presupuesto.')+
      boton('ga-abrir',llave?'Girar la llave':'Abrir mi ticket'))+inicial()
    if(esta)impresiones(panel)
    else if($('#ga-abrir'))$('#ga-abrir').onclick=()=>{
      cambiar(s=>{if(!s.regalos.includes(id)&&(!llave||s.sellos.length))s.regalos.push(id)})
      animar(visual,llave?360:0);iluminar(visual,true)
      estado();$('[data-imprimir]',panel)?.focus({preventScroll:true})
    }
  }
  estado()
}
async function dibujar(raiz,id,nombre,consigna,herramienta){
  const {estudio}=await import('./pasaporte.js')
  estudio(raiz,id,nombre,consigna,herramienta,async()=>{await montar(raiz);enfocar(raiz)})
}
function hoy({raiz,v,visual,panel}){
  let n=v.giro,abierto=false
  visual.innerHTML=`<button id="ga-libreta" aria-label="Abrir el cuaderno" aria-expanded="false" aria-controls="ga-propuesta">
   <span class="ga-paginas"></span>
   <span class="ga-papel"><span class="ga-interior"></span></span>
   <span class="ga-tapa"><svg aria-hidden="true" viewBox="0 0 300 360">
    <path fill="#0a379e" fill-rule="evenodd" d="M23 339Q44 269 91 230C81 135 141 80 283 29C265 177 229 177 101 231C56 274 44 305 33 342Q26 350 23 339Z M101 215Q117 136 234 77C212 100 161 121 125 179Q151 162 212 152C181 168 152 161 101 215Z"/>
   </svg></span></button>`
  panel.innerHTML=`<h2>Una idea <i>para hoy.</i></h2><div id="ga-propuesta" role="status"></div>
  ${boton('ga-abrir','Descubrir mi consigna '+enlace)}
  <button id="ga-hacer" hidden class="g-boton">Probar la idea ${enlace}</button>
  <button id="ga-otra" hidden class="g-sub">Otra consigna</button>`
  const libro=$('#ga-libreta'),hacer=$('#ga-hacer'),otra=$('#ga-otra'),abrir=$('#ga-abrir')
  function descubrir(){
    const foco=document.activeElement===abrir
    n=!abierto&&v.paso===0
      ? Math.floor(Math.random()*giros.length)
      : (n+1+Math.floor(Math.random()*(giros.length-1)))%giros.length
    const [tema,consigna]=giros[n]
    const interior=$('.ga-interior',libro)
    interior.innerHTML=`<b>${tema}</b><span>${consigna}</span>`
    interior.setAttribute('aria-hidden','true')
    libro.setAttribute('aria-expanded','true')
    libro.setAttribute('aria-label','Pasar a otra consigna')
    $('#ga-propuesta').innerHTML=`<p class="g-oculto">${tema}. ${consigna}</p>`
    if(abierto&&!reducir())interior.animate([{transform:'rotateY(-25deg)',opacity:.2},{transform:'none',opacity:1}],{duration:260})
    abierto=true
    abrir.hidden=true;hacer.hidden=otra.hidden=false
    if(foco)hacer.focus({preventScroll:true})
    cambiar(s=>{s.giro=n;avances(s,2)})
    iluminar(libro,true)
  }
  libro.onclick=abrir.onclick=otra.onclick=descubrir
  hacer.onclick=()=>dibujar(raiz,'giro-'+n,...giros[n],n===2?'pincel':'lapiz')
}
function varita({v,panel,visual}){
  function herramienta(){
    panel.innerHTML=describe('Dibujar en espejo','Mové el lápiz o usá las flechas. Elegí cuántas veces querés repetir el trazo.')+
      '<div class="ga-simetria" role="group" aria-label="Repeticiones">'+[3,6,9].map(n=>`<button aria-pressed="${n===6}" data-rep="${n}">${n} veces</button>`).join('')+'</div>'+
      boton('ga-bajar-forma','Guardar mi motivo ↓')+boton('ga-vaciar','Borrar y probar','g-sec')
    visual.innerHTML='<canvas class="ga-sello" width="1000" height="1000" tabindex="0" aria-label="Editor de simetría. Usá las flechas para trazar y la tecla Inicio para volver al centro."></canvas>'
    const c=$('canvas',visual),ctx=c.getContext('2d')
    let cantidad=6,abajo=false,xy=[500,500],lineas=[[500,500,625,390],[625,390,640,266],[640,266,520,375],[520,375,500,500]]
    function pintar(){
      ctx.fillStyle='#fcfaf4';ctx.fillRect(0,0,1000,1000)
      ctx.save()
      ctx.translate(500,500);ctx.lineWidth=7;ctx.lineCap='round'
      for(let i=0;i<cantidad;i++){
        ctx.rotate(2*Math.PI/cantidad)
        ctx.strokeStyle=['#1235a5','#be0025','#966d2d'][i%3]
        ctx.beginPath()
        for(const [a,b,x,y] of lineas){ctx.moveTo(a-500,b-500);ctx.lineTo(x-500,y-500)}
        ctx.stroke()
      }
      ctx.restore()
    }
    function linea(x,y){
      if(lineas.length>=2800){aviso('Guardá el motivo para probar otro.');return}
      const limitar=n=>Math.min(990,Math.max(10,n))
      const punto=[limitar(x),limitar(y)]
      lineas.push([...xy,...punto]);xy=punto
      pintar()
    }
    function punto(e){
      const r=c.getBoundingClientRect()
      return [(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*1000/r.height]
    }
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);abajo=true;xy=punto(e);linea(...xy)}
    c.onpointermove=e=>{if(abajo)linea(...punto(e))}
    c.onpointerup=c.onlostpointercapture=c.onpointercancel=()=>{abajo=false}
    c.onkeydown=e=>{
      if(e.key==='Home'){e.preventDefault();xy=[500,500];return}
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
      if(!dir)return
      e.preventDefault()
      linea(xy[0]+dir[0]*30,xy[1]+dir[1]*30)
    }
    todos('[data-rep]').forEach(b=>b.onclick=()=>{
      cantidad=Number(b.dataset.rep)
      todos('[data-rep]').forEach(q=>q.setAttribute('aria-pressed',String(q===b)))
      pintar()
    })
    $('#ga-vaciar').onclick=()=>{xy=[500,500];lineas=[];pintar();c.focus()}
    $('#ga-bajar-forma').onclick=()=>bajar(c,'Klein-Simetria')
    pintar()
  }
  if(v.varita)return herramienta()
  panel.innerHTML=describe('Varita creativa','Mové la varita para descubrir una manera de dibujar en tres, seis o nueve direcciones.')+boton('ga-magia','Trazar luz')
  $('#ga-magia').onclick=()=>{
    cambiar(s=>{s.varita=true;avances(s,1)})
    visual.classList.add('ga-rayo')
    herramienta()
    iluminar(visual,true)
    $('.ga-sello').focus({preventScroll:true})
  }
}
function caja({raiz,panel,v}){
  const n=v.sellos.length
  const acciones=['Lápiz','Pincel','Paleta'],tipo=['lapiz','pincel','paleta']
  const tareas=['Dibujá el contorno de una herramienta de tu mesa.','Probá tres manchas que se toquen. ¿Qué figura aparece?','Hacé una composición con tres tintas. Elegí un solo color para el detalle más pequeño.']
  panel.innerHTML=describe('Caja de herramientas',n>2?'Ya reuniste las tres herramientas. Elegí una para trabajar.':'Sumá una herramienta por cada práctica distinta que guardes.')+
    `<div class="ga-instrumentos">${acciones.map((a,i)=>`<button data-tool="${i}" ${n>i?'':'disabled'}>${a}<span>${n>i?'Dibujar ↗':(i+1)+' desafío'+(i?'s':'')}</span></button>`).join('')}</div>`+
    (n<1?invitacion:n<3?'<a class="g-sub" href="/laboratorio/taller/">Hacer un desafío diferente →</a>':'')
  todos('[data-tool]').forEach((el,i)=>el.onclick=()=>{
    if(leer().sellos.length>i)dibujar(raiz,'libre','Dibujo libre',tareas[i],tipo[i])
  })
}
function coleccion({raiz,visual,panel,v}){
  let i=v.carta
  function dibujarCarta(){
    const c=cartas[i]
    visual.innerHTML=`<button type="button" class="ga-naipes" aria-pressed="false" aria-label="Voltear la carta ${c.nombre}">
      <span class="ga-anverso"><svg viewBox="-2 -2 180 250" aria-hidden="true">${cromo(i)}</svg></span>
      <span class="ga-reverso"><b>${c.familia}</b><span>${c.frase}</span></span></button>`
    panel.innerHTML=`<p class="g-kicker">Cartas coleccionables · ${leer().abiertas.length} de 3</p>${describe(c.nombre,c.consigna)}
      <div class="ga-simetria" role="group" aria-label="Familias de cartas">${cartas.map((q,n)=>`<button data-coleccion="${n}" aria-pressed="${n===i}">${q.familia}</button>`).join('')}</div>
      ${boton('ga-voltear','Voltear la carta')}${boton('ga-probar','Dibujar','g-sec')}
      <p><button class="g-sub" id="ga-guardar">Guardar la carta ↓</button></p>`
    const carta=$('.ga-naipes')
    function sumar(){
      cambiar(s=>{avances(s,2);s.carta=i;if(!s.abiertas.includes(i))s.abiertas.push(i)})
      $('.g-kicker',panel).textContent='Cartas coleccionables · '+leer().abiertas.length+' de 3'
    }
    carta.onclick=$('#ga-voltear').onclick=()=>{
      const estado=carta.getAttribute('aria-pressed')!=='true'
      carta.setAttribute('aria-pressed',String(estado))
      $('#ga-voltear').textContent=estado?'Ver ilustración':'Voltear la carta'
      sumar()
      if(estado)aviso(c.frase)
    }
    $('#ga-probar').onclick=()=>{sumar();dibujar(raiz,'carta-'+i,c.nombre,c.consigna,'lapiz')}
    $('#ga-guardar').onclick=async()=>{
      sumar()
      const {descargarCarta}=await import('./cartas.js')
      await descargarCarta(i)
    }
    todos('[data-coleccion]').forEach((b,n)=>b.onclick=()=>{
      i=n;dibujarCarta();$('[data-coleccion="'+n+'"]').focus({preventScroll:true})
    })
  }
  dibujarCarta()
}
function paleta({raiz,visual,panel,v}){
  const codigos=['#1235A5','#BE0025','#24205C']
  visual.innerHTML=`<div class="ga-tintas">${codigos.map((c,i)=>`<button class="ga-tinta" data-color="${i}" aria-label="Revelar color ${i+1}"><span>${c}</span><canvas aria-hidden="true" width="200" height="340"></canvas></button>`).join('')}</div>`
  panel.innerHTML=describe('Paleta misteriosa','Pasá el dedo o el cursor por cada muestra. También podés tocarlas o presionar Intro para revelar el color.')+
    '<div id="ga-ver" aria-live="polite"></div>'
  function texto(){
    const cantidad=leer().raspadas.length
    $('#ga-ver').innerHTML=cantidad===3?'<p>Usá el azul para la forma, el índigo para la sombra y el rojo para un único detalle.</p>'+boton('ga-pena','Probar las tres tintas'):`<p>${cantidad} de 3 colores</p>`
    if(cantidad===3)$('#ga-pena').onclick=()=>dibujar(raiz,'paleta','Tres tintas','Azul para la forma, índigo para la sombra y rojo para un único detalle.','paleta')
  }
  todos('.ga-tinta').forEach((b,i)=>{
    const c=$('canvas',b),ctx=c.getContext('2d')
    b.style.backgroundColor=codigos[i]
    const oro=ctx.createLinearGradient(0,0,200,300)
    ;['#946539','#f3d28e','#b38642','#fae9be','#ce985d'].forEach((tono,n)=>oro.addColorStop(n*.25,tono))
    ctx.fillStyle=oro;ctx.fillRect(0,0,200,340)
    ctx.fillStyle='#5b3619';ctx.font='italic 400 69px "Instrument Serif",serif';ctx.textAlign='center';ctx.fillText('0'+(i+1),100,189)
    ctx.globalCompositeOperation='destination-out'
    let visto=false
    function revelar(guardar){
      if(visto)return
      visto=true
      b.classList.add('ga-revelada');b.setAttribute('aria-label','Color '+(i+1)+' · '+codigos[i])
      if(guardar){
        cambiar(s=>{if(!s.raspadas.includes(i))s.raspadas.push(i);avances(s,1)})
        iluminar(b);texto()
      }
    }
    if(v.raspadas.includes(i))revelar(false)
    const puntos=new Set()
    b.onpointermove=e=>{
      if(visto)return
      const region=c.getBoundingClientRect()
      const x=(e.clientX-region.left)*200/region.width,y=(e.clientY-region.top)*340/region.height
      ctx.beginPath();ctx.arc(x,y,33,0,Math.PI*2);ctx.fill()
      puntos.add(Math.floor(x/26)+':'+Math.floor(y/26))
      if(puntos.size>=12)revelar(true)
    }
    b.onclick=()=>revelar(true)
  })
  texto()
}

async function camara({visual,panel,v}){
  if(!v.album.length){panel.innerHTML=describe('Cámara instantánea','Terminá una práctica para hacer tu primera copia. La cámara ilustra el proceso y nunca accede a la de tu dispositivo.')+invitacion;return}
  const {pintar,tituloPieza,poster}=await import('./galeria.js')
  let actual=0
  visual.insertAdjacentHTML('beforeend','<div class="ga-revelado"><canvas role="img" aria-label="Obra para guardar"></canvas></div>')
  panel.innerHTML=describe('Cámara instantánea','Elegí una de tus obras para conservar esta versión en un álbum de hasta 12 imágenes en este navegador.')+`
  <div class="ga-seleccion">${v.album.length>1?'<button id="ga-prev" aria-label="Obra anterior">←</button>':''}<span id="ga-elegida"></span>${v.album.length>1?'<button id="ga-sig" aria-label="Obra siguiente">→</button>':''}</div>
  ${boton('ga-disparar','Guardar instantánea')}<p role="status" id="ga-estado"></p><div class="ga-album"></div>`
  function ver(){
    const p=v.album[actual]
    pintar($('canvas',visual),p)
    $('#ga-elegida').textContent=tituloPieza(p)
    $('#ga-estado').textContent=''
  }
  function fotos(){
    const q=leer().fotos
    const lista=$('.ga-album',panel)
    lista.innerHTML=`<h3>Mi álbum · ${q.length} / 12</h3><div>${q.map((pieza,j)=>`<button aria-label="Abrir instantánea ${j+1}, ${tituloPieza(pieza)}"><canvas width="190" height="190" aria-hidden="true"></canvas></button>`).join('')}</div>`
    todos('button',lista).forEach((b,j)=>{
      const p=q[j]
      pintar($('canvas',b),p,2,230)
      b.onclick=()=>{
        const modal=abrirDialogo(tituloPieza(p),'<div class="g-social"><canvas></canvas></div>'+boton('ga-png','Descargar PNG ↓')+boton('ga-borrar','Quitar del álbum','g-sec')+'<div class="ga-confirmar" hidden><p>Se va a quitar esta copia del álbum. La práctica sigue en la vitrina.</p>'+boton('ga-confirmado','Quitar esta copia')+'</div>')
        pintar($('canvas',modal),p,2,600)
        $('#ga-png').onclick=async()=>bajar(await poster(p,true),'Klein-Instantanea-'+(j+1))
        $('#ga-borrar').onclick=()=>{$('.ga-confirmar',modal).hidden=false;$('#ga-confirmado').focus()}
        $('#ga-confirmado').onclick=()=>{
          cambiar(s=>{s.fotos=s.fotos.filter(f=>JSON.stringify(p)!==JSON.stringify(f))})
          modal.close();fotos();$('#ga-disparar').focus()
        }
      }
    })
  }
  if(v.album.length>1){
    $('#ga-prev').onclick=()=>{actual=(actual+v.album.length-1)%v.album.length;ver()}
    $('#ga-sig').onclick=()=>{actual=(actual+1)%v.album.length;ver()}
  }
  $('#ga-disparar').onclick=()=>{
    let hecho=false
    const s=cambiar(t=>{hecho=instantanea(t,v.album[actual])})
    $('#ga-estado').textContent=hecho?'Tu instantánea está en el álbum.':s.fotos.some(f=>JSON.stringify(f)===JSON.stringify(v.album[actual]))?'Esta versión ya está en el álbum.':'Hay 12 fotos. Guardá una copia y hacé lugar.'
    if(hecho){
      if(!reducir()){
        $('.ga-revelado').animate([{transform:'translateY(-48%)',opacity:.2},{transform:'translateY(0)',opacity:1}],{duration:392,easing:'ease-out'})
        iluminar(visual,true)
      }
      fotos()
    }
  }
  ver();fotos()
}
function trofeo({v,visual,panel}){
  const n=v.sellos.length
  panel.innerHTML=describe('Trofeo de autor',n?'Esta es tu vitrina. Cada marca corresponde a una práctica diferente.':'Tu primer trofeo te espera al guardar una versión.')+
    `<ol class="ga-hitos">${['Primera obra','Dos caminos','Serie de autor'].map((h,i)=>`<li class="${n>i?'ga-ganado':''}">${n>i?'✦':'○'} &nbsp; ${h} <span>${n>i?'Logrado':i+1+' de 3'}</span></li>`).join('')}</ol>`+
    (n?'<a class="g-boton" href="#telon">Abrir mi exposición ↗</a>':invitacion)
  if(n){animar(visual);iluminar(visual,true)}
}
function sellos({panel,v,visual}){
  function pintar(s){
    panel.innerHTML=describe('Sellos de papel','Cada desafío distinto deja un sello. Podés usarlo para abrir una lámina. Son gratuitos y no vencen.')+
      `<p class="ga-tengo" role="status">${tam(saldo(s))} ${saldo(s)===1?'disponible':'disponibles'} · ${s.extra.length} de 3 láminas</p>
      <ul class="ga-canje">${['luz','forma','ritmo'].map(k=>`<li><div><h3>${entregas[k][0]}</h3><p>${entregas[k][1]}</p></div>
        ${s.extra.includes(k)?`<button data-imprimir="${k}" class="g-sub">Descargar lámina ↓</button>`:`<button data-canje="${k}" class="g-boton" ${saldo(s)>0?'':'disabled'}>Canjear 1 sello</button>`}</li>`).join('')}</ul>`+
      (saldo(s)<1&&s.extra.length<3?'<a class="g-sub" href="/laboratorio/taller/">Hacer otro desafío →</a>':'<p class="ga-nota">PNG · A4 vertical · Ajustar al área imprimible</p>')
    impresiones(panel)
    todos('[data-canje]').forEach(b=>b.onclick=()=>{
      const k=b.dataset.canje
      let ok=false
      const siguiente=cambiar(q=>{ok=canje(q,k)})
      if(ok){aviso('Usaste un sello. Podés descargar la lámina cuando quieras.');iluminar(visual,true)}
      resumen(siguiente);pintar(siguiente);$('[data-imprimir="'+k+'"]')?.focus({preventScroll:true})
    })
  }
  pintar(v)
}
function jardin({panel,v,visual}){
  const n=v.sellos.length
  panel.innerHTML=describe('Jardín creativo',n===0?'Plantá tu primera semilla guardando una práctica. Tu jardín te espera sin apuro.':'Cada desafío nuevo deja una hoja o una flor. No hay rachas que perder, podés volver cuando quieras.')+
    `<p class="ga-tengo">${n} ${n===1?'aprendizaje':'aprendizajes'} · ${Math.floor(n/12)} ${Math.floor(n/12)===1?'ramo completo':'ramos completos'}</p>`+
    (n?'<a class="g-boton" href="#hoy">Probar otra técnica ↗</a>':invitacion)
  if(n){
    if(n>12)visual.innerHTML=miniatura('jardin',(n-1)%12+1)
    if(!reducir())visual.animate([{transform:'scale(.83)',opacity:.8},{transform:'scale(1)'}],{duration:350,easing:'ease-out'})
  }
}
async function telon({panel,v,visual}){
  if(!v.sellos.length){panel.innerHTML=describe('El gran telón','Guardá una versión para inaugurar tu primera serie de tres piezas.')+invitacion;return}
  const {tituloPieza,pintar}=await import('./galeria.js')
  panel.innerHTML=describe('El gran telón','Cada una de tus prácticas tiene su lugar. Elegí cuál querés ver con sus tres variaciones.')+
  '<div class="ga-vitrina">'+v.album.map((p,i)=>`<button data-exponer="${i}"><canvas aria-hidden="true"></canvas><span>${tituloPieza(p)}</span><span aria-hidden="true">↗</span></button>`).join('')+'</div>'
  todos('[data-exponer]').forEach((b,i)=>{
    const p=v.album[i]
    pintar($('canvas',b),p,2,148)
    b.onclick=()=>{
      // Solo reordena la vitrina. Nunca vuelve a acreditar la misma práctica.
      const actual=cambiar(s=>{
        const k=s.album.findIndex(q=>q.id===p.id)
        if(k>0)s.album.unshift(...s.album.splice(k,1))
      })
      if(actual.album.length)location.hash='serie'
    }
  })
  iluminar(visual,true)
}
