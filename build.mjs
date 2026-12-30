import { readFileSync, writeFileSync, readdirSync, mkdirSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { dirname } from 'node:path';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));

// Solo versiones públicas revisadas. Al renovar un PDF, comprobar su contenido,
// sus enlaces y metadatos antes de actualizar la huella correspondiente.
const reviewed = {
  'laboratorio/gabinete/grano.jpg': '2fe6e71baf921e5161e27cdca5d63a5f707f61a1d90f3d3fd6c802dd6a271ec1',
  'laboratorio/soportes/Una-idea-tres-soportes.pdf': 'ffdc23b0e6638baba9e19e778a7fc834cd2459376a6fbd821f97f85aeb92b42b',
  'laboratorio/clases/Diez-intentos.pdf': '3171d5890d86c80ae7ad3b26a1bf1c91bb75d05a4019fc0e7c886128b072c75f',
  'laboratorio/clases/Tres-valores.pdf': '12460c4aa29938ea3f1c5eeba1c8b0aa4155d875209ae510b2a55cc73528b58a',
  'laboratorio/clases/Tres-paginas.pdf': '29256f9306c97ff7424fc2d14e3d4cdf1e28ef625994b9fe9f42b452b0d11331',
  'marca.svg': '5f07d8a58cc8e27ec17fe82f82421ee228d0fd6e0530d03c5c28a9fef5332fc6',
  'carolina.jpg': '876a55f4d83010136c91a3eb6a9942cd67790e956240009c109850354dbccafe',
  'Carolina-Klein-CV.pdf': '726d69f26b1e446713b4f489bc2e344c912607e136c1790954c0d577150fbac0',
  'Carolina-Klein-Portfolio.pdf': '16f3cae702f9acbabd55340790da5086668f1a844f2f433aad734bec208940e7'
};
const photos = 'aves bolsa estrellas gro interior open papel pendulo rhizoma riva rostros tekne tela'.split(' ').map(n => n+'.jpg');
const files = new Map();
// Solo las muestras abiertas. Nunca se copia una carpeta completa por descubrimiento.
const samples = [
  'index.html','lectura.css','muestras.css','vuelo.js',
  'brote/index.html','brote/piezas.js','brote/brote.css','brote/brote.js',
  'soportes/index.html','soportes/soportes.js',
  'cartas/index.html','taller/index.html','pasaporte/index.html','gabinete/index.html',
  ...('pera/index.html libro/index.html marca/index.html clase.js escenas-lila.js escenas-taza.js escenas.js gestos.js libro.js marca.js pantalla.js reproductor.css reproductor.js').split(' ').map(s=>'clases/'+s),
  ...('armario.css armario.js arte.js caja.css caja.js cartas.js comun.js dibujo.css dibujo.js estampas.js extras.js galeria.js inicio-taller.js inicio.js maquina.css maquina.js marca.js memoria.js miniaturas.css miniaturas.js papel.css pasaporte.js sobre.css sobre.js taller.css taller.js').split(' ').map(s=>'gabinete/'+s)
].map(s=>'laboratorio/'+s);
for (const name of ['index.html','404.html','flor.svg','estilo.css','portada.css','fuentes.css','efectos.js','portfolio.js','LICENCIAS-FUENTES.txt','_headers',...samples,...photos,...Object.keys(reviewed)]) {
  for (let dir=dirname(name);dir!=='.';dir=dirname(dir)) assert(lstatSync(dir).isDirectory(),dir);
  assert(lstatSync(name).isFile(), name);
  const data = readFileSync(name);
  if (reviewed[name]) {
    assert.equal(createHash('sha256').update(data).digest('hex'), reviewed[name], 'Archivo pendiente de revisión para web: '+name);
  }
  files.set(name,data);
}

// La portada y las fichas ya están en HTML. El script local solo agrega interacción.
const html = files.get('index.html').toString();
// La marca pequeña lleva el refuerzo. El encabezado del ticket conserva el trazo medio.
const icon = files.get('marca.svg').toString();
const symbols = [...html.matchAll(/<svg class="star" viewBox="0 0 100 100" aria-hidden="true">(<path [^>]+\/>)<\/svg>/g)].map(m => m[1]);
assert.equal(symbols.length, 2, 'Revisar separador y ticket');
const contour = fragment => fragment.match(/ d="([^"]+)"/)?.[1];
assert(contour(icon) && symbols.every(s => contour(s) === contour(icon)), 'Los tres símbolos deben compartir la misma curva');
assert(icon.includes('stroke-width="1.57"') && symbols[0].includes('stroke-width="1.57"') && !symbols[1].includes('stroke='), 'Revisar peso óptico de la marca');
assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi), [
  '<script src="efectos.js" defer></script>', '<script src="portfolio.js" defer></script>',
  '<script type="module" src="laboratorio/gabinete/inicio.js"></script>'
]);
new Script(files.get('portfolio.js').toString(), {filename:'portfolio.js'});
assert(html.includes('action="/api/ticket"'));
assert.equal((html.match(/class="work"/g) || []).length, 9);
assert.equal((html.match(/<template>/g) || []).length, 9);
const panels = [...html.matchAll(/<button class="panel" data-id="(\d+)"[^>]*><img [^>]*src="([^"]+)"/g)];
const works = [...html.matchAll(/<button class="work" data-id="(\d+)" data-servicio="([a-z]+)"[^>]*>\s*<span class="picture"><img [^>]*src="([^"]+)"/g)];
const services = new Set([...html.matchAll(/<option data-servicio="([a-z]+)">/g)].map(m => m[1]));
assert.equal(services.size, 7);
assert.equal(new Set(works.map(w => w[1])).size, 9);
assert.deepEqual(panels.map(p => p.slice(1)), works.map(w => [w[1], w[3]]), 'El expositor debe seguir el orden del índice');
for (const [,id,service] of works) {
  assert(services.has(service), 'Revisar servicio de la obra '+id);
}
assert.equal((html.match(/aria-current="true"/g) || []).length, 1);
assert(!html.includes('CK-DEMO'));

