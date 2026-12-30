// La escala es la de un pliego de 900 unidades. Las hebras del lino y el
// bruñido del foil se dibujan una sola vez y se repiten en las superficies.
function fibras(){
  let semilla = 7451
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647
  const n = x => +x.toFixed(1)
  const trama = [[], [], []]
  for (let j = 0; j < 22; j++) {
    for (let i = 0; i < 22; i++) {
      const x = n(i*3 + .55 + azar()*.8), y = n(j*3 + .65 + azar()*.6)
      const p = (i+j)%2 === 0, h = n(.35 + azar()*1.8)
      const trazo = p ? 'h'+h : 'v'+h
      trama[azar()<.44 ? 0 : 1].push('M'+x+' '+y+trazo)
      trama[2].push('M'+n(x+(p?0:.93))+' '+n(y+(p?-.92:0))+trazo)
    }
  }
  const oro = [[],[]]
  for(let i=0;i<72;i++){
    const x = n(azar()*81), y = n(azar()*48), ancho=n(azar()*12+.5)
    oro[i%2].push('M'+x+' '+y+'q'+n(ancho/2)+' '+n(azar()*1.8-.9)+' '+ancho+' 0')
  }
  const trazo=(grupos,colores,grosores)=>grupos.map((t,i)=>
    '<path d="'+t.join('')+'" stroke="'+colores[i]+'" stroke-width="'+grosores[i]+'"/>').join('')
  return `
    <pattern id="lkso-lino" width="66" height="66" patternUnits="userSpaceOnUse">
      <g fill="none" stroke-linecap="round">
        ${trazo(trama,['#98643f','#795439','#fffdf3'],[1.42,1.05,1])}
      </g>
    </pattern>
    <pattern id="lkso-lustre" width="94" height="49" patternUnits="userSpaceOnUse" patternTransform="rotate(-31) scale(.48 .41)">
      <g fill="none" stroke-linecap="round">${trazo(oro,['#ffe7ab','#603612'],[1,.72])}</g>
    </pattern>
    <pattern id="lkso-lustre2" width="94" height="49" patternUnits="userSpaceOnUse" patternTransform="rotate(31) scale(.48 .41)">
      <g fill="none" stroke-linecap="round">${trazo(oro,['#fffac6','#613d17'],[1,.72])}</g>
    </pattern>`
}
const tonos = [
  ['lineal','hilo','x2="0" y2="1"','0 fff9ee,12 f6eddf,65 e5d1b9,86 e5d1b8,96 c6a786,100 9f805f'],
  ['lineal','dorso','x1=".02" y1=".67" x2=".91" y2=".29"','0 d2b699,32 dcc3a7,76 f1e0ca,100 fff4e1'],
  ['lineal','izquierda','x1="0" y1=".54" x2="1" y2=".57"','0 997758,1.5 ac8b6b,5.5 d6baa0,19 e3ccb0,43 e7d1b6,78 e7d1b7,100 f0dcc2'],
  ['lineal','derecha','x1="0" y1=".45" x2="1" y2=".47"','0 e6cdb1,28 f1dfc7,67 f7e6cf,89 fdecd6,96 fdeed9,99 fff7e4,100 fffbed'],
  ['lineal','frente','x1=".04" y1=".49" x2=".99" y2=".32"','0 e2c9ac,35 ebd5bc,70 f0dcc2,91 f1dec6,100 fbe9ce'],
  ['lineal','borde','x1="0" y1=".49" x2=".02" y2="1"','0 67482f 0,42 785336 .055,72 7a5432 .16,92 69472f .37,98 613d24 .54,100 56391f .63'],
  ['lineal','canto','x1=".02" y1=".7" x2=".97" y2=".66"','0 ac8860,31 dba96c,57 eac394,88 fdf2dd,100 ffffef'],
  ['lineal','oro','x1="0" y1=".52" x2="1" y2=".48"','0 78542d,7 b88641,15 8e602f,26 a97538,41 d6a458,48 f3c679,51 fde89f,60 b4813e,67 966331,78 e2ad54,89 986931,99 b88c4a,100 7c5429'],
  ['radial','dorado','cx=".50" cy=".26" r=".41"','0 fff9d0 .98,10 ffe086 .68,32 ffc772 .38,65 835724 .26,100 693909 0'],
  ['lineal','oroBase','x1="0" y1=".4" x2=".82" y2=".3"','0 775131,6 e7a846,12 995f2b,21 4a2a11,48 966232,80 65451e,100 b28444'],
  ['lineal','oroArista','x2="0" y2="1"','0 fff4bd 0,44 965e27 .28,48 73481b .54,52 ffe4a1 .63,62 e2a354 .2,100 af7c3e 0'],
  ['radial','fuego','cx=".5" cy=".52" r=".5"','0 fff5b0,21 ffda80 .84,48 f2b150 .53,100 eca74f 0'],
  ['lineal','carta','x1=".03" y1=".62" x2=".93" y2=".28"','0 ebdac6,14 f5e9d8,40 fbf1e3,100 fff6e8'],
  ['lineal','orilla','x1="0" y1="0" x2="1" y2="0"','0 c1a58b,2 e5d2b7,7 f5e4d3,75 fff7ee,100 fffff7'],
  ['lineal','marca','x1=".2" y1="1" x2=".69" y2="0"','0 62380f,24 9e6325,43 dfae51,55 bd8840,74 976022,90 eab653,100 82571d'],
  ['lineal','solapa','x1=".3" y1="0" x2=".33" y2="1"','0 fbecd6,67 e9d4ba,89 e7d2b8,99 f7e6ce,100 fff1df'],
  ['lineal','volumen','x1=".15" y1=".74" x2=".89" y2=".21"','0 35000a,19 4d0008,42 920819,84 b21d2c,100 78020e'],
  ['radial','lacre','cx=".63" cy=".48" r=".67"','0 870117,37 9f0418,60 8c0010,75 b91828,82 9d0616,94 59000b,100 3f0004'],
  ['lineal','ribete','x1=".23" y1=".91" x2=".71" y2=".02"','0 580006,10 ae0d1b,24 c51a25,44 720108,62 8e0914,79 a70b16,90 b70f1f,100 e43845'],
  ['radial','cuenco','cx=".55" cy=".72" r=".76"','0 9e0e1c,39 870713,68 79000c,83 6a0007,94 500005,100 390006'],
  ['lineal','relieve','x1=".07" y1=".86" x2=".74" y2=".03"','0 7a0412,32 900514,65 a20a1a,100 c2202f'],
  ['lineal','escama','x1=".08" y1=".69" x2=".94" y2=".18"','0 460006,24 86000a,49 ab0b18,76 80000d,94 db2c33,100 f39a8d']
]
function degradados(){
  return tonos.map(([tipo,id,dir,paleta])=>{
    const tag=tipo==='lineal'?'linearGradient':'radialGradient'
    const gama=paleta.split(',').map(par=>{
      const [pos,color,alpha='1']=par.split(' ')
      return '<stop offset="'+pos+'%" stop-color="#'+color+'" stop-opacity="'+alpha+'"/>'
    })
    return '<'+tag+' id="lkso-'+id+'" '+dir+'>'+gama.join('')+'</'+tag+'>'
  }).join('')
}
const relleno = (nombre,color,op=1) => '<use href="#lkso-'+nombre+'" fill="'+(color[0]==='#'?color:'url(#lkso-'+color+')')+'" opacity="'+op+'"/>'
const vibracion = (id,op) => '<use class="lkso-grano" href="#lkso-'+id+'" fill="url(#lk-papel)" opacity="'+op+'"/>'
function papel(id,color,lino=.34,grano=.13){
  return relleno(id,color)+relleno(id,'lino',lino)+vibracion(id,grano)
}
const marca = (x,y,w,tono) => '<use href="#lk-marca" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" fill="'+tono+'"/>'
const sombra = (id,dx,dy,opacidad,nivel,color='#381c0a') =>
  '<g transform="translate('+dx+' '+dy+')" opacity="'+opacidad+'" filter="url(#lkso-difuso'+nivel+')">'+relleno(id,color)+'</g>'
