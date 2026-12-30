// Dirección de arte de C1. Las matrices de recorte proceden de las ilustraciones
// propias de «Una raya en la noche». Cada postura se reconstruye con el reloj de clase.
'use strict';
const EscenasLila=(()=>{
 const dark='#131b32',ink='#0d1429',night='#1e2b48',blue='#314775',cloud='#6686a4',pale='#b2caca';
 const paper='#fff1d7',gold='#ffde65',red='#fc5037',skin='#ffad76',wood='#c36636',mint='#53b8b0';
 const type='#fcfaf7',gray='#c7c3bf',rouge='#ef0025',black='#0b0a0b',card='#fff0d7',dim='#57555a';
 const pi=Math.PI,lim=x=>Math.min(1,Math.max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
 const step=(t,a,b)=>{const x=lim((t-a)/(b-a));return x*x*(3-2*x)};
 function crear(c,{clase,nuevo,sans='DM Sans',serif='Instrument Serif'}){
  let t=0;
  const paths=new Map(),sheets=new Map();
  const S=(a,b)=>step(t,a,b),between=(a,b,d,e)=>S(a,b)-S(d,e);
  function at(x,y,k,deg,paint,alpha=1){
   if(alpha<.001||k<.001)return;
   c.save();c.translate(x,y);c.rotate(pi*deg/180);c.scale(k,k);c.globalAlpha*=lim(alpha);
   paint();c.restore();
  }
  function path(d){
   if(!paths.has(d))paths.set(d,new Path2D(d));
   return paths.get(d);
  }
  function f(d,col){c.fillStyle=col;c.fill(path(d))}
  function pen(d,col=ink,w=3,frac=1){
   if(frac<=0)return;
   c.save();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';
   if(frac<1)c.setLineDash([frac*2100,4200]);c.stroke(path(d));c.restore();
  }
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function clip(x,y,w,h){const a=new Path2D();a.rect(x,y,w,h);c.clip(a)}
  function oval(x,y,a,b,col){
   const p=new Path2D();p.ellipse(x,y,a,b,0,0,2*pi);
   c.fillStyle=col;c.fill(p);
  }
  function line(x,y,x2,y2,col,w=3){
   const p=new Path2D();p.moveTo(x,y);p.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke(p);
  }
  function hatch(x,y,col,angle,num){
   at(x,y,1,angle,()=>{for(let j=0;j<num;j++)line(6*j,0,6*j-2,6+(j%4)*2,col,1.7)});
  }
  function star(x,y,k,col=gold,ang=0){
   at(x,y,k,ang,()=>f('M0 -16Q2 -2 11 0Q2 1 0 16Q-2 1 -11 0Q-2 -2 0 -16Z',col));
  }
  function dots(seed=1145){
   const p=new Path2D();const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let j=0;j<625;j++){
    const x=rand()*500,y=rand()*650;p.moveTo(x,y);p.lineTo(x+.6+rand()*2,y+rand()-.5);
   }
   return p;
  }
  const fibers=dots(),specks=dots(3881);
  function grain(){
   c.lineCap='round';c.lineWidth=1.25;
   c.strokeStyle='#fff1d721';c.stroke(fibers);c.strokeStyle='#0d142925';c.stroke(specks);
  }
  function txt(s,x,y,sz,weight=700,col=type,max=1720,align='left',tracking=0){
   c.save();c.textBaseline='alphabetic';c.textAlign=align;c.fillStyle=col;
   if(tracking&&'letterSpacing' in c)c.letterSpacing=tracking+'px';
   const font=n=>weight==='it'?'italic '+n+'px "'+serif+'"':weight+' '+n+'px "'+sans+'"';
   c.font=font(sz);const w=c.measureText(s).width;
   if(w>max)c.font=font(Math.max(12,Math.floor(sz*max/w)));
   c.fillText(s,x,y);c.restore();
  }
  function tag(s,x,y,max=525){
   oval(x+9,y-9,8,8,rouge);txt(s,x+34,y,25,700,gray,max-34,'left',1.5);
  }
  function underline(x,y,w,u=1,col=rouge){
   if(u<=0)return;
   const p=new Path2D();p.moveTo(x,y);
   for(let i=1;i<=Math.ceil(u*70);i++){
    const a=i/70;p.lineTo(x+a*w,y-9*Math.sin(a*2.8)+.9*Math.sin(38*a));
   }
   c.lineWidth=7;c.lineCap='round';c.strokeStyle=col;c.stroke(p);
  }
  function tape(x,y,k=1,angle=-6){
   at(x,y,k,angle,()=>{
    f('M-86 -23L87 -23L82 -16L86 -11L81 -5L84 1L82 4L87 10L84 19L86 23L-85 24L-81 19L-86 11L-81 4L-85 -2L-80 -9L-85 -14L-82 -18Z',rouge);
    for(let i=-70;i<80;i+=13)line(i,-16,i+5,15,'#ff70883c',1.5);
   });
  }
  function ring(x,y,w,h,u,col=rouge,angle=-7){
   if(u<=.001)return;
   at(x,y,1,angle,()=>{
    const p=new Path2D();
    for(let j=0;j<=Math.floor(u*110);j++){
     const a=j/110*pi*2.09-.45;const x=w*(.97+j*.0005)*Math.cos(a),y=h*Math.sin(a)+1.45*Math.sin(6*a);
     if(j===0)p.moveTo(x,y);else p.lineTo(x,y);
    }
    c.lineWidth=5.8;c.strokeStyle=col;c.lineCap='round';c.stroke(p);
   });
  }
  function label(top,a,b,note='',prog=1){
   tag(top,103,283,473);
   txt(a,92,443,113,700,type,478,'left',-4.5);
   txt(b,96,575,146,'it',type,473,'left',-2);
   underline(104,617,373,prog);
   if(note)txt(note,103,742,35,400,gray,478);
  }
  function bunny(){
   f('M-44 6Q-49 -25 -38 -34L-1 -34L5 -27Q42 -38 55 -14Q61 0 54 8Q1 17 -44 11Z',ink);
   f('M-40 5Q-45 -18 -35 -28L-7 -28Q-2 -20 4 -22C34 -32 56 -21 53 2Q13 9 -40 5',red);
   f('M13 -21C-14 -51 7 -74 21 -34C29 -70 48 -63 29 -25Z',red);
   pen('M8 -47L17 -31M33 -47L25 -29',paper,3);
   oval(19,-14,3,3,ink);
   oval(35,-13,3,3,ink);
   oval(28,-7,4,2.7,paper);
   pen('M-30 -16l-3 8M-23 -16l-3 8M-16 -16l-3 8',ink,1.5);
  }
  function kitty(){
   f('M-44 6Q-49 -25 -38 -34L-1 -34L5 -27Q42 -38 55 -14Q61 0 54 8Q1 17 -44 11Z',ink);
   f('M-40 5Q-45 -18 -35 -28L-7 -28Q-2 -20 4 -22C34 -32 56 -21 53 2Q13 9 -40 5',mint);
   f('M11 -24L9 -47L25 -31L40 -45L38 -18Z',mint);
   pen('M17 -15q6 6 9 0M35 -14q6 6 9 -1',ink,2.3);
   oval(28,-7,4,2.7,gold);
   pen('M-30 -16l-3 8M-23 -16l-3 8M-16 -16l-3 8',ink,1.5);
  }
  function face(blink=1){
   oval(-37,-44,50,50,ink);
   oval(-79,-91,29,29,ink);
   oval(-87,-116,12,12,ink);
   pen('M-81 -126q28 -11 25 12M-69 -75Q-96 -64 -95 -81',ink,4);
   f('M-64 -54C-66 -143 72 -146 71 -58L78 -32L74 -25Q71 12 7 14Q-64 9 -64 -54Z',skin);
   f('M-73 -35Q-92 -98 -32 -122Q29 -150 69 -101Q80 -94 76 -67Q55 -75 52 -91Q48 -75 27 -68L27 -85Q19 -62 -20 -53L-38 -13Z',ink);
   oval(-40,-29,16,16,skin);
   pen('M-47 -28q7 -12 12 -1',wood,3);
   if(blink<.2)pen('M34 -36q4 5 10 -1M60 -37q5 5 9 -1',ink,2.6);
   else {oval(39,-36,4,7*blink,ink);oval(64,-37,3.5,6*blink,ink)}
   pen('M28 -51q10 -8 16 -2M59 -53l6 -2',ink,2.7);
   oval(21,-17,12,6,'#fc7451');
   oval(55,-14,4,5,ink);
   pen('M-69 -93Q-53 -103 -58 -79M-45 -102Q-25 -119 -35 -96M-13 -107Q9 -123 8 -105',blue,3);
   pen('M-66 -79l16 -14M-62 -72l17 -14',red,5);
  }
  function cape(){
   f('M-36 -5L42 -5L65 96L-55 95Z',blue);
   f('M-37 2L44 0L47 13L-40 15ZM-43 28L50 27L53 39L-45 40ZM-48 54L56 52L59 67L-51 67ZM-54 79L61 77L64 90L-55 92Z',pale);
  }
  function wheel(){
   oval(-3,2,34,34,ink);
   oval(0,0,33,33,wood);
   oval(1,-1,29,29,gold);
   oval(0,0,6,6,ink);
   pen('M-22 -9Q-17 -24 0 -24 M20 -9Q25 1 20 9',wood,1.6);
   hatch(-10,19,wood,-12,4);
  }
  function brother(){
   f('M-52 127Q-158 118 -112 75Q-99 51 -27 52L28 107L14 131Z',mint);
   f('M-27 123Q37 40 85 80Q117 107 70 127Z',pale);
   f('M-68 7Q-48 -27 15 -16L56 93Q-23 78 -72 105Z',red);
   pen('M-49 18Q-105 44 -139 -12',skin,21);
   pen('M-53 13L-81 23',red,46);
   pen('M13 18Q53 41 -5 91',skin,25);
   pen('M17 14l17 26',red,39);
   at(-14,-18,1,-5,()=>{
   f('M-65 -75Q11 -125 55 -48Q63 20 -25 27Q-76 31 -75 -29L-83 -34Z',skin);
   oval(-63,-71,20,20,ink);
   oval(-47,-84.49080121834923,24,24,ink);
   oval(-31,-93.71583740289708,28,28,ink);
   oval(-15,-95.75817010390395,20,20,ink);
   oval(1,-89.97201770452305,24,24,ink);
   oval(17,-78.18695030856362,28,28,ink);
   oval(33,-64.1293832419219,20,20,ink);
   oval(49,-52.244291794252035,24,24,ink);
   oval(41,-39,30,30,ink);
   oval(23,-19,12,12,skin);
   oval(-59,-31,4,6,ink);
   oval(-31,-29,4,7,ink);
   oval(-16,-12,9,6,'#fc7451');
   pen('M-65 -6Q-53 10 -37 -4',ink,3);
   pen('M-57 -88q11 -10 14 0M-21 -103q7 -12 12 -2M14 -87q13 -10 14 2',blue,3);
   });
   pen('M-17 97l-17 12M27 103l37 -11M-90 90l23 7',night,3);
   oval(-140,-14,14,14,skin);
  }
  function bird(tone=ink,detail=night){
   f('M0 0C-38 -47 -117 -31 -122 -94Q-152 -140 -141 -202Q-122 -188 -82 -131Q-115 -199 -99 -240Q-57 -207 -38 -148Q-54 -221 -32 -258Q-12 -252 9 -128Q15 -182 40 -201Q58 -159 34 -84Q29 -48 0 0Z',tone);
   pen('M-117 -153Q-73 -82 -12 -28M-87 -202Q-44 -100 -6 -55M-27 -202Q-1 -97 3 -78M30 -154L17 -97',detail,3);
   hatch(-73,-62,detail,-22,6);
   f('M-16 -15Q29 -55 85 -12L159 -62L141 -8L174 15L85 23Q35 63 -42 29L-83 26Q-122 26 -117 -13L-146 -33L-105 -32Q-79 -65 -43 -45Z',tone);
   f('M-95 -43L-109 -76L-79 -50L-82 -83L-55 -47Z',tone);
   oval(-83,-14,7,7,detail);
   pen('M101 5l29 -16M113 11l24 -2M-23 13Q-6 36 20 21',detail,3);
  }
  function light(){
   box(-52,-17,97,36,ink);
   box(-56,-13,89,24,blue);
   box(-2,-21,20,6,red);
   f('M-41 -18L-71 -36L-78 37L-40 19Z',ink);
   oval(-73,0,10,33,gold);
   hatch(11,-6,ink,0,4);
  }
  function door(){
   f('M-20 -520H229V-18L-22 8Z',ink);
   f('M-6 -520H217V-22L-5 6Z',blue);
   f('M5 -520H211V-16L5 4Z',night);
   f('M19 -520H194V-361L19 -356ZM19 -325L194 -331V-41L19 -28Z',dark);
   pen('M24 -314V-34L186 -47M24 -508V-363L186 -368',blue,3);
   oval(25,-275,19,22,ink);
   oval(21,-279,13,13,wood);
   f('M12 -285Q20 -299 29 -286Z',gold);
  }
  function painting(){
   box(0,0,92,105,ink);
   box(7,6,77,91,blue);
   f('M12 90L39 60L51 71L66 56L81 90Z',night);
   oval(27,33,13,13,cloud);
   star(60,33,0.6,pale,0);
  }
  function floor(){
   box(0,437,500,213,blue);
   pen('M0 437H500M0 495H500M0 569H500M-104 659L164 437M349 437L557 668',night,2);
  }

  function spark(x,y,k=1,col=gold){
   at(x,y,k,-10,()=>pen('M-14 -12l-13 -9M-7 -19l-4 -21M4 -18l4 -10',col,3));
  }
  function lila(x,y,size,tilt=0){
   const blink=1-step(Math.cos(t*1.82+1.4),.979,1);
   const breathe=Math.sin(t*2.9)*1.6;
   at(x,y,size,0,()=>{
    for(const i of [0,1]){
     at(i?-16:39,i?175:170,i?.83:.8,i?3:-4,()=>{
      box(-38,-135,46,105,blue);
      for(let j=0;j<4;j++)box(-38,-135+30*j,46,13,pale);
      if(i)bunny();else kitty();
     });
    }
    at(0,breathe,1,0,()=>{
     pen('M28 14q32 34 29 63',blue,25);oval(58,77,10,10,skin);
     cape();pen('M-32 21Q-59 51 -28 74',pale,28);oval(-24,78,12,12,skin);
     pen('M-36 27l-14 -8M-39 44l-14 -1M-32 59l-16 6',blue,11);
     at(0,0,1,tilt+Math.sin(t*1.31)*1.5,()=>face(blink));
    });
   });
  }
  function leg(x,y,k,rot,draw){
   at(x,y,k,rot,()=>{
    f('M-257 -342L-202 -353L9 -33L-39 -31Z',blue);
    for(let i=0;i<6;i++){
     const a=-32-i*31,b=-61-i*47;
     line(a-4,b-9,-22-i*33,-77-i*47,pale,13);
    }
    f('M-62 -66L-12 -71L7 -43L-42 -40Z',night);
    box(-37,-43,36,19,skin);draw();
   });
  }
  function glow(x,y,r){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffcb4833');g.addColorStop(1,'#ffde6500');
   box(x-r,y-r,r*2,r*2,g);
  }
  function stars(){
   const a=[[46,67,.55],[174,45,.74],[421,74,.6],[100,307,.42],[336,303,.48],[311,47,.67],[374,517,.74]];
   a.forEach(([x,y,k],i)=>star(x,y,k*(1+.22*Math.cos(t*1.7+i)),i%2?gold:paper));
  }
  // Ilustraciones en las coordenadas de la maqueta original, 500 × 650.
  function primera({feet=1,closed=1,shine=1,words=1,arrow=0,corner=0}={}){
   box(0,0,500,650,dark);floor();
   at(50,236,.87,-6,painting);at(143,263,.63,3,painting);
   f('M0 403L500 391V432L0 445Z',night);box(0,432,500,7,ink);
   at(286,477,.95,0,door,closed);
   if(shine>0){
    at(0,0,1,0,()=>{
     glow(341,482,139);
     f('M280 484L488 465L99 541L29 536Z',gold);
     f('M282 481L486 461V467L281 492Z',paper);
     spark(267,475,.7);
    },shine);
   }
   const a=step(feet,0,.62),b=step(feet,.34,1);
   oval(70-199*b,566,142,25,dark);
   leg(76-210*(1-a),483-39*Math.sin(a*pi),1.15,-3-16*Math.sin(a*pi),kitty);
   leg(94-201*(1-b),568-51*Math.sin(b*pi),1.29,3-14*Math.sin(b*pi),bunny);
   hatch(228,586,night,-7,14);
   if(words>0){
    at(0,0,1,0,()=>{
     txt('Esa noche',32,65,38,700,paper,215);
     txt('se apagaron',32,111,38,700,paper,215);
     txt('todas las luces.',32,159,45,'it',gold,217);
    },words);
   }
   if(arrow>0){
    at(0,0,1,0,()=>{
     f('M14 505L481 372L505 467L30 611Z','#fff3de62');
     pen('M85 542Q264 530 448 446M405 436L450 446L426 483',rouge,7,arrow*.235);
    },Math.min(1,arrow*3));
   }
   if(corner>0){
    at(500,650,corner,0,()=>{
     f('M0 -91L-95 0H0Z',ink);f('M0 -91Q-53 -80 -95 0L-61 -61Z',paper);
    });
   }
  }
  function segunda({roll=1,contact=0}={}){
   box(0,0,500,650,blue);f('M0 0H500V79L0 155Z',night);
   pen('M0 157L500 81M0 280L501 195M0 451L502 354M0 619L502 516M77 124L317 649',night,3);
   f('M0 398L500 255V282L0 416Z',gold);
   at(82,297,2.61,10,kitty);oval(169,455,213,48,dark);
   at(141-6*contact,402,2.9,5+contact*3,bunny);
   const dx=548-211*roll,dy=409-(dx-337)*.22;
   oval(dx-3,dy+31,54,11,night);at(dx,dy,1.07,-15-341*roll,wheel);
   if(roll>.7){
    at(0,0,1,0,()=>{
     spark(326,364,.8+.22*contact,paper);
     pen('M408 402q48 -14 67 -64M421 411q35 -9 52 -34',pale,3);
    },step(roll,.72,.98));
   }
  }
  function tercera({open=1,shadow=1,secret=false}={}){
   box(0,0,500,650,dark);
   f('M85 0H481L465 650H88Z',gold);
   if(shadow>.0001){
    const r=mix(17,182,shadow),x=mix(433,358,shadow),y=mix(278,220,shadow);
    oval(x,y,r*1.048,r*1.12,'#9a663176');
    oval(x,y,r,r*1.085,ink);
   }
   if(secret){at(334,231,.84,6,brother);at(330,315,1.1,-2,light)}
   const pull=(1-open)*294;
   at(pull,0,1,0,()=>{
    f('M-300 0H189L169 650H-300Z',blue);f('M-300 0H159L143 650H-300Z',night);
    // La mano sigue al picaporte mientras la manga sigue fuera del campo por la izquierda.
    const arm=new Path2D();
    arm.moveTo(-63-pull,598);arm.quadraticCurveTo(24-.27*pull,443,89,331);
    c.save();c.lineCap='round';c.lineWidth=64;c.strokeStyle=pale;c.stroke(arm);
    c.setLineDash([23,34]);c.lineCap='butt';c.strokeStyle=blue;c.stroke(arm);c.restore();
    oval(99,314,40,40,ink);oval(97,311,28,28,wood);oval(94,305,21,21,gold);
    at(97,311,1,-16*(1-open),()=>at(-97,-311,1,0,()=>{
     f('M55 368Q32 346 59 295Q66 276 76 281Q86 286 74 310Q95 280 104 289Q108 292 98 308Q116 288 122 301Q128 308 112 327Q124 315 130 323Q134 336 111 357L93 375Z',skin);
     pen('M74 311l-6 14M98 310l-10 17M111 326l-7 10',wood,3);
    }));
   });
   f('M480 0H500V650H437Z',blue);f('M489 0H500V650H465Z',ink);
   if(open>.9&&!secret)spark(230,259,.87,paper);
  }
  function cover(){
   box(0,0,500,650,dark);stars();
   f('M0 455L500 401V650H0Z',night);
   pen('M0 529L500 459M39 650L266 426M306 412L469 650',blue,2);
   f('M325 319L452 306L446 499L326 515Z',ink);
   f('M331 325L445 313L439 490L332 504Z',blue);
   f('M336 331L441 318L436 489L335 502Z',night);
   oval(348,400,7,7,gold);glow(368,512,128);
   f('M332 504L439 490L449 499L121 650H0V630Z',gold);
   f('M0 650L361 504L36 650Z',paper);
   oval(185,570,86,13,ink);lila(175,452,.59,-5);spark(310,505,.56);
   txt('Una raya',249,162,96,700,paper,408,'center',-4);
   txt('en la noche',246,263,113,'it',gold,412,'center',-1.6);
   box(0,0,13,650,'#0108186b');line(17,0,17,650,blue,1.5);
  }
  function page(n,args={},folio=true){
   c.save();clip(0,0,500,650);
   if(n===0)cover();if(n===1)primera(args);if(n===2)segunda(args);if(n===3)tercera(args);
   if(n===-1){
    box(0,0,500,650,paper);
    at(250,307,1.5,0,()=>{star(0,0,2.35,blue);star(-44,2,.68,wood);star(35,-27,.56,red)});
   }
   grain();
   if(n>0&&folio){
    const x=n===2?41:459;
    oval(x,610,21,21,paper);txt(String(n),x,619,25,700,ink,32,'center');
   }
   c.restore();
  }
  function surface(key,n,args,folio=true){
   if(!sheets.has(key)){
    const sheet=nuevo(700,910),prev=c;
    c=sheet.getContext('2d');
    try{c.scale(1.4,1.4);page(n,args,folio)}finally{c=prev}
    sheets.set(key,sheet);
   }
   return sheets.get(key);
  }
  function cached(key,n,args,folio=true){c.drawImage(surface(key,n,args,folio),0,0,500,650)}
  function gutter(){
   const shade=c.createLinearGradient(-60,0,62,0);
   for(const [d,col] of [[0,'#0d142900'],[.42,'#0d142940'],[.49,'#0d1429ab'],[.53,'#0d14295c'],[1,'#0d142900']])shade.addColorStop(d,col);
   box(-60,0,122,650,shade);line(1,1,1,649,'#fff0d758',1.6);
  }
  function binding(side,depth=1){
   if(depth<=0)return;
   c.save();c.scale(side*depth,1);
   box(0,0,515,663,wood);box(0,-6,512,663,card);
   for(let i=1;i<5;i++)line(513-i*2.5,-5,513-i*2.5,653,'#c2aa8b',1);
   box(0,0,500,650,paper);c.restore();
  }
  // Vuelta con lomo fijo. Sobre el mismo folio se ve el recto hasta los 90°
  // y el dorso después. La curvatura levanta el borde libre y proyecta sombra.
  function vuelta(u,front,back){
   if(u<=0||u>=1)return;
   const side=u<.5?1:-1,q=Math.abs(Math.cos(pi*u)),lift=Math.sin(pi*u);
   const sheet=side===1?front:back;
   const projected=x=>500*q*(x+.26*lift*Math.sin(pi*x));
   const w=projected(1);
   c.save();c.scale(side,1);clip(0,0,500,650);
   const penumbra=c.createLinearGradient(w-45,0,w+92,0);
   penumbra.addColorStop(0,'#07081700');penumbra.addColorStop(.37,'#07081780');penumbra.addColorStop(1,'#07081700');
   box(w-45,0,137,650,penumbra);c.restore();
   const count=48;
   for(let j=0;j<count;j++){
    const a=j/count,b=(j+1)/count;
    const x1=projected(a),x2=projected(b),mid=(a+b)*.5;
    const bend=lift*Math.sin(pi*mid);
    const source=side===1?a:1-b;
    const x=side===1?x1:-x2;
    if(x2-x1<.14)continue;
    const top=-lift*mid*17-bend*18;
    const height=650+24*bend-11*lift*mid;
    const dest=x2-x1+.65;
    c.drawImage(sheet,source*700,0,700/count,910,x,top,dest,height);
    box(x,top,dest,height,side>0?'rgba(20,24,47,'+(.25*bend)+')':'rgba(246,221,177,'+(.17*bend)+')');
   }
  }
  function book(u,args={}){
   binding(-1);binding(1);
   at(-500,0,1,0,()=>{
    if(u<1)cached('end',-1);else page(2,args);
   });
   if(u<=0)page(1,args);else page(3,args);
   gutter();
   if(u>0&&u<1)vuelta(u,surface('front',1,{words:args.words??1}),surface('back',2,{roll:0}));
  }
  function notebook(x,y,k,rotation,draw,taped=false){
   at(x,y,k,rotation,()=>{
    box(8,12,500,650,'#00000076');box(-8,-8,516,666,card);
    draw();if(taped)tape(247,-2,.83);
   });
  }
  function opening(){
   const idea=S(10,10.8),three=S(16.8,17.75),move=S(19.9,24.8);
   tag('CLASE 01   /   ILUSTRACIÓN',107,248,650);
   if(idea<1)at(-98*idea,0,1,0,()=>{
    txt('Una luz',91,425,157,700,type,640,'left',-7);
    txt('bajo la',98,576,157,'it',type,635,'left',-2);
    txt('puerta',98,720,175,'it',type,635,'left',-2);
    underline(106,778,382,S(1.8,3.4));
   },1-idea);
   if(idea>0)at(90*(1-idea),0,1,0,()=>{
    txt('¿Qué hay',91,429,143,700,type,650,'left',-5.5);
    txt('del otro',98,575,166,'it',type,640,'left',-2);
    txt('lado?',100,720,176,'it',type,640,'left',-2);
    underline(108,773,360,S(10.5,11.6));
   },idea);
   if(three<1)at(785+380*three,171,.986,0,()=>{
    // La forma de la puerta aparece primero en tinta y el amarillo queda para la pregunta.
    box(0,0,1030,675,paper);clip(0,0,1030,675);
    const darken=S(.18,2.4),shine=S(6.9,8.85);
    box(0,0,1030,675,night);
    at(0,0,1,0,()=>box(0,0,1030,675,paper),1-darken);
    f('M0 474L1030 437V675H0Z',blue);
    pen('M0 475L1030 435M0 549L1030 503M0 656L1030 592M110 475L-8 580M512 456L570 686M848 444L1056 637',night,4);
    at(52,96,1.05,-5,painting);at(183,139,.75,6,painting);
    const beam=1-S(.4,2.44);
    at(317,0,1,0,()=>{
     box(-4,0,8,99,ink);oval(0,119,22,29,beam>.2?gold:dark);
     at(0,0,1,0,()=>glow(0,128,304),beam);
     f('M-22 79L-74 120L75 120L20 79Z',red);
    });
    at(674,25,1,0,()=>{
     box(0,0,311,440,card);box(17,17,277,410,'#eddfc4');
     pen('M0 436V0H311V436M14 428V16H296V433M43 367V78H258V369Z','#a57b50',2.8);
     pen('M0 436V0H311V436',ink,9,S(.5,2.91)*.58);
     pen('M14 428V16H296V433',ink,9,S(2.91,4.38)*.58);
     pen('M43 367V78H258V369Z',ink,9,S(4.38,5.96)*.55);
     oval(64,252,15,15,t>3?ink:wood);
     at(0,0,1,0,()=>{
      pen('M-2 438L310 426',ink,24,shine*.16);pen('M0 438L308 426',gold,13,shine*.16);
      glow(177,432,198);
     },shine);
    });
    at(0,0,1,0,()=>f('M674 471L981 458L516 653L203 653Z',gold),shine);
    oval(413,583,138,23,dark);lila(414,348,1.22,-S(3,7)*8);
    if(t>8.1)at(635,438,S(8.1,8.9),-12,()=>spark(0,0,1.4,paper));
    star(584,165,.95,gold);star(159,369,.76,paper);star(531,625,.83,paper);
    grain();at(500,0,1,0,grain);
   },1-three);
   if(three>0)for(let j=0;j<3;j++){
    const u=S(16.8+j*.43,17.75+j*.43);
    if(u>0)at(923+j*335,492+210*(1-u)+move*(j-1)*17,.615,-5+j*5+move*(1-j)*7,()=>{
     notebook(-250,-325,1,0,()=>cached('mini'+j,j+1,{words:0}));
    },u);
   }
   if(three>0)at(0,0,1,0,()=>{
    txt('Tres dibujos',947,813,34,700,type,361,'center');
    txt('Una vuelta',1576,813,34,700,type,360,'center');
    pen('M1418 795Q1345 732 1224 787M1240 752L1220 787L1261 789',rouge,6,move*.15);
   },three);
  }
  function world(){
   const enter=S(42.1,43),zoom=S(48,50.6),detail=S(54.3,55.1);
   tag('EL MUNDO DEL CUENTO',104,223,600);
   const rows=[['Cuándo','De noche',28.2,33.42],['Dónde','En el pasillo',29.45,35.25],['La pregunta','¿Qué ilumina el lavadero?',30.82,38.16]];
   rows.forEach(([q,a,start,answer],i)=>{
    const y=334+i*194;
    const u=S(start,start+.4),v=S(answer,answer+.72);
    txt('0'+(i+1),105,y,31,700,i===2?'#ff7785':type,72);
    at(0,12*(1-u),1,0,()=>{
     txt(q,201,y,40,700,type,560);line(105,y+28,786,y+28,dim,1.5);
    },u);
    at(0,18*(1-v),1,0,()=>txt(a,196,y+115,84,'it',type,606),v);
   });
   at(875,167,1,0,()=>{
    box(0,0,930,680,dark);clip(0,0,930,680);
    at(0,0,1.12,0,stars);at(476,0,1,0,stars);
    const nightRise=S(32,34);
    oval(142,122+15*(1-nightRise),62,62,gold);oval(164,103+15*(1-nightRise),56,56,dark);
    f('M0 488L930 454V680H0Z',blue);
    pen('M0 490L930 454M0 539L930 498M0 637L930 581M79 484L-109 651M502 470L576 680M769 468L944 669',night,3);
    at(635,508,.98,0,door);
    if(t>=38)at(0,0,1,0,()=>{
     f('M630 513L841 493L428 626L68 644Z',gold);glow(694,505,127);spark(612,496,1);
    },S(38,39));
    if(t<42.8){
     const roll=S(26,31.5);
     at(280-40*roll,376,1,0,()=>{
      txt('¿?',0,0,221,'it',paper,230,'center');underline(-63,40,182,roll,gold);
     },1-enter);
    }
    if(enter>0){
     const x=343-194*(1-enter);
     oval(x,571,172,19,dark);
     lila(x,260-23*Math.sin(pi*enter),1.68,-5);
     at(486,169,1,-8,()=>txt('Lila',0,0,75,'it',paper,128),1-zoom);
    }
    if(zoom>0)at(0,680*(1-zoom),1,0,()=>{
     box(0,0,930,680,paper);
     txt('Las pantuflas de Lila',469,108,64,'it',ink,815,'center');
     oval(248,391,168,18,'#ead5b7');oval(675,391,150,15,'#ead5b7');
     at(223,348,3.36,-3+2*Math.sin(1.5*t),bunny);at(651,354,2.84,3,kitty);
     txt('Conejo',239,503,45,700,ink,315,'center');txt('Gato',668,503,45,700,ink,315,'center');
     ring(246,308,196,145,detail,rouge,-7);ring(677,311,187,132,S(55,56.1),rouge,4);
     txt('¿La reconocerías por los pies?',465,609,39,400,night,819,'center');
    });
    grain();at(480,0,1,0,grain);
   });
   tape(1365,168,.98,-4);
  }
  function firstDrawing(){
   const change=S(78,78.66);
   if(change<1)at(0,0,1,0,()=>label('PÁGINA 1','Desde','el piso','El ojo sigue la luz.',S(60,61.4)),1-change);
   if(change>0)at(0,0,1,0,()=>label('TEXTO E IMAGEN','¿Todas','las luces?','Una frase y una duda.',S(84.3,85.55)),change);
   at(1218,167,1.042,0,()=>{
    book(0,{feet:S(63.55,67.25),closed:S(67.48,69.38),shine:S(73.22,74.55),words:S(79.42,81.37),
     arrow:between(74.85,76.44,77.38,78.42),corner:between(89.75,91.1,93.35,95)});
    ring(332,492,137,43,between(85,86.2,88.32,89.42),rouge,-8);
   });
  }
  function spread(){
   const u=S(98.2,101.1),roll=S(105.56,109.5),open=S(113.85,117.9),shadow=S(118,121.72);
   const answer=between(122.72,123.9,133.16,134.65);
   const h=t<104.62?['Dos','páginas','Una sola mirada.']:t<114.1?['Una','pista','La rueda de cartón.']:t<122.64?['Otra','escala','La sombra en la pared.']:t<133?['¿Ya sé','todo?','Probá decirlo acá.']:['Una','vuelta más','La respuesta puede esperar.'];
   label('PÁGINAS 2 Y 3',...h,S(98.5,100));
   at(1218,167,1.042,0,()=>{
    book(u,{roll,open,shadow,contact:between(109,109.54,109.54,110.1)});
    if(answer>0)at(-446,61-184*(1-answer),1,-2,()=>{
     box(5,7,883,133,'#00000063');box(0,0,883,133,paper);
     txt('Era un teatro de sombras.',442,88,68,'it',ink,818,'center');
     tape(450,2,.65,-4);
    },answer);
   });
  }
  function theatre(){
   box(0,0,1000,650,night);clip(0,0,1000,650);
   box(0,401,1000,249,blue);
   pen('M0 401H1000M0 486H1000M0 591H1000M284 401L103 663M646 401L799 668M906 401L1221 642',dark,3);
   const power=S(145.3,146.54);
   // La silueta sigue la varilla. La geometría se proyecta desde la lámpara.
   const theta=(3.9*Math.sin(t*1.8)+1.1*Math.sin(t*3.1))*pi/180;
   const bx=593-222*Math.cos(theta),by=329-222*Math.sin(theta);
   const magnification=1.64,ang=theta*180/pi+3;
   at(0,0,1,0,()=>{
    f('M0 -151L687 432L0 546Z',gold);f('M0 401L681 433L0 546Z','#f4ac49');
    pen('M8 490L292 477M271 410L199 488',wood,2.4);
    at(687+(bx-687)*magnification,432+(by-432)*magnification,.494*magnification,ang,bird);
   },power);
   box(841,212,130,187,cloud);box(849,220,113,29,pale);
   oval(943,234,8,8,ink);oval(919,234,5,5,blue);
   oval(905,318,51,51,blue);oval(905,318,43,43,night);
   pen('M880 310q21 -16 46 -5',cloud,5);
   at(767,349,1.2,-2,brother);
   line(593,329,bx,by,wood,10);line(593,326,bx,by-3,gold,2.5);
   at(bx,by,.494,ang,()=>bird(wood,ink));
   oval(599,329,15,15,skin);pen('M591 323l10 8M596 318l9 8',wood,2.3);
   at(764,454,1.24,13,light);
   f('M893 488L934 449L970 506Z',paper);f('M924 489L934 449L970 506Z',pale);
   f('M558 533L608 512L584 561Z',red);box(640,574,55,9,mint);
   hatch(800,513,night,6,11);spark(580,282,.92);star(674,185,.85,paper);
   grain();at(500,0,1,0,grain);
  }
  function secret(){
   const reveal=S(144.68,145.78),into=S(156.47,158),tuck=S(158.88,161.1),next=S(162.64,163.76);
   if(next<1)at(-200*next,0,1,0,()=>{
    if(!into)label('PARA LA AUTORA','La','respuesta','¿Adónde va la historia?',S(138.32,139.57));
    else label('PARA LA AUTORA','Guardá','el secreto','La lectora verá una pista.');
    if(reveal<1)at(1218,167,1.042,0,()=>book(1),1-reveal);
    if(reveal>0)at(1220,504-128*into+338*tuck,1.03-.40*into,-1.5*into,()=>{
     box(-512,-337,1024,674,paper);at(-500,-325,1,0,theatre);
     if(into>0)at(0,0,1,0,()=>{
      box(-500,165,1000,160,paper);
      txt('Su hermano ensaya',0,225,48,700,ink,908,'center');
      txt('un teatro de sombras.',0,293,70,'it',ink,905,'center');
     },into);
    },reveal*(1-step(tuck,.90,1)));
    if(into>0)at(1220,693+338*(1-into),1,0,()=>{
     f('M-436 -162L0 -37L436 -162V163H-436Z','#e9cb97');
     f('M-436 -162L0 31L436 -162L436 163L-436 163Z','#ecd4af');
     f('M-436 163L0 -45L436 163Z',card);
     txt('Respuesta secreta',0,99,69,'it',ink,680,'center');
     tape(0,-17,.68,-6);
    },into);
   },1-next);
   if(next>0)at(122*(1-next),0,1,0,()=>{
    label('LA PISTA','La rueda','se queda','¿Hace falta contar el paso?');
    at(687,198,.93,-3,()=>notebook(0,0,1,0,()=>cached('mini0',1,{words:0})));
    at(1203,175,1.02,2,()=>notebook(0,0,1,0,()=>cached('mini1',2)));
    ring(1546,603,69,61,S(164,165.1),rouge,-8);
    const strip=1-S(169.65,171.8);
    if(strip>0)at(1143,330-118*(1-strip),1,-2,()=>{
     box(6,8,548,92,'#00000075');box(0,0,548,92,card);
     txt('Lila se acercó.',274,63,52,700,ink,496,'center');
     if(t>167.33)line(71,47,71+410*S(167.33,168.47),45,rouge,8);
    },strip);
   },next);
  }
  function sketch(index){
   if(index===0){
    box(86,71,288,287,ink);box(100,84,260,274,cloud);
    line(230,87,230,355,ink,5);box(376,162,26,85,ink);
    oval(389,184,6,6,gold);oval(389,214,6,6,red);
    f('M43 378Q98 311 157 330Q194 313 232 343Q302 290 354 345L416 378Z','#eeb54d');
    hatch(152,343,wood,8,8);hatch(298,349,wood,5,6);spark(297,293,1.3,ink);
   }else{
    pen('M245 380Q246 224 159 158M248 321Q245 215 303 94M219 267L127 213',wood,23);
    oval(154,123,79,75,mint);oval(266,96,81,74,mint);oval(329,159,69,73,mint);oval(118,207,74,58,mint);
    pen('M255 232Q307 184 365 180',wood,12);
    at(305,175,1.02,-13,()=>{
     f('M-35 -13L17 -14L20 78Q70 82 53 117Q42 134 -33 118Z',red);
     box(-36,-18,55,23,paper);line(-29,23,15,24,paper,8);line(-28,40,17,41,paper,8);
    });
    spark(356,153,1.14,ink);
   }
  }
  function numberCard(n){
   const key='page'+n;
   if(!sheets.has(key)){
    const cv=nuevo(700,910),prev=c;
    c=cv.getContext('2d');
    try{
     c.scale(1.4,1.4);
     box(0,0,500,650,n===1?gold:paper);
     grain();
     txt(String(n),250,380,196,'it',ink,280,'center');
     txt(['','Rareza','Pista','Pregunta'][n],250,525,57,700,ink,400,'center');
    }finally{c=prev}
    sheets.set(key,cv);
   }
   return sheets.get(key);
  }
  function exercise(){
   const blank=S(186.5,187.46),example=S(179.82,180.45)-blank;
   const sheet=S(199.82,201.2),fold=S(201.68,203.93),reopen=S(204.25,206.19);
   if(sheet<1)at(0,-100*sheet,1,0,()=>{
    tag('TU SECUENCIA',101,206);
    txt(t<186.64?'Algo fuera de lugar':'Probá tres miniaturas',1800,226,75,'it',type,1260,'right');
    const titles=['Una rareza','Una pista','Una pregunta que crece'];
    for(let j=0;j<3;j++){
     const x=158+j*570,u=S(175+j*.4,175.8+j*.4);
     at(x,292+64*(1-u),1,[1.4,-1.8,.9][j],()=>{
      box(0,0,461,437,card);
      if(example>0&&j<2)at(0,15,1,0,()=>sketch(j),j===0?example:example*S(182.8,183.47));
      if(example>0&&j===2)txt('?',230,339,304,'it',ink,210,'center');
      if(t>186.55&&t<190.7&&j===1)at(0,0,1,0,()=>{
       f('M46 125H415V338H46Z','#ebc393');f('M46 125L232 267L415 125Z',wood);
       star(232,245,2.35,rouge);
      },between(186.6,187.44,189.78,190.65));
      if(t>=190.5){
       const p=S([190.56,194.89,197.41][j],[191.35,195.75,198.2][j]);
       at(0,0,1,0,()=>{
        oval(51,46,29,29,ink);txt(String(j+1),51,58,33,700,card,50,'center');
        pen('M64 121V377H394V121Z','#bba88d',2.3);
       },p);
      }
      c.save();clip(0,0,461,437);grain();c.restore();tape(225,0,.78,-3-j*2);
     },u);
     const title=example>.45?['Arena en el ascensor','Una media en el árbol','¿Cómo llegó ahí?'][j]:titles[j];
     txt(title,x+230,818,42,700,type,513,'center',-.7);
    }
   },1-sheet);
   if(sheet>0)at(0,0,1,0,()=>{
    label('UNA HOJA DOBLADA','Doblá','y numerá','La cubierta va aparte.');
    at(1212,185,.98,0,()=>{
     const u=fold-reopen;
     c.drawImage(numberCard(3),0,0,500,650);
     if(u<=0){
      c.drawImage(numberCard(2),-500,0,500,650);
      gutter();
     }else if(u>=1)c.drawImage(numberCard(1),0,0,500,650);
     else vuelta(1-u,numberCard(1),numberCard(2));
     line(0,0,0,650,wood,3);
    });
   },sheet);
  }
  function threePages(){
   const zoom=between(234.05,235.22,239.6,241.52);
   const strip=1-S(211.52,213.45),mask=between(219.08,220.3,226.14,227.45);
   tag('PRUEBA DE LECTURA',108,211,701);
   const question=t<215?'¿Dónde frenaste?':t<220?'¿Qué te hizo avanzar?':t<229.5?'¿Qué queda por saber?':t<239.48?'¿Qué se repite?':'¿Qué habrá detrás?';
   txt(question,1813,232,87,'it',type,1210,'right');
   for(let j=0;j<3;j++){
    const k=.83;const x=167+j*585;
    at(x,289,k,0,()=>{
     box(-7,-7,514,664,paper);clip(0,0,500,650);
     const fx=[115,320,326][j],fy=[509,407,291][j];
     const scale=1+zoom*[.55,.4,.17][j];
     at(fx,fy,scale,0,()=>at(-fx,-fy,1,0,()=>{
      if(j===0)primera({words:1});
      if(j===1)segunda();
      if(j===2)tercera({secret:t>=217.92&&t<224});
      grain();
     }));
     if(j===0)at(0,0,1,0,()=>{
      box(16,10-211*strip,235,175,card);
      tape(126,18-211*strip,.45,-6);
     },1-zoom);
     if(j===2&&mask>0)at(224,49-481*(1-mask),1,3,()=>{
      box(-9,6,270,375,'#00000044');box(0,0,270,375,paper);tape(125,2,.65);
     });
     if(j===0)ring(114,528,156,115,between(234,235,236,237),gold);
     if(j===1)ring(347,404,84,80,between(236,237,238.56,240),paper);
     if(j===2)ring(348,218,193,216,between(236.9,238.25,239.6,241.1),red);
    });
   }
  }
  function closing(){
   const fold=S(249.46,252.86),world=S(251.68,253.48),next=S(255.4,256.7),count=S(262,263.47);
   if(!next)label('PARA GUARDAR','Tu','maqueta','Tres páginas y una respuesta.');
   else label('PRÓXIMA CLASE','El trazo','de Lila','Dos rasgos y una proporción.');
   at(1218-335*fold,174,1.01,0,()=>{
    if(fold<=0)book(1);
    else{
     binding(1);cached('mini2',3);
     if(fold>=1)page(0,{},false);
     else vuelta(1-fold,surface('cover',0,{},false),surface('mini1',2));
    }
   });
   if(world>0)at(1464,281+157*(1-world),1,3,()=>{
    box(-4,9,353,482,'#0000004d');box(0,0,353,482,paper);
    tape(175,2,.74,1);
    txt('De noche',30,108,43,700,ink,293);
    txt('En el pasillo',30,166,43,700,ink,293);
    line(29,202,321,202,wood,2);
    txt('¿Qué ilumina',30,280,61,'it',ink,300);
    txt('el lavadero?',30,345,61,'it',ink,300);
    f('M33 382H324V449H33Z','#e9c89b');f('M33 382L179 427L324 382Z',wood);star(179,421,1.4,red);
   },world);
   if(count>0)at(105,823,1,0,()=>{
    for(let j=0;j<12;j++)box(j*38,0,31,17,j<3?rouge:j<count*12?type:dim);
   },count);
  }
  const scenes=[opening,world,firstDrawing,spread,secret,exercise,threePages,closing];
  const ends=clase.chapters.map(chapter=>chapter.end);
  function frame(time){
   t=Math.min(269.999,Math.max(0,time));
   c.save();
   try{
    clip(74,135,1772,745);
    const i=ends.findIndex(end=>t<end);
    scenes[i<0?7:i]();
   }finally{c.restore()}
  }
  return {frame};
 }
 return {crear};
})();
if(typeof module==='object'&&module.exports)module.exports=EscenasLila;
