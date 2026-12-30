// Clase A1. Antes de dibujar, definir globalThis.Path2D con el Path2D de skia-canvas.
// El papel y cada gesto conservan sus coordenadas de autor a cualquier resolución.
'use strict';
const GestosPera=(()=>{

const tinta='#1F3B91', papel='#FFF0D7', pi=Math.PI;
// Cada grupo de seis números son los controles y el punto final de un tramo cúbico.
const izquierda=[5,21, -13,17,-12,31,-20,40, -24,45,-34,56,-34,71,
  -34,86,-24,100,-11,100, -7,100,-5,98,-2,98];
const derecha=[-2,98, 2,98,3,99.4,8,99.4, 22,99.4,34,87,34,73,
  34,56,25,53,22,39, 20,29,15,18,5,21];
const perfil=izquierda.concat(derecha.slice(2));
const cabo=[23,1, 13,5,8,14,5,22];
const tallo=[3,23,5,12,12,3,21,0, 22,0,24,4,23,5, 16,7,9,15,7,23, 6,24,4,24,3,23];
const unir=(a,b)=>a.concat(b.slice(2));
function azar(s){
  return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
}
function curva(datos,paso=1.1){
  let x=datos[0],y=datos[1];
  const puntos=[[x,y]];
  for(let i=2;i<datos.length;i+=6){
    const [a,b,c,d,e,f]=datos.slice(i,i+6);
    const n=Math.max(3,Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(c-a,d-b)+Math.hypot(e-c,f-d))/paso));
    for(let j=1;j<=n;j++){
      const t=j/n,u=1-t;
      puntos.push([u*u*u*x+3*u*u*t*a+3*u*t*t*c+t*t*t*e, u*u*u*y+3*u*u*t*b+3*u*t*t*d+t*t*t*f]);
    }
    x=e;y=f;
  }
  return puntos;
}
const cuerpo=curva(perfil),palo=curva(tallo);
function dentro(x,y,poligono=cuerpo){
  let interior=false;
  for(let i=0,j=poligono.length-1;i<poligono.length;j=i++){
    const [a,b]=poligono[i],[c,d]=poligono[j];
    if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a)interior=!interior;
  }
  return interior;
}


const limitar=t=>Math.max(0,Math.min(1,t));
const tramo=(t,inicio,fin)=>limitar((t-inicio)/(fin-inicio));
const nuevo=()=>new Path2D();
function poligono(puntos){
  const p=nuevo();p.moveTo(...puntos[0]);
  for(let i=1;i<puntos.length;i++)p.lineTo(...puntos[i]);
  p.closePath();return p;
}
function pintar(c,p,color=tinta,opacidad=1){
  c.fillStyle=color;c.globalAlpha=opacidad;c.fill(p);c.globalAlpha=1;
}
function caja(c,x,y,w,h){
  const p=nuevo();p.rect(x,y,w,h);c.clip(p);
}

function grano(rand,cantidad,x=-36,y=0,w=72,h=100){
  const p=nuevo();
  for(let j=0;j<cantidad;j++){
    const a=x+w*rand(),b=y+h*rand(),d=.08+.32*rand()**2;
    p.moveTo(a,b);p.lineTo(a+d*1.2,b-d*.55);p.lineTo(a+d*2.8,b+.04);
    p.lineTo(a+d,b+d*.58);p.closePath();
  }
  return p;
}
const interpolar=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

// Bordes de un plumín que cambia de presión. Se calculan una sola vez para
// que el papel ya marcado permanezca inmóvil incluso al saltar entre fotogramas.
function plumín(linea,grosor,ruido,rapidoFuera=false){
  const a=[],b=[],acum=[0];
  const paso=ruido()*pi*2;
  for(let j=0;j<linea.length;j++){
    const [x,y]=linea[j],[x0,y0]=linea[Math.max(0,j-1)],[x1,y1]=linea[Math.min(linea.length-1,j+1)];
    const long=Math.hypot(x1-x0,y1-y0)||1;
    const dx=(y1-y0)/long,dy=(x0-x1)/long;
    const t=j/(linea.length-1);
    const ancho=typeof grosor==='function'?grosor(t):grosor;
    const mitad=ancho*(.5+.06*Math.sin(j*.16+paso)+.06*(ruido()-.5));
    const desvio=ancho*(.065*Math.sin(j*.27+paso)+.052*(ruido()-.5));
    a.push([x+dx*(desvio+mitad),y+dy*(desvio+mitad)]);
    b.push([x+dx*(desvio-mitad),y+dy*(desvio-mitad)]);
    if(j){
      // En la sexta el brazo vuelve al cuadro por la derecha.
      const fuera=rapidoFuera&&(y>63||x< -25);
      acum.push(acum[j-1]+Math.hypot(x-x0,y-y0)*(fuera ? .065 : 1));
    }
  }
  const completa=poligono(a.concat(b.slice().reverse()));
  return function(c,t,tono=tinta,alpha=1){
    if(t<=0)return;
    if(t>=1){pintar(c,completa,tono,alpha);return}
    const d=t*acum.at(-1);
    let j=1;
    while(j<acum.length-1&&acum[j]<d)j++;
    const u=(d-acum[j-1])/(acum[j]-acum[j-1]||1);
    const punta=[interpolar(a[j-1],a[j],u),interpolar(b[j-1],b[j],u)];
    pintar(c,poligono(a.slice(0,j).concat(punta,b.slice(0,j).reverse())),tono,alpha);
  };
}

