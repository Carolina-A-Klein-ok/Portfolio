// Pico de hilo · los trazos de la golondrina y el lazo se mueven por separado.
// Cada pieza conserva su punto de apoyo. Un gesto breve, sin temporizador en reposo.
;(() => {
  const movimiento = () => (document.documentElement.dataset.efectos || (matchMedia('(prefers-reduced-motion: reduce)').matches?'no':'si'))==='si'
  const lazo = 'M614 260 C641 407 765 460 854 391 C949 316 820 105 740 248 C632 444 899 491 1079 337'
  const ala = `<path d="M295 299C253 275 194 187 179 103Q179 99 184 102C240 135 312 150 371 156C401 159 434 196 434 219L383 266Q333 296 295 299Z"/>
    <path fill="#fffdf7" d="M217 144Q240 164 281 175Q246 174 217 144 M227 179Q250 198 290 209Q255 211 227 179 M254 221Q275 235 317 238Q283 242 254 221"/>`
  const arte = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 564" width="100%" height="100%" display="block" aria-hidden="true" fill="#214cc3" stroke-linecap="round" stroke-linejoin="round">
    <g fill="#214cc3">
    <g class="lk-aire" fill="none" stroke="#214cc3" stroke-width="5.5"><path d="M72 409L124 406M74 433L115 418"/></g>
    <g class="lk-ala-lejana" transform-origin="366 248">${ala}</g>
    <path d="M251 341Q179 348 110 303Q105 301 107 306L160 370L100 452Q98 458 104 456Q151 414 281 390L290 349Z"/>
    <path d="M232 342C307 296 378 171 464 166C517 162 559 202 563 257C570 337 489 423 401 423C333 420 289 389 232 342Z"/>
    <path fill="#fffdf7" d="M311 371Q404 419 479 344C504 319 518 282 549 273Q552 340 462 386Q391 428 311 371Z"/>
    <g class="lk-ala-cerca" transform-origin="423 277">
      <path d="M430 246Q415 235 394 258Q341 295 251 325L257 342Q333 397 432 331Q477 279 430 246Z"/>
      <path fill="#fffdf7" d="M259 328Q354 305 382 286L414 252C454 255 461 310 395 338Q324 369 259 328Z"/>
      <path d="M282 327Q348 342 396 278Q402 275 398 283Q356 353 281 333Q277 329 282 327M332 336Q382 324 416 271Q421 269 420 275C408 320 361 335 332 342Q327 341 332 336"/>
    </g>
    <circle cx="500" cy="229" r="23" fill="#fffdf7"/><circle cx="507" cy="227" r="12"/>
    <g fill="#d30021">
      <path d="M453 282L460 269M460 282L468 269M468 282L477 269" stroke="#d30021" stroke-width="5"/>
      <path d="M548 223Q548 220 553 222L634 254Q637 257 633 259L558 272ZM561 274L621 260L561 303Q556 304 558 299Z"/>
      <path class="lk-hebra" d="${lazo}" fill="none" stroke="#d30021" stroke-width="12.8" transform-origin="614 260"/>
      <path class="lk-lucero" transform-origin="692 123" d="M689 86Q692 80 695 86Q697 117 718 120Q721 123 718 125Q697 128 695 160Q692 165 689 160Q687 128 667 125Q663 122 667 120Q687 117 689 86Z"/>
      <path class="lk-lucero" transform-origin="743 77" d="M741 55Q743 52 745 55Q747 72 757 74Q760 76 757 79Q746 81 745 98Q743 101 741 98Q739 81 729 79Q726 76 729 74Q740 73 741 55Z"/>
      <circle class="lk-lucero" transform-origin="751 131" cx="751" cy="131" r="2.6"/>
    </g>
    <path class="lk-pluma" transform-origin="947 125" fill-rule="evenodd" d="M879 164Q881 158 895 152Q940 59 1025 91Q1023 126 987 134L992 136Q978 155 940 150L944 153Q926 164 894 158Q886 160 882 168Q878 168 879 164M917 140Q935 121 992 105Q954 120 917 140"/>
    </g></svg>`
  // Las curvas tienen los mismos puntos de control y empiezan siempre en el pico.
  const curvas = [
    lazo,
    'M614 260 C634 395 760 470 844 398 C934 320 820 87 740 234 C630 433 895 503 1080 350',
    'M614 260 C647 413 775 448 864 380 C961 308 823 117 744 255 C633 450 912 473 1077 326',
    lazo
  ]
  class Vuelo extends HTMLElement {
    connectedCallback(){
      this.preferencia()
      window.addEventListener('klein-efectos',this)
      if (this.querySelector('svg')) return
      this.innerHTML = arte
      const reproducir = () => {
        if (!movimiento() || this.activa || !this.animate) return
        const animar = (selector,transform,duracion,delay=0) =>
          this.querySelector(selector).animate({transform},{duration:duracion,delay,easing:'ease-in-out'})
        const batir = (selector,giros,delay) =>
          this.querySelector(selector).animate(giros.map(a=>({transform:'rotate('+a+'deg)',easing:'ease-in-out'})),{duration:830,delay})
        batir('.lk-ala-lejana',[0,14,-24,11,-17,5,0],0)
        batir('.lk-ala-cerca',[0,9,-15,7,-11,3,0],38)
        animar('.lk-aire',['none','translateX(-13px)','translateX(2px)','translateX(-10px)','none'],740)
        animar('.lk-pluma',['none','translate(6px,-12px) rotate(8deg)','translate(-3px,5px) rotate(-3deg)','none'],970,60)
        const hebra = this.querySelector('.lk-hebra')
        let onda
        if (CSS.supports('d','path("M0 0L1 1")')) {
          onda=hebra.animate({d:curvas.map(c=>'path("'+c+'")')},{duration:945,delay:68,easing:'ease-in-out'})
        } else onda=animar('.lk-hebra',['none','rotate(2deg)','rotate(-1.4deg)','none'],945,68)
        this.querySelectorAll('.lk-lucero').forEach((s,i)=>s.animate([
          {transform:'none',opacity:1},{transform:'scale(.5)',opacity:.52},
          {transform:'scale(1.36) rotate(9deg)',fill:'#da9226',opacity:1},
          {transform:'none',opacity:1}
        ],{duration:495,delay:55+i*147,easing:'ease-in-out'}))
        this.activa = true
        onda.finished.catch(()=>{}).finally(()=>{this.activa=false})
      }
      this.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')reproducir()})
      this.addEventListener('click',reproducir)
      this.addEventListener('focus',()=>{if(this.matches(':focus-visible'))reproducir()})
      this.addEventListener('keydown',e=>{
        if (movimiento() && !e.repeat && (e.key==='Enter'||e.key===' ')) {e.preventDefault();reproducir()}
      })
    }
    preferencia(){
      const si=movimiento()
      this.style.cursor=si?'pointer':''
      this.setAttribute('role',si?'button':'img')
      if(si)this.tabIndex=0
      else{
        this.removeAttribute('tabindex')
        this.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
      }
    }
    handleEvent(){this.preferencia()}
    disconnectedCallback(){window.removeEventListener('klein-efectos',this)}
  }
  customElements.define('lk-vuelo',Vuelo)
})()
