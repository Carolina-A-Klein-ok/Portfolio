/* La clase funciona en la pestaña, sin reproducción automática ni historial de la alumna. */
'use strict';
(()=>{
 const $=name=>document.getElementById(name),C=ClaseUno;
 const A=C.id?CineKlein:PeraEnMovimiento;
 const ilustracion=C.id==='C1'?EscenasLila:C.id==='B1'?EscenasTaza:null;
 const screen=$('proyectar'),canvas=$('pelicula'),play=$('play'),capt=$('pie'),track=$('posicion');
 const reloj=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0');
 const limit=C.chapters.at(-1).end,turn=C.pausa??193,resume=C.chapters[6].start,clamp=n=>Math.max(0,Math.min(limit,Number(n)||0));
 const labels=C.descripciones||['Dos dibujos azules sobre papel crema, una pera de línea y una de puntos.',
 'Un zapato, una taza y una fruta. Una hoja se divide en diez cuadrados numerados.',
 'La línea se cierra, después se abre junto al cabito. En el tercer intento solo quedan el tallo, la sombra y un punto.',
 'Se prueban la silueta, los ángulos, el recorte y el espacio negativo. Una flecha señala el aire alrededor de la fruta.',
 'Los puntos se juntan en la base. Las rayas siguen la panza. La última pera tiene el tallo mucho más largo.',
 'Diez pistas. Una línea, abertura, dos indicios, mancha, rectas, recorte, fondo, puntos, rayas y exageración.',
 'Quedan las versiones dos y ocho de la pera. Se aplica su regla de dejar aire arriba a una manzana hecha con puntos.',
 'Los diez dibujos con el dos y el ocho señalados. La regla es dejar aire arriba. Al cubrir el borde queda una pregunta.'];
 const stamps=C.cues.map(c=>c.start/1000);
 const ui=[];
 const stage=A.crear(canvas.getContext('2d'),{gestos:ilustracion?null:GestosPera,ilustracion,clase:C,nuevo:(w,h)=>{
  const sheet=document.createElement('canvas');sheet.width=w;sheet.height=h;return sheet;
 }});
 let t=0,origin=0,stamp=0,playing=false,frameId=0,last=-1,stopped=false;
 let before=-1,current=-1;
 const pace=()=>Number($('ritmo').value)||1;
 const action=()=>{
  const word=playing?'Pausar':t>=limit?'Repetir':stopped?'Seguir':t>0?'Continuar':'Reproducir';
  $('verbo').textContent=word;
  play.setAttribute('aria-label',word);
  $('forma').setAttribute('d',playing?'M6 5H9V19H6ZM15 5H18V19H15Z':'M6 4L20 12L6 20Z');
  $('espacio').hidden=!stopped;
 };
 const sync=()=>{origin=t;stamp=performance.now()};
 const draw=()=>{
  // Cuando la consigna termina justo en el cambio de capítulo, conservá la imagen que da pie a la práctica.
  const view=stopped&&turn===resume?turn-.09:t;
  stage.frame(view,false);
  const index=A.segment(view,C),q=stamps.findLastIndex(s=>s<=view+.0001);
  if(index!==before){
   before=index;
   ui.forEach((b,i)=>b.setAttribute('aria-current',i===index?'true':'false'));
   $('parte').textContent='0'+(index+1)+' / 08';
   canvas.setAttribute('aria-label',labels[index]);
  }
  const sec=Math.floor(t);
  if(sec!==current){
   current=sec;
   $('tiempo').textContent=reloj(t)+' / '+reloj(limit);
   track.setAttribute('aria-valuetext',reloj(t)+' de '+reloj(limit));
  }
  track.value=String(t);
  $('antes').disabled=t<=0;
  $('despues').disabled=q===C.cues.length-1||t>=limit;
  const phrase=t>=limit?(C.cierre||'Clase completa. Ya podés probar con otro objeto.'):
   t<stamps[0]?'Mirá las dos peras.':A.caption(C,view).join('\n')||(C.consigna||'Pausá acá y volvé con tu hoja a la vista.');
  if(phrase!==capt.textContent)capt.textContent=phrase;
 };
 function pause(){
  playing=false;cancelAnimationFrame(frameId);action();
 }
 function tick(now){
  if(!playing)return;
  if(now-last>=1000/30-.2){
   last=now;
   // Un cuadro iniciado antes del clic no puede retroceder hasta la pausa.
   const next=clamp(origin+Math.max(0,now-stamp)*pace()/1000);
   if(t<turn&&next>=turn&&$('detener').checked){
    t=turn;stopped=true;pause();draw();return;
   }
   t=next;
   if(t>=limit){pause();draw();return}
   draw();
  }
  frameId=requestAnimationFrame(tick);
 }
 function toggle(){
  if(playing){pause();return}
  if(t>=limit)t=0;
  if(stopped)t=resume;
  stopped=false;playing=true;last=-1;
  action();draw();sync();frameId=requestAnimationFrame(tick);
 }
 function move(second,stay=false){
  if(!stay&&playing)pause();
  t=clamp(second);stopped=false;
  action();draw();sync();
 }
 function jump(seconds){
  move(seconds);
  play.focus({preventScroll:true});
  screen.scrollIntoView({block:'nearest'});
 }
 function step(dir){
  const at=stopped&&turn===resume?turn-.09:t;
  let n=stamps.findLastIndex(s=>s<=at+.0001);
  if(t>=limit&&dir<0)n=C.cues.length;
  if(n<=0&&dir<0){move(0);return}
  const step=Math.max(0,Math.min(C.cues.length-1,n+dir));
  const cue=C.cues[step];
  move((cue.end-90)/1000);
 }
 for(const [i,chapter] of C.chapters.entries()){
  const row=document.createElement('button'),time=document.createElement('small');
  time.textContent=reloj(chapter.start);
  row.append(time,document.createTextNode(chapter.name));
  row.onclick=()=>jump(chapter.start);
  ui.push(row);$('capitulos').append(row);
  const part=document.createElement('section'),h=document.createElement('h3'),button=document.createElement('button');
  button.textContent='Ir a '+reloj(chapter.start)+' ↑';button.onclick=()=>jump(chapter.start);
  h.textContent='0'+(i+1)+' · '+chapter.name;h.append(button);
  const note=document.createElement('p');note.textContent=chapter.text;
  part.append(h,note);$('texto').append(part);
 }
 play.onclick=toggle;
 canvas.parentElement.onclick=toggle;
 track.oninput=()=>move(track.value,true);
 $('ritmo').onchange=sync;
 $('antes').onclick=()=>step(-1);
 $('despues').onclick=()=>step(1);
 $('leer').onclick=()=>{pause();$('guion').open=true};
 $('guion').ontoggle=()=>{if($('guion').open&&playing)pause()};
 for(const a of document.querySelectorAll('.bloc,#comparar'))a.addEventListener('click',pause);
 screen.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||['INPUT','SELECT','A'].includes(e.target.tagName))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
  if(e.key===' '&&e.target===screen){e.preventDefault();toggle()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 const fit=$('agrandarClase'),room=$('inmersiva');
 const native=()=>document.fullscreenEnabled&&screen.requestFullscreen;
 function fitLabel(){
  const label=room.open?'Cerrar vista ampliada':document.fullscreenElement?'Salir de pantalla completa':native()?'Pantalla completa':'Ampliar la clase';
  fit.title=label;fit.setAttribute('aria-label',label);
 }
 function windowMode(){
  if(room.open)return;
  room.append(screen);room.showModal();fitLabel();fit.focus();
 }
 room.addEventListener('close',()=>{
  room.before(screen);fitLabel();fit.focus({preventScroll:true});screen.scrollIntoView({block:'nearest'});
 });
 fit.hidden=false;fitLabel();
 fit.onclick=async()=>{
  if(room.open){room.close();return}
  if(document.fullscreenElement){await document.exitFullscreen();return}
  if(!native()){windowMode();return}
  try{await screen.requestFullscreen()}catch{windowMode()}
 };
 document.addEventListener('fullscreenchange',fitLabel);
 action();draw();
 document.fonts.ready.then(draw);
})();
