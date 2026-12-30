// Carta de Carolina. Solo coordenadas enteras normalizadas. El papel lo aporta cada soporte.
const colores=['#1235A5','#BE0025','#24205C'];
const nombres=['Azul cobalto','Rojo lacre','Índigo'];
const grosores=['Fino','Medio','Grueso'];
const tope=6000;
const ancho=[[5,10,19],[11,24,47]];
const entero=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
const propia=(a,i)=>Object.prototype.hasOwnProperty.call(a,i);

export function esDibujo(ruta){
  if(!Array.isArray(ruta)||ruta.length===0||ruta.length>tope/5)return false;
  let total=0;
  for(let i=0;i<ruta.length;i++){
    if(!propia(ruta,i))return false;
    const s=ruta[i];
    if(!Array.isArray(s)||s.length<5||s.length%2!==1||(total+=s.length)>tope)return false;
    for(let j=0;j<s.length;j++){
      if(!propia(s,j)||!entero(s[j],j<2?2:j===2?1:1000))return false;
    }
  }
  return true;
}
function punto(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function lapiz(c,s,w){
  const alpha=c.globalAlpha;
  // Dos hebras más finas introducen el borde desigual de la mina.
  for(let k=0;k<3;k++){
    c.globalAlpha=alpha*(k===0 ? .93 : .52);
    c.lineWidth=w*(k===0 ? .74 : .18);
    c.beginPath();
    let x=s[3],y=s[4];
    c.moveTo(x,y);
    for(let j=5;j<s.length;j+=2){
      const ruido=k===0?0:(k===1?-1:1)*w*(.31+.17*Math.sin(j*7.312+s[j+1]*.05));
      const a=s[j]+ruido,b=s[j+1]-ruido*.72;
      c.quadraticCurveTo(x,y,(x+a)/2,(y+b)/2);
      x=a;y=b;
    }
    c.lineTo(s.at(-2),s.at(-1));
    c.stroke();
  }
  c.globalAlpha=alpha;
}
function pincel(c,s,w){
  // El ancho sigue el cambio de dirección y la distancia. Dos orillas suavizadas
  // producen el remate afinado sin depender de la presión de un dispositivo.
  const izq=[],der=[];
  let giro=0;
  for(let j=3;j<s.length;j+=2){
    const x=s[j],y=s[j+1],antes=Math.max(3,j-2),despues=Math.min(s.length-2,j+2);
    const u=s[despues]-s[antes],v=s[despues+1]-s[antes+1],d=Math.hypot(u,v);
    if(d>0)giro=Math.atan2(v,u);
    const radio=w*(j===s.length-2 ? .13 : j===3 ? .38 : .40+.13*Math.cos(giro*2+.5)+.055*Math.sin(j*.31));
    const dx=-Math.sin(giro)*radio,dy=Math.cos(giro)*radio;
    izq.push([x+dx,y+dy]);der.push([x-dx,y-dy]);
  }
  c.beginPath();
  const lados=[izq,der.reverse()];
  for(let k=0;k<2;k++){
    const lado=lados[k];
    if(!k)c.moveTo(...lado[0]);else c.lineTo(...lado[0]);
    for(let j=1;j<lado.length-1;j++){
      const [x,y]=lado[j],[u,v]=lado[j+1];
      c.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2);
    }
    c.lineTo(...lado.at(-1));
  }
  c.closePath();c.fill();
  punto(c,s[3],s[4],w*.38);
  punto(c,s.at(-2),s.at(-1),w*.13);
}
function pintar(c,lado,ruta){
  c.save();
  try{
    c.scale(lado/1000,lado/1000);
    c.beginPath();c.rect(0,0,1000,1000);c.clip();
    c.lineJoin='round';c.lineCap='round';
    for(const s of ruta){
      const w=ancho[s[2]][s[1]];
      c.strokeStyle=c.fillStyle=colores[s[0]];
      if(s.length===5)punto(c,s[3],s[4],w*.5);
      else if(s[2]===1)pincel(c,s,w);
      else lapiz(c,s,w);
    }
  }finally{c.restore();}
}
export function trazar(ctx,lado,ruta){
  if(!Number.isFinite(lado)||lado<=0||!esDibujo(ruta))throw new TypeError('Revisá el formato del dibujo.');
  pintar(ctx,lado,ruta);
}
const iconos={
  lapiz:'M4 20l1-5L17 3a2.8 2.8 0 0 1 4 4L9 19l-5 1ZM5 15l4 4M15 5l4 4M7 17l10-10',
  pincel:'M10 14c-3-3-5 1-5 3 0 1-1 3-3 3 4 2 10 0 10-4l-2-2Zm0 0C16 3 20 2 21 3s0 5-9 13M14 9l3 3',
  deshacer:'M9 5 3 11l6 6M4 11h10c4 0 6 2 6 6v2',
  rehacer:'M15 5l6 6-6 6m5-6H10c-4 0-6 2-6 6v2',
  limpiar:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6',
  guardar:'M3 12h17m-7-7 7 7-7 7'
};
const instruccion='Flechas para mover. Espacio o Intro para empezar y terminar. Mayús acelera y Escape levanta la punta.';
const ajustar=n=>Math.max(0,Math.min(1000,Math.round(n)));

