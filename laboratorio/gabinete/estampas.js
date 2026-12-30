// Dibujos en una caja de 1000 unidades. Cada curva describe también la presión del trazo.
const tintas=[['#1235A5','#BE0025'],['#24205C','#C09951'],['#125A52','#D34232']];
const tau=2*Math.PI;
function azar(inicial){
  let n=inicial;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
function curva(inicio,...segmentos){
  const puntos=[inicio];
  let [x,y,w]=inicio;
  for(const [x1,y1,x2,y2,X,Y,W] of segmentos){
    const pasos=Math.max(6,Math.ceil((Math.hypot(x1-x,y1-y)+Math.hypot(x2-x1,y2-y1)+Math.hypot(X-x2,Y-y2))/6));
    for(let i=1;i<=pasos;i++){
      const t=i/pasos,s=1-t,a=s*s*s,b=3*s*s*t,c=3*s*t*t,d=t*t*t;
      puntos.push([a*x+b*x1+c*x2+d*X,a*y+b*y1+c*y2+d*Y,w*s+W*t]);
    }
    x=X;y=Y;w=W;
  }
  return puntos;
}
function poligono(p,puntos){
  p.moveTo(...puntos[0].slice(0,2));
  for(let i=1;i<puntos.length;i++)p.lineTo(puntos[i][0],puntos[i][1]);
  p.closePath();
}
function gota(p,x,y,r,ang=0,f=1){
  p.moveTo(x+Math.cos(ang)*r,y+Math.sin(ang)*r);
  p.ellipse(x,y,r,r*f,ang,0,tau);
  p.closePath();
}
// Dos orillas desiguales para la huella de una pluma plana.
function pluma(p,pts,r,grosor=1,eco=0){
  const a=[],b=[];
  for(let i=0;i<pts.length;i++){
    const [x,y,w]=pts[i],prev=pts[Math.max(0,i-1)],sig=pts[Math.min(i+1,pts.length-1)];
    const dx=sig[0]-prev[0],dy=sig[1]-prev[1],d=Math.hypot(dx,dy)||1;
    const nx=dy/d,ny=-dx/d;
    const offset=eco*(.65+Math.sin(i/22))+(r()-.5)*1.9;
    const h=w*grosor*(.455+.08*r());
    a.push([x+nx*(offset+h),y+ny*(offset+h)]);
    b.push([x+nx*(offset-h),y+ny*(offset-h)]);
  }
  poligono(p,a.concat(b.reverse()));
}
const pera=curva([615,364,10],[620,436,686,483,724,577,15],[773,702,717,811,629,844,26],
  [532,885,504,835,472,844,29],[423,856,404,867,351,843,30],
  [260,801,224,700,250,606,17],[267,527,332,461,380,397,12],
  [431,334,421,238,554,280,21]);
const cabo=curva([554,280,22],[577,222,621,166,683,140,32]);
const punta=curva([554,280,13],[593,291,609,320,615,364,10]);
const tallo=curva([552,291,24],[568,218,602,160,657,144,31]);
const hoja=curva([560,220,10],[505,124,385,145,313,170,15],[388,213,428,283,560,220,19]);
const nervio=curva([345,174,1],[411,166,498,205,551,218,10]);
const eje=curva([431,869,17],[412,733,453,527,508,378,13]);
const derecha=curva([445,732,12],[485,593,592,578,703,594,20],[612,642,589,712,445,732,14]);
const izquierda=curva([426,673,18],[359,630,285,520,284,443,12],[392,465,432,586,426,673,18]);
const ala=curva([538,366,17],[428,290,238,237,145,161,23],[173,333,213,454,353,538,18],
  [414,579,455,586,487,593,12],[530,553,609,466,538,366,17]);
const ave=curva([242,814,12],[287,791,335,739,400,706,15],
  [573,773,779,693,787,476,24],[791,290,589,269,526,420,17],
  [458,556,386,662,143,639,16],[169,685,216,708,263,710,16],[248,750,241,777,242,814,12]);
const pico=curva([778,377,12],[810,391,846,400,866,403,13],[840,423,824,442,798,460,16],
  [795,430,790,403,778,377,12]);
const pecho=curva([440,699,2],[573,726,744,605,745,479,31],[728,558,603,697,440,699,1]);
const cola=curva([190,666,2],[267,684,344,683,426,632,9]);
const ojo=[690,397];
function petalos(){
  const p=[],rayas=[];
  const hacia=(a,l,w)=>[516+Math.cos(a)*l,360+Math.sin(a)*l*.97,w];
  const largos=[215,228,216,225,212,210,225,209,219];
  for(let i=0;i<9;i++){
    const a=-1.51+i*tau/9,l=largos[i],b=a+tau/18;
    const [x,y,w]=hacia(b,78,12);
    const petalo=curva(hacia(a-tau/18,78,12),
      [...hacia(a-.30,l*.73),...hacia(a-.51,l),...hacia(a-.04,l,21)].filter(v=>v!==undefined),
      [...hacia(a+.30,l),...hacia(a+.23,l*.74),x,y,w].filter(v=>v!==undefined));
    p.push(...(i?petalo.slice(1):petalo));
    rayas.push(curva(hacia(a,46,12),[...hacia(a+.12,78),...hacia(a+.03,l*.62),...hacia(a-.08,l*.89,1)].filter(v=>v!==undefined)));
  }
  return [p,rayas];
}
const [corola,venas]=petalos();
const plumas=[0,1,2,3].map(i=>curva([191+29*i,246+65*i,1],[251+29*i,303+66*i,361+17*i,364+45*i,444+10*i,365+45*i,13]));
const peraEntera=pera.concat(punta.slice(1));
function pieza(borde,acento=false,rayas=[],extras={}){
  return {borde,acento,rayas,...extras};
}
function despiece(e,t,l){
  const tres=l===1;
  if(e===0){
    const a=pieza(peraEntera,false,[],{fruta:true});
    if(!tres){
      return [a,pieza(cabo,true,[],{rama:true})];
    }
    return [a,pieza(tallo,false,[],{rama:true}),pieza(hoja,true,[nervio])];
  }
  if(e===1){
    const cuerpo=[pieza(eje,false,[],{rama:true}),
      pieza(derecha,false,[curva([447,725,11],[503,666,585,621,678,600,1])])];
    if(!tres)cuerpo.push(pieza(izquierda,false,[curva([424,662,12],[400,581,351,510,296,456,1])]));
    return [...cuerpo,pieza(corola,l!==2,venas,{flor:true})];
  }
  return [pieza(ala,tres,plumas,{ala:true}),pieza(ave,false,[pecho,cola],{pajaro:true}),pieza(pico,true,[],{pico:true})];
}

function caja(p){
  let x=1000,y=1000,m=0,n=0;
  for(const [u,v] of p){x=Math.min(x,u);y=Math.min(y,v);m=Math.max(m,u);n=Math.max(n,v);}
  return {x,y,m,n};
}
function cortes(borde,y){
  const xs=[];
  let [x0,y0]=borde.at(-1);
  for(const [x1,y1] of borde){
    if((y0<=y&&y1>y)||(y1<=y&&y0>y))xs.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    x0=x1;y0=y1;
  }
  return xs.sort((a,b)=>a-b);
}
function dentro(xs,x){
  for(let i=0;i+1<xs.length;i+=2)if(x>xs[i]&&x<xs[i+1])return true;
  return false;
}
function pincel(c,pts,r,ancho=1,eco=0){
  const tinta=new Path2D();
  pluma(tinta,pts,r,ancho,eco);c.fill(tinta);
}
function gotero(c,pts,r,paso=20,radio=10){
  const tinta=new Path2D();
  let pendiente=0;
  for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],dx=pts[i][0]-x,dy=pts[i][1]-y,d=Math.hypot(dx,dy);
    while(pendiente<d){
      const t=pendiente/d;
      gota(tinta,x+t*dx+(r()-.5)*3,y+t*dy+(r()-.5)*3,radio*(.65+r()*.55),r()*3,.96);
      pendiente+=paso*(.85+.28*r());
    }
    pendiente-=d;
  }
  c.fill(tinta);
}
// La transparencia de las incisiones deja ver el soporte, incluso si el papel no es blanco.
function recortar(c,p,r,v,t){
  const mascara=new Path2D();
  poligono(mascara,p.borde);
  c.clip(mascara);
  for(const raya of p.rayas)pluma(mascara,raya,r,t===2?1.55:1.2);
  if(p.ala)pluma(mascara,p.borde.slice(-30),r,.8);
  if(p.pajaro){
    gota(mascara,...ojo,35);
    if(t===0&&!v){
      const rizo=curva([450,656,1],[529,666,635,549,607,467,10],[669,581,540,701,450,656,1]);
      poligono(mascara,rizo);
    }
  }
  if(p.flor){
    gota(mascara,516,360,34);
    if(t===0&&!v)for(let i=0;i<9;i++)gota(mascara,516+Math.cos(i*tau/9)*53,360+Math.sin(i*tau/9)*53,5);
  }
  if(p.fruta&&t===0&&v===0){
    for(let k=0;k<9;k++){
      const y=417+k*30,x=429-102*Math.sin((k/11)*Math.PI);
      for(let j=0;j<4;j++){
        if(r()<.15*j)continue;
        gota(mascara,x+j*27+r()*9,y+j*5+r()*9,9+r()*13,-1.11,.18+r()*.15);
      }
    }
  }
  c.clip(mascara,'evenodd');
}
function collage(c,p,r,v,color,otro,bicolor){
  const {x,y,m,n}=caja(p.borde);
  if(!v||p.pico){
    c.fillRect(x-1,y-1,m-x+2,n-y+2);
    if(bicolor&&p.fruta){
      c.fillStyle=otro;
      const borde=new Path2D();
      poligono(borde,[[628,270],[577,437],[600,497],[559,558],[572,669],[508,792],[486,890],[836,890],[834,267]]);
      c.fill(borde);
    }
    return;
  }
  if(v===1){
    const ancho=p.fruta?67:p.flor?57:p.pajaro||p.ala?46:34;
    c.translate((x+m)*.5,(y+n)*.5);c.rotate(p.ala?-.97:p.flor?.28:-.44);
    const tiras=[new Path2D(),new Path2D()];
    for(let i=-11;i<12;i++){
      const k=i*ancho,variacion=10*(r()-.5);
      poligono(tiras[bicolor&&i%3===0?1:0],[[k+3,-525],[k+ancho-8,-525],
        [k+ancho-9+variacion,-68],[k+ancho-5,220],[k+ancho-5,525],
        [k+2,525],[k+1,150],[k+2+variacion,-68]]);
    }
    c.fill(tiras[0]);c.fillStyle=otro;c.fill(tiras[1]);
  }else{
    const paso=p.fruta?127:p.flor?92:p.pajaro||p.ala?102:66;
    const filas=[];
    for(let j=0;j<=(n-y)/paso+3;j++){
      filas.push(Array.from({length:Math.ceil((m-x)/paso)+4},(_,i)=>[
        x+paso*(i-1+r()*.47),y+paso*(j-1+r()*.45)]));
    }
    const trozos=[new Path2D(),new Path2D()];
    for(let j=1;j<filas.length;j++)for(let i=1;i<filas[j].length;i++){
      const [a,b,d,e]=[filas[j-1][i-1],filas[j-1][i],filas[j][i],filas[j][i-1]];
      const piezas=r()<.45?[[a,b,d],[a,d,e]]:[[a,b,d,e]];
      for(const z of piezas){
        const mx=z.reduce((s,k)=>s+k[0],0)/z.length,my=z.reduce((s,k)=>s+k[1],0)/z.length;
        poligono(trozos[bicolor&&r()<.29?1:0],z.map(([u,v])=>[u+.085*(mx-u),v+.085*(my-v)]));
      }
    }
    c.fill(trozos[0]);c.fillStyle=otro;c.fill(trozos[1]);
  }
}
function lineas(c,p,r,v,color,otro,bicolor){
  if(v===1){
    recortar(c,p,r,v,1);
    const trazos=[new Path2D(),new Path2D()];
    const salto=p.pico?20:p.fruta?49:p.flor?36:34;
    const {x,y,m,n}=caja(p.borde);
    for(let h=y+x-160,j=0;h<n+m+180;h+=salto,j++){
      const linea=[];
      for(let xx=x-8;xx<=m+14;xx+=6){
        const onda=(xx-445)/86-(h-940)/204;
        linea.push([xx,h-xx+47*Math.sin(onda),14+3*Math.sin(onda*.8)]);
      }
      pluma(trazos[bicolor&&j%5===1?1:0],linea,r,.82+r()*.48);
    }
    c.fill(trazos[0]);c.fillStyle=otro;c.fill(trazos[1]);return;
  }
  const pts=p.fruta?pera:p.borde;
  if(v===0){
    pincel(c,pts,r,p.pico?.82:1);
    if(p.pajaro||p.ala||p.flor){
      for(const [i,raya] of p.rayas.entries()){
        if(p.flor&&i%2)continue;
        c.fillStyle=bicolor?otro:color;
        pincel(c,raya,r,.74);
      }
    }
    if(p.fruta){
      const extremo=new Path2D();
      gota(extremo,...pts[0].slice(0,2),4.7);c.fill(extremo);
    }
  }else{
    const entero=pts.length;
    pincel(c,pts.slice(0,Math.ceil(entero*.80)),r,1.52);
    pincel(c,pts.slice(Math.floor(entero*.74)),r,.65,7);
    c.fillStyle=bicolor?otro:color;
    pincel(c,pts.slice(Math.ceil(entero*.12),Math.floor(entero*.74)),r,.26,-15);
    if(!p.pico)pincel(c,pts.slice(Math.ceil(entero*.52),Math.floor(entero*.9)),r,.23,13);
    for(const raya of p.rayas)pincel(c,raya,r,1.1);
    if(p.fruta){
      for(let i=0;i<4;i++){
        const k=297+i*29;
        pincel(c,curva([k,665+i*24,2],[k+4,600+i*22,k+102,478+i*29,k+115,409+i*40,10]),r,.95);
      }
    }
  }
}
function puntos(c,p,r,v,color,otro,bicolor){
  const {x,y,m,n}=caja(p.borde),marcas=[new Path2D(),new Path2D()];
  const giro=p.fruta?.6:p.flor?.3:-.24;
  if(!p.fruta||v!==0)recortar(c,p,r,v,2);
  const s=p.pico?12:p.flor?16:p.fruta?21:17;
  const alto=v===1?s*2.25:s*.93;
  let j=0;
  for(let yy=y+s*.29;yy<n;yy+=alto,j++){
    const franjas=cortes(p.borde,yy);
    for(let xx=x+(j%2?s*.46:0);xx<m;xx+=v===1?2.63*s:s){
      const u=xx+s*(r()-.5)*(v===2?.09:.77);
      const w=yy+s*(r()-.5)*(v===2?.09:.88);
      if(!dentro(franjas,u))continue;
      const a=(u-x)/(m-x),b=(w-y)/(n-y);
      const sombra=Math.min(1,Math.max(.03,b*.76+(1-a)*.38-.04));
      const tinta=marcas[bicolor&&(v===1?(Math.floor((u+w)/125)%4===1):a-b>.21)?1:0];
      if(v===0){
        if(r()>sombra*.66+.56)continue;
        if(p.fruta&&Math.hypot((u-550)/61,(w-442)/94)<1&&r()<.73)continue;
        if(p.fruta&&Math.hypot((u-628)/45,(w-611)/58)<1&&r()<.75)continue;
        const radio=s*(.22+sombra*.36)*(.68+r()*.66)*(p.fruta?1:1.18);
        gota(tinta,u,w,radio,r()*3,.84+r()*.25);
      }else if(v===1){
        const veces=3+Math.floor(sombra*5);
        const ang=r()*tau;
        gota(tinta,u,w,s*.62,giro,.93);
        for(let i=0;i<veces;i++){
          const h=i*tau/veces+ang;
          gota(tinta,u+s*1.05*Math.cos(h),w+s*1.05*Math.sin(h),s*(.26+r()*.21),h,.91);
        }
      }else{
        const radio=s*(.10+.57*(.28+.72*sombra)**1.8);
        gota(tinta,u,w,radio,giro,.96);
      }
    }
  }
  c.fill(marcas[0]);c.fillStyle=otro;c.fill(marcas[1]);
  if(p.fruta&&v===0){
    c.fillStyle=color;
    gotero(c,pera,r,22,8);
  }
}
function centro(c,p,t,v,r,color,otro){
  if(!p.pajaro&&!p.flor)return;
  c.fillStyle=color;
  const sello=new Path2D();
  if(p.pajaro){
    gota(sello,...ojo,15,-.3,.98);
    if(t===1&&v!==1){
      const aro=new Path2D();
      gota(aro,...ojo,31);gota(aro,...ojo,24);
      c.fill(aro,'evenodd');
    }
  }else{
    for(let i=0;i<7;i++)gota(sello,516+Math.cos(i*tau/7)*21,360+Math.sin(i*tau/7)*21,6+r()*2);
    gota(sello,516,360,9);
  }
  c.fill(sello);
}
export function estampa(ctx,lado,elemento,tecnica,limite,variante=0,paleta=0){
  const [base,contraste]=tintas[paleta],acento=limite===2?base:contraste;
  const piezas=despiece(elemento,tecnica,limite);
  const r=azar(43849+variante*777+elemento*73+tecnica*39);
  ctx.save();
  try{
    const gruesa=(elemento===0&&tecnica===1&&variante===2)||(elemento===1&&tecnica===2&&variante===0);
    const ajuste=gruesa ? .981 : 1;
    ctx.translate(lado*(1-ajuste)/2,lado*(1-ajuste)/2);
    ctx.scale(lado*ajuste/1000,lado*ajuste/1000);
    for(const p of piezas){
      const color=p.acento?acento:base,otro=p.acento?base:acento;
      ctx.save();
      try{
        ctx.fillStyle=color;
        if(p.rama){
          if(tecnica===2)gotero(ctx,p.borde,r,24,12);
          else pincel(ctx,p.borde,r,tecnica===0?1.32:variante===2?1.35:1);
        }else if(tecnica===0){
          recortar(ctx,p,r,variante,0);
          collage(ctx,p,r,variante,color,otro,limite===0);
        }else if(tecnica===1)lineas(ctx,p,r,variante,color,otro,limite===0);
        else puntos(ctx,p,r,variante,color,otro,limite===0);
      }finally{ctx.restore();}
      centro(ctx,p,tecnica,variante,r,p.pajaro?base:acento,base);
    }
  }finally{ctx.restore();}
}
