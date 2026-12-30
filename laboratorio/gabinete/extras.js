// A4 vertical. Toda la ilustración y la tipografía se pintan en el dispositivo.
// El lienzo no lee respuestas, datos del pasaporte ni imágenes de la alumna.
import {marca} from './marca.js'
import {estampa} from './estampas.js'

const tinta='#18151a', rojo='#b9001a', azul='#173b92', lapiz='#716b68', guia='#aba49c'
const tau=2*Math.PI
const titulos={
 llave:['El peso de la ','trama.','Dibujo · Lápiz o fibra'],
 ticket:['Tres ','marcapáginas.','Papel · Tijera y lápiz'],
 luz:['Una escena, ','tres luces.','Color · Lápices o editor'],
 forma:['Un pájaro ','en piezas.','Forma · Lápiz y goma'],
 ritmo:['Una tira, ','tres tiempos.','Edición · Tijera y regla']
}

export function lamina(id,canvas){
 if(!Object.hasOwn(titulos,id))throw new RangeError('Elegí una lámina del Gabinete.')
 canvas.width=2480
 canvas.height=3508
 const c=canvas.getContext('2d')
 const firma=new Path2D(marca)
 const [primero,segundo,material]=titulos[id]
 const numero=String(Object.keys(titulos).indexOf(id)+1).padStart(2,'0')
 function lugar(x,y,fn,angulo=0){
  c.save()
  try{c.translate(x,y);c.rotate(angulo);fn()}finally{c.restore()}
 }
 function oblonga(x,y,w,h,fondo,borde,g=1.6){
  if(fondo){c.fillStyle=fondo;c.fillRect(x,y,w,h)}
  if(borde){c.strokeStyle=borde;c.lineWidth=g;c.strokeRect(x,y,w,h)}
 }
 function trazo(ruta,color=tinta,g=2,fondo=null,rayas=[]){
  const path=new Path2D(ruta)
  if(fondo){c.fillStyle=fondo;c.fill(path)}
  if(color){c.save();c.lineWidth=g;c.strokeStyle=color;c.setLineDash(rayas);c.stroke(path);c.restore()}
 }
 function linea(x,y,X,Y,color=lapiz,g=1.5,rayas=[]){
  trazo('M'+x+' '+y+'L'+X+' '+Y,color,g,null,rayas)
 }
 function ovalo(x,y,w,h,color,borde,g=1.5,giro=0){
  c.beginPath();c.ellipse(x,y,w,h,giro,0,tau)
  if(color){c.fillStyle=color;c.fill()}
  if(borde){c.strokeStyle=borde;c.lineWidth=g;c.stroke()}
 }
 function sello(x,y,ancho,color=rojo,angulo=0){
  lugar(x,y,()=>{
   c.scale(ancho/100,ancho/100);c.translate(-50,-50);c.fillStyle=color;c.fill(firma)
  },angulo)
 }
 function delicada(x,y,s,tono=rojo){
  lugar(x,y,()=>{
   c.scale(s,s)
   trazo('M0-1Q.1-.09 .69 0Q.1.08 0 1Q-.11.08-.69 0Q-.1-.09 0-1Z',null,0,tono)
  })
 }
 function fuente(t,peso){
  c.font=peso==='i'?'italic 400 '+t+'px "Instrument Serif", Georgia, serif':peso+' '+t+'px "DM Sans", Arial, sans-serif'
 }
 function texto(s,x,y,t=27,peso=400,color=tinta,alineacion='left',max=1060){
  c.textAlign=alineacion;c.textBaseline='alphabetic';c.fillStyle=color
  fuente(t,peso)
  const ancho=c.measureText(s).width
  const medida=ancho>max?t*max/ancho:t
  if(medida!==t)fuente(medida,peso)
  c.fillText(s,x,y)
  return c.measureText(s).width
 }
 function bloque(lineas,x,y,t=27,salto=37,color=tinta){
  lineas.forEach((s,i)=>texto(s,x,y+salto*i,t,400,color))
 }
 function titulo(uno,dos,x,y,t,limite=1060){
  fuente(t,700)
  const a=c.measureText(uno).width
  fuente(t*1.13,'i')
  const total=a+c.measureText(dos).width
  const z=Math.min(1,limite/total)
  const ancho=texto(uno,x,y,t*z,700)
  texto(dos,x+ancho,y,z*t*1.13,'i',rojo)
 }
 function encabezado(){
  oblonga(0,0,1240,1754,'#fff')
  sello(111,100,53)
  titulo('Laboratorio ','Klein',149,113,34)
  texto('GABINETE     /     '+numero+' DE 05',1150,110,22,700,tinta,'right')
  linea(90,143,1150,143,tinta,2.3)
  titulo(primero,segundo,86,250,96)
  linea(90,1614,1150,1614,tinta,2)
  texto(material,90,1659,23,700)
  texto('Laboratorio Klein',1150,1661,34,'i',tinta,'right')
 }
 function paso(x,y,n,leyenda,ancho=900){
  ovalo(x+20,y-9,20,20,tinta)
  texto(String(n),x+20,y-1,23,700,'#fff','center')
  texto(leyenda,x+54,y,29,700,tinta,'left',ancho-54)
 }
 function pie(pregunta){
  texto(pregunta,90,1494,27,700)
  linea(90,1540,1150,1540,guia)
  linea(90,1584,1150,1584,guia)
 }
 function trama(){
  bloque(['Mové el lápiz sin apretar más. ¿Podés oscurecer una zona solo con la distancia',
   'entre las marcas? Copiá cada ejemplo y juntá los trazos de izquierda a derecha.'],90,321)
  const xs=336,ancho=814,alto=163
  ;['Claro','Medio','Oscuro'].forEach((v,i)=>texto(v,xs+ancho*(i+.5)/3,454,25,700,tinta,'center'))
  const pruebas=['Diagonales','Cruces','Puntos']
  pruebas.forEach((nombre,i)=>{
   const y=480+i*221
   oblonga(91,y,205,alto,'#fcf7ed')
   c.save();c.beginPath();c.rect(91,y,205,alto);c.clip()
   let semilla=531
   const azar=()=> (semilla=semilla*16807%2147483647)/2147483647
   if(i<2){
    for(let j=-12;j<18;j++){
     const x=94+j*18
     trazo('M'+x+' '+y+'q-45 60-105 170',azul,2.7+azar())
     if(i===1)trazo('M'+x+' '+y+'q57 82 104 166',azul,2.2+azar())
    }
   }else{
    for(let a=0;a<12;a++)for(let b=0;b<9;b++){
     ovalo(95+a*18+azar()*10,y+7+b*19+azar()*9,2.7+azar(),2.4+azar(),azul)
    }
   }
   c.restore()
   oblonga(91,y,205,alto,null,lapiz)
   texto(nombre,91,y+196,23,700)
   oblonga(xs,y,ancho,alto,null,lapiz)
   for(const j of [1,2])linea(xs+j*ancho/3,y,xs+j*ancho/3,y+alto,guia,1.4,[7,9])
  })
  titulo('Probá en una ','pera.',90,1237,52,425)
  bloque(['Elegí una trama. Dejá una zona','blanca donde llega la luz.','Acercá las marcas al llegar','al borde opuesto.'],90,1300,26,37)
  lugar(691,1149,()=>{
   trazo('M76 286C21 257 76 180 91 138C101 109 96 57 141 44C185 29 203 80 214 123C228 175 286 202 265 259C248 308 138 316 76 286Z',lapiz,2)
   trazo('M148 47Q145 18 170 1',tinta,6)
   trazo('M151 34Q188 2 221 17Q198 44 151 34Z',azul,2.7)
   linea(162,32,209,19,azul,1.7)
  })
  texto('Luz',611,1211,23,700,rojo)
  trazo('M654 1212l62 46m-2-17 2 17-17 3',rojo,3)
  pie('Mirala de lejos. ¿Dónde cambia de tono sin que aparezca una línea?')
 }
 function ticket(){
  bloque(['Sumá un detalle tuyo en cada marcapáginas. Recortá los tres rectángulos por',
   'la línea exterior. Si usaste una hoja fina, pegala en cartulina antes de cortar.'],90,318)
  const franjas=[
   ['Mirar.','La pausa','#f8f1de',azul,0,1,0],
   ['Probar.','El gesto','#fff2ed',rojo,1,2,2],
   ['Volver.','El vuelo','#eef2f9',azul,2,0,1]
  ]
  for(const [i,[verbo,nombre,fondo,tono,objeto,modo,variante]] of franjas.entries()){
   const x=105+i*372,y=414,w=286,h=1022
   lugar(x,y,()=>{
    oblonga(0,0,w,h,fondo,tinta,1.7)
    oblonga(17,17,w-34,h-34,null,tono,1.5)
    sello(w/2,80,51,tono,i*.42)
    linea(40,137,w-40,137,tono,1.2)
    texto(verbo,w/2,251,83,'i',tono,'center',w-52)
    texto(nombre.toUpperCase(),w/2,302,19,700,tono,'center')
    lugar(14,371,()=>estampa(c,258,objeto,modo,0,variante))
    if(i===0){
     delicada(62,396,23,rojo);delicada(91,358,11,rojo)
     trazo('M61 637Q98 626 131 636T217 638',azul,2.7)
    }else if(i===1){
     trazo('M64 370Q104 326 150 337Q186 338 212 370',azul,2)
     for(let k=0;k<11;k++)ovalo(58+k*17,641+10*Math.sin(k*.62),3.7,3.7,azul)
    }else{
     delicada(203,346,16,azul);delicada(224,371,10,azul)
     trazo('M57 655C201 632 246 586 212 587C182 588 198 653 240 637',rojo,2.8)
    }
    linea(42,704,w-42,704,tono,1.2)
    for(let a=0;a<7;a++)for(let b=0;b<5;b++)ovalo(54+29.7*a,741+29*b,1.3,1.3,'#958675')
    linea(42,897,w-42,897,tono,1.2)
    texto('Laboratorio',w/2,937,21,700,tinta,'center')
    texto('Klein',w/2,980,43,'i',tinta,'center')
   })
  }
  texto('Tu detalle',90,1515,30,700)
  bloque(['En las guías de puntos, dibujá tres versiones de la misma marca.','Probá una línea, una nube de puntos y una silueta llena.'],284,1514,25,37)
 }
 function luz(){
  bloque(['Usá los códigos para llevar estas paletas a tu editor. En papel, buscá tonos',
   'parecidos. Si imprimís en grises, guiate por los nombres y el contraste.'],90,319)
  const paletas=[
   ['Sol de taller',['#FFF0D7','#E5AA40','#BA132D','#1F3B91'],['Crema','Miel','Carmín','Cobalto']],
   ['Patio de lluvia',['#EDF4ED','#83BBA8','#B3492B','#143D3B'],['Niebla','Menta','Arcilla','Pino']],
   ['Última función',['#FBE9F2','#C9A1D3','#B90055','#24144F'],['Rosa','Lila','Frambuesa','Índigo']]
  ]
  function escena(x,y,tonos){
   const [base,campo,acento,sombra]=tonos
   lugar(x,y,()=>{
    oblonga(0,0,248,201,base)
    ovalo(175,48,28,28,acento)
    trazo('M0 94Q71 10 142 99Q214 144 248 80V201H0Z',null,0,campo)
    trazo('M0 128Q47 187 127 144Q223 98 248 164V201H0Z',null,0,sombra)
    trazo('M81 157Q100 89 66 33M92 74Q89 62 109 46',sombra,4)
    trazo('M86 78Q50 63 42 81Q72 97 86 78M87 60Q89 24 120 21Q113 52 87 60',null,0,sombra)
    trazo('M69 117H102C97 137 135 137 117 164Q84 179 57 162C44 135 71 140 69 117Z',base,2,acento)
    linea(73,126,98,126,base,3)
    oblonga(0,0,248,201,null,lapiz,1)
   })
  }
  paletas.forEach(([nombre,colores,nombres],i)=>{
   const y=409+273*i
   linea(90,y,1150,y,guia)
   texto('0'+(i+1),90,y+56,25,700,rojo)
   texto(nombre,143,y+56,36,700)
   escena(899,y+36,colores)
   colores.forEach((color,j)=>{
    const x=90+j*200
    oblonga(x,y+81,177,74,color,lapiz,1.2)
    texto(nombres[j],x,y+191,23,700)
    texto(color,x,y+225,23,400)
   })
  })
  linea(90,1229,1150,1229,guia)
  titulo('Cambiá el ','clima.',90,1303,50)
  bloque(['Elegí una paleta y dibujá el paisaje en el','recuadro. Intercambiá el color del cielo','con el de la maceta. Mantené el resto.'],90,1357,25,37)
  oblonga(695,1268,455,192,null,lapiz,1.8)
  pie('Al entrecerrar los ojos, ¿qué forma se distingue primero?')
 }
 function forma(){
  bloque(['Construí un pájaro con dos óvalos, un círculo y dos triángulos. Usá un trazo',
   'suave para armarlo. Después repasá solo los bordes que querés conservar.'],90,318)
  function ave(paso){
   const armado=paso<3
   const base=armado?null:azul
   if(paso>=1){
    trazo('M111 110L19 91L69 158Z',armado?tinta:azul,3,base)
   }
   ovalo(163,126,94,57,base,armado?azul:null,3,-.18)
   ovalo(242,79,43,43,base,armado?azul:null,3)
   if(paso>=1)trazo('M280 74L315 87L278 96Z',rojo,2.8,armado?null:rojo)
   if(paso>=2){
    ovalo(151,85,77,32,armado?null:'#fff',armado?rojo:azul,3,.49)
    if(!armado)trazo('M109 71Q144 72 183 105Q130 88 109 71Z',null,0,azul)
   }
   if(!armado){
    ovalo(255,68,12,12,'#fff')
    ovalo(258,68,7,7,tinta)
    trazo('M134 157Q187 177 223 132Q200 180 134 157Z',null,0,'#fff')
   }
  }
  const fases=[['Cuerpo y cabeza','Uní el círculo al óvalo.'],['Pico y cola','Probá dos largos.'],['Ala','Incliná el otro óvalo.']]
  for(let i=0;i<3;i++){
   const x=90+363*i
   paso(x,444,i+1,fases[i][0],330)
   oblonga(x,478,334,237,'#faf7f1')
   lugar(x,490,()=>ave(i))
   texto(fases[i][1],x,756,24,400,tinta,'left',330)
  }
  linea(90,810,1150,810,guia)
  lugar(102,848,()=>ave(3))
  titulo('Probá otro ','gesto.',504,910,54)
  bloque(['Dibujalo dos veces en los recuadros.','Repetí el pico y la cola. Mové solo el ala.','¿Cómo cambia el vuelo?'],504,963,25,35)
  for(let j=0;j<2;j++){
   const x=90+j*544
   texto(j?'Ala abajo':'Ala arriba',x,1139,25,700)
   oblonga(x,1164,516,272,null,lapiz,1.7)
   for(let a=1;a<12;a++)for(let b=1;b<6;b++)ovalo(x+a*43,1164+b*45.3,1.45,1.45,guia)
  }
  pie('¿Qué parte te alcanza para reconocer al mismo pájaro?')
 }
 function ritmo(){
  bloque(['Hacé un libro de tres viñetas sin palabras. Elegí un cambio pequeño, como',
   'una gota que cae. Dejá que la última imagen muestre lo que queda.'],90,318)
  const historias=['Algo se acerca','Algo cambia','Queda una huella']
  function gota(x,y,s){
   lugar(x,y,()=>{c.scale(s,s);trazo('M0-32C-3-22-19-7-19 6C-19 31 19 31 19 6Q19-6 0-32Z',null,0,azul)})
  }
  historias.forEach((nombre,i)=>{
   const x=90+359*i
   texto('0'+(i+1),x,427,25,700,rojo)
   texto(nombre,x+51,427,25,700,tinta,'left',280)
   lugar(x,455,()=>{
    oblonga(0,0,341,195,'#f7f4ee')
    if(i===0){
     gota(167,74,1.35)
     linea(36,147,302,147,azul,3)
     linea(166,20,166,32,azul,3)
    }else if(i===1){
     trazo('M33 147H136Q117 142 102 99Q118 115 146 116L164 70Q181 122 188 114L230 92Q211 131 202 147H306',azul,3)
     trazo('M136 147H201Q173 136 164 98Q155 138 136 147Z',null,0,azul)
     gota(107,55,.56);gota(220,46,.42);gota(245,71,.35)
     delicada(62,80,19)
    }else{
     for(let j=0;j<4;j++)ovalo(170,111,22+36*j,5+10*j,null,azul,3.5-j*.65)
    }
   })
  })
  paso(90,730,1,'Dibujá tu secuencia en la tira de abajo.')
  bloque(['Mantené un detalle entre escenas para que se lean juntas. Dejá aire a ambos',
   'lados de los pliegues. Elegí en qué momento querés que se detenga la mirada.'],90,783,26,36)
  const x=96,y=905,w=1047,h=432
  oblonga(x,y,w,h,null,tinta,2)
  for(const j of [1,2]){
   const X=x+j*349
   texto(j===1?'Valle':'Montaña',X,y-25,22,700,rojo,'center')
   linea(X,y-11,X,y+h+10,lapiz,1.8,j===1?[10,8]:[20,7,3,7])
  }
  paso(90,1410,2,'Recortá el borde continuo y plegá en zigzag.')
  bloque(['Con los dibujos hacia vos, doblá la primera viñeta','sobre la segunda, cara con cara. Doblá la tercera','hacia atrás. Abrí el acordeón y probá leerlo al revés.'],90,1465,25,37)
  lugar(827,1441,()=>{
   trazo('M0 25L99 64L201 23L303 62V137L201 98L99 139L0 100Z',tinta,2.4,'#fbf4e5')
   trazo('M99 64L201 23V98L99 139Z',tinta,2.4,'#e3d2bb')
   linea(99,64,99,139,rojo,4,[8,5])
   linea(201,23,201,98,rojo,4,[13,4,2,4])
   linea(99,36,99,55,tinta,1.8);linea(201,-3,201,13,tinta,1.8)
   texto('Valle',99,27,20,700,tinta,'center');texto('Montaña',201,-13,20,700,tinta,'center')
   gota(47,73,.65);gota(151,83,.42)
   ovalo(251,86,24,6,null,azul,2.4,.37)
  })
 }
 c.save()
 try{
  c.scale(2,2)
  c.lineCap='round';c.lineJoin='round'
  encabezado()
  ;({llave:trama,ticket,luz,forma,ritmo})[id]()
 }finally{c.restore()}
}
