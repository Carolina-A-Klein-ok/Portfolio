'use strict';
const select = (selector, root=document) => root.querySelector(selector);
const board=select('#board');
const ctx=board.getContext('2d');
const palettes={
  sol:['#ffdf54','#181519','amarillo y negro'],
  tinta:['#fbc7e0','#262c78','rosa y azul'],
  bosque:['#cbe28c','#153f33','lima y verde oscuro']
};
const words=select('#word');
const hide=select('#hide');
const result=select('#result');

function mark(shape,x,y,r,ink,paper) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(r,r);
  ctx.fillStyle=ink;
  if(shape==='flor'){
    for(let j=0;j<8;j++){
      ctx.rotate(Math.PI/4);
      ctx.beginPath();
      ctx.ellipse(0,-.48,.23,.52,0,0,Math.PI*2);
      ctx.fill();
    }
    ctx.fillStyle=paper;
    ctx.beginPath();ctx.arc(0,0,.177,0,Math.PI*2);ctx.fill();
  }else if(shape==='estrella'){
    ctx.beginPath();
    ctx.moveTo(0,-1);
    for(let j=0;j<4;j++){
      ctx.bezierCurveTo(.08,-.30,.28,-.12,1,0);
      ctx.rotate(Math.PI/2);
    }
    ctx.closePath();ctx.fill();
  }else{
    ctx.rotate(Math.PI/4);
    ctx.beginPath();ctx.moveTo(0,-1.1);
    ctx.bezierCurveTo(-1.05,-.3,-.6,.82,0,1);
    ctx.bezierCurveTo(.6,.82,1.05,-.3,0,-1.1);ctx.fill();
    ctx.beginPath();ctx.moveTo(0,-.45);ctx.lineTo(0,1);
    ctx.strokeStyle=paper;ctx.lineWidth=.095;ctx.stroke();
  }
  ctx.restore();
}

function paper(x,y,w,h,round,fill){
  ctx.save();
  ctx.shadowColor='#30142238';ctx.shadowOffsetX=6;ctx.shadowOffsetY=14;ctx.shadowBlur=18;
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,round);
  ctx.fillStyle=fill;ctx.fill();
  ctx.restore();
}

function draw(){
  const word=words.value.trim()||'Jacinta';
  const shape=select('[name=shape]:checked').value;
  const palette=select('[name=palette]:checked').value;
  const [light,dark,description]=palettes[palette];
  ctx.fillStyle='#eee9e3';ctx.fillRect(0,0,board.width,board.height);
  const title=(x,y,size,maxWidth,color)=>{
    if(hide.checked)return;
    ctx.save();
    ctx.fillStyle=color;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='italic '+size+'px "Instrument Serif", Georgia, serif';
    const ratio=Math.min(1,maxWidth/Math.max(1,ctx.measureText(word).width));
    ctx.font='italic '+Math.floor(size*ratio)+'px "Instrument Serif", Georgia, serif';
    ctx.fillText(word,x,y,maxWidth);ctx.restore();
  };

  // Tapa, con lomo y cantos de papel.
  paper(57,144,397,550,8,'#fffdf6');
  ctx.fillStyle='#c6bcb2';
  for(let i=0;i<3;i++)ctx.fillRect(63,680+i*4,389,1.4);
  ctx.beginPath();ctx.roundRect(47,123,410,555,[3,8,8,3]);
  ctx.fillStyle=light;ctx.fill();
  ctx.fillStyle='#15131228';ctx.fillRect(63,123,4,555);
  ctx.fillStyle='#fffdf64a';ctx.fillRect(67,123,4,555);
  mark(shape,263,334,130,dark,light);
  title(263,562,110,325,dark);

  // Etiqueta con ojal y cordón.
  paper(619,184,298,501,[84,84,12,12],'#fffdf7');
  ctx.fillStyle='#8a725a';ctx.beginPath();ctx.arc(768,233,17,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#917756';ctx.lineWidth=9;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(700,-16);ctx.bezierCurveTo(695,98,775,60,768,229);
  ctx.bezierCurveTo(827,195,795,96,868,-20);ctx.stroke();
  ctx.fillStyle=light;ctx.beginPath();ctx.arc(768,422,106,0,Math.PI*2);ctx.fill();
  mark(shape,768,422,69,dark,light);
  title(768,600,79,253,dark);

  // Publicación con una trama y una reserva central.
  paper(1051,174,455,455,3,dark);
  for(let j=0;j<5;j++){
    for(let k=0;k<5;k++){
      if(!hide.checked && j===2)continue;
      mark(shape,1105+k*87,227+j*87,36,light,dark);
    }
  }
  title(1279,399,88,389,light);
  board.setAttribute('aria-label','Tapa con signo grande, etiqueta con signo pequeño y publicación con trama. Signo de '+shape+', paleta '+description+'. '+(hide.checked?'Nombre oculto.':'Nombre visible en las tres piezas.'));
  select('#question').textContent=hide.checked?'¿Qué te hace pensar que las tres piezas son de la misma marca?':'Mirá cada soporte. ¿Qué cambia al repetir el signo?';
}
select('.desk').addEventListener('input',()=>{
  draw();
  result.textContent='Tu prueba queda en este dispositivo. Guardala antes de salir.';
});
draw();
document.fonts.ready.then(draw);
select('#save').addEventListener('click',async()=>{
  await document.fonts.ready;
  draw();
  board.toBlob(blob=>{
    if(!blob){result.textContent='No se pudo generar la imagen. Podés usar la ficha editable.';return;}
    const link=document.createElement('a');
    const url=URL.createObjectURL(blob);
    link.href=url;
    link.download='Mi-prueba-Klein.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    result.textContent='Prueba preparada en PNG. Revisá las descargas de tu dispositivo.';
  },'image/png');
});
