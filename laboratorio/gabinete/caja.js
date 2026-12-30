import {cromo,definiciones,oro} from './arte.js'
import {cambiar,leer,avances,cartas} from './memoria.js'
import {$,todos,enlazarPasos,aviso,enlace} from './comun.js'

// Pliegues de satén, cartón y estampado. Se mueve cada pieza, no hay un video de fondo.
function degrade(id,colores,x='1',y='0'){
  const tonos=colores.split(' ')
  return `<linearGradient id="lkc-${id}" x2="${x}" y2="${y}">${tonos.map((t,i)=>`<stop offset="${i/(tonos.length-1)}" stop-color="#${t}"/>`).join('')}</linearGradient>`
}
function forma(d,c,t=.17,extra=''){
  return `<path d="${d}" fill="url(#lkc-${c})" ${extra}/>${t?`<path d="${d}" fill="url(#lk-papel)" opacity="${t}" class="g-grano"/>`:''}`
}
function reflejos(){
  return `<defs>
    ${degrade('frente','fffbef f4e3d2 f2ded0 ead2bd e0c3ab d0ae97','.83','.8')}
    ${degrade('tapa','fffbef fcfaed fbe8d2 f0d9c6 fde9d5','.18','1')}
    ${degrade('lado','b18a70 a47a5d 8c614a b78965 e2c7af','.9','.2')}
    ${degrade('dorso','ac7d54 e7bd98 fbd8b4 fff4d6 dbad83 ab774d','.7','.8')}
    ${degrade('canto','b8937a f4d5ba fbf0df fefaee fbf2df f1d2b6','1','.23')}
    ${degrade('oro','6b340e ce9851 9c6019 f8d579 8e5315 bf8740','1','.55')}
    ${degrade('curva','70000e bb0025 f42848 c20521 830012 5f000e 420209','.2','1')}
    ${degrade('rojo','67000f c40725 e22a44 ab001c 770011 830019 be0a23 740009','1','.08')}
    ${degrade('rulo','58030b 900016 e02841 e85267 c9112e 9b0019 73000e 9a071e 68000c','.65','.34')}
    ${degrade('onda','b9001b f55666 a90017 6e0010 bf001b f7425a a30017 60000d b8081d e23749','1','.07')}
    ${degrade('largo','900017 d21532 9b051b 6d000e b4001d f02a46 990013 69000d bc1326','1','0')}
    <radialGradient id="lkc-foco"><stop stop-color="#fff"/><stop offset=".15" stop-color="#fffde4"/><stop offset=".39" stop-color="#fff2bc" stop-opacity=".95"/><stop offset=".73" stop-color="#ffc971" stop-opacity=".32"/><stop offset="1" stop-color="#ffc467" stop-opacity="0"/></radialGradient>
    <radialGradient id="lkc-sombra"><stop stop-color="#48210f" stop-opacity=".68"/><stop offset=".38" stop-color="#9a7057" stop-opacity=".31"/><stop offset="1" stop-color="#ac8365" stop-opacity="0"/></radialGradient>
    <linearGradient id="lkc-rayos" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#fff9d1"/><stop offset="1" stop-color="#fff6e0" stop-opacity="0"/></linearGradient>
  </defs>`
}
function lazo(){
  return `<g class="lkc-lazo">
   <g class="lkc-lado-a">
    ${forma('M550 381C499 344 370 324 385 358C406 399 503 369 550 381Z','curva')}
    ${forma('M549 383C493 363 442 371 385 358C376 326 447 302 511 343Z','rulo')}
    ${forma('M557 390C488 389 423 341 429 307C453 320 476 352 557 390Z','curva')}
    ${forma('M565 380Q503 359 429 307C445 272 491 274 512 295C539 316 541 359 565 380Z','rulo')}
    <path d="M434 304Q451 274 491 287M385 355Q393 324 430 328" stroke="#ff8d97" stroke-width="1.5" opacity=".75" fill="none"/>
   </g>
   ${forma('M558 367C624 331 690 373 718 393Q790 450 817 523Q807 471 807 445C785 376 639 331 558 367Z','largo')}
   <g class="lkc-lado-b">
    ${forma('M563 379C625 379 721 391 718 337C652 316 585 367 563 379Z','curva')}
    ${forma('M565 378C618 304 703 270 718 337C659 316 603 386 565 378Z','rulo')}
    <path d="M574 370Q674 272 710 319" stroke="#ff8d97" stroke-width="1.6" opacity=".6" fill="none"/>
   </g>
   ${forma('M536 381C530 370 536 356 548 354Q563 351 579 359L583 385Q560 380 536 381Z','rojo')}
   ${forma('M557 380Q555 353 573 357Q584 360 592 363L589 390Q571 385 557 380Z','onda')}
   <path d="M546 378Q543 361 554 355M568 382Q566 364 578 361" stroke="#ff8596" opacity=".5" stroke-width="1.5" fill="none"/>
  </g>`
}
function tapa(){
  return `<g class="lkc-tapa">
    ${forma('M325 496L673 510L817 431L510 412Z','dorso')}
    ${forma('M325 420L465 355L817 366L673 434Z','canto')}
    ${forma('M325 420L673 434V510L325 496Z','tapa',.13,'stroke="#fff6ea" stroke-width="2"')}
    ${forma('M673 434L817 366L817 431L673 510Z','lado')}
    ${forma('M480 427L537 429L537 505L480 502Z','rojo')}
    ${forma('M480 427L612 362L669 364L537 429Z','curva')}
    ${forma('M385 392L429 369L782 385L740 409Z','curva')}
    ${forma('M738 404L783 382L783 450L738 475Z','rojo')}
    <path d="M481 427L536 429M741 405L780 386" stroke="#f05d71" stroke-width="2"/>
    ${lazo()}
    ${forma('M573 381Q643 369 703 391Q755 408 740 472Q735 491 761 472L783 453Q772 452 776 433C788 376 656 357 573 381Z','curva')}
  </g>`
}
const base=()=>`<g class="lkc-base">
  <ellipse cx="608" cy="651" rx="432" ry="55" fill="url(#lkc-sombra)" opacity=".57"/>
  <path d="M336 648L453 575L913 586L681 689Z" fill="url(#lkc-sombra)" opacity=".9"/>
  ${forma('M336 478L472 410L805 420L675 497Z','dorso',.33,'stroke="#fff4dc" stroke-width="3"')}
  ${forma('M336 478L675 497V680L336 650Z','frente',.16,'stroke="#f9ede3" stroke-width="1.5"')}
  ${forma('M675 497L805 420V590L675 680Z','lado',.2)}
  <path d="M336 478L675 497L805 420" fill="none" stroke="#fffbef" stroke-width="3"/>
  <g transform="skewY(4) translate(0 -34)"><use class="lkc-emblema" transform-origin="508 573" href="#lk-marca" x="464" y="529" width="88" height="88" fill="url(#lkc-oro)"/></g>
  <path d="M339 650L675 680L806 590" stroke="#663512" stroke-width="1.7" fill="none" opacity=".57"/>
  </g>`