// Pasadas de marcador ancho, inclinadas y alternadas, sobre las reservas de papel.
// El extremo redondeado y los pequeños desniveles indican el cambio de dirección.
function relleno(c,t,x,y,w,h,pasadas){
  if(t>=1)return;
  const p=nuevo(),k=t*pasadas,dy=h/pasadas;
  for(let j=0;j<k;j++){
    const lado=j%2?-1:1;
    const a=lado>0?x:x+w;
    const b=a+lado*(w*limitar(k-j));
    const f=u=>y+(j+.5)*dy-(u-x-w*.5)*.061;
    const r=dy*.68*lado;
    p.moveTo(a,f(a)-r);
    p.quadraticCurveTo((a+b)/2,f((a+b)/2)-r+.7,b,f(b)-r);
    p.quadraticCurveTo(b+r,f(b),b,f(b)+r);
    p.lineTo(a,f(a)+r);
    p.closePath();
  }
  c.clip(p);
}

function punto(lista,x,y,d,rand){
  const h=d*(.81+.35*rand()),l=d*(.88+.23*rand()),u=d*(rand()-.5)*.38;
  lista.push({x,y,h,l,u});
}
function estampar(p,{x,y,h,l,u},f){
  h*=f;l*=f;u*=f;
  p.moveTo(x-l,y);
  p.bezierCurveTo(x-l,y-h*.67,x-.54*l+u,y-h,x+u,y-h);
  p.bezierCurveTo(x+.81*l+u,y-h,x+l,y-.58*h,x+l,y);
  p.bezierCurveTo(x+l,y+.74*h,x+.62*l-u,y+h,x-u,y+h);
  p.bezierCurveTo(x-.72*l-u,y+h,x-l,y+.76*h,x-l,y);
  p.closePath();
}
function manzana(p,r){
  const fruta=curva([0,32, -17,19,-40,26,-40,50, -40,69,-24,94,-13,94,
    -8,94,-4,90,0,90, 6,90,8,94,15,94, 26,94,39,68,39,50,
    39,28,21,19,0,32]);
  for(let y=27;y<94;y+=5-.019*y){
    for(let x=-40-r()*2;x<40;x+=5.6-.021*y){
      const a=x+(r()-.5)*2.8,b=y+(r()-.5)*2.7;
      if(dentro(a,b,fruta)&&r()<.32+.008*b-.006*a)punto(p,a,b,.65+r()*.82+b*.007,r);
    }
  }
  for(let j=0;j<fruta.length;j+=4+Math.floor(3*r())){
    const [x,y]=fruta[j];
    if(x<8||y>33)punto(p,x,y,.95+1.05*r(),r);
  }
  for(let j=0;j<7;j++){
    const t=j/6;
    punto(p,1-11*t+2*Math.sin(pi*t),32-21*t,1.35+.62*r(),r);
  }
  // Una hoja dibujada con dos hileras. La mitad de arriba queda más abierta.
  for(let j=0;j<9;j++){
    const t=j/8;
    punto(p,2+24*t,20-15*t-5*Math.sin(t*pi),1.35+.5*r(),r);
    if(j>0&&j<8)punto(p,2+24*t,20-15*t+4*Math.sin(t*pi),1.45+.5*r(),r);
  }
}

