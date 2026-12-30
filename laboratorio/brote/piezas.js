// Material propio de Una idea, tres soportes. El señalador se dibuja solo con gestos de la alumna.
const TallerBrote=(()=>{
 'use strict';
 const ancho=600,alto=1800;
 const papel='#fffcf7',tinta='#19161b',verde='#21483e',crema='#fff7dc',naranja='#ff8954';
 const fondos=['#ffcae0','#fffcf7','#d6caff','#dcece6','#ffe159'];
 const colores=[verde,naranja,crema,tinta,'#c52c48','#7061bb'];
 const nombres=['Verde','Naranja','Crema','Tinta','Cereza','Violeta'];
 const utiles=['Lápiz','Punto','Flor','Brote','Arco','Hoja','Rayas'];
 const anchos=[9,22,48,94],radios=[25,61,111,185];
 const intervalos=[2,2,4,3,3,1];
 const notas=['observacion','constante1','constante2','variacion','decision','manana'];
 const tipo='klein-brote-senalador-1',maxGestos=450,maxPuntos=30000;
 function inicial(){
  return {tipo,paso:0,eleccion:-1,signo:0,regalo:-1,tienda:-1,escala:0,
   observacion:'',constante1:'',constante2:'',variacion:'',decision:'',manana:'',
   fondo:2,gestos:[]}
 }
 function exigir(ok){if(!ok)throw Error('Esta copia no corresponde a la práctica de Brote.')}
 function rango(v,min,max){return Number.isInteger(v)&&v>=min&&v<=max}
 function leer(d){
  const claves=Object.keys(inicial());
  exigir(d&&typeof d==='object'&&!Array.isArray(d)&&Object.keys(d).length===claves.length&&claves.every(k=>Object.hasOwn(d,k)));
  exigir(d.tipo===tipo&&rango(d.paso,0,5)&&rango(d.eleccion,-1,3)&&rango(d.signo,0,1)&&rango(d.escala,0,2));
  exigir(rango(d.regalo,-1,1)&&rango(d.tienda,-1,1)&&rango(d.fondo,0,colores.length-1));
  for(const k of notas)exigir(typeof d[k]==='string'&&d[k].length<=250&&!/[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/u.test(d[k]));
  exigir(Array.isArray(d.gestos)&&d.gestos.length<=maxGestos);
  let puntos=0;
  for(const g of d.gestos){
   exigir(Array.isArray(g)&&g.length>=6&&g.length<=8004&&g.length%2===0);
   exigir(rango(g[0],0,utiles.length-1)&&rango(g[1],0,colores.length-1)&&rango(g[2],0,3)&&rango(g[3],0,7));
   exigir((g[0]===0||g.length===6)&&g.every((v,i)=>i<4||rango(v,0,i%2?alto:ancho)));
   puntos+=(g.length-4)/2;exigir(puntos<=maxPuntos)
  }
  return d
 }
 function grupo(c,x,y,k,angulo,fn){
  c.save();c.translate(x,y);c.rotate(angulo*Math.PI/180);c.scale(k,k);fn();c.restore()
 }
 function forma(c,col,borde,g=4){
  c.fillStyle=col;c.fill();
  if(borde){c.strokeStyle=borde;c.lineWidth=g;c.stroke()}
 }
 function caja(c,x,y,w,h,col,r=0,borde,g){
  c.beginPath();c.roundRect(x,y,w,h,r);forma(c,col,borde,g)
 }
 function ovalo(c,x,y,w,h,col,a=0,borde,g){
  c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);forma(c,col,borde,g)
 }
 function linea(c,x,y,X,Y,col,g){
  c.strokeStyle=col;c.lineWidth=g;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function texto(c,t,x,y,tam,serif=false,col=tinta){
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=col;
  c.font=serif?'italic '+tam+'px "Instrument Serif",serif':'700 '+tam+'px "DM Sans","DM Sans 14pt",Arial,sans-serif';
  c.fillText(t,x,y)
 }
 function flor(c,r,col,centro){
  ovalo(c,0,0,.65*r,.65*r,col);
  for(let i=0;i<8;i++){
   const a=Math.PI*i/4;ovalo(c,.59*r*Math.cos(a),.59*r*Math.sin(a),.412*r,.412*r,col)
  }
  ovalo(c,0,0,.25*r,.25*r,centro)
 }
 function brote(c,r,col){
  linea(c,0,r*.32,0,r*.78,col,.08*r);
  for(const i of [-1,1])ovalo(c,i*.49*r,-.06*r,.69*r,.148*r,col,-i*Math.PI/4)
 }
 function signo(c,x,y,r,s,centro){
  grupo(c,x,y,1,0,()=>s===1?brote(c,r,naranja):flor(c,r,naranja,centro))
 }
 function cartulina(c,w,h,col){
  caja(c,-w/2+10,-h/2+13,w,h,tinta,13);
  caja(c,-w/2,-h/2,w,h,col,13,tinta)
 }
 function firma(c,y,tapado,col){
  if(!tapado){texto(c,'Brote',0,y+1,39,true,col);return}
  caja(c,-75,y-18,150,36,papel,3,tinta,2);
  for(let x=-65;x<65;x+=23)linea(c,x,y+10,x+11,y-10,'#9f9998',2)
 }
 function tapa(c,s,tapado){
  cartulina(c,276,376,verde);linea(c,-115,-186,-115,185,crema,3);
  signo(c,10,-44,103,s,crema);
  texto(c,'Libreta',8,91,37,true,crema);firma(c,156,tapado,crema)
 }
 function etiqueta(c,s,grande,tapado){
  cartulina(c,212,313,crema);
  linea(c,0,-133,66,-209,verde,5);ovalo(c,0,-133,11,11,papel,0,tinta,3);
  signo(c,0,-35,grande?67:33.5,s,verde);
  texto(c,'Papel liso',0,58,28,false,verde);firma(c,124,tapado,verde)
 }
 function redes(c,s,tapado){
  cartulina(c,276,276,verde);
  signo(c,0,s===1?-26:-33,s===1?89:67,s,crema);
  texto(c,'Serie corta',0,64,31,false,crema);firma(c,108,tapado,crema)
 }
 function trio(c,s,grande,tapado,inicio){
  grupo(c,226,340,1.15,0,()=>tapa(c,s,tapado));
  grupo(c,598,340,1.15,0,()=>etiqueta(c,s,grande,tapado));
  grupo(c,970,340,1.15,0,()=>redes(c,inicio?1:s,tapado));
  ['A  /  TAPA','B  /  ETIQUETA','C  /  REDES'].forEach((v,i)=>texto(c,v,226+372*i,629,37))
 }
 function tamano(d){
  const [a,b]=d.escala===2?[d.tienda,d.regalo]:[d.regalo,d.tienda];
  return (a<0?b:a)!==0
 }
 function comparar(c,d,tapado=false){
  c.save();
  c.lineCap='butt';c.lineJoin='round';
  const paso=d.paso,s=d.signo;
  const fondo=paso===0?0:paso===2?(d.escala?3:2):1;
  caja(c,0,0,1200,714,fondos[fondo]);
  if(paso===0)trio(c,0,true,true,true);
  else if(paso===1){
   for(const i of [0,1]){
    const x=317+i*565;
    caja(c,x-254,112,508,483,verde,27);
    signo(c,x,317,i?184:145,i,crema);
    texto(c,i?'C  /  BROTE':'A + B  /  FLOR',x,525,39,false,crema)
   }
  }else if(paso===2){
   if(!d.escala)trio(c,s,false,true,false);
   else{
    linea(c,600,92,600,644,tinta,3);
    for(const i of [0,1]){
     const x=320+560*i;
     grupo(c,x,336,d.escala===2?.47:1.35,0,()=>etiqueta(c,s,i,true));
     texto(c,i?'SIGNO GRANDE':'SIGNO CHICO',x,625,37)
    }
   }
  }else if(paso===3)trio(c,s,tamano(d),tapado,false);
  c.restore()
 }
 function describir(d,tapado=false){
  if(d.paso===0)return 'Tres nombres cubiertos. A, libreta verde con ocho lóbulos naranjas y centro crema. B, etiqueta crema con ocho lóbulos naranjas y centro verde. C, placa verde con dos óvalos naranjas inclinados sobre una línea.';
  if(d.paso===1)return 'Ampliaciones sobre verde. A y B usan una flor de ocho pétalos. C usa un brote de dos hojas.';
  const signo=d.signo?'un brote naranja':'una flor naranja';
  if(d.paso===2&&d.escala)return 'Dos etiquetas color crema con el texto Papel liso y '+signo+'. A la izquierda el signo ocupa un tercio del ancho y a la derecha unos dos tercios. Vista '+(d.escala===1?'cercana.':'en miniatura.');
  return 'La libreta verde, la etiqueta crema y la placa verde llevan '+signo+'. En la etiqueta el signo es '+(d.paso===2||!tamano(d)?'chico.':'grande.')+(tapado||d.paso===2?' Los nombres están tapados.':' En las tres se lee Brote.')
 }
 // Un gesto es [herramienta, tinta, tamaño, giro, x, y, ...]. Un trazo puede tener varios pares.
 function gesto(c,g,fondo){
  const [u,tono,tam,giro,x,y]=g,col=colores[tono],r=radios[tam];
  c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=col;
  if(!u){
   c.lineWidth=anchos[tam];c.beginPath();c.moveTo(x,y);
   for(let i=6;i<g.length;i+=2)c.lineTo(g[i],g[i+1]);
   c.stroke();ovalo(c,x,y,c.lineWidth/2,c.lineWidth/2,col)
  }else grupo(c,x,y,1,45*giro,()=>{
   switch(u){
    case 1:ovalo(c,0,0,r,r,col);break;
    case 2:flor(c,r,col,colores[fondo]);break;
    case 3:brote(c,r,col);break;
    case 4:c.lineWidth=.25*r;c.beginPath();c.arc(0,0,r*.86,Math.PI,Math.PI*2);c.stroke();break;
    case 5:ovalo(c,0,0,r*.42,r,col,.53);linea(c,-r*.61,r*.97,r*.11,-r*.17,colores[fondo],r*.07);break;
    case 6:for(let i=-1;i<=1;i++)linea(c,i*.62*r-.21*r,.62*r,i*.62*r+.21*r,-.62*r,col,r*.16);break
   }
  });
  c.restore()
 }
 function senalador(c,d){
  c.save();c.fillStyle=colores[d.fondo];c.fillRect(0,0,ancho,alto);
  for(const g of d.gestos)gesto(c,g,d.fondo);
  c.restore()
 }
 function describirPapel(d){
  const partes=d.gestos.map(([u,tono,t,g,x,y,...resto])=>{
   const punto=(a,b)=>'horizontal '+Math.round(a*100/ancho)+' %, vertical '+Math.round(b*100/alto)+' %';
   const detalle=u===0&&resto.length?'desde '+punto(x,y)+' hasta '+punto(...resto.slice(-2)):punto(x,y);
   return utiles[u]+' en '+nombres[tono].toLowerCase()+', tamaño '+(t+1)+(u>1&&g?', giro '+g*45+'°':'')+', '+detalle
  });
  return 'Papel '+nombres[d.fondo].toLowerCase()+'. '+(!partes.length?'En blanco.':partes.length<=6?partes.join('. ')+'.':partes.length+' intervenciones. Última, '+partes.at(-1)+'.')
 }
 // La exportación usa la propia imagen del lienzo sin el cursor. Una regla de impresión
 // de 12000 píxeles por metro da 5 por 15 centímetros en aplicaciones que respetan pHYs.
 function imprimir(bytes){
  const dv=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  exigir(bytes.length>40&&dv.getUint32(0)===0x89504e47&&dv.getUint32(4)===0x0d0a1a0a);
  exigir(dv.getUint32(12)===0x49484452&&dv.getUint32(16)===ancho&&dv.getUint32(20)===alto);
  const regla=new Uint8Array(21),v=new DataView(regla.buffer);
  v.setUint32(0,9);v.setUint32(4,0x70485973);v.setUint32(8,12000);v.setUint32(12,12000);regla[16]=1;
  let crc=0xffffffff;
  for(const n of regla.subarray(4,17)){
   crc^=n;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  v.setUint32(17,(crc^0xffffffff)>>>0);
  const partes=[bytes.subarray(0,33),regla];
  for(let i=33;i+12<=bytes.length;){
   const hasta=i+12+dv.getUint32(i),tipo=dv.getUint32(i+4);exigir(hasta<=bytes.length);
   if(![0x70485973,0x74455874,0x7a545874,0x69545874,0x65584966].includes(tipo))partes.push(bytes.subarray(i,hasta));
   i=hasta
  }
  return new Blob(partes,{type:'image/png'})
 }
 return {inicial,leer,tipo,notas,ancho,alto,intervalos,utiles,colores,nombres,anchos,radios,maxGestos,maxPuntos,comparar,describir,tamano,gesto,senalador,describirPapel,imprimir}
})();
if(typeof module==='object'&&module.exports)module.exports=TallerBrote;
