// Gabinete de curiosidades. Cada SVG se puede montar más de una vez en la misma
// vista. El metal, el papel y los reflejos se construyen en el espacio de la pieza.
import { marca } from './marca.js'
let consecutivo=0
const pigmentos={
 oro:'f f6cd75 91531c 482308 b37b34 fff1b6 fbd183 96591e 663205 c78834 ffeca5',
 oroV:'v fff7c7 b67932 683b16 e2aa4f fce5a2 aa641f 774214 47240b',
 anillo:'d 713b09 ffbf51 fff8c7 a2692d 492506 e1a454 ffe3a3 8b521b ffeeab',
 miel:'d fff4bb f6c272 d68f34 b87928 764016',
 oroLiso:'f 643010 b4792e e0a64e f4db91 fce4a1 e5ab55 b1762c 5c3010',
 claro:'d fffff2 fcf2dc e8cda5 fff6dd e5c496',
 papel:'d fffbf0 f9ecd5 f0dec2 e1c9aa',
 sombraPapel:'v 7d5737 d3a977 f1d9b5 ffeac6 d0b18d 6c4329',
 lomo:'v 221510 3c2820 130f10 090806 33241a',
 ebano:'d 75574b 2f241f 151112 100c0e 271b14',
 tinta:'d 211c21 0a0b12 1c1a22 0a090b',
 lapiz:'v 132950 779af5 2753ca 143898 0c1a63 050f3e',
 azul:'d 5e8ded 1d50c0 1237a1 09216e 0c1643',
 esmalte:'d ff7461 dc2636 b80821 8d0117 56020a',
 cinta:'f 610107 d61623 f74444 920110 610314 c70613 ff6951 730413',
 carmin:'v f56a65 d5172b aa0019 790310 3e0109',
 cera:'r ff7368 e62036 b60013 7d0009 43020b',
 gema:'r fffdde edb960 9b5a15 5b2d0a',
 vidrio:'r 77bfe1 3050a2 07164b 05091c 1a2247 020519',
 iris:'d 8494be 30487c 0b183f 152f67 6577a7',
 terciopelo:'f 3d0106 77030f bb1024 ef3741 af0815 780212 410205',
 hoja:'d f5db89 74975f 296c4a 114935 03251e',
 humo:'r 000000a8 00000080 00000000',
 destello:'r fff2c5bb ffc95b3a f5a53100'
}
const tarea=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const fijos=n=>+n.toFixed(2)
function trama(){
 let semilla=145
 const azar=()=> (semilla=semilla*16807%2147483647)/2147483647
 return tarea(2,i=>'<path stroke="'+(i?'#fff9ed':'#693b21')+'" opacity="'+(i?'.18':'.21')+'" stroke-linecap="round" stroke-width=".65" d="'+
  tarea(96,()=> 'M'+fijos(azar()*33)+' '+fijos(azar()*33)+'l.55 -.32')+'"/>')
}
const grano=trama()
export function miniatura(id,nivel=0){
 const prefijo='lk-mini-'+(++consecutivo)+'-'
 const etapa=Number.isFinite(nivel)?Math.max(0,Math.min(12,Math.floor(nivel))):0
 const definiciones=new Map()
 function color(n){
  if(n==='none'||n.startsWith('#'))return n
  if(!definiciones.has(n)){
   const nombre=prefijo+n
   if(n==='grano')definiciones.set(n,'<pattern id="'+nombre+'" width="34" height="34" patternUnits="userSpaceOnUse">'+grano+'</pattern>')
   else{
    const [tipo,...tonos]=pigmentos[n].split(' ')
    const tag=tipo==='r'?'radialGradient':'linearGradient'
    const lugar={f:'x2="1"',d:'x2=".73" y2="1"',v:'x2="0" y2="1"',r:n==='humo'||n==='destello'?'cx=".5" cy=".5" r=".5"':'cx=".33" cy=".18" r=".86"'}[tipo]
    const bandas=tonos.map((t,i)=>'<stop offset="'+fijos(i*100/(tonos.length-1))+'%" stop-color="#'+t.slice(0,6)+'"'+(t.length>6?' stop-opacity="'+fijos(parseInt(t.slice(6),16)/255)+'"':'')+'/>').join('')
    definiciones.set(n,'<'+tag+' id="'+nombre+'" '+lugar+'>'+bandas+'</'+tag+'>')
   }
  }
  return 'url(#'+prefijo+n+')'
 }
 const pintar=(f,t,w=1)=>' fill="'+color(f)+'"'+(t?' stroke="'+color(t)+'" stroke-width="'+w+'"':'')
 const p=(d,f,t,w)=>'<path d="'+d+'"'+pintar(f,t,w)+'/>'
 const l=(d,t,w=1)=>p(d,'none',t,w)
 const r=(x,y,w,h,b,f,t,s)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+b+'"'+pintar(f,t,s)+'/>'
 const e=(x,y,w,h,f,t,s)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'"'+pintar(f,t,s)+'/>'
 const c=(x,y,w,f,t,s)=>e(x,y,w,w,f,t,s)
 const g=(ubicacion,contenido)=>'<g transform="'+ubicacion+'">'+contenido+'</g>'
 const pos=(x,y,contenido)=>g('translate('+x+' '+y+')',contenido)
 const rot=(angulo,contenido,x=180,y=120)=>g('rotate('+angulo+' '+x+' '+y+')',contenido)
 const espejo=contenido=>g('translate(360 0) scale(-1 1)',contenido)
 const op=(o,s)=>'<g opacity="'+o+'">'+s+'</g>'
 function estrella(x,y,w,f){
  if(!definiciones.has('marca'))definiciones.set('marca','<path id="'+prefijo+'marca" d="'+marca+'" fill-rule="evenodd"/>')
  return g('translate('+(x-w/2)+' '+(y-w/2)+') scale('+w/100+')','<use href="#'+prefijo+'marca" fill="'+color(f)+'"/>')
 }
 function brillo(x,y,k=1){
  return g('translate('+x+' '+y+') scale('+k+')',c(0,0,31,'destello')+
   p('M-18 0C-2 .8-1 1 0 24C1 1 2 1 17 0C2-1 1-2 0-23C-1-2-2-1-18 0','#fff3c6')+c(0,0,1.5,'#fffff9'))
 }
 const chincheta=(x,y,t=5)=>c(x,y+1,t+.7,'#321907')+c(x,y,t,'gema','anillo',.7)+c(x-t*.21,y-t*.43,t*.21,'#fffada')
 const sombra=(x=180,y=214,w=128)=>e(x,y,w,15,'humo')
 const papel=(d,f,t,w)=>p(d,f,t,w)+op(.68,p(d,'grano'))
 const estampilla=(x,y,w)=>estrella(x-1,y+1,w,'#683708')+estrella(x,y,w,'anillo')
 function regalo(){
  const cinta=p('M178 73C162 52 107 6 92 36C75 75 145 77 178 73Z','anillo','#613510',1.1)+
   p('M176 72Q92 19 97 50Q102 72 176 72','oroV')+
   p('M96 44Q106 16 170 66Q103 7 96 44','#fff0b5')+
   p('M179 73Q143 83 104 59Q91 51 98 35Q84 44 94 60Q106 78 179 73','oroLiso','#935018',.55)
  return sombra(180,210,140)+
   papel('M85 89L247 83V208L85 199Z','esmalte','#4b020c')+
   papel('M247 83L277 75V195L247 208Z','carmin')+
   p('M148 88L179 87V204L148 202Z','oroLiso')+
   l('M151 109V201M177 113V203','#fff2b9',.7)+
   p('M257 89L264 83V200L257 203Z','oro')+
   p('M85 107L247 111L277 93V109L247 128L85 123Z','#46000b')+
   papel('M77 78L248 74V117L77 111Z','carmin','#d65a4b')+
   p('M248 74L282 62V101L248 117Z','#800516','#4f0807')+
   papel('M77 78L110 63L282 62L248 79Z','esmalte','#ffa990',.8)+
   p('M145 113V79L164 60H195L179 79V114Z','oroLiso','#8f4709',.7)+
   l('M77 79L248 80L282 63M248 80V115','#ffd0a3',.8)+
   p('M126 150L149 151V160L126 159ZM179 153L247 156V163L179 162Z','oroV')+
   p('M85 148L128 150V159L85 157ZM247 156L277 142V150L247 164Z','oroV')+
   p('M175 68C134 91 144 112 106 135L114 113L94 112Q130 99 143 74Z','anillo','#ab631c',.6)+
   p('M174 66C214 96 196 119 226 143L223 124L242 127Q217 107 217 90Q210 70 174 66','anillo','#974609',.6)+
   cinta+espejo(cinta)+r(163,49,30,27,10,'oroLiso','#67310d')+
   l('M169 55Q175 51 185 54','#fff9c9',1.5)+
   c(163,155,20,'#53060c')+c(164,153,19,'cera','anillo',1.6)+estampilla(164,153,27)+
   brillo(112,28,.6)+brillo(247,80,.7)
 }
 function sobre(){
  return sombra(174,208)+rot(-5,
    papel('M71 89L160 28Q178 16 197 28L289 89V200H71Z','oro','anillo',1.5)+
    rot(-7,r(99,48,179,133,2,'papel','#fff8ed',1.6)+r(99,48,179,133,2,'grano')+
     p('M117 69Q138 83 153 80Q168 70 179 91Q177 116 146 110L110 123L121 109L113 97L133 101L143 96Q125 90 117 69','azul')+
     p('M145 96Q166 93 168 87Q166 104 145 96','#f7ead4')+c(171,86,3,'#f8f8ec')+c(172,86,1.4,'#061646')+
     p('M178 87L191 94L179 96Z','#9c0511')+
     l('M189 94C207 130 246 72 217 78C198 83 207 132 256 100','#b20920',2.8)+
     estampilla(260,61,14)+estrella(199,71,12,'#b7041a'))+
    papel('M71 87L190 166L72 200Z','papel','#fff4d8',1.5)+
    papel('M288 87L164 172L288 200Z','claro','#fff6de',1.5)+
    papel('M71 199Q93 171 165 134Q179 126 192 134Q261 169 289 199L288 202H71Z','papel','#c29a70',1.3)+
    l('M80 193Q147 139 174 132M194 136Q253 169 286 197','#fffcec',1.3)+
    op(.49,e(175,153,29,22,'#5b2516'))+c(179,147,25,'cera','#51030d',1.7)+
    c(179,147,20,'carmin','#6e030d',1.9)+estrella(178,148,31,'#61020c')+estrella(179,146,31,'#ec464f')+
    l('M164 133Q178 118 193 130M165 163Q174 171 186 168','#ffb498',1.4))
 }
 function llave(){
  const eje='M109 110H282V124H276V142H265V135H257V145H244V124H109Z'
  const asa='M129 108Q114 105 113 88C110 65 73 65 72 96C40 95 40 141 72 140C73 171 110 171 113 147Q115 131 129 129'
  const aro=l(asa,'#542c10',12)+l(asa,'anillo',10)+l(asa,'#ffd884',1.2)
  return sombra(165,207,132)+pos(7,-6,rot(-33,
   pos(-3,6,p(eje,'#6a3719','#291609',2)+l(asa,'#8b511f',10))+
   p(eje,'oroV','#e6a557',1.1)+l('M145 112H280','#fff3c5',1.4)+
   p('M244 124V144H257V134H265V141H276V124Z','oroLiso','#93581e',.5)+
   r(145,105,11,25,3,'oroV','#d7a556',.9)+r(227,107,6,21,2,'oroV')+r(217,108,5,19,2,'oroV')+
   aro+l('M96 75V160M49 118H89','oro',5.8)+
   c(95,118,22,'gema','anillo',2)+c(95,118,17,'azul','#f4d38c')+estampilla(95,118,29)+
   p('M125 93Q131 112 144 106V128Q127 125 125 143Q125 119 125 93Z','oroV')+
   r(134,101,9,32,4,'oroV','#66340e')+l('M79 79Q90 75 97 85M53 108Q58 100 67 102','#fffad6',1.5)+
   brillo(75,84,.65)+brillo(231,110,.65)))
 }
 function maquina(){
  const columnas=Array.from({length:3},(_,i)=>pos(43+92*i,0,
   r(0,51,92,156,8,'sombraPapel')+r(0,45,92,154,7,'papel','#94652f',.65)+
   [p('M45 92C32 93 35 108 25 120C9 140 19 161 44 161C69 161 81 141 64 120C53 102 57 94 45 92M45 89Q44 66 68 70Q67 89 45 89','azul')+l('M45 97Q45 83 38 82','azul',3),
     p('M47 121L27 73Q27 86 39 126L33 135L39 139L47 128L55 139L61 134L53 124Q72 83 67 73Z','#ba0125')+c(31,146,12,'none','#ba0125',5)+c(62,146,12,'none','#ba0125',5)+c(47,122,2,'papel'),
     c(34,109,26,'azul')+op(.87,c(55,134,26,'esmalte'))][i]+
   Array.from({length:4},(_,k)=>pos(12+22*k,54,r(-4,-3,9,7,1,'lomo')+l('M-2 0C-4-31 6-29 3 0','oro',4))).join('')+
   op(.62,r(0,45,92,155,7,'grano'))+l('M27 178H65','#34261d',2))).join('')
  return sombra()+rot(-6,r(39,46,285,166,10,'cinta')+columnas+brillo(140,44,.7)+brillo(296,195,.45))
 }
 function hoy(){
  return sombra(180,224,105)+rot(-6,r(109,21,155,199,9,'sombraPapel')+r(105,15,159,199,9,'papel')+
   r(105,15,12,199,4,'cinta')+op(.52,r(106,15,157,199,7,'grano'))+
   p('M155 132C150 81 191 77 236 61C226 124 223 112 165 133C191 103 217 102 217 100C203 103 185 105 169 120Q178 101 215 81C195 90 173 100 155 132','azul')+
   l('M160 127Q139 147 134 164','azul',4)+brillo(257,33,.58)+brillo(109,170,.42))
 }
 function lapiz(largo,f){
  return r(1,-14,largo-1,28,3,f,'#150f0d',.6)+
   p('M'+largo+'-14l38 14-38 14q-5-5 1-9q-5-5 0-10q-5-4-1-9','claro','#c88e56',.7)+
   pos(largo,0,p('M25-5L39 0L25 5Q22 0 25-5','#302832')+l('M25-2L34 0','#a5947c',.7))+
   op(.65,l('M16-5H'+(largo-3),'#ffedde',1.3))+op(.3,l('M33 5H'+(largo-5),'#130c13',2))+
   r(0,-14,25,28,4,'carmin')+r(17,-14,31,28,1,'oroV','#98632d',.8)+
   tarea(4,i=>l('M'+(21+i*7)+'-13V13','#432605',.7))+r(21,-12,23,2,1,'#fff5be')
 }
 function varita(){
  return sombra(163,211,127)+
   l('M55 89C100 48 149 113 197 84C247 55 129 34 145 98C161 160 264 133 286 69','anillo',2.4)+
   rot(-34,pos(49,120,lapiz(209,'lapiz'))+estampilla(117,120,21))+
   estrella(287,47,48,'anillo')+brillo(238,38,.77)+brillo(270,101,.61)+brillo(133,81,.55)+
   c(214,31,2,'#fff1ca')+c(272,78,3,'oroLiso')+estrella(294,87,14,'#d41533')
 }
 function pincel(){
  return r(-6,-45,12,100,4,'oroLiso')+r(-5,-28,10,86,4,'esmalte')+
   p('M-5-44Q-18-60 0-75Q15-63 5-44Z','ebano')+
   p('M-7-59Q-4-69 0-76Q9-68 9-54L5-57L3-53L1-58L-4-54Z','azul')
 }
 function caja(){
  const grado=Math.min(3,etapa)
  const seguros=tarea(2,i=>pos(i*147,0,r(99,140,15,32,3,'oroV','#5a351c')+
    r(102,150,9,9,2,'ebano')+chincheta(106.5,166,2)))
  const remates=tarea(2,i=>pos(i*186,0,p('M76 182H89L96 195V214H76Z','anillo')+chincheta(84,205,2.6)))
  return pos(0,grado?0:-23,sombra()+
   (grado?r(78,57,204,103,10,'esmalte','anillo',2.6)+r(88,66,184,81,5,'lomo','oro',2)+r(90,71,180,72,4,'grano'):
   p('M146 112V87Q146 77 156 77H204Q215 77 215 87V114','none','#753918',11)+
   l('M146 110V87Q146 77 156 77H204Q215 77 215 87V110','anillo',7))+
   r(76,135,208,74,8,'ebano','anillo',3)+
   (grado>=1?g('translate(136 95) rotate(-107) scale(.67)',pos(-89,0,lapiz(152,'lapiz'))):'')+
   (grado>=2?g('translate(218 108) rotate(23) scale(1.2)',pincel()):'')+
   (grado===3?g('translate(170 80) rotate(17)',r(-10,-47,22,117,1,'oroLiso')+
    tarea(15,j=>l('M-10 '+(-40+j*7)+'h'+(j%5?7:12),'#542715',1.5))):'')+
   r(76,143,208,71,8,'carmin','anillo',2)+r(77,144,207,69,7,'grano')+
   (grado?r(75,139,210,9,3,'oroV'):r(70,103,220,49,8,'carmin','anillo',2)+r(71,105,218,46,6,'grano')+r(71,145,218,6,2,'oroV'))+
   seguros+remates+r(152,158,56,42,9,'oro','anillo')+r(155,161,50,36,8,'ebano','anillo')+
   estampilla(180,179,30)+brillo(82,146,.58))
 }
 function cartas(){
  const naipe=(f,t,giro,x,y,icono)=>rot(giro,
    r(122,44,115,159,7,'#754b28','#41230a',2)+r(121,41,115,159,7,f,'anillo',2)+
    r(122,42,113,157,6,'grano')+r(128,48,101,145,5,'none',t,1.1)+
    r(131,51,95,139,4,'none',t,.58)+estrella(145,65,17,t)+estrella(212,176,17,t)+icono,x,y)
  return sombra(181,207)+naipe('azul','#efcd83',-30,164,212,c(178,116,31,'none','#e1bd77',2)+estampilla(178,116,51))+
   naipe('esmalte','#ffe6af',30,192,214,c(178,116,28,'oro'))+
   naipe('papel','#af7337',-2,179,203,
    p('M178 63L220 121L178 178L137 121Z','azul','anillo',1.5)+
    c(178,121,26,'#faeaca','#e9bd60',2)+estrella(178,121,46,'carmin'))+brillo(132,53,.5)
 }
 function paleta(){
  const arco='M85 181C48 160 69 93 105 63Q149 23 217 43Q293 67 294 123Q291 157 262 159Q245 160 233 148Q202 135 196 161Q184 204 136 202Q105 203 85 181ZM166 132C159 141 153 157 164 164C177 170 198 141 188 132Q179 120 166 132Z'
  const puntos=[[97,143,'#a41320'],[114,103,'#ee4133'],[154,74,'#dc981d'],[201,74,'#1d654e'],[240,93,'#174bb7'],[263,127,'#f8f5dd']]
  return sombra()+pos(0,7,p(arco,'oroV','#42230a',2))+
    '<g fill-rule="evenodd">'+papel(arco,'claro','#daaa60',2)+'</g>'+
    puntos.map(([x,y,t],i)=>g('translate('+x+' '+y+') rotate('+(i*38-7)+')',
     p('M-13 3C-16-11-6-22 8-15Q23-8 13 6Q4 20-8 14Q-14 10-13 3',t,'#5a2e14',.7)+
     op(.65,p('M-8-2Q-5-16 9-10Q-1-11-8-2M-9 4Q-5 11 6 9Q-6 15-9 4','#fffbe8')))).join('')+
    rot(-33,
     p('M52 156Q56 150 80 149H242V164H80Q60 162 52 156','lapiz')+
     r(221,146,32,19,2,'oroV','#9c6226')+
     l('M225 147V164M249 147V164','#512e1a',1.1)+
     p('M253 147C267 131 284 146 305 131Q295 164 253 164Z','ebano','#edb96e')+
     p('M270 141Q285 143 305 131Q294 151 277 157Q284 151 280 149L270 153L273 148L261 148Z','esmalte')+
     l('M89 152H211','#7a9ede',1.5))+
    brillo(229,120,.5)
 }
 function camara(){
  const tornillos=chincheta(78,107,3)+chincheta(280,107,3)+chincheta(78,171,3)+chincheta(280,171,3)
  return sombra(180,200)+
   r(82,58,42,24,5,'oroV')+r(239,57,34,19,5,'oroV')+
   tarea(7,i=>l('M'+(87+5*i)+' 59v10','#7d4817',1.3))+
   p('M123 87L149 40H212L231 82Z','ebano','anillo',2)+
   r(158,49,46,19,4,'oro')+r(162,51,38,15,3,'vidrio')+
   r(64,71,232,123,13,'oroV','#674017',2)+
   r(64,82,232,102,9,'ebano','anillo',1.5)+
   r(67,89,226,92,7,'grano')+r(63,72,233,21,5,'oroV','#a27847')+
   r(68,183,224,8,4,'oroV')+r(75,97,29,85,7,'tinta','#684735')+
   tarea(4,i=>l('M'+(81+i*5)+' 101v72','#624c43',1))+tornillos+
   r(245,99,30,18,4,'oroLiso','#06070c')+r(248,101,24,13,3,'vidrio')+
   c(257,139,14,'cera','anillo',1.5)+estrella(257,139,21,'#fff6db')+
   c(180,139,64,'#0a0605')+c(180,134,63,'anillo','#4c3016')+c(180,134,57,'tinta','#ffdf97')+
   tarea(60,i=>rot(i*6,l('M180 79v5','#a49271',1.2),180,134))+
   c(180,134,48,'anillo','#ffd68b')+c(180,134,43,'vidrio','#040412',3)+
   tarea(8,i=>rot(i*45,p('M180 92Q196 91 210 104L185 119L161 117Z','iris','#0e1441',1.1),180,134))+
   c(180,134,19,'#040617')+op(.54,e(165,116,13,8,'#c4deff'))+c(159,113,4,'#fff8df')+c(197,146,6,'#234381')+
   brillo(218,86,.7)
 }
 function ticket(){
  const contorno='M52 64H307V104A16 16 0 0 0 307 136V176H52V136A16 16 0 0 0 52 104Z'
  const linea='M59 71H300V99Q272 120 300 141V169H59V141Q87 120 59 99Z'
  // Número decorativo 007 trazado a mano, sin tipografía ni código canjeable.
  const cifra=pos(239,106,r(0,0,13,28,6,'none','#75162a',3.8)+r(20,0,13,28,6,'none','#75162a',3.8)+l('M39 1H55L44 28','#75162a',4))
  return sombra(181,193,142)+rot(-9,pos(1,4,p(contorno,'#794112','#50250b',2))+
   papel(contorno,'claro','#f0c572',2)+p('M58 68H223V172H58V143Q90 120 58 97Z','carmin')+
   r(85,73,129,95,2,'grano')+l(linea,'anillo',2)+
   tarea(11,i=>c(223,70+i*10,2,'#472917'))+
   l('M78 82H205M78 158H205M238 88H287M238 152H287','#e0b455',2)+
   l('M78 85H205M78 155H205','#ffe59d',.8)+
   tarea(2,j=>tarea(3,i=>estrella(95+j*93,102+i*18,11,'miel')))+
   c(142,120,31,'papel','anillo',3)+c(142,120,26,'none','#cc8a28')+estrella(142,120,47,'azul')+
   cifra+brillo(179,81,.45))
 }
 function trofeo(){
  const asa=p('M115 62Q70 35 71 74C71 114 121 122 139 127L139 113Q87 102 83 76Q80 56 114 74Z','anillo','#d79a46',1.2)+
   l('M81 92C64 62 82 49 110 64','#fff2be',1.8)+c(111,67,9,'gema')
  const copa='M106 43H254C246 109 220 132 191 139H169C126 124 115 100 106 43Z'
  return sombra(180,211)+asa+espejo(asa)+
   r(116,180,128,31,4,'ebano','anillo',2.4)+r(110,205,140,9,3,'oroV')+
   r(137,186,86,15,1,'oroLiso','#ffebb0')+chincheta(143,193,2)+chincheta(217,193,2)+
   r(123,173,114,9,3,'oroV')+p('M137 175Q169 164 169 154V128H191V154Q191 165 223 175Z','oro')+
   e(180,139,19,13,'oro','anillo',1.6)+e(180,151,17,4,'oroV')+
   p(copa,'oro','#ffdf94',1.3)+op(.38,p(copa,'grano'))+
   p('M117 51Q124 112 158 123Q131 102 128 52M224 48Q223 92 211 106Q229 94 234 50','#ffefb4')+
   e(180,42,75,13,'oroV','#f5ce7d',2)+e(180,41,70,8,'#794112','#ffeaac',1.8)+
   e(180,39,58,5,'#411f0c')+c(180,88,29,'oroV','anillo',1.8)+
   c(180,88,25,'cera','#884711',1.6)+estampilla(180,88,43)+
   brillo(129,33,.97)+brillo(225,116,.47)
 }
 function sellos(){
  function papelPostal(x,y,a,tinta){
   const cortes=Array.from({length:9},(_,k)=>{const i=k*12;return 'M'+i+' 0q6 7 12 0M'+i+' 132q6-7 12 0'}).join('')
   const margen=Array.from({length:11},(_,k)=>'M0 '+12*k+'q7 6 0 12M108 '+12*k+'q-7 6 0 12').join('')
   return pos(x,y,rot(a,
     r(0,0,108,132,1,'claro')+r(11,11,86,110,0,tinta)+op(.65,r(0,0,108,132,1,'grano'))+
     r(16,16,76,100,1,'none','papel',1)+estrella(54,63,75,'papel')+
     l('M28 103H80M36 108H71','papel',1.4)+l(cortes+margen,'#231419',1.6),54,66))
  }
  return sombra()+papelPostal(63,46,-14,'azul')+papelPostal(190,30,10,'esmalte')+papelPostal(133,83,5,'tinta')+brillo(205,33,.65)+brillo(141,201,.5)
 }
 function jardin(){
  // Cada paso añade una flor sin borrar las anteriores.
  const flores=[[170,96,23],[125,106,17],[213,103,19],[145,66,19],[202,63,16],
   [96,76,15],[242,75,17],[175,35,19],[116,39,14],[233,35,13],[73,110,13],[266,110,13]]
  const tallo=(x,y,i)=>l('M'+(159+i*4)+' 156Q'+(i%2?x-2:x+10)+' '+(y+64)+' '+x+' '+y,'#477558',3.5)+
   l('M'+(160+i*4)+' 156Q'+(i%2?x:x+12)+' '+(y+65)+' '+(x+1)+' '+y,'#cdbe66',.85)
  function hoja(x,y,a,k=1){
   return g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',
    p('M0 0Q-23-20 0-49Q20-26 0 0','hoja','#b6b56e',.75)+l('M0-2Q-4-21 0-42','#e3cf8c',.7))
  }
  const maceta='M120 150H240L225 207Q177 225 135 207Z'
  const base=papel(maceta,'azul','#102f6e',1)+
   e(180,157,60,14,'#071736')+
   p('M117 145V158Q178 176 243 158V145Z','oro','#673e18')+
   l('M135 201Q180 219 225 201','#f9e1a0',2)+l('M135 197Q180 215 225 197','#be862e',1)+
   e(180,144,64,13,'oro','#e4bc6d',1.6)+e(180,144,58,9,'ebano')+
   estampilla(180,187,38)+brillo(139,162,.56)
  return sombra(180,215,100)+base+
   (etapa?flores.slice(0,etapa).map(([x,y],i)=>tallo(x,y,i)).join(''):
     l('M180 150Q178 121 173 106','#94a155',4)+hoja(176,138,-54,.9)+hoja(178,131,45,.95)+
     g('translate(171 100) rotate(-21)',e(0,0,8,14,'esmalte','anillo',1.4))+brillo(182,87,.44))+
   (etapa?hoja(163,149,-53)+hoja(195,148,52)+hoja(180,149,9,.92):'')+
   (etapa>=3?hoja(127,133,-73,.85)+hoja(217,141,68,.96):'')+
   (etapa>=6?hoja(125,80,-26,.7)+hoja(227,108,29,.86)+hoja(167,92,17,.8):'')+
   p('M118 146Q180 161 242 146V157Q180 174 118 157Z','oro')+
   l('M118 146Q180 161 242 146','#ffeab8',1.7)+brillo(136,153,.45)+
   flores.slice(0,etapa).map(([x,y,w],i)=>rot(19*i,
    estrella(x,y+2,w*2.58,'#522218')+
    estrella(x,y,w*2.58,['esmalte','claro','miel','azul','papel','esmalte'][i%6])+
    chincheta(x,y,w*.31),x,y)).join('')
 }
 function telon(){
  const paño='M64 51L171 48Q157 112 92 136Q120 174 128 206Q101 217 60 201Z'
  const costado=papel(paño,'terciopelo','#6a020d',1.3)+
   tarea(5,i=>{
    const x=65+i*17
    return p('M'+x+' 57Q'+(x+3)+' 93 87 134Q'+(x+22)+' 78 '+(x+12)+' 57Z','esmalte')+
      l('M'+(x+4)+' 56Q'+(x+6)+' 93 87 134','#ffaa76',.7)+
      l('M85 137Q'+(67+i*12)+' 171 '+(66+i*12)+' 204','#4c000b',3)
   })+l('M167 51Q149 111 88 132Q120 174 128 206','anillo',4)+
   p('M61 126Q74 143 101 134L100 142Q77 151 60 137','oroV')+
   l('M96 136Q115 132 111 153','#ffde8c',2)+
   p('M110 148L106 166L124 161L115 148Z','oro')+chincheta(112,149,4.7)
  const cenefa=p('M64 40H182V55Q97 110 64 54Z','carmin','anillo',1)+
   l('M64 55Q99 112 182 55','#f4c768',3)+
   l('M64 50Q99 99 182 50','#79000c',3)+
   l('M65 51Q99 94 176 53','#ed3941',1)
  return sombra(180,213,154)+
   r(62,40,236,157,7,'ebano','anillo',2)+
   p('M172 50L98 196H262L188 50Z','vidrio')+
   op(.42,p('M166 55L114 192H246L194 55Z','azul'))+
   e(180,180,70,14,'oroV')+
   r(49,194,262,19,3,'oroV')+r(56,189,248,11,3,'claro')+
   tarea(12,i=>chincheta(81+i*18,204,3.3))+
   costado+espejo(costado)+cenefa+espejo(cenefa)+
   r(47,33,266,11,5,'oroV','#492611')+chincheta(48,38,9)+chincheta(312,38,9)+
   c(180,46,21,'oro','anillo',2)+c(180,46,17,'#660915')+estampilla(180,46,28)+
   estampilla(180,126,72)+brillo(208,101,.75)+brillo(108,34,.6)
 }
 const dibujos={regalo,sobre,llave,maquina,hoy,varita,caja,cartas,paleta,camara,ticket,trofeo,sellos,jardin,telon}
 if(!Object.hasOwn(dibujos,id))throw new RangeError('Elegí un objeto del Gabinete.')
 const objeto=dibujos[id]()
 return '<svg viewBox="0 0 360 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" class="lk-mini-obra lk-mini-'+id+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+
  [...definiciones.values()].join('')+'</defs>'+objeto+'</svg>'
}
