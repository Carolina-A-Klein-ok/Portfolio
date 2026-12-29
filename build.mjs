import { readFileSync, writeFileSync, readdirSync, mkdirSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));

// Solo versiones públicas revisadas. Al renovar un PDF, comprobar su contenido,
// sus enlaces y metadatos antes de actualizar la huella correspondiente.
const reviewed = {
  'marca.svg': '5f07d8a58cc8e27ec17fe82f82421ee228d0fd6e0530d03c5c28a9fef5332fc6',
  'carolina.jpg': '876a55f4d83010136c91a3eb6a9942cd67790e956240009c109850354dbccafe',
  'Carolina-Klein-CV.pdf': '726d69f26b1e446713b4f489bc2e344c912607e136c1790954c0d577150fbac0',
  'Carolina-Klein-Portfolio.pdf': '16f3cae702f9acbabd55340790da5086668f1a844f2f433aad734bec208940e7'
};
const photos = 'aves bolsa estrellas gro interior open papel pendulo rhizoma riva rostros tekne tela'.split(' ').map(n => n+'.jpg');
const files = new Map();
for (const name of ['index.html','404.html','flor.svg','estilo.css','fuentes.css','portfolio.js','LICENCIAS-FUENTES.txt','_headers',...photos,...Object.keys(reviewed)]) {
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
assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi), ['<script src="portfolio.js" defer></script>']);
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

for (const name of ['index.html','404.html']) {
  const text = files.get(name).toString();
  const labels = [...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const ids = new Set(labels);
  assert.equal(ids.size, labels.length, 'Identificadores duplicados en '+name);
  assert(!/<style\b|\s(?:on\w+|style)\s*=/i.test(text), 'Estilo o evento en línea en '+name);
  for (const [,id] of text.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
    assert(ids.has(id), 'Referencia de accesibilidad sin destino: '+id);
  }
  for (const [,url] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url === '/' || url === 'mailto:carolinaa.klein@gmail.com') continue;
    assert(url.startsWith('#') ? ids.has(url.slice(1)) : files.has(url.replace(/^\//,'')), 'Revisar enlace: '+url);
  }
}
assert(html.includes('src="carolina.jpg"'));
for (const pdf of Object.keys(reviewed).filter(name => name.endsWith('.pdf'))) assert(html.includes('href="'+pdf+'" download'));
mkdirSync('dist',{recursive:true});
assert(lstatSync('dist').isDirectory());
for (const entry of readdirSync('dist',{withFileTypes:true})) {
  assert(entry.isFile() && files.has(entry.name), 'Archivo inesperado en dist: '+entry.name);
}
for (const [name,data] of files) writeFileSync('dist/'+name,data);
console.log('Preparación local completa. '+files.size+' archivos en dist.');