function colas(){
  return `<g class="lkc-colas">
    <ellipse fill="url(#lkc-sombra)" cx="244" cy="639" rx="217" ry="32" transform="rotate(-8 244 639)"/>
    <ellipse fill="url(#lkc-sombra)" cx="977" cy="609" rx="295" ry="32"/>
    ${forma('M344 556C281 537 240 549 215 589C172 652 133 581 73 611C42 626 15 649 4 676L59 673C89 587 170 710 234 612C260 573 307 599 344 610Z','onda')}
    ${forma('M4 676C34 617 88 586 147 608Q211 634 231 604Q194 669 135 645Q76 616 59 673Z','largo')}
    ${forma('M674 679C747 640 791 485 898 483C1006 481 980 655 1093 564L1156 532V575Q1080 634 1018 621C950 613 942 526 887 515C842 505 850 597 782 626Z','onda')}
    ${forma('M674 679Q719 655 767 583Q826 486 891 485Q930 483 950 509C899 487 891 542 850 590C812 634 781 617 674 679Z','curva')}
    <path d="M786 562Q871 447 945 505M282 548Q232 552 214 595M38 636Q86 594 137 605" fill="none" stroke="#ff8a88" stroke-width="2" opacity=".6"/>
  </g>`
}
function luz(){
  const puntos=Array.from({length:41},(_,k)=>{
    const a=Math.sin(k*71),t=Math.cos(k*2.33),x=Math.round(575+a*(308+(k%6)*9)),y=Math.round(340+t*(121+(k%13)*8))
    return k%7===1?oro(x,y,.8+Math.abs(a)/2,k%28):`<circle cx="${x}" cy="${y}" r="${k%3+1}" fill="#c07c20"/>`
  }).join('')
  const rayos=Array.from({length:19},(_,k)=>`<path d="M0 0L-16 -${85+19*(k%8)} H14Z" fill="url(#lkc-rayos)" opacity=".65" transform="translate(542 483) rotate(${(k-9)*8})"/>`).join('')
  return `<g class="lkc-luz"><ellipse cx="543" cy="448" rx="300" ry="137" fill="url(#lkc-foco)"/>
    <path d="M437 306Q220 151 377 81M369 463Q122 402 302 349M674 452Q1078 382 895 254" fill="none" stroke="url(#lk-oro)" stroke-dasharray="2 3 6 4 78 1" stroke-width="1.6"/>
    ${rayos}${puntos}</g>`
}
function caja(){
  const posiciones=[[304,210,-19],[513,158,11],[689,240,31]]
  return `<svg viewBox="0 0 1100 710" class="lkc-objeto" role="group" aria-label="Regalo de tres cartas ilustradas">
    ${reflejos()}<g class="lkc-escena">${colas()}${base()}${luz()}${tapa()}
    <g class="lkc-cartas">${posiciones.map(([x,y,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a} 88 123)">
      <a data-carta="${i}" aria-label="${cartas[i].familia} · ${cartas[i].nombre}" aria-hidden="true" tabindex="-1" class="lkc-a lkc-a${i}">
      <g class="lkc-cromo">${cromo(i)}</g></a></g>`).join('')}</g>
    <g class="lkc-chispas">${[[276,314],[401,133],[475,239],[598,383],[750,200],[853,277],[906,360]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path class="lkc-fogon lkc-b${i%3}" d="M0-24Q2 0 21 0Q2 2 0 24Q-1 1-21 0Q0-1 0-24" fill="#fffbe3"/></g>`).join('')}</g>
    </g></svg>
    <button class="lkc-tocar" aria-label="Desatar el lazo y descubrir mis tres cartas"></button>`
}
export function preparar(){
  const el=$('#caja'),boton=$('[data-abrir-regalo]'),modo=$('.lk-reg-idea')
  el.innerHTML=definiciones()+caja()
  $('#banda').dataset.pasos='inicio'
  enlazarPasos()
  let abierta=false
  const tocar=$('.lkc-tocar',el)
  const abrir=(directo=false)=>{
    if(abierta){location.assign('/laboratorio/cartas/');return}
    abierta=true
    if(directo)el.classList.add('lkc-inmediata')
    el.classList.add('lkc-abierta')
    const estaba=document.activeElement===tocar
    tocar.hidden=true
    todos('[data-carta]',el).forEach((a,i)=>{
      a.setAttribute('href','/laboratorio/cartas/#'+['mirar','crear','comunicar'][i])
      a.removeAttribute('aria-hidden');a.setAttribute('tabindex','0')
    })
    if(estaba)boton.focus({preventScroll:true})
    boton.innerHTML='Elegir una carta '+enlace
    modo.textContent='Elegí el pájaro, la flor o la pera para descubrir tu consigna.'
    if(!directo){
      cambiar(v=>avances(v,1))
      aviso('Se abrió el regalo. Elegí una de las tres cartas.')
    }
  }
  tocar.addEventListener('click',()=>abrir())
  if(leer().paso>=1&&location.hash!=='#regalo')abrir(true)
  return abrir
}