// Entregar los mismos WOFF2 por separado para que se descarguen en paralelo
// y el navegador pueda reutilizarlos sin bloquear la hoja de estilos.
const families = ['dm-sans', 'instrument-serif', 'caveat'];
const fontCSS = files.get('fuentes.css').toString().replace(
  /data:font\/woff2;base64,([A-Za-z0-9+/=]+)/g, (_, encoded) => {
    const family = families.shift();
    const bytes = Buffer.from(encoded, 'base64');
    assert(family && bytes.toString('ascii',0,4) === 'wOF2');
    const name = family + '.woff2';
    files.set(name,bytes);
    return name;
  }
);
assert.equal(families.length,0);
files.set('fuentes.css',Buffer.from(fontCSS));
const preloads = ['dm-sans','instrument-serif'].map(f =>
  '  <link rel="preload" as="font" type="font/woff2" crossorigin href="'+f+'.woff2">'
);
files.set('index.html',Buffer.from(files.get('index.html').toString().replace(
  '  <link rel="stylesheet" href="fuentes.css">', preloads.join('\n') + '\n$&'
)));

const site='https://carolinaklein.com.ar';
const pages=[...files.keys()].filter(name=>name.endsWith('.html'));
const linked=new Set();
function checkLink(name,href){
  if(href==='mailto:carolinaa.klein@gmail.com') return;
  const url=new URL(href,site+'/'+name);
  assert.equal(url.origin,site,'Destino externo en '+name);
  const target=url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert(files.has(target),'Revisar enlace en '+name+': '+href);
  if(url.hash)assert(files.get(target).toString().includes('id="'+url.hash.slice(1)+'"'),'Falta destino de '+href);
  linked.add(target);
}
for (const name of pages) {
  const text = files.get(name).toString();
  const labels = [...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const ids = new Set(labels);
  assert.equal(ids.size, labels.length, 'Identificadores duplicados en '+name);
  assert(!/<style\b|\s(?:on\w+|style)\s*=/i.test(text), 'Estilo o evento en línea en '+name);
  for (const [,id] of text.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
    assert(ids.has(id), 'Referencia de accesibilidad sin destino: '+id);
  }
  assert(!/<script\b(?![^>]*\ssrc=")[^>]*>|<iframe\b/i.test(text),'Script o marco no permitido en '+name);
  for(const [,url] of text.matchAll(/(?:href|src)="([^"]+)"/g))checkLink(name,url);
  if(name.startsWith('laboratorio/'))assert(!/<form\b/i.test(text)&&text.includes("connect-src 'none'")&&text.includes("form-action 'none'"),name);
}
for(const name of samples){
  const source=files.get(name).toString();
  assert(!/https?:\/\/(?!www\.w3\.org\/|carolinaklein\.com\.ar\/)|\/api\/|(?:\/|\.)aula\/|\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(|\/cuenta\b|\/pagos\b|\/planes\b|\/mesa\//i.test(source),name);
  for(const [,url] of source.matchAll(/(?:from\s*|import\(|url\()["'](\.[^"']+|\/[^"']+)["']/g))checkLink(name,url);
}
assert(html.includes('src="carolina.jpg"'));
for (const pdf of Object.keys(reviewed).filter(name => name.endsWith('.pdf'))) assert(linked.has(pdf),'Falta enlace a '+pdf);
for (const pdf of ['Carolina-Klein-CV.pdf','Carolina-Klein-Portfolio.pdf']) assert(html.includes('href="'+pdf+'" download'));
const urls=pages.filter(n=>n!=='404.html').map(n=>site+'/'+n.replace(/index\.html$/,''));
files.set('sitemap.xml',Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n'));
files.set('robots.txt',Buffer.from('User-agent: *\nAllow: /\nSitemap: '+site+'/sitemap.xml\n'));
mkdirSync('dist',{recursive:true});
assert(lstatSync('dist').isDirectory());
function inspect(dir=''){
  for (const entry of readdirSync('dist/'+dir,{withFileTypes:true})) {
    const path=dir+entry.name;
    if(entry.isDirectory()&&[...files.keys()].some(f=>f.startsWith(path+'/')))inspect(path+'/');
    else assert(entry.isFile()&&files.has(path),'Archivo inesperado en dist: '+path);
  }
}
inspect();
for (const [name,data] of files) {
  mkdirSync(dirname('dist/'+name),{recursive:true});
  writeFileSync('dist/'+name,data);
}
console.log('Preparación local completa. '+files.size+' archivos en dist.');
