(()=>{
 'use strict';
 const T=TallerBrote,$=id=>document.getElementById(id);
 const vistas=['observa','descubre','etiqueta','regla','hacer','cierre'];
 const titulos=[
  ['Tapá el nombre.','¿Qué queda?'],['Mirá la C.','Apareció un brote.'],
  ['Probá otra vez.','Una cosa por vez.'],['Guardá la regla.','El nombre vuelve.'],
  ['Tu señalador.','A tu manera.'],['Miralo solo.','¿Se entiende?']
 ];
 const piezas=$('piezas'),papel=$('papel'),c=papel.getContext('2d');
 let d=T.inicial(),sucio=false,oculto=false,mensaje=0,leyendo=false;
 let util=0,tono=0,tam=1,giro=0,mano=null,teclado=false,cruz=[300,900];
 const historia=[],futuro=[];
 function aviso(txt){
  clearTimeout(mensaje);$('estado').textContent=txt;
  mensaje=setTimeout(()=>$('estado').textContent='',5300)
 }
 function boton(txt,fn){const b=document.createElement('button');b.textContent=txt;b.onclick=fn;return b}
 function pulsado(el,v){el.setAttribute('aria-pressed',String(v))}
 function marcar(id,n){Array.from($(id).children).forEach((b,i)=>pulsado(b,i===n))}
 function alElegir(id,fn){
  Array.from($(id).children).forEach((b,n)=>b.onclick=()=>{fn(n);sucio=true;actualizar()})
 }
 // Cuenta regresiva voluntaria. No forma parte de la copia y nunca avanza de pantalla.
 let resta=0,hasta=0,tic=null;
 function tiempo(){
  const seg=Math.max(0,Math.ceil(resta/1000));
  $('tiempo').textContent=String(Math.floor(seg/60)).padStart(2,'0')+':'+String(seg%60).padStart(2,'0');
  $('contar').textContent=tic!==null?'Pausar':resta===0?'Repetir':resta===T.intervalos[d.paso]*60000?'Iniciar reloj':'Continuar'
 }
 function pausa(){
  if(tic===null)return;
  clearInterval(tic);tic=null;resta=Math.max(0,hasta-performance.now());tiempo()
 }
 function reiniciar(){pausa();resta=T.intervalos[d.paso]*60000;tiempo()}
 $('reiniciar').onclick=reiniciar;
 $('contar').onclick=()=>{
  if(tic!==null){pausa();return}
  if(resta===0)reiniciar();
  hasta=performance.now()+resta;tic=setInterval(()=>{
   resta=Math.max(0,hasta-performance.now());
   if(!resta){pausa();aviso('Terminó el tiempo sugerido. Podés seguir a tu ritmo.')}
   tiempo()
  },220);
  tiempo()
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});
 // Salir con Escape deja los campos privados ocultos hasta pulsar el botón.
 $('proyectar').onclick=async()=>{
  const grupo=document.body.classList.toggle('grupo');
  pulsado($('proyectar'),grupo);$('proyectar').textContent=grupo?'Volver a mis notas':'Pantalla completa ↗';
  aviso('');window.scrollTo(0,0);
  try{
   if(grupo)await document.documentElement.requestFullscreen?.();
   else if(document.fullscreenElement)await document.exitFullscreen()
  }catch{/* La vista de grupo sigue funcionando aun sin pantalla completa nativa. */}
 };
 function actualizar(){
  const paso=d.paso;
  if(paso<=3){
   T.comparar(piezas.getContext('2d'),d,oculto);
   piezas.setAttribute('aria-label',T.describir(d,oculto))
  }
  marcar('elige',d.eleccion);marcar('signos',d.signo);marcar('contextos',d.escala);
  $('comparar').hidden=d.escala===0;
  marcar('escoger',d.escala===1?d.regalo:d.tienda);
  const s=d.signo===0?'la flor':'el brote';
  $('cambio').textContent=[
   'Repetí '+s+' en las tres piezas. En la etiqueta achiqué el signo. ¿Todavía lo reconocés de lejos?',
   'Alejá la pantalla. Elegí una etiqueta para un paquete de regalo.',
   'Ahora miralas como miniaturas de una tienda. ¿Mantendrías tu elección?'
  ][d.escala];
  const ver=n=>n<0?'sin elegir':n?'grande':'chico';
  $('preferencias').textContent=d.regalo<0&&d.tienda<0?'Probá primero Regalo y después Tienda.':'Regalo · '+ver(d.regalo)+' / Tienda · '+ver(d.tienda);
  pulsado($('tapado'),oculto);$('tapado').textContent=oculto?'Mostrar el nombre':'Tapar el nombre';
  $('pie').textContent=[
   'Caso ficticio · Una idea, tres soportes',
   'El mismo naranja, dos siluetas.',
   ['Las tres piezas juntas','Dos tamaños para un regalo','Las mismas etiquetas a distancia'][d.escala],
   (oculto?'Nombre cubierto':'Brote · Papelería ficticia')+' · '+s+' en las tres piezas. En la etiqueta, signo '+(T.tamano(d)?'grande':'chico')+'.',
   'Tu papel · 5 × 15 cm al imprimir',
   'Solo el señalador · Sin las notas'
  ][paso];
  $('siguiente').textContent=paso===5?'Volver al inicio':paso===4?'Revisar →':paso===2&&d.escala===0?'Probar etiquetas →':paso===2&&d.escala===1?'Ver miniaturas →':'Siguiente →';
  $('anterior').disabled=paso===0;
  if(paso===4)actualizarPapel();
  if(paso===5){
   const hay=d.gestos.length>0;
   $('sinDibujo').hidden=hay;$('resultado').hidden=!hay;
   $('alejar').disabled=$('png').disabled=!hay;
   T.senalador($('resultado').getContext('2d'),d);
   $('resultado').setAttribute('aria-label',T.describirPapel(d))
  }
 }
 alElegir('elige',i=>d.eleccion=i);
 alElegir('signos',i=>d.signo=i);
 alElegir('contextos',i=>d.escala=i);
 alElegir('escoger',i=>{d[d.escala===1?'regalo':'tienda']=i});
 $('tapado').onclick=()=>{oculto=!oculto;actualizar()};
 function reducir(v){
  $('resultado').classList.toggle('lejos',v);
  pulsado($('alejar'),v);$('alejar').textContent=v?'Ver más grande':'Ver en miniatura'
 }
 $('alejar').onclick=()=>reducir(!$('resultado').classList.contains('lejos'));
 for(const id of T.notas)$(id).oninput=()=>{d[id]=$(id).value;sucio=true};
 function ir(paso,primera=false){
  terminar();d.paso=paso;oculto=false;teclado=false;reiniciar();reducir(false);aviso('');
  const h=$('paso'),it=document.createElement('em');
  h.textContent=titulos[paso][0]+' ';it.textContent=titulos[paso][1];h.append(it);
  vistas.forEach((id,n)=>$(id).hidden=paso!==n);
  Array.from($('recorrido').children).forEach((v,i)=>v.className=i<paso?'hecho':i===paso?'ahora':'');
  $('tramo').textContent='PASO 0'+(paso+1)+' / 06 · '+T.intervalos[paso]+' MIN';
  $('escena').classList.toggle('dibujo',paso===4);
  piezas.hidden=paso>3;$('editor').hidden=paso!==4;$('revision').hidden=paso!==5;
  actualizar();
  if(!primera){h.focus({preventScroll:true});window.scrollTo(0,0)}
 }
 function parte(delta){
  d.escala+=delta;actualizar();$('contextos').children[d.escala].focus({preventScroll:true});window.scrollTo(0,0)
 }
 $('siguiente').onclick=()=>{
  if(d.paso===0&&d.eleccion===-1){aviso('Elegí una pieza o «Tengo dudas» antes de seguir.');$('elige').firstElementChild.focus();return}
  if(d.paso===2&&d.escala<2){parte(1);return}
  if(d.paso===1)d.escala=0;
  ir((d.paso+1)%6)
 };
 $('anterior').onclick=()=>{
  if(d.paso===2&&d.escala>0){parte(-1);return}
  if(d.paso>0)ir(d.paso-1)
 };
 // Un lápiz sigue el puntero. Con teclado se traza entre dos posiciones sucesivas.
 function anunciar(){
  $('cursor').textContent=T.utiles[util]+', horizontal '+Math.round(cruz[0]/6)+' %, vertical '+Math.round(cruz[1]/18)+' %'+(mano?', punta apoyada.':'.')
 }
 function dibujar(){
  T.senalador(c,d);
  if(mano)T.gesto(c,mano.g,d.fondo);
  if(teclado){
   c.save();c.translate(...cruz);
   for(const [col,w] of [['#fff',13],['#16141d',6]]){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(-46,0);c.lineTo(46,0);
    c.moveTo(0,-46);c.lineTo(0,46);c.stroke()
   }
   c.restore()
  }
 }
 function actualizarPapel(){
  marcar('herramientas',util);marcar('tintas',tono);marcar('tamanos',tam);
  $('tono').textContent='Tinta · '+T.nombres[tono];
  $('girar').disabled=util<2;
  $('girar').textContent='Giro '+giro*45+'°';
  $('girar').setAttribute('aria-label','Girar el próximo sello 45 grados. Giro actual '+giro*45+' grados.');
  $('fondo').textContent='Papel · '+T.nombres[d.fondo];
  $('fondo').setAttribute('aria-label','Cambiar el color del papel. Actual, '+T.nombres[d.fondo]);
  $('deshacer').disabled=!historia.length;$('rehacer').disabled=!futuro.length;
  $('accion').textContent=tono===d.fondo?'La tinta y el papel tienen el mismo color. Podés usarlo para tapar una parte o cambiar la tinta.':
    util?'Tocá donde quieras estampar. Podés dejar que una parte del sello se salga del papel.':'Deslizá el lápiz sobre el papel o elegí un sello y tocá donde lo quieras poner.';
  papel.setAttribute('aria-label','Señalador. '+T.describirPapel(d));
  dibujar()
 }
 function configurar(id,lista,fn){
  lista.forEach((s,i)=>{
   const b=boton(id==='tintas'?'':s,()=>{terminar();fn(i);actualizarPapel()});
   if(id==='tintas'){b.setAttribute('aria-label',s);b.title=s;b.append(document.createElement('i'))}
   if(id==='tamanos')b.setAttribute('aria-label',['Muy chico','Chico','Mediano','Grande'][i]);
   $(id).append(b)
  })
 }
 configurar('herramientas',T.utiles,i=>util=i);
 configurar('tintas',T.nombres,i=>tono=i);
 configurar('tamanos',['1','2','3','4'],i=>tam=i);
 function guardarAccion(a){
  historia.push(a);if(historia.length>650)historia.shift();
  futuro.length=0;sucio=true;actualizarPapel()
 }
 $('fondo').onclick=()=>{
  terminar();const antes=d.fondo;d.fondo=(d.fondo+1)%T.colores.length;
  guardarAccion({antes,despues:d.fondo})
 };
 $('girar').onclick=()=>{terminar();giro=(giro+1)%8;actualizarPapel()};
 function cambiar(atras){
  terminar();const origen=atras?historia:futuro,destino=atras?futuro:historia;
  if(!origen.length)return;
  const a=origen.pop();
  if(a.g){if(atras)d.gestos.pop();else d.gestos.push(a.g)}
  else d.fondo=atras?a.antes:a.despues;
  destino.push(a);sucio=true;actualizarPapel()
 }
 $('deshacer').onclick=()=>cambiar(true);$('rehacer').onclick=()=>cambiar(false);
 function terminar(){
  if(!mano)return;
  const {g,id}=mano;mano=null;
  if(id!==null&&papel.hasPointerCapture(id))papel.releasePointerCapture(id);
  d.gestos.push(g);guardarAccion({g})
 }
 function empezar(id){
  const libres=T.maxPuntos-d.gestos.reduce((a,g)=>a+(g.length-4)/2,0);
  if(libres<1||d.gestos.length>=T.maxGestos){aviso('Este dibujo está lleno. Deshacé una marca o guardá una copia.');return}
  mano={id,g:[util,tono,tam,giro,...cruz],max:Math.min(8004,4+2*libres)};
  if(util)terminar();else dibujar()
 }
 function continuar(){
  if(!mano)return;
  const g=mano.g;
  if(g.at(-2)===cruz[0]&&g.at(-1)===cruz[1])return;
  if(g.length>=mano.max){terminar();aviso('Llegaste al final del trazo. Podés empezar otro.');return}
  g.push(...cruz);
  if(teclado)dibujar();
  else T.gesto(c,[...g.slice(0,4),...g.slice(-4)],d.fondo)
 }
 const ajustar=(n,max)=>Math.round(Math.min(max,Math.max(0,n)));
 function ubicar(e){
  const r=papel.getBoundingClientRect();
  cruz=[ajustar((e.clientX-r.left)*T.ancho/r.width,T.ancho),ajustar((e.clientY-r.top)*T.alto/r.height,T.alto)]
 }
 papel.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  if(mano?.id===null)terminar();
  if(mano)return;
  e.preventDefault();teclado=false;ubicar(e);empezar(e.pointerId);
  if(mano)papel.setPointerCapture(e.pointerId)
 };
 papel.onpointermove=e=>{
  if(mano&&mano.id===e.pointerId){ubicar(e);continuar()}
 };
 papel.onpointerup=papel.onlostpointercapture=papel.onpointercancel=e=>{
  if(mano&&mano.id===e.pointerId)terminar()
 };
 papel.onfocus=()=>{teclado=true;dibujar();anunciar()};
 papel.onblur=()=>{teclado=false;terminar();dibujar()};
 window.addEventListener('blur',terminar);
 papel.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||mano&&mano.id!==null)return;
  const flechas={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(!Object.hasOwn(flechas,e.key)&&![' ','Enter','Escape'].includes(e.key))return;
  e.preventDefault();teclado=true;
  if(flechas[e.key]){
   const [x,y]=flechas[e.key],k=e.shiftKey?90:18;
   cruz=[ajustar(cruz[0]+x*k,T.ancho),ajustar(cruz[1]+y*k,T.alto)];continuar()
  }else if(!e.repeat){
   if(mano||e.key==='Escape')terminar();else empezar(null)
  }
  dibujar();anunciar()
 };
 document.addEventListener('keydown',e=>{
  if(d.paso!==4||!(e.ctrlKey||e.metaKey)||e.target.matches('input,textarea'))return;
  const k=e.key.toLowerCase();
  if(k==='z'||k==='y'){e.preventDefault();cambiar(k==='z'&&!e.shiftKey)}
 });
 function descargar(blob,nombre){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=nombre;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),22000);aviso('Descarga solicitada. Comprobá la copia antes de cerrar.')
 }
 $('guardar').onclick=()=>{
  terminar();
  try{
   const archivo=new Blob([JSON.stringify(T.leer(d))],{type:'application/json'});
   descargar(archivo,'Brote-taller-senalador-editable.json');sucio=false
  }catch{aviso('No pude guardar la copia. Revisá los textos y probá de nuevo.')}
 };
 $('abrir').onclick=()=>$('copia').click();
 $('copia').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||leyendo)return;
  terminar();leyendo=true;pausa();
  const main=document.querySelector('main');main.inert=true;
  try{
   if(!f.size||f.size>400000)throw Error();
   const nueva=T.leer(JSON.parse(await f.text()));
   if(sucio&&!confirm('¿Reemplazar tu práctica por la copia de Brote? Vas a perder los cambios que no guardaste.'))return;
   d=nueva;sucio=false;historia.length=0;futuro.length=0;
   for(const g of d.gestos)historia.push({g});
   for(const id of T.notas)$(id).value=d[id];
   tono=d.fondo===0?1:0;util=giro=0;tam=1;cruz=[300,900];
   ir(d.paso);aviso('Copia recuperada. El reloj empieza de nuevo en este paso.')
  }catch{aviso('No pude abrir esa copia. Elegí el JSON editable del taller de Brote.')}
  finally{leyendo=false;main.inert=false;$('paso').focus({preventScroll:true})}
 };
 $('png').onclick=async()=>{
  if(!d.gestos.length)return;
  const l=document.createElement('canvas');l.width=T.ancho;l.height=T.alto;
  T.senalador(l.getContext('2d'),d);
  try{
   const blob=await new Promise(resolve=>l.toBlob(resolve,'image/png'));
   descargar(T.imprimir(new Uint8Array(await blob.arrayBuffer())),'Brote-senalador-5x15cm.png')
  }catch{aviso('No pude generar el PNG. Guardá una copia editable para volver a probar.')}
 };
 window.addEventListener('beforeunload',e=>{
  if(sucio||mano){e.preventDefault();e.returnValue=true}
 });
 ir(0,true);
 document.fonts.ready.then(()=>{if(d.paso<4)actualizar()})
})();