function punteado(p,r){
  for(let y=22;y<100;y+=4.9-.023*y){
    for(let x=-35-r()*2;x<35;x+=5.5-.027*y){
      const a=x+(r()-.5)*2.55,b=y+(r()-.5)*2.5;
      if(dentro(a,b)&&r()<.36+.008*b-.009*a)punto(p,a,b,.66+r()*.78+b*.006,r);
    }
  }
  for(let j=0;j<cuerpo.length;j+=4+Math.floor(3*r())){
    const [x,y]=cuerpo[j];
    if(x<9||y>30)punto(p,x,y,.9+1.1*r(),r);
  }
  for(let j=0;j<7;j++){
    const t=j/6;
    punto(p,21-16*t-3*Math.sin(t*pi),1+20*t,1.35+.75*r(),r);
  }
}

function puntosEnOrden(n,r){
  const p=[];
  if(n===7)punteado(p,r);else manzana(p,r);
  // El marcador sube por franjas desde la base. Conservar el orden de las
  // curvas al rellenar para mantener la misma trama que en la lámina estática.
  const fila=marca=>Math.floor((104-marca.y)/5);
  p.slice().sort((a,b)=>fila(a)-fila(b)||(a.x-b.x)*(fila(a)%2?-1:1))
    .forEach((marca,i)=>marca.indice=i);
  const contorno=nuevo();
  for(const marca of p)estampar(contorno,marca,1);
  return (c,t)=>{
    if(t>=1){pintar(c,contorno);return}
    const hasta=t*p.length,path=nuevo();
    for(const marca of p){
      if(marca.indice<hasta)estampar(path,marca,Math.sqrt(limitar(hasta-marca.indice)));
    }
    pintar(c,path);
  };
}