export function sobre(){
  return `<svg class="lkso-sobre" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900">
  <defs>
    ${degradados()}
    ${fibras()}
    ${[1,2,4,7,13,21].map(n=>'<filter id="lkso-difuso'+n+'" x="-65%" y="-65%" width="230%" height="230%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="'+n+'"/></filter>').join('')}
    <path id="lkso-cuerpo" d="M60 324L845 324L846 801Q846 807 838 807L56 812Q48 812 49 805Z"/>
    <path id="lkso-ala" d="M62 326Q65 286 98 263Q241 157 432 54Q471 30 511 53C610 103 755 202 815 257Q841 277 843 325Z"/>
    <clipPath id="lkso-interior"><use href="#lkso-ala"/></clipPath>
    <clipPath id="lkso-contacto"><path d="M60 326L99 274L431 59L483 63L838 321V760H60Z"/></clipPath>
    <clipPath id="lkso-bolsillo"><path d="M60 324L36 0H857L845 324L845 798L51 801Z"/></clipPath>
    <path id="lkso-hoja" d="M0 0L648 0L629 610H6Z"/>
    <path id="lkso-izq" d="M60 319Q64 333 84 345Q211 438 425 580L51 809Q47 809 49 801Z"/>
    <path id="lkso-der" d="M844 316Q842 327 832 334C755 387 607 500 493 576L845 804Q849 804 847 781Z"/>
    <path id="lkso-delante" d="M49 806C68 758 123 717 175 682C241 637 309 590 357 559Q381 542 410 541L514 542C542 543 552 549 576 564Q707 650 774 704Q836 752 846 800Q848 807 842 807L53 812Q47 812 49 806Z"/>
    <path id="lkso-orla" d="M50 805C81 740 146 700 230 644Q333 574 373 549M527 544Q551 548 583 569C719 661 828 729 845 800"/>
    <path id="lkso-union" d="M60 320Q64 333 84 345Q211 438 425 580M844 317Q842 327 832 334C755 387 607 500 493 576"/>
    <path id="lkso-bulto" d="M-90-11C-85-25-79-48-70-57C-60-71-50-71-37-78C-26-82-17-87-2-88C24-93 46-88 60-68C70-55 75-54 78-42Q91-13 86 11C86 36 75 58 53 70C33 80 18 87 1 86C-27 88-48 79-65 66C-86 48-97 18-90-11Z"/>
    <path id="lkso-sello" d="M-89-15C-85-28-77-51-69-59C-58-72-50-73-37-78C-23-83-17-88-2-89C26-94 44-89 61-69C68-60 75-57 78-45Q90-14 86 10C85 33 73 55 52 68C32 78 18 82-1 82C-30 83-48 75-65 62C-84 44-96 14-89-15Z"/>
    <path id="lkso-anillo" d="M-76-13C-71-35-61-56-39-66C-21-74-9-77 10-77C34-77 55-61 66-39C84-2 72 36 47 54C22 73-12 74-41 61C-65 50-81 22-76-13Z"/>
    <path id="lkso-hondo" d="M-70-10C-66-48-36-70 3-70C41-72 68-40 68-4C69 38 41 67 0 67C-43 69-77 32-70-10Z"/>
    <path id="lkso-quiebre" d="M70-55L69-48L62-39L54-22L47-17L46-6L45 1L35 9L32 18L35 28L30 36L27 47L26 54L19 66L21 77L18 85"/>
    <clipPath id="lkso-fisura"><path d="M-117-105H54L70-55L69-48L62-39L54-22L47-17L46-6L45 1L35 9L32 18L35 28L30 36L27 47L26 54L19 66L21 77L18 85V122H-117Z"/></clipPath>
    <g id="lkso-huella">
      ${relleno('bulto','#470007')}
      <g transform="translate(-1 -2)">${relleno('bulto','volumen')}</g>
      <g transform="translate(0 -3)">
        ${relleno('sello','lacre')}
        <use href="#lkso-anillo" fill="#8f0009" stroke="url(#lkso-ribete)" stroke-width="13"/>
        ${relleno('hondo','cuenco')}
        <use href="#lkso-hondo" transform="translate(0 1)" fill="none" stroke="#e14b59" stroke-width="1.2" opacity=".56"/>
        <path d="M-76 6C-77-19-64-52-44-62C-21-76-9-79 11-79Q40-80 62-51" stroke="#430003" stroke-width="6" filter="url(#lkso-difuso2)" opacity=".68" fill="none"/>
        <path d="M-52 48C-37 65-3 76 27 64C-2 78-36 68-52 48" fill="#ff8687"/>
        <path d="M-86-4Q-86-35-67-57Q-77-43-86-4M-66-60C-49-77-20-82-10-84Q-54-72-66-60" fill="#e4434a" opacity=".78"/>
        <path d="M-69 43C-54 66-20 79 8 75C-21 83-53 70-69 43M-5-85C30-94 46-82 60-67Q40-84-5-85" fill="#ff676b"/>
        <path d="M-64 46Q-43 77-3 76Q-44 81-64 46M4-86C22-90 43-83 52-75Q36-84 4-86" fill="#fff0cd"/>
        <path d="M-67 40Q-55 69-20 75M-7-84Q29-90 49-77" stroke="#ffb8ad" stroke-width="2.5" opacity=".7" filter="url(#lkso-difuso2)" fill="none"/>
        <path d="M-62 45Q-44 70-14 73Q-46 70-62 45M6-86Q28-90 46-78Q31-85 6-86" fill="#fff9ef"/>
        <path d="M56-65L69-51L63-55ZM71-43Q84-15 80-8Q81-19 71-43M-78-39L-68-56L-73-51Z" fill="#ff9d93"/>
        <path d="M-89-5Q-98 66-29 81Q-94 62-89-5" fill="#420209"/>
        <g filter="url(#lkso-difuso2)" opacity=".88">${marca(-61,-52,116,'#260002')}</g>
        ${marca(-60,-54,116,'#460007')}
        ${marca(-57,-57,116,'#f57373')}
        ${marca(-58,-56,116,'#890414')}
        ${marca(-58,-57,116,'url(#lkso-relieve)')}
        ${vibracion('sello',.10)}
      </g>
    </g>
    <path id="lkso-brizna" d="M-3-14Q2-16 7-9L13-1L11 9Q7 14-5 13Q-17 11-12 3Z"/>
    <path id="lkso-lasca" d="M-17 30L-12 16L-7 10L-3-9L4-24Q8-35 13-30Q24-13 20 6C17 19 0 30-15 37Z"/>
    <g id="lkso-gota">
      ${sombra('brizna',-5,10,.47,4)}
      ${sombra('brizna',-2,5,.58,2)}
      <use href="#lkso-brizna" transform="translate(-1 3)" fill="#460005"/>
      ${relleno('brizna','escama')}
      <path d="M-4-11L0-14L9-5Q2-10-4-11M-12 6L-6-7L-10 4Z" fill="#ffc2a5"/>
      <path d="M-10 8Q-4 14 10 6Q0 17-10 8" fill="#5a0003"/>
    </g>
  </defs>
  <g class="lkso-paquete">
    ${sombra('cuerpo',-22,40,.34,21)}
    ${sombra('cuerpo',-18,28,.46,13)}
    ${sombra('cuerpo',-8,13,.36,7)}
    ${sombra('cuerpo',-3,5,.33,4)}
    <g class="lkso-fondo">
      ${relleno('ala','oro')}
      ${relleno('ala','dorado')}
      <g clip-path="url(#lkso-interior)">
        <path fill="url(#lkso-lustre)" d="M60 35H464L437 351H55Z" opacity=".59"/>
        <path fill="url(#lkso-lustre2)" d="M464 35L437 351H850V35Z" opacity=".48"/>
        <path stroke="#f6d992" stroke-width="1.3" opacity=".7" fill="none" d="M221 189L449 64Q454 56 473 66L594 132M173 228L449 71Q455 67 463 71L675 200M387 124L449 88Q455 84 463 88L573 150"/>
        <ellipse cx="112" cy="326" rx="65" ry="77" fill="url(#lkso-fuego)"/>
        <path d="M0 262H875V358H0Z" fill="url(#lkso-oroArista)"/>
        ${vibracion('ala',.15)}
      </g>
      <path d="M65 309Q71 280 100 261Q259 146 432 54Q471 30 511 53C609 103 754 202 815 257" fill="none" stroke="#ffde9d" stroke-width="1.4"/>
    </g>
    ${relleno('cuerpo','oroBase')}
    ${relleno('cuerpo','lustre',.43)}
    <path d="M61 325L843 324" stroke="#633b1b" opacity=".57"/>
    <path d="M60 329L843 326" stroke="#ffecbe" stroke-width="2" opacity=".81"/>
    <g clip-path="url(#lkso-bolsillo)">
     <g class="lkso-carta">
      <g class="lkso-relevo">
       <g clip-path="url(#lkso-contacto)">
        <g transform="translate(154 161) rotate(-7.2)">
         ${sombra('hoja',-19,39,.39,13)}
         ${sombra('hoja',-6,19,.41,4)}
        </g>
       </g>
       <g transform="translate(154 161) rotate(-7.2)">
        <use href="#lkso-hoja" fill="#947653" transform="translate(-1 2)"/>
        <use href="#lkso-hoja" fill="url(#lkso-carta)" stroke="url(#lkso-orilla)" stroke-width="2"/>
        ${relleno('hoja','lino',.064)}
        <path d="M0 0H648L633 530" fill="none" stroke="#fffcf4" stroke-width="2.3"/>
        <path d="M2 2L6 548" stroke="#f1e3d0" stroke-width="2"/>
        <g class="lkso-emblema" transform-origin="589 51">
          ${marca(566,30,45,'#7c4e25')}
          ${marca(567,28,45,'url(#lkso-marca)')}
        </g>
        <svg class="lkso-tinta" viewBox="0 0 600 260" x="36" y="72" width="575" height="249"></svg>
        ${vibracion('hoja',.107)}
       </g>
      </g>
     </g>
    </g>
    ${sombra('izq',5,-8,.12,7)}
    ${sombra('der',-4,-8,.13,7)}
    ${papel('izq','izquierda',.48,.12)}
    ${papel('der','derecha',.34,.09)}
    <use href="#lkso-union" fill="none" stroke="#fff5db" stroke-width="5"/>
    <use href="#lkso-union" fill="none" stroke="#fffdf4" stroke-width="2.4"/>
    <path d="M64 357L53 796Q51 800 50 807" stroke="#9e7e5f" stroke-width="2" opacity=".34" fill="none"/>
    <path d="M843 334L844 790" stroke="#fffdf1" stroke-width="4" opacity=".8" fill="none"/>
    ${sombra('delante',-2,-2,.12,4)}
    ${papel('delante','frente',.41,.12)}
    ${relleno('delante','borde')}
    <use href="#lkso-orla" fill="none" stroke="url(#lkso-canto)" stroke-width="3.4"/>
    <path d="M50 806C81 744 157 693 230 646Q333 576 373 551M528 545Q551 548 583 569C719 661 828 729 845 800" stroke="#fff2d6" stroke-width="1.5" fill="none"/>
    <path d="M55 811L840 806" fill="none" stroke="#fce6c8" stroke-width="1.1" opacity=".53"/>
    <g class="lkso-tapa">
      ${sombra('ala',-7,-20,.35,13)}
      ${sombra('ala',-1,-6,.41,4)}
      ${papel('ala','solapa',.34,.1)}
      <path d="M62 326Q65 286 98 263Q241 157 432 54Q471 30 511 53C610 103 755 202 815 257Q841 277 843 325" stroke="#ffefd7" stroke-width="3" fill="none"/>
      <path d="M64 325L842 325" stroke="#fffaf0" stroke-width="4"/>
    </g>
    <g transform="translate(454 601)">
      <g class="lkso-entero">
        ${sombra('bulto',-9,18,.56,13)}
        ${sombra('bulto',-4,8,.76,4)}
        <use href="#lkso-huella"/>
      </g>
      <g class="lkso-roto">
        <g class="lkso-resto">
          <g filter="url(#lkso-difuso13)" opacity=".59" transform="translate(-10 19)"><g clip-path="url(#lkso-fisura)">${relleno('bulto','#351900')}</g></g>
          <g filter="url(#lkso-difuso4)" opacity=".78" transform="translate(-3 8)"><g clip-path="url(#lkso-fisura)">${relleno('bulto','#2a0900')}</g></g>
          <use href="#lkso-quiebre" stroke="#510103" stroke-width="3.7" fill="none"/>
          <g clip-path="url(#lkso-fisura)"><use href="#lkso-huella"/></g>
          <path d="M67-46L58-33L55-25M47-16L46-6M44 2L36 8M34 29L30 36L28 43M21 62L18 67L20 76" stroke="#f07468" fill="none" stroke-width="1.4" stroke-linecap="round"/>
        </g>
        <g class="lkso-pedazo">
         <g transform="translate(66 24)">
          ${sombra('lasca',-7,15,.58,7)}
          ${sombra('lasca',-4,7,.64,4)}
          <use href="#lkso-lasca" fill="#410005" transform="translate(-2 5)"/>
          ${relleno('lasca','escama')}
          <path d="M-16 31Q9 9 9-28Q15 7-16 31" fill="#6d000a"/>
          <path d="M-13 34Q13 16 20-1Q13 21-13 34M4-22Q10-40 15-25L8-30Z" fill="#f45558"/>
          <path d="M6-26Q8-33 11-30L8-25Z" fill="#fff0cb"/>
         </g>
        </g>
        <g class="lkso-miga1"><use href="#lkso-gota" transform="translate(102 -20) rotate(-8) scale(.8)"/></g>
        <g class="lkso-miga2"><use href="#lkso-gota" transform="translate(91 80) rotate(13) scale(1.07)"/></g>
        <g class="lkso-miga3"><use href="#lkso-gota" transform="translate(34 117) rotate(8) scale(.44)"/></g>
      </g>
    </g>
  </g>
  </svg>`
}
