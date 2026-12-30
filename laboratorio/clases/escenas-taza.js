/* Un gesto que dice quién sos. Escenas de Asa Chueca para lienzo de 1920 × 1080.
   Ilustraciones del taller basadas en los dibujos propios de practicas/asa.js.
   Cada fotograma se reconstruye desde el tiempo absoluto, también al retroceder. */
'use strict';
const EscenasTaza=(()=>{
 const ink='#0b0a0b',white='#fcfaf7',gray='#c7c3bf',line='#393839',red='#ef0025';
 const milk='#fff1d7',cream='#fffaf0',plum='#372339',clay='#b5422c',lilac='#d1c4da',sun='#f8bb72',peach='#f3baa1';
 const PI=Math.PI,clamp=x=>Math.max(0,Math.min(1,x));
 function ease(t,a,b=a+.75){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
 function crear(c,{clase,nuevo,sans='DM Sans',serif='Instrument Serif'}){
  const cache=new Map();
  function group(x,y,k,a,draw,alpha=1){
   if(k<=0||alpha<=0)return;
   c.save();c.translate(x,y);c.rotate(a*PI/180);c.scale(k,k);c.globalAlpha*=clamp(alpha);
   draw();c.restore();
  }
  function box(x,y,w,h,col,r=0){
   c.fillStyle=col;
   if(!r)c.fillRect(x,y,w,h);
   else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  }
  function clip(x,y,w,h,draw){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore()}
  function oval(x,y,w,h,fc,edge,lw=2){
   c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);
   if(fc){c.fillStyle=fc;c.fill()}
   if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
  }
  function path(d,fc,edge,lw=3){
   let p=cache.get(d);if(!p){p=new Path2D(d);cache.set(d,p)}
   if(fc){c.fillStyle=fc;c.fill(p)}
   if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke(p)}
  }
  function stroke(x,y,X,Y,col,w=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function type(t,x,y,s,weight=400,col=white,max=1740,align='left',spacing=0){
   c.save();c.fillStyle=col;c.textAlign=align;c.textBaseline='alphabetic';
   if(spacing&&'letterSpacing' in c)c.letterSpacing=spacing+'px';
   const font=z=>weight==='i'?'italic '+z+'px "'+serif+'"':weight+' '+z+'px "'+sans+'",sans-serif';
   c.font=font(s);const w=c.measureText(t).width;if(w>max)c.font=font(s*max/w);
   c.fillText(t,x,y);c.restore();
  }
  function chip(x,y,t){oval(x,-10+y,8,8,red);type(t,x+24,y,26,700,gray,722,'left',1.6)}
  function underline(x,y,w,f=1,col=red,lw=8){
   if(f<=0)return;
   c.beginPath();c.moveTo(x,y);
   for(let i=1;i<=80;i++){
    const u=i*f/80;c.lineTo(x+u*w,y-6*u+2*Math.sin(9*u)+1.1*Math.sin(21*u))
   }
   c.lineWidth=lw;c.strokeStyle=col;c.stroke();
  }
  function circle(x,y,w,h,f,col=red,lw=6){
   if(f<=0)return;
   c.beginPath();
   for(let i=0;i<=112;i++){
    const a=i*f/112*PI*2.13-.65,X=x+Math.cos(a)*w+Math.sin(5*a)*1.4,Y=y+h*Math.sin(a)-5*Math.cos(a)+2*Math.sin(4*a);
    if(i===0)c.moveTo(X,Y);else c.lineTo(X,Y)
   }
   c.strokeStyle=col;c.lineWidth=lw;c.stroke()
  }
  function show(u,draw,travel=20){const a=ease(u,.39,1);group(0,(1-a)*travel,1,0,draw,a)}
  function sparkle(x,y,s,fc=clay){
   group(x,y,s,0,()=>path('M0 -20Q3 -3 14 0Q3 1 0 20Q-2 1 -14 0Q-1 -3 0 -20Z',fc))
  }
  function flecks(x,y,w,h,n,fc=plum,r=1){
   let seed=217;
   const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
   for(let j=0;j<n;j++){const X=x+w*rand(),Y=y+h*rand(),v=(.9+1.2*rand())*r;oval(X,Y,.85*v,v,fc)}
  }
  function signature(x,y,k=1){
   group(x,y,k,0,()=>{
    path('M33 -24C-4 -53 -10 14 33 -5',null,clay,8);
    type('Asa Chueca',49,0,31,700,plum,214)
   })
  }
  // Los puntos extremos del hueco son (99,-43) y (99,17 o 37).
  // Una unidad de centímetro equivale a 20 unidades locales en los dos perfiles.
  function handle(big=false,fill=sun){
   const outer=big?'M55 -68C91 -76 151 -80 151 -17C151 48 122 78 53 57L52 19Q73 39.25 99 39.25C117 39.25 123 12 123 -15C123 -35 114 -45.25 99 -45.25Q78 -45.25 54 -35Z':
    'M55 -68C91 -76 151 -80 151 -17C151 31 124 62 53 36L52 -1Q73 19.25 99 19.25C117 19.25 123 4 123 -15C123 -35 114 -45.25 99 -45.25Q78 -45.25 54 -35Z';
   path(outer,fill,plum,4.5);
   path(big?'M68 37Q127 73 145 -5Q146 75 68 48Z':'M68 18Q127 52 146 -13Q144 56 68 28Z','#e39850');
   path('M86 -61Q123 -67 134 -41',null,cream,4);
  }
  function mug(b=false,yaw=0,arc=true){
   oval(5,83,96,13,'#cf9d7c');
   if(arc)group(0,0,1,0,()=>{
    c.transform(Math.cos(yaw*PI/2),-.125*Math.sin(yaw*PI/2),0,1,0,0);handle(b)
   });
   path('M-75 -71Q-83 59 -34 73L-32 82Q0 89 35 81L37 72Q82 59 76 -72Z',sun,plum,5);
   path('M-71 -59Q-41 -44 -35 -50Q-53 4 -23 63Q-68 44 -71 -59','#ffd599');
   path('M67 -46Q69 35 31 68Q75 58 74 -54Z','#eb9b51');
   path('M-75 -67C-65 -32 65 -38 76 -72C71 -88 -69 -96 -75 -67Z',milk,plum,5);
   path('M-62 -62Q-55 -81 6 -78Q48 -77 61 -66Q2 -45 -62 -62Z','#cb7746');
   path('M-35 72Q-3 79 36 72',null,plum,3.2);flecks(-33,-26,75,78,14);
   path('M-57 -28q-1 23 9 38',null,cream,6);
  }
  function measure(b,u){
   if(u<=0)return;
   const a=-43,d=a+(b?80:60)*u;
   stroke(99,a,99,d,plum,2.9);stroke(92,a,106,a,plum,2.4);
   stroke(94,a+9,99,a+2,plum,2.4);stroke(104,a+9,99,a+2,plum,2.4);
   if(u>.18){stroke(94,d-9,99,d-2,plum,2.4);stroke(104,d-9,99,d-2,plum,2.4);stroke(92,d,106,d,plum,2.4)}
  }
  function faces(w,h,o={}){
   const {arrows=[0,0],numbers=[0,0],yaw=0,anchor=0,proof=0}=o;
   const gap=w*.022,half=(w-gap)*.5,k=Math.min(half/276,h/226);
   for(let n=0;n<2;n++){
    const left=n*(half+gap),cx=left+half/2;
    box(left,0,half,h,n?lilac:peach);
    group(cx-37*k*(n?1-yaw:1),h*.51,k,0,()=>{mug(n,n?yaw:0);measure(n,arrows[n])});
    const size=Math.min(52,w*.074),y=h+size*1.39;
    const nums=numbers[n],label=n?'B':'A';
    type(label,cx-size*1.77*nums,y,size,900,plum,100,'center');
    if(nums>0)show(ease(nums,.7,1),()=>type(n?'4 cm':'3 cm',cx+size*.48,y,size,700,plum,half*.7,'center'),5);
    if(anchor>0)oval(cx-1.08*size,y-.33*size,3,3,plum);
    if(proof>0)underline(cx-size*.63,y+size*.34,size*2.29,proof,clay,5)
   }
  }
  function paper(w,h){box(9,10,w,h,'#00000038');box(0,0,w,h,milk)}
  function post(o={}){
   paper(560,650);
   signature(32,59,.92);type('TALLER',528,56,23,700,clay,170,'right',2);
   stroke(32,81,528,81,plum,2);
   if(o.first){
    type('Tazas únicas',32,174,76,700,plum,496,'left',-3);
    box(32,205,496,405,peach);
    group(218,406,1.84,0,()=>{mug();sparkle(-80,-82,.96);sparkle(131,64,.77,cream)});
    if(o.emph)underline(36,188,424,o.emph,clay,6);
    return;
   }
   const {headline=1,action=1,photos=1}=o;
   show(headline,()=>type('¿Cómo agarrás tu taza?',31,160,52,700,plum,498,'left',-1.3));
   show(photos,()=>group(32,196,1,0,()=>faces(496,250,o)));
   if(o.divider!==false)stroke(32,529,528,529,plum,2);
   show(action,()=>{type('Elegí el asa antes de que',32,576,35,700,plum,496);type('la modele.',32,618,35,700,plum,496)});
  }
  function card(cx,cy,k,r,o){group(cx,cy,k,r,()=>{c.translate(-280,-325);post(o)})}
  const finished={arrows:[1,1],numbers:[1,1],anchor:1};
  // Encuadre de taller. La yema sigue el arco de unión de la pieza sin cocer.
  function photo(u=1,flash=0){
   clip(0,0,800,510,()=>{
    box(0,0,800,510,lilac);
    path('M-30 360L840 260V540H-30Z',peach);
    path('M-40 24L275 4Q333 211 238 539H-40Z','#d98252',plum,9);
    path('M-12 34L91 27Q115 336 14 514L-13 514Z','#f4a86d');
    path('M-72 -42Q67 -103 284 -13Q287 44 -44 92Z',sun,plum,8);
    flecks(33,115,145,351,48,'#8e4939',1.45);
    path('M268 131C562 -12 702 196 535 499Q439 635 237 479L251 352Q431 492 459 281Q480 151 268 238','#e38a55',plum,9);
    path('M281 153C400 84 549 101 555 245C516 136 411 115 281 177Z','#fcb779');
    path('M237 102Q263 115 314 106L313 129Q243 158 237 102M231 368Q246 353 284 375L276 474Q241 466 213 507Z','#d98252');
    path('M243 148Q292 156 305 119M245 208Q276 199 306 224M238 365Q288 364 304 397M223 453Q232 437 256 434',null,'#984732',5);
    path('M434 316Q482 210 366 211',null,'#984732',5);
    const press=.5-.5*Math.cos(u*PI*2);
    group(279-19*press,147+68*press,1,1+4*press,()=>{
     path('M629 -214Q405 -196 362 -174Q282 -204 210 -158L22 -42Q-37 -7 -7 27Q14 49 49 37L212 -27L262 -31L225 -6Q201 13 203 40Q201 63 219 73Q198 85 205 115Q211 130 230 135Q210 178 248 196Q303 218 354 202L380 208Q478 243 547 184L643 165Z',peach,plum,8);
     path('M218 74L262 43Q291 27 312 71Q323 100 297 116M228 134L262 117Q302 100 322 167Q330 191 293 193M262 -31L306 -53M118 -36Q139 -19 133 6M128 -48Q148 -31 147 -16M351 31Q398 9 442 35',null,plum,5);
     path('M26 -35Q-11 -12 11 12Q29 21 75 -7Q72 -29 56 -48Z','#fff0d7',plum,4);
     path('M464 -205L612 -214L648 197L488 223Z',clay,plum,7);
     path('M487 -111L510 169M511 -78L526 109',null,sun,6)
    });
    if(flash>0)group(0,0,1,0,()=>box(0,0,800,510,cream),flash*.58)
   })
  }
  function print(x,y,k,angle,u=1,flash=0){
   group(x,y,k,angle,()=>{
    c.translate(-425,-308);box(10,15,850,616,'#00000040');box(0,0,850,616,cream);
    group(25,25,1,0,()=>photo(u,flash));
    type('La unión del asa',26,590,35,700,plum,660);type('02',820,590,36,900,clay,90,'right');
   })
  }
  function opening(t){
   const note=ease(t,7.3,8.65),d=ease(t,17.95,19.25);
   chip(108,249,'CLASE 01   /   IDENTIDAD DE MARCA');
   show(1-d,()=>{
    type('Un regalo,',92,433,148,700,white,803,'left',-7);
    type('una duda.',99,617,186,'i',white,785,'left',-3);
    underline(104,660,550,ease(t,.45,2.85));
   });
   show(d,()=>{
    type('¿Dónde',92,419,143,700,white,763,'left',-6);
    type('se nota que',93,560,136,700,white,777,'left',-7);
    type('escuchás?',97,720,165,'i',white,705,'left',-2);
    underline(106,770,477,ease(t,19.9,22.4))
   });
   card(1344+37*note,510-39*note,1.035-.102*note,-3.6+3*note,{first:true,emph:ease(t,3.75,5.2)});
   group(1311+730*(1-note),681,1,4-5*(1-note),()=>{
    box(-386,-94,780,220,'#00000038');box(-394,-104,780,220,cream);
    for(let i=0;i<3;i++)stroke(-387,-30+66*i,380,-30+66*i,lilac,1.5);
    stroke(-333,-102,-333,113,peach,2.5);
    type('¿Le van a entrar dos',-304,-32,68,'i',plum,631);
    type('dedos en el asa?',-304,40,68,'i',plum,636);
    underline(-304,72,363,ease(t,9.65,11.5),clay,5);
    box(-82,-127,166,45,'#f8bb72bb');
   },note)
  }
  function promise(t){
   const value=ease(t,37.16,38.22),two=ease(t,43.4,44.8),ask=ease(t,50.9,52.4);
   show(1-value,()=>{
    chip(108,269,'UN TALLER INVENTADO');
    type('Asa',93,480,171,700,white,709,'left',-6);
    type('Chueca',97,670,194,'i',white,730);
    underline(108,724,431,ease(t,29.7,31.6))
   });
   show(value,()=>{
    chip(108,268,'VALOR   /   01');
    type('Escucha',92,438,148,700,white,686,'left',-7);
    underline(109,484,555,ease(t,38.9,40.4));
    show(1-ask,()=>{
     type('¿En qué momento',102,632,85,'i',white,694);
     type('se nota?',102,725,86,'i',white,687);
    });
    show(ask,()=>{
     type('Pregunto antes',103,632,88,'i',white,676);
     type('de modelar.',103,729,88,'i',white,676)
    })
   });
   group(854,192,1,0,()=>{
    paper(922,625);signature(43,79,1.22);
    type('CERÁMICA',875,75,26,700,clay,343,'right',2);
    stroke(45,110,875,110,plum,2);
    show(1-two,()=>{
     box(44,139,834,443,peach);
     group(392,359,2.08,0,()=>{mug();sparkle(-99,-79,1.05);sparkle(162,27,.8,cream)});
    });
    show(two,()=>{
     for(let n=0;n<2;n++){
      box(44+n*427,139,407,341,n?lilac:peach);
      group(248+n*427,310,2.23,0,()=>{
       c.translate(-102,8);handle(n);
      });
      type(n?'B':'A',248+n*427,576,74,900,plum,160,'center')
     }
    });
   })
  }
  function correction(t){
   const cut=ease(t,64.66,66.5),refine=ease(t,67.6,68.9),head=ease(t,70.53,71.8);
   const action=ease(t,73.58,74.8),pair=ease(t,78.44,79.67),wrong=ease(t,82.68,84.2),turn=ease(t,90.49,92.65);
   const yaw=(wrong-turn)*.86;
   chip(107,249,'LA FICHA   /   EN PANTALLA');
   show(1-refine,()=>{
    const option=ease(t,62.4,63.1);
    show(1-option,()=>{type('¿Qué puedo',95,453,128,700,white,823,'left',-5);type('cambiar?',98,629,158,'i',white,818)});
    show(option,()=>type('¿El tamaño?',95,430,127,700,white,824,'left',-5));
    show(ease(t,63.45),()=>type('¿El color?',98,580,140,'i',white,824));
    show(ease(t,64.9),()=>type('¿La forma?',98,730,140,'i',white,824))
   });
   show(refine*(1-pair),()=>{
    type('Una pregunta.',94,442,121,700,white,842,'left',-6);
    show(action,()=>{type('Una acción.',99,644,154,'i',white,812);underline(108,707,582,ease(t,75.3,77.65))});
   });
   show(pair,()=>{
    type('Misma escala.',96,422,125,700,white,834,'left',-6);
    show(1-wrong,()=>type('Dos perfiles.',99,620,150,'i',white,810));
    show(wrong-turn,()=>type('¿Mismo ángulo?',98,609,132,'i',white,826));
    show(turn,()=>{type('Mismo ángulo.',98,610,134,'i',white,823);underline(110,673,638,ease(t,92.7,93.95))})
   });
   group(1373,508,.984,0,()=>{
    box(-320,-368,640,736,'#414044',50);box(-315,-363,630,726,ink,47);
    box(-66,-350,132,7,'#555459',6);box(-79,345,158,6,white,4);
    card(0,0,1,0,{headline:head,action,photos:pair,yaw,divider:refine>.5});
    show(refine*(1-pair),()=>{
     for(let j=0;j<2;j++){
      const x=-246+253*j;
      box(x,-129,242,250,j?'#e7dccc':'#fae0c6');
      type(j?'B':'A',x+121,37,104,'i','#a3624f',170,'center')
     }
    });
    show(1-refine,()=>{
     type('La hacemos',-245,-119,72,700,plum,488,'left',-3);
     type('a tu gusto.',-245,-38,72,700,plum,488,'left',-3);
     underline(-245,-135,430,clamp(cut*2),clay,8);underline(-245,-57,378,clamp(cut*2-1),clay,8);
     box(-246,-5,492,287,peach);group(-55,136,1.31,0,()=>mug())
    });
   })
  }
  function clarity(t){
   const craft=ease(t,112.43,113.8),sample=ease(t,128.4,129.95);
   show(1-craft,()=>{
    chip(107,263,'VALOR   /   02');
    type('Claridad',92,435,145,700,white,673,'left',-7);
    underline(108,474,515,ease(t,96,97.61));
    type('¿Cuánto mide',101,630,93,'i',white,676);
    type('por dentro?',101,735,93,'i',white,680);
    group(827,193,1,0,()=>{
     paper(971,626);
     type('Altura interior del asa',40,87,58,700,plum,896,'left',-2);
     group(41,125,1,0,()=>faces(889,327,{
      arrows:[ease(t,102,104.3),ease(t,106.25,107.95)],
      numbers:[ease(t,104.55,105.74),ease(t,107.5,108.68)],
      proof:ease(t,109.7,111.42)
     }));
     type('Medidas del ejemplo',485,591,28,400,plum,747,'center');
    });
   });
   show(craft,()=>{
    chip(107,263,'VALOR   /   03');
    type('Oficio',91,435,154,700,white,673,'left',-6);
    underline(107,476,357,ease(t,113.6,115.3));
    type('Alisar la unión.',99,630,95,'i',white,674);
    show(sample,()=>type('Para otra publicación.',104,732,43,700,gray,663,'left',-1));
    const flash=ease(t,121.9,122.12)-ease(t,122.17,122.59);
    print(1317,499,1.095-.108*sample,-4.4*sample,ease(t,115.22,121.93)*1.76+.25,flash)
   })
  }
  function priority(t){
   const start=ease(t,146.1,147.5),carry=ease(t,151.65,153.45);
   const size=.91;
   chip(109,259,'UNA FICHA   /   UN USO');
   show(1-start,()=>{
    type('Todo',93,452,147,700,white,514,'left',-6);type('junto.',101,616,160,'i',white,495);
    underline(108,677,319,ease(t,135.32,136.98));
   });
   show(start,()=>{
    type('Para',93,446,149,700,white,520,'left',-6);type('elegir.',100,623,162,'i',white,512);
    underline(106,679,359,ease(t,147.54,148.92))
   });
   card(970,478,size,0,finished);
   type('Todo junto',970,842,35,700,gray,466,'center');
   print(972,516,.479,-3);
   circle(972,516,219,162,ease(t,139,141.13)-ease(t,145,146.1));
   show(start,()=>{
    card(1545,478,size,0,{...finished,proof:ease(t,150.6,151.6)});
    type('Para elegir',1545,842,35,700,white,460,'center');
    underline(1435,860,214,ease(t,151.7,153.3),red,6)
   });
   if(start<1)show(1-start,()=>{
    type('01',1548,460,135,'i',white,415,'center');
    stroke(1412,514,1684,514,line,2);
    type('¿Qué leés primero?',1546,585,41,400,gray,480,'center')
   });
   if(carry>0)show(carry,()=>{
    type('La foto queda',105,768,36,700,gray,510);
    type('para otra pieza.',105,817,36,700,gray,510)
   })
  }
  function grid(t,cover=false){
   const f=ease(t,163,165.62),write=[ease(t,165.81),ease(t,170.92),ease(t,175.3)];
   const row1=ease(t,179.43,180.55),row2=ease(t,183.63,184.85),task=ease(t,188.31,189.81),last=ease(t,192.36,194.29);
   chip(109,218,cover?'LA PRUEBA   /   01':'PRÁCTICA   /   12 MINUTOS');
   show(1-task,()=>type('Una hoja, tres columnas.',1797,228,64,'i',white,991,'right'));
   show(task,()=>type(cover?'Tapá la primera columna.':'Tres filas, una sola frase.',1797,228,64,'i',white,1000,'right'));
   const left=108,w=563,y=292,h=505;
   for(let n=0;n<3;n++){
    const open=n?ease(f,n===1?0:.48,n===1?.59:1):1;
    if(open<.001)continue;
    group(left+n*w,y,1,0,()=>{
     c.transform(open,-.054*Math.sin(open*PI),0,1,0,0);
     box(0,0,w,h,[milk,'#ffecd0',cream][n]);
     if(n){box(0,0,9,h,'#00000009');stroke(0,0,0,h,'#b7987c',2)}
     const title=['Valor','Qué hago','Dónde se ve'][n];
     show(write[n],()=>type(title,36,83,56,700,plum,w-94,'left',-1.9));
     stroke(33,121,w-32,121,plum,3);
     for(let j=0;j<3;j++){
      const Y=201+j*119;stroke(34,Y+34,w-35,Y+34,'#b69e87',1.7);
      const label=[['Claridad','Muestro el resultado','Al abrir la clase'],['Escucha','Pregunto por el asa','Ficha de la taza'],['Oficio','Aliso la unión','Foto del proceso']][j][n];
      const appear=j===0?(n===0?row1:row2):ease(t,188.75+j*.62,189.5+j*.62);
      show(appear,()=>type(label,34,Y,43,j===0?700:400,plum,w-70,'left',-1));
     }
     if(n===2)underline(39,219,353,last,clay,6);
    })
   }
   if(!cover)show(last,()=>type('Pausá acá y probá con tu marca.',958,858,35,700,white,1600,'center'))
  }
  function proof(t){
   const close=ease(t,200.25,202.34),cardIn=ease(t,204.26,205.47);
   const trial=ease(t,215.07,216.14),step=ease(t,219.95,221.43),kit=ease(t,224.52,225.69);
   show(1-cardIn,()=>{
    grid(199,true);
    const left=108,w=563,y=292,h=505;
    clip(left,y-27,w,h+62,()=>group(left-w*(1-close),y,1,0,()=>{
     box(14,0,w-20,h+10,'#37233928');box(0,-7,w-19,h+12,lilac);
     box(185,-25,174,44,'#f8bb72c7');box(185,h-18,174,44,'#f8bb72c7')
    }))
   });
   show(cardIn*(1-trial),()=>{
    chip(106,252,'LA PRUEBA   /   SIN PISTAS');
    type('¿Qué podés',95,434,132,700,white,842,'left',-6);
    type('hacer con',96,568,132,700,white,810,'left',-6);
    type('esta ficha?',97,736,155,'i',white,785);
    card(1404,505,1.035,0,{...finished,action:ease(t,210.75,211.82)});
    circle(1271,663,104,38,ease(t,207.63,208.88),clay,5);
    circle(1534,663,104,38,ease(t,208.95,210.36),clay,5);
   });
   show(trial,()=>{
    chip(108,249,'SI DAS CLASES');
    show(1-step,()=>{
     type('«Sentir más',94,448,131,700,white,840,'left',-6);
     type('confianza».',99,628,156,'i',white,830);
    });
    show(step,()=>{
     type('¿Qué tengo',94,450,130,700,white,811,'left',-6);
     type('que traer?',99,631,159,'i',white,797);
     underline(106,687,531,ease(t,221.74,223.21));
    });
    group(1031,208,1,0,()=>{
     paper(721,597);
     type('Para la clase',49,104,73,700,plum,615,'left',-3);stroke(48,143,670,143,plum,2);
     box(48,176,625,261,lilac);
     group(321,294,1,-11,()=>{
      box(-111,-79,289,202,plum);box(-117,-86,290,202,cream);box(-124,-93,290,202,milk);
      group(0,0,1,-14,()=>{
       path('M-230 -27H99L158 -6L99 15H-230Q-245 7 -230 -27Z',sun,plum,5);
       path('M99 -27L158 -6L99 15Z',milk,plum,4);
       path('M131 -16L158 -6L131 5Z',plum);stroke(-205,-8,96,-8,clay,4);box(-214,-26,17,40,plum)
      })
     });
     show(kit,()=>type('Traé una hoja y un lápiz.',47,533,49,700,plum,631,'left',-1));
    })
   })
  }
  function finish(t){
   chip(107,245,'PARA GUARDAR   /   B1');
   type('Guardá',92,417,137,700,white,540,'left',-6);
   type('las dos',98,559,147,'i',white,522,'left',-2);
   type('versiones.',99,702,146,'i',white,545,'left',-1);
   underline(107,760,444);
   card(975,479,.935,0,{first:true});
   card(1540,479,.935,0,finished);
   type('Antes',975,843,39,700,gray,473,'center');
   type('Después',1540,843,39,700,white,473,'center')
  }
  function frame(time){
   const t=Math.max(0,Math.min(250,time));
   c.save();c.lineCap='round';c.lineJoin='round';
   clip(74,135,1772,745,()=>{
    if(t<27)opening(t);
    else if(t<57)promise(t);
    else if(t<95)correction(t);
    else if(t<133)clarity(t);
    else if(t<163)priority(t);
    else if(t<200)grid(t);
    else if(t<231)proof(t);
    else finish(t);
   });
   c.restore()
  }
  return {frame}
 }
 return {crear}
})();
if(typeof module==='object'&&module.exports)module.exports=EscenasTaza;