export function dibujar(raiz,{titulo,consigna,herramienta='lapiz',guardar,volver}){
  const doc=raiz.ownerDocument;
  function el(tag,atributos,...hijos){
    const b=doc.createElement(tag);
    for(const [clave,valor] of Object.entries(atributos||{}))b.setAttribute(clave,String(valor));
    for(const hijo of hijos)b.append(hijo);
    return b;
  }
  function icono(nombre){
    const espacio='http://www.w3.org/2000/svg';
    const svg=doc.createElementNS(espacio,'svg'),p=doc.createElementNS(espacio,'path');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    p.setAttribute('d',iconos[nombre]);svg.append(p);return svg;
  }
  function boton(nombre,clase,accion,...hijos){
    const b=el('button',{type:'button',class:'lkd-'+clase,'aria-label':nombre,title:nombre},...hijos);
    b.addEventListener('click',()=>{if(!ocupada)accion();});
    return b;
  }
  const texto=(clase,txt)=>el('p',{class:'lkd-'+clase},txt);
  const bloque=(clase,...hijos)=>el('div',{class:'lkd-'+clase},...hijos);
  const superficie=el('canvas',{width:1200,height:1200,tabindex:0,role:'application',
    'aria-label':'Papel para dibujar. '+instruccion,'aria-keyshortcuts':'Space Enter ArrowLeft ArrowRight ArrowUp ArrowDown Escape'});
  const c=superficie.getContext('2d');
  const cursor=el('canvas',{width:1000,height:1000,'aria-hidden':'true'});
  const puntero=cursor.getContext('2d');
  const tarjeta=bloque('papel',bloque('zona',superficie,cursor));
  const estado=el('p',{class:'lkd-estado',role:'status','aria-live':'polite'});
  const progreso=el('meter',{class:'lkd-uso',min:0,max:tope,low:4500,high:5500,optimum:0,value:0,'aria-label':'Espacio utilizado por el dibujo'});
  let ruta=[],tinta=0,grosor=1,modo=herramienta==='pincel'?1:0,total=0;
  let x=500,y=500,activo=null,dedo=null,ocupada=false,teclado=false;
  const deshechos=[],hechos=[];
  const controls=[];
  function grupo(clase,rotulo,valores,seleccionar,hijos){
    const opciones=valores.map((nombre,i)=>boton(nombre,clase,()=>{
      terminar();
      seleccionar(i);
      refrescar(nombre+' seleccionado.');
      cruz();
    },...hijos(i,nombre)));
    controls.push(opciones);
    return el('div',{class:'lkd-grupo lkd-'+clase+'s',role:'group','aria-label':rotulo},
      texto('rotulo',rotulo),bloque('botones',...opciones));
  }
  const instrumentos=grupo('herramienta','Herramienta',['Lápiz','Pincel'],i=>{modo=i;},
    (i,nombre)=>[icono(i?'pincel':'lapiz'),el('span',{},nombre)]);
  const tintas=grupo('tinta','Tinta',nombres,i=>{tinta=i;},
    ()=>[el('span',{'aria-hidden':'true'})]);
  const tamaños=grupo('grosor','Grosor',grosores,i=>{grosor=i;},
    ()=>[el('span',{'aria-hidden':'true'})]);
  const atras=boton('Deshacer','accion',()=>historia(false),icono('deshacer'),el('span',{},'Deshacer'));
  const adelante=boton('Rehacer','accion',()=>historia(true),icono('rehacer'),el('span',{},'Rehacer'));
  const limpiar=boton('Limpiar','accion',()=>{
    terminar();
    if(!ruta.length)return;
    registrar({borrado:ruta});
    ruta=[];total=0;
    repintar();refrescar('Papel en blanco. Podés deshacer la limpieza.');
  },icono('limpiar'),el('span',{},'Limpiar'));
  const guardarBtn=boton('Guardar mi versión','guardar',salvar,'Guardar mi versión',icono('guardar'));
  const regresar=boton('Volver','volver',()=>{
    terminar();
    if(!ruta.length){volver();return;}
    salida.hidden=false;seguir.focus();
  },'Volver');
  const seguir=boton('Seguir dibujando','seguir',()=>{salida.hidden=true;regresar.focus();},'Seguir dibujando');
  const descartar=boton('Salir sin guardar','descartar',volver,'Salir sin guardar');
  const salida=el('div',{role:'group','aria-label':'Salida sin guardar',class:'lkd-salida'},
    texto('pregunta','¿Querés dejar este dibujo sin guardar?'),seguir,descartar);
  salida.hidden=true;
  const tituloPartes=String(titulo||'Tu dibujo').trim().split(/\s+/);
  const ultimo=tituloPartes.pop();
  const h=el('h1',{},tituloPartes.length?tituloPartes.join(' ')+' ':'',el('i',{},ultimo));
  const ayuda=el('details',{class:'lkd-ayuda'},el('summary',{},'Dibujar con teclado'),
    texto('teclas',instruccion+' Inicio vuelve al centro. Usá Ctrl o ⌘ con Z para deshacer y con Mayús y Z para rehacer.'));
  const elecciones=herramienta==='paleta'?[tintas,instrumentos,tamaños]:[instrumentos,tintas,tamaños];
  const editor=bloque('editor',
    bloque('inicio',h,texto('consigna',String(consigna||''))),
    bloque('mesa',bloque('materiales',...elecciones),tarjeta,
      bloque('panel',bloque('historia',atras,adelante,limpiar),
        bloque('margen',estado,progreso),ayuda,guardarBtn,regresar,salida)));
  const botones=[...controls.flat(),atras,adelante,limpiar,guardarBtn,regresar,seguir,descartar];
  raiz.replaceChildren(editor);

  function refrescar(texto=''){
    const uso=total+(activo?.length||0);
    controls.forEach((grupo,i)=>grupo.forEach((b,j)=>b.setAttribute('aria-pressed',String([modo,tinta,grosor][i]===j))));
    progreso.value=uso;
    progreso.setAttribute('aria-valuetext',Math.round(uso*100/tope)+' % usado');
    botones.forEach(b=>{b.disabled=ocupada;});
    atras.disabled=ocupada||(!hechos.length&&!activo);
    adelante.disabled=ocupada||!deshechos.length||!!activo;
    limpiar.disabled=guardarBtn.disabled=ocupada||!uso;
    superficie.setAttribute('aria-disabled',String(ocupada));
    if(uso>tope-5&&!ocupada&&(!texto||activo))texto='Sin espacio para otro trazo. Deshacé uno o guardá tu dibujo.';
    else if(!texto)texto=uso>tope*.9?'Queda poco espacio para dibujar.':uso?'Tu dibujo está en la mesa.':'Tocá el papel para empezar.';
    if(estado.textContent!==texto)estado.textContent=texto;
  }
  function cruz(){
    const g=puntero;
    g.clearRect(0,0,1000,1000);
    if(!teclado)return;
    g.save();
    const radio=Math.max(22,ancho[modo][grosor]/2+9);
    for(const [color,peso] of [['#fffaf0',9],['#101011',4]]){
      g.strokeStyle=color;g.lineWidth=peso;g.beginPath();
      g.arc(x,y,radio,0,Math.PI*2);g.stroke();
      g.beginPath();g.moveTo(x-radio-10,y);g.lineTo(x+radio+10,y);
      g.moveTo(x,y-radio-10);g.lineTo(x,y+radio+10);g.stroke();
    }
    g.fillStyle=colores[tinta];punto(g,x,y,activo?12:6);g.restore();
  }
  function repintar(){
    c.clearRect(0,0,1200,1200);
    pintar(c,1200,ruta);
    if(activo)pintar(c,1200,[activo]);
    cruz();
  }
  function registrar(cambio){
    hechos.push(cambio);deshechos.length=0;
    // Un borrado se revierte en un paso. Se conservan los cuatro últimos borrados.
    if(cambio.borrado){
      const limpios=hechos.filter(a=>a.borrado);
      if(limpios.length>4)hechos.splice(0,hechos.indexOf(limpios[0])+1);
    }
  }
  function terminar(){
    if(!activo)return;
    const trazo=activo;
    activo=null;
    if(dedo!==null){
      const anterior=dedo;dedo=null;
      if(superficie.hasPointerCapture?.(anterior))superficie.releasePointerCapture(anterior);
    }
    registrar({trazo});ruta.push(trazo);total+=trazo.length;
    cruz();refrescar();
  }
  function historia(rehacer){
    terminar();
    const origen=rehacer?deshechos:hechos,destino=rehacer?hechos:deshechos;
    if(!origen.length)return;
    const cambio=origen.pop();
    if(cambio.borrado)ruta=rehacer?[]:cambio.borrado;
    else if(rehacer)ruta.push(cambio.trazo);
    else ruta.pop();
    destino.push(cambio);
    total=ruta.reduce((n,s)=>n+s.length,0);
    salida.hidden=true;
    repintar();refrescar(rehacer?'Cambio rehecho.':'Cambio deshecho.');
  }
  function iniciar(){
    if(total+5>tope){refrescar();return false;}
    salida.hidden=true;activo=[tinta,grosor,modo,x,y];
    repintar();refrescar(teclado?'Punta abajo. Mové con las flechas.':'Dibujando…');
    return true;
  }
  function agregar(u,v,final=false){
    x=ajustar(u);y=ajustar(v);
    const s=activo;
    if(!s)return;
    const n=s.length,dx=x-s[n-2],dy=y-s[n-1],d=dx*dx+dy*dy;
    if(d===0||(!final&&d<9))return;
    // Reducir puntos intermedios de un segmento recto sin comerse las esquinas.
    if(n>=7){
      const ax=s[n-2]-s[n-4],ay=s[n-1]-s[n-3];
      if(ax*dx+ay*dy>0&&Math.abs(dx*ay-dy*ax)<Math.sqrt(d)*.8&&Math.hypot(ax+dx,ay+dy)<36){
        s[n-2]=x;s[n-1]=y;return;
      }
    }
    if(total+n+2<=tope)s.push(x,y);
    else terminar();
  }
  async function salvar(){
    terminar();
    if(!esDibujo(ruta)||ocupada)return;
    ocupada=true;salida.hidden=true;
    refrescar('Guardando tu versión…');
    try{
      const resultado=await guardar(ruta.map(s=>s.slice()));
      ocupada=false;
      refrescar(resultado===false?'No se guardó. Podés volver a intentar.':'Tu versión quedó guardada.');
    }catch{
      ocupada=false;
      refrescar('No se guardó. El dibujo sigue acá para volver a intentar.');
      guardarBtn.focus();
    }
  }

  function coordenadas(e,r){
    return [ajustar((e.clientX-r.left)*1000/r.width),ajustar((e.clientY-r.top)*1000/r.height)];
  }
  superficie.addEventListener('pointerdown',e=>{
    if(ocupada||dedo!==null||e.isPrimary===false||e.button!==0)return;
    const r=superficie.getBoundingClientRect();
    if(!(r.width>0&&r.height>0))return;
    e.preventDefault();
    terminar();
    superficie.focus({preventScroll:true});teclado=false;
    [x,y]=coordenadas(e,r);
    if(!iniciar()){cruz();return;}
    dedo=e.pointerId;
    superficie.setPointerCapture(dedo);
  });
  function mover(e,final){
    if(ocupada||dedo===null||e.pointerId!==dedo||!activo)return;
    const r=superficie.getBoundingClientRect();
    if(r.width>0&&r.height>0){
      for(const muestra of e.getCoalescedEvents?.()||[]){
        if(!activo)break;
        agregar(...coordenadas(muestra,r));
      }
      if(activo)agregar(...coordenadas(e,r),final);
      repintar();
    }
    if(final)terminar();
  }
  superficie.addEventListener('pointermove',e=>mover(e,false));
  superficie.addEventListener('pointerup',e=>mover(e,true));
  for(const nombre of ['pointercancel','lostpointercapture']){
    superficie.addEventListener(nombre,e=>{if(e.pointerId===dedo)terminar();});
  }
  superficie.addEventListener('focus',()=>{teclado=true;cruz();});
  superficie.addEventListener('blur',()=>{teclado=false;terminar();cruz();});
  const pasos={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  superficie.addEventListener('keydown',e=>{
    if(ocupada||dedo!==null||e.ctrlKey||e.metaKey||e.altKey)return;
    if(!propia(pasos,e.key)&&![' ','Enter','Home','Escape'].includes(e.key))return;
    e.preventDefault();
    teclado=true;
    if(e.key===' '||e.key==='Enter'){
      if(e.repeat)return;
      if(activo){terminar();refrescar('Punta arriba. Podés moverla sin dibujar.');}
      else iniciar();
    }else if(e.key==='Escape'||e.key==='Home'){
      terminar();
      if(e.key==='Home')x=y=500;
      refrescar(e.key==='Home'?'Punta en el centro.':'Punta arriba.');
    }else{
      const [dx,dy]=pasos[e.key],paso=e.shiftKey?50:10;
      agregar(x+dx*paso,y+dy*paso);
      if(activo)repintar();
      if(!e.repeat)refrescar((activo?'Punta abajo':'Punta arriba')+' · '+Math.round(x/10)+' % horizontal y '+Math.round(y/10)+' % vertical.');
    }
    cruz();
  });
  editor.addEventListener('keydown',e=>{
    if(ocupada)return;
    if(!salida.hidden&&e.key==='Escape'){salida.hidden=true;regresar.focus();return;}
    if((e.ctrlKey||e.metaKey)&&!e.altKey){
      const tecla=e.key.toLowerCase();
      if(tecla==='z'||tecla==='y'){
        e.preventDefault();
        historia(tecla==='y'||e.shiftKey);
      }
    }
  });
  refrescar(herramienta==='paleta'?'Elegí una tinta y dibujá en el papel.':'');
}
