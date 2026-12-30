// Elección visual de esta pestaña, para el Estudio y las muestras gratuitas. Por defecto manda el sistema.
;(() => {
  const raiz=document.documentElement, sistema=matchMedia('(prefers-reduced-motion: reduce)')
  const clave='lk-efectos', boton=document.querySelector('#lk-efectos')
  let elegido
  try{elegido=sessionStorage.getItem(clave)}catch{}
  function reflejar(){
    const si=elegido==='si'||(elegido!=='no'&&!sistema.matches)
    raiz.dataset.efectos=si?'si':'no'
    if(boton){
      boton.hidden=false
      boton.setAttribute('aria-pressed',String(si))
      boton.title=(si?'Desactivar ':'Activar ')+boton.getAttribute('aria-label').toLowerCase()
    }
    window.dispatchEvent(new Event('klein-efectos'))
  }
  function recordar(){
    try{sessionStorage.setItem(clave,elegido)}catch{}
    reflejar()
  }
  reflejar()
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return
    try{elegido=sessionStorage.getItem(clave)}catch{}
    reflejar()
  })
  boton?.addEventListener('click',()=>{
    elegido=raiz.dataset.efectos==='si'?'no':'si'
    recordar()
  })
  sistema.addEventListener('change',()=>{
    elegido=null
    try{sessionStorage.removeItem(clave)}catch{}
    reflejar()
  })
  // Reservamos el tamaño con CSS. Las portadas solo cargan el dibujo cerca de la pantalla.
  const pico=document.querySelector('lk-vuelo')
  if(!pico)return
  const cargar=()=>import('/laboratorio/vuelo.js').catch(()=>{})
  if(!('IntersectionObserver' in window))return cargar()
  const espera=new IntersectionObserver(([entrada])=>{
    if(!entrada.isIntersecting)return
    espera.disconnect()
    cargar()
  },{rootMargin:'400px'})
  espera.observe(pico)
})()
