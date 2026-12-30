/* Reproductor de las clases de marca y edición. La película local y la exportación usan estas mismas proporciones. */
'use strict';
const CineKlein=(()=>{
 const ink='#0b0a0b',type='#fcfaf7',gray='#c7c3bf',faint='#393839',rouge='#ef0025';
 const pi=Math.PI,lim=u=>Math.max(0,Math.min(1,u)),pad=v=>String(v).padStart(2,'0');
 const segment=(t,data)=>Math.max(0,data.chapters.findLastIndex(q=>q.start<=t));
 const caption=(data,t)=>data.cues.find(c=>t*1000>=c.start&&t*1000<c.end)?.rows||[];
 function crear(c,config){
  const {clase,sans='DM Sans',serif='Instrument Serif',ilustracion}=config;
  const duracion=clase.chapters.at(-1).end,escena=ilustracion.crear(c,config);
  const shapes=new Map();
  function grupo(x,y,k,angle,a,fn){
   if(a<=.001||k<=.001)return;
   c.save();c.translate(x,y);c.rotate(angle*pi/180);c.scale(k,k);c.globalAlpha*=lim(a);fn();c.restore();
  }
  function rect(x,y,w,h,col,r=0){
   c.fillStyle=col;
   if(!r)c.fillRect(x,y,w,h);
   else {c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  }
  function ellipse(x,y,rx,ry,col){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*pi);c.fillStyle=col;c.fill();
  }
  function line(x,y,ex,ey,col,w=2){
   c.beginPath();c.lineCap='round';c.moveTo(x,y);c.lineTo(ex,ey);
   c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function shape(d,fill,stroke,w=6){
   let path=shapes.get(d);if(!path){path=new Path2D(d);shapes.set(d,path)}
   if(fill){c.fillStyle=fill;c.fill(path)}
   if(stroke){c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.strokeStyle=stroke;c.stroke(path)}
  }
  function txt(s,x,y,sz,style=400,col=type,align='left',max=1780,track=0){
   const font=sz=>style==='it'?'italic '+sz+'px "'+serif+'"':style+' '+sz+'px "'+sans+'"';
   c.save();c.textAlign=align;c.textBaseline='alphabetic';c.fillStyle=col;
   if(track&&'letterSpacing' in c)c.letterSpacing=track+'px';
   c.font=font(sz);
   const w=c.measureText(s).width;
   if(w>max){sz=Math.max(14,Math.floor(sz*max/w));c.font=font(sz)}
   c.fillText(s,x,y);c.restore();
  }
  function flower(x,y,k,angle=0){
   grupo(x,y,k,angle,1,()=>{
    for(let i=0;i<16;i++){
     c.rotate(pi/8);shape('M-7 3L-9 -18L0 -43L9 -18L7 2Z',rouge);
    }
    ellipse(0,0,16,16,rouge);
   });
  }
  function chrome(t){
   const chapter=segment(t,clase);
   flower(96,68,.52,t*2.8);
   txt('Laboratorio',137,81,40,700,type,'left',221,-1.5);
   txt('Klein',365,81,46,'it',type,'left',120,-1);
   txt(clase.rotulo,965,76,23,700,gray,'center',590,2.6);
   txt(clase.chapters[chapter].name,1670,79,32,400,type,'right',450,-.55);
   txt(pad(chapter+1)+' / 08',1841,79,30,700,gray,'right',123,-.5);
   line(74,117,1846,117,faint,2);line(74,117,74+1772*t/duracion,117,rouge,5);
   for(const q of clase.chapters.slice(1)){
    const x=74+1772*q.start/duracion;line(x,112,x,122,ink,6);
   }
   line(74,895,1846,895,faint,2);
  }
  function bas(t){
   const cap=caption(clase,t);
   if(!cap.length)return;
   cap.forEach((s,i)=>txt(s,960,cap.length===1?1008:965+64*i,55,700,type,'center',1680,-1.1));
  }
  function frame(time,subs=true){
   const t=Math.max(0,Math.min(duracion-.001,time));
   c.save();rect(0,0,1920,1080,ink);
   chrome(t);
   c.save();c.beginPath();c.rect(70,128,1780,763);c.clip();
   escena.frame(t);
   c.restore();
   if(subs)bas(t);
   c.restore();
  }
  return {frame,subtitulos:bas};
 }
 return {crear,segment,caption};
})();
if(typeof module==='object'&&module.exports)module.exports=CineKlein;