function lineasCortas(r){
  const tallito=plumín(curva([23,1,13,5,8,14,4,25]),4,r);
  const marcas=[];
  for(let y=23;y<103;y+=4.35){
    const ancho=37;
    const borde=x=>y-(4+.16*y)*(x/ancho)**2+1.4*Math.sin(x/13);
    for(let x=-ancho-4*r();x<ancho;){
      const largo=4.7+6*r(),g=1.35+1.85*r();
      const h=borde(x),m=borde(x+largo*.5),u=borde(x+largo);
      if(dentro(x+largo*.5,m)){
        marcas.push([[x,h],[x+largo*.45,m+g*1.1],[x+largo,u],[x+largo*.38,m-g*.74],[x,h-g*.55]]);
      }
      x+=largo+1.7+1.7*r();
    }
  }
  return (c,t)=>{
    tallito(c,tramo(t,0,.12));
    const lim=tramo(t,.14,1)*marcas.length;
    if(!lim)return;
    const p=nuevo();
    for(let i=0;i<lim;i++){
      const [a,b,d,e,f]=marcas[i];
      p.moveTo(...a);
      if(i+1<=lim){
        p.quadraticCurveTo(...b,...d);
        p.quadraticCurveTo(...e,...f);
      }else{
        const u=lim-i;
        const ab=interpolar(a,b,u),bd=interpolar(b,d,u),fe=interpolar(f,e,u),ed=interpolar(e,d,u);
        p.quadraticCurveTo(...ab,...interpolar(ab,bd,u));
        p.lineTo(...interpolar(fe,ed,u));p.quadraticCurveTo(...fe,...f);
      }
      p.closePath();
    }
    pintar(c,p);
  };
}
function indicios(r){
  const tallito=plumín(curva(cabo),t=>5.8-2.4*t,r);
  const p=[];punto(p,-6,91,2.6,r);
  const sombras=[];
  for(let i=0;i<10;i++){
    const a=31*Math.sin((i+1)*pi/11),y=96+i*1.08;
    const linea=curva([4-a+r()*4,y+2,-7,y,7,y+1,a+9*r(),y-2]);
    const ancho=1.2+r()*.56,alpha=.74+r()*.25;
    sombras.push({gesto:plumín(linea,ancho,r),alpha});
  }
  return (c,t)=>{
    tallito(c,tramo(t,0,.22));
    const tiempo=tramo(t,.27,.63)*10;
    for(let i=0;i<tiempo;i++)sombras[i].gesto(c,limitar(tiempo-i),tinta,sombras[i].alpha);
    if(t>.88){
      const marca=nuevo();
      estampar(marca,p[0],Math.sqrt(tramo(t,.88,.94)));pintar(c,marca);
    }
  };
}
function mancha(r){
  const silueta=poligono(cuerpo.map(([x,y])=>[x+(r()-.5)*.29,y+(r()-.5)*.25]));
  const marcas=grano(r,1900),fibra=grano(r,90);
  const reserva=plumín(curva([18,17,7,26,5,29,3,39]),t=>6.3-3*t,r);
  return (c,t)=>{
    relleno(c,t,-40,14,80,94,13);
    c.save();
    pintar(c,silueta);c.clip(silueta);
    pintar(c,marcas,papel,.31);pintar(c,fibra,papel,.31*2.7);
    c.restore();
    reserva(c,1,papel);
  };
}
function fondo(r){
  const bloque=poligono([[4,7],[19,6],[41,7],[71,5],[93,6],[94,40],[96,87],[93,94],[40,93],[7,95],[5,53]]);
  const marcas=grano(r,3200,1,0,98,100);
  const vetas=[];
  for(let y=4;y<97;y+=2.2){
    const x=100*r();
    vetas.push(plumín([[x-12,y-3],[x,y],[x+24,y+5]],.22+r()*.4,r));
  }
  const recorte=poligono(cuerpo),cabito=poligono(palo);
  const flecha=plumín(curva([95,9,92,17,81,16,77,27]),1.65,r);
  const punta=plumín([[76,19],[76.6,28],[84.5,24]],1.8,r);
  return (c,t)=>{
    c.save();
    relleno(c,tramo(t,0,.76),-3,1,106,99,16);
    pintar(c,bloque);c.clip(bloque);
    pintar(c,marcas,papel,.22);
    for(const veta of vetas)veta(c,1,papel,.15);
    c.restore();
    c.clip(bloque);
    // La reserva sigue dos pasadas por delante para que el antialias de la
    // brocha no deje una línea de tinta fugaz dentro del hueco.
    c.save();
    relleno(c,tramo(t+.10,0,.76),-3,1,106,99,16);
    c.translate(48,10);c.scale(.805,.805);
    pintar(c,recorte,papel);pintar(c,cabito,papel);
    c.restore();
    flecha(c,tramo(t,.84,.94),papel);
    punta(c,tramo(t,.94,1),papel);
  };
}
function preparar(n){
  const r=azar(1423+131*n);
  const hoja=curva(unir(cabo,perfil));
  switch(n){
    case 0:return plumín(hoja,t=>t<.085?5.1:3.7+1.35*Math.sin(8*t),r);
    case 1:return plumín(hoja.slice(0,-23),t=>t<.09?4.2:2.7+1.6*Math.cos(10*t),r);
    case 2:return indicios(r);
    case 3:return mancha(r);
    case 4:return plumín([[23,0],[5,21],[-12,26],...curva([-33,68,-37,117,68,103,5,21])],4.9,r);
    case 5:return plumín(hoja,t=>t<.09?5.2:3.9+1.25*Math.sin(9*t),r,true);
    case 6:return fondo(r);
    case 7:case 10:return puntosEnOrden(n,r);
    case 8:return lineasCortas(r);
    case 9:return plumín(curva(unir([36,-30,6,-31,10,12,5,21],perfil)),t=>t<.195?5.6-9*t:3.9+1.2*Math.sin(8*t),r);
  }
}
const posiciones=[
  [49,8,.84,0],[54,8,.84,.083],[49,8,.84,0],[49,-6,.98,0],[49,10,.87,0],
  [31,7,1.56,-.07],[0,0,1,0],[50,8,.84,0],[48,8,.84,-.025],[49,26,.68,0],[50,2,.98,0]
];
const gestos=[];
let textura;
function dibujar(ctx,n,lado,t){
  if(!Number.isInteger(n)||n<0||n>=posiciones.length||!Number.isFinite(lado)||lado<=0||!Number.isFinite(t))
    throw new RangeError('Revisá la pieza, el tamaño y el tiempo del dibujo');
  ctx.save();
  try{
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.shadowColor='transparent';ctx.shadowBlur=0;
    if('filter' in ctx)ctx.filter='none';
    caja(ctx,0,0,lado,lado);
    ctx.scale(lado/100,lado/100);ctx.fillStyle=papel;ctx.fillRect(0,0,100,100);
    textura??=grano(azar(7996),820,0,0,100,100);
    pintar(ctx,textura,tinta,.095);
    if(t<=0)return;
    const [x,y,s,angulo]=posiciones[n];
    ctx.translate(x,y);ctx.rotate(angulo);ctx.scale(s,s);
    gestos[n]??=preparar(n);
    gestos[n](ctx,limitar(t));
  }finally{ctx.restore()}
}
return {dibujar};
})();
if(typeof module==='object'&&module.exports){
  const {dibujar}=GestosPera;
  module.exports={dibujar};
}
