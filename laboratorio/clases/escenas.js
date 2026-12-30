/* Una pera, diez comienzos. El mismo montaje dibuja la clase local y el video para ponerle voz. */
'use strict';
const PeraEnMovimiento=(()=>{
 const ink='#0b0a0b',type='#fcfaf7',gray='#c7c3bf',faint='#393839',slate='#232224';
 const rouge='#ef0025',rose='#ff6275',paper='#fff0d7',blue='#1f3b91',mark='#c7061f';
 const pi=Math.PI;
 const lim=u=>Math.max(0,Math.min(1,u));
 const v=(t,a,b)=>lim((t-a)/(b-a));
 const smooth=(t,a,b)=>{const x=v(t,a,b);return x*x*(3-2*x)};
 const out=(t,a,b)=>1-Math.pow(1-v(t,a,b),3);
 const mix=(a,b,t)=>a+(b-a)*t;
 const pad=v=>String(v).padStart(2,'0');
 const verbs=['Una línea','Abertura','Dos indicios','Mancha','Rectas','Recorte','Fondo','Puntos','Rayas','Exageración'];
 const heads=[
  ['Un trazo','sin levantar'],['El borde','abierto'],['Dos','indicios'],['Una mancha','de tinta'],
  ['Tres rectas,','una curva'],['Fuera','del cuadro'],['Dibujar','el aire'],['Punto','por punto'],
  ['Seguir','la curva'],['Un cabito','larguísimo']
 ];
 const start=[52,62.925,72.96,94,99.986,105.337,112.502,132,140.904,145.267];
 const end=[61.7,68,90,99.25,104.9,111.85,130.82,140.14,144.86,153.12];
 const hint=[174.273,175.54,176.51,177.68,178.45,179.221,180.1,180.7,181.47,182.28];
 const segment=t=>t<24?0:t<52?1:t<94?2:t<132?3:t<171?4:t<198?5:t<237?6:7;
 const caption=(source,t)=>source.cues.find(c=>t*1000>=c.start&&t*1000<c.end)?.rows||[];
 function crear(c,{gestos,clase,nuevo,sans='DM Sans',serif='Instrument Serif'}){
  const cache=new Map(),shapes=new Map();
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
  function ring(x,y,w,h,t,color=rouge,rotation=-8){
   if(t<=0)return;
   grupo(x,y,1,rotation,1,()=>{
    c.beginPath();
    for(let i=0;i<=Math.ceil(t*110);i++){
     const f=i/110,a=f*pi*2.14-.86;
     const u=w*(.975+f*.046)*Math.cos(a)+1.4*Math.sin(7*a),b=h*Math.sin(a)+1.8*Math.cos(4*a)+i*.028;
     if(i===0)c.moveTo(u,b);else c.lineTo(u,b)
    }
    c.lineCap='round';c.strokeStyle=color;c.lineWidth=7;c.stroke();
   });
  }
  function underline(x,y,w,t,col=rouge){
   if(t<=0)return;
   c.strokeStyle=col;c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(x,y);
   for(let i=1;i<=Math.floor(t*70);i++){
    const u=i/70;c.lineTo(x+u*w,y-8*Math.sin(u*pi)+2*Math.cos(5*u)+Math.sin(51*u));
   }
   c.stroke();
  }
  function tape(x,y,angle,scale=1){
   grupo(x,y,scale,angle,.94,()=>{
    shape('M-86 -23L87 -23L82 -16L86 -11L81 -5L84 1L82 4L87 10L84 19L86 23L-85 24L-81 19L-86 11L-81 4L-85 -2L-80 -9L-85 -14L-82 -18Z',rouge);
    for(let i=-70;i<80;i+=13)line(i,-16,i+5,15,'#ff67802d',1.5);
   });
  }
  function source(n,res){
   const key=n+'/'+res;
   if(!cache.has(key)){
    const canvas=nuevo(res,res);
    const brush=canvas.getContext('2d');
    gestos.dibujar(brush,n,res,1);
    cache.set(key,canvas);
   }
   return cache.get(key);
  }
  function art(n,side,f=1){
   if(f<.001||n<0){rect(0,0,side,side,paper);return}
   if(f<.9999){gestos.dibujar(c,n,side,f);return}
   const res=side<190?175:side<=354?360:740;
   c.drawImage(source(n,res),0,0,side,side);
  }
  function card(n,x,y,side,angle=0,f=1,taped=false,alpha=1){
   grupo(x,y,1,angle,alpha,()=>{
    const mid=side*.5;
    rect(-mid+7,-mid+10,side,side,'#00000033');
    grupo(-mid,-mid,1,0,1,()=>art(n,Math.round(side),f));
    if(taped)tape(10,-mid,-6,Math.min(side/535,1.12));
   });
  }
  function tag(x,y,text,a=1){
   grupo(x,y,1,0,a,()=>{
    ellipse(0,-10,8,8,rouge);txt(text,25,0,26,700,gray,'left',740,1.7);
   });
  }
  function chrome(t){
   const chapter=segment(t);
   flower(96,68,.52,t*2.8);
   txt('Laboratorio',137,81,40,700,type,'left',221,-1.5);
   txt('Klein',365,81,46,'it',type,'left',120,-1);
   txt('A1    /    LENGUAJE VISUAL',965,76,23,700,gray,'center',590,2.6);
   txt(clase.chapters[chapter].name,1670,79,32,400,type,'right',450,-.55);
   txt(pad(chapter+1)+' / 08',1841,79,30,700,gray,'right',123,-.5);
   line(74,117,1846,117,faint,2);line(74,117,74+1772*t/260,117,rouge,5);
   for(const q of clase.chapters.slice(1)){
    const x=74+1772*q.start/260;line(x,112,x,122,ink,6);
   }
   line(74,895,1846,895,faint,2);
  }
  function bas(t){
   const cap=caption(clase,t);
   if(!cap.length)return;
   cap.forEach((s,i)=>txt(s,960,cap.length===1?1008:965+64*i,55,700,type,'center',1680,-1.1));
  }
  function opening(t){
   const right=smooth(t,7.85,8.9)-smooth(t,14.2,15.45);
   const lift=smooth(t,15.35,16.55);
   const change=v(t,0,24);
   tag(106,264,'CLASE 01   /   DIBUJO');
   txt('Una pera,',91,435,138,700,type,'left',551,-8);
   txt('diez',100,589,164,'it',type,'left',570,-4);
   txt('comienzos.',96,735,170,'it',type,'left',555,-5);
   underline(106,777,470,smooth(t,3,4.8));
   const x1=985-26*right+12*change,x2=1563-11*change;
   card(0,x1,493,501-38*right,-4.5+change*2.5,1,true);
   card(7,x2,489,508+63*right,4.05-3*right,1,true);
   txt('01    /    Línea',x1,836,33,700,gray,'center');
   txt('08    /    Puntos',x2,836,33,700,type,'center');
   ring(x2,824,148,44,smooth(t,8.45,9.38),rouge,-4);
   if(lift>0)grupo(1287,695,1,-9,lift,()=>{
    flower(0,0,2.45+.1*Math.cos(t),t*-7);
    txt('× 10',0,21,49,900,type,'center',145,-2);
   });
  }
  function everyday(n){
   if(n===0){
    shape('M-162 57Q-158 30 -151 8L-148 -45Q-141 -93 -124 -91Q-111 -65 -72 -75L-46 -102Q-27 -105 -13 -80Q38 -20 72 -13L133 1Q162 9 157 60L-157 65Z',paper,blue,10);
    shape('M-163 55Q-118 39 -83 46C-14 59 81 46 159 41L165 82Q56 106 -163 90Z',paper,blue,9);
    shape('M-154 -21Q-130 -21 -98 42M-143 -61Q-118 -40 -89 -46L-50 -78M68 -10L52 47',null,blue,7);
    for(let i=0;i<4;i++){
     const x=-48+22*i,y=-65+15*i;
     line(x+3,y+8,x-14,y+27,blue,8);
     ellipse(x-14,y+27,7,6,blue);
    }
    shape('M-83 6Q-60 18 -36 17Q-7 11 8 21M-112 60L-114 78M-91 62L-92 80M87 62L85 81',null,blue,5);
   }else if(n===1){
    shape('M55 -58C152 -87 174 -27 153 19C140 48 113 65 52 62',null,blue,18);
    shape('M-121 -84Q-120 83 -64 101Q-21 121 50 102Q94 91 95 -84Z',paper,blue,10);
    ellipse(-13,-83,114,29,blue);ellipse(-13,-84,102,20,paper);
    ellipse(-11,-78,87,12,blue);
    for(let y=0;y<3;y++)for(let x=0;x<4;x++)ellipse(-74+37*x,-29+33*y+8*Math.sin(x),5,6,blue);
   }else grupo(-143,-143,1,0,1,()=>art(0,286));
  }
  function objects(t){
   txt('Un objeto',93,294,128,700,type,'left',650,-8);
   txt('a mano.',711,295,160,'it',type,'left',672,-4);
   tag(1476,281,'ELEGÍ UNO');
   ['Zapato','Taza','Pera'].forEach((s,i)=>{
    const appear=out(t,23.79+.34*i,24.83+.34*i);
    const accent=out(t,29.7+i*1.03,30.4+i*1.03)-smooth(t,30.57+i*1.03,31.3+i*1.03);
    grupo(413+545*i,579+40*(1-appear)-16*accent,1+accent*.06,[-5,2.5,-2][i],appear,()=>{
     rect(-203,-203,406,406,paper);everyday(i);
    });
    grupo(413+545*i,850,1,0,appear,()=>txt(s,0,0,36,700,type,'center'));
   });
  }
  function grid(t,typeGrid){
   const intro=typeGrid==='blank',esp=typeGrid==='select',task=typeGrid==='task';
   const heading=intro?['Un objeto,','diez pruebas.']:esp?['Elegí','dos.']:task?['Tu','turno.']:['Mirá la','hoja entera.'];
   txt(heading[0],99,251,105,700,type,'left',647,-6);
   const w=heading[0]==='Un objeto,'?480:heading[0]==='Elegí'?258:heading[0]==='Tu'?140:343;
   txt(heading[1],100+w,252,120,'it',type,'left',768,-5);
   const right=intro?'SIN BORRAR':esp?'TAPÁ LAS OTRAS OCHO':task?'PAUSÁ ACÁ   /   A TU RITMO':'DIEZ INTENTOS';
   txt(right,1813,231,27,700,task||esp?rose:gray,'right',580,2);
   const size=240,dx=311,dy=293,sy=415;
   const now=hint.findLastIndex(k=>k<=t);
   for(let i=0;i<10;i++){
    const show=intro?out(t,33.45+i*.315,34.18+i*.315):1;
    const q=esp&&i!==1&&i!==7?smooth(t,198+i*.08,199.4+i*.08):0;
    const work=intro&&i===0?smooth(t,40.85,44.2):intro&&i<4?smooth(t,45.5+(i-1)*1.65,47.18+(i-1)*1.65):intro?0:1;
    const x=960+(i%5-2)*dx,y=sy+Math.floor(i/5)*dy+14*(1-show);
    const bright=(task&&now===i&&t<184.05)||(!esp&&!task&&!intro&&i===7&&t>155.42);
    grupo(x,y,1,0,show,()=>{
     if(bright||esp&&(i===1||i===7))rect(-size/2-7,-size/2-7,size+14,size+14,rouge);
     grupo(-size/2,-size/2,1,0,1,()=>art(i,size,work));
     if(intro&&i===0&&t>42){
      grupo(51,15,1,0,out(t,42,43),()=>shape('M-8 -37Q58 -24 28 45Q19 50 18 40',null,blue,3));
      ring(64,46,38,42,smooth(t,43.7,44.6),rouge,-11);
     }
     if(q>0)grupo(0,-36*(1-q),1,0,q,()=>rect(-122,-122,244,244,slate));
     const name=intro?pad(i+1):pad(i+1)+'   '+verbs[i];
     txt(name,0,157,30,700,q>.8?'#6d686a':bright?rose:type,'center',280,-.6);
    });
   }
  }
  function timing(n,t){
   if(n===2){
    const qs=[[72.96,0],[75.1,0],[78,.22],[78.6,.27],[82.1,.63],[87.68,.88],[88.8,.94],[90,1]];
    for(let j=1;j<qs.length;j++)if(t<=qs[j][0])return mix(qs[j-1][1],qs[j][1],v(t,qs[j-1][0],qs[j][0]));
    return 1;
   }
   if(n===6){
    if(t<119)return .76*v(t,112.85,118.94);
    if(t<128)return .76+.08*v(t,119,128);
    return .84+.16*v(t,128,131.3);
   }
   return v(t,start[n]+.3,end[n]);
  }
  function demo(t){
   const n=start.findLastIndex(s=>s<=t),fraction=timing(n,t);
   const entrance=out(t,start[n],start[n]+.41);
   tag(108,249,'INTENTO '+pad(n+1)+'   /   10');
   grupo(-24*(1-entrance),0,1,0,.35+.65*entrance,()=>{
    txt(heads[n][0],93,409,132,700,type,'left',819,-7);
    txt(heads[n][1]+'.',92,548,156,'it',type,'left',828,-4);
   });
   for(let i=0;i<10;i++){
    const x=106+i%5*148,y=613+(i>4?134:0);
    if(n===i)rect(x-6,y-6,121,121,rouge);
    grupo(x,y,1,0,1,()=>{
     if(i<n||i===n&&fraction===1)art(i,109);
     else{rect(0,0,109,109,slate);txt(pad(i+1),54.5,68,33,700,i===n?type:gray,'center')}
    });
   }
   const x=1387,side=686,y=506;
   grupo(x,y,1,0,1,()=>{
    rect(-side/2-3,-side/2-3,side+6,side+6,paper);
    grupo(-side/2,-side/2,1,0,1,()=>art(n,side,fraction));
    tape(-25,-side/2,-3,1.18);
    if(n===1)ring(88,-127,82,52,smooth(t,68.4,69.4),rouge,36);
    if(n===2&&t>=82&&t<87.6)grupo(-150,5,1,-7,smooth(t,82,83)-smooth(t,86,87.6),()=>txt('¿?',0,0,122,'it',mark,'center'));
    if(n===3&&t>=98.5)ring(61,-226,76,39,smooth(t,98.5,99.6),rouge,-32);
    if(n===6&&t>=119&&t<127.9)ring(224,-207,84,57,smooth(t,119.3,120.2)-smooth(t,126,127.9),rouge,-12);
   });
  }
  function comparison(t){
   const expand=smooth(t,222.6,224.2);
   const header=t<221.2?'¿Qué se repite?':'Dejo aire arriba.';
   txt(header,960,260,123,'it',type,'center',1120,-2);
   underline(678,290,568,smooth(t,221.45,222.56),rouge);
   const side=480-52*expand;
   for(let i=0;i<2;i++){
    const x=mix(650+i*620,422+i*540,expand),y=569;
    const focus=i===0?smooth(t,207.55,208.55):smooth(t,211.95,213.24);
    card(i===0?1:7,x,y,side,0,1,false);
    ring(x+side*.13,y-side*.185,side*.126,side*.078,focus*(1-smooth(t,224.65,226.17)),rouge,32);
    txt(i===0?'02   /   Línea abierta':'08   /   Puntos separados',x,855,33,700,type,'center',480,-.4);
   }
   if(expand>0){
    grupo(1501+42*(1-expand),569,1,0,expand,()=>{
     card(10,0,0,428,2,v(t,229.06,235.45),true);
     if(t<229.48)grupo(0,0,1,0,1-smooth(t,228.42,229.47),()=>txt('¿?',0,63,179,'it',blue,'center'));
     txt('11   /   Otra fruta',0,286,33,700,rose,'center');
    });
   }
  }
  function finish(t){
   const x=930;
   tag(110,239,'PARA GUARDAR   /   A1');
   txt('Dos números.',98,400,123,700,type,'left',790,-7);
   txt('Una regla.',102,570,162,'it',type,'left',790,-3);
   txt('Una pregunta.',101,734,161,'it',type,'left',798,-3);
   underline(112,787,644,smooth(t,238.7,241.12));
   for(let i=0;i<10;i++){
    const x0=x+111+(i%5)*172,y=304+Math.floor(i/5)*184;
    card(i,x0,y,160,0);
    if(i===1||i===7)ring(x0,y,99,84,smooth(t,238+i*.21,238.65+i*.21),rouge,-13);
   }
   const swap=smooth(t,250.1,251.7);
   grupo(1005,610,1,0,1-swap,()=>{
    const tile=184;
    grupo(0,0,1,0,1,()=>art(0,tile));
    const over=smooth(t,246.23,248.42);
    rect(0,0,73*over,tile,paper);rect(tile-75*over,0,75*over,tile,paper);
    txt('¿Qué cambia',233,76,61,700,type,'left',545,-2);
    txt('si tapás el borde?',233,149,73,'it',type,'left',551,-.8);
   });
   if(swap>0)grupo(1006,615,1,0,swap,()=>{
    for(let i=0;i<6;i++){
     const tone=[paper,rouge,blue,'#998688','#daa475',type][i];
     const shown=out(t,250.7+i*.56,251.45+i*.56);
     grupo(67+i*130,73+26*(1-shown),1,-4+i*1.5,shown,()=>{
      rect(-54,-71,108,142,tone);
      txt(pad(i+1),-40,52,31,700,[0,4,5].includes(i)?ink:type);
     });
    }
    txt('Siguiente   /   La colección que ya tenés',0,210,34,700,gray,'left',806,-.4);
   });
  }
  function frame(time,subs=true){
   const t=Math.max(0,Math.min(259.999,time));
   c.save();rect(0,0,1920,1080,ink);
   chrome(t);
   if(t<24)opening(t);
   else if(t<33.628)objects(t);
   else if(t<52)grid(t,'blank');
   else if(t<154.5)demo(t);
   else if(t<171)grid(t,'view');
   else if(t<198)grid(t,'task');
   else if(t<202.246)grid(t,'select');
   else if(t<237)comparison(t);
   else finish(t);
   if(subs)bas(t);
   c.restore();
  }
  return {frame,subtitulos:bas};
 }
 return {crear,segment,caption};
})();
if(typeof module==='object'&&module.exports)module.exports=PeraEnMovimiento;
