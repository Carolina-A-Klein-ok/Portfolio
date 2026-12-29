import { readFileSync, writeFileSync, readdirSync, mkdirSync, lstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));

// Solo versiones públicas revisadas. Al renovar un PDF, comprobar su contenido,
// sus enlaces y metadatos antes de actualizar la huella correspondiente.
const reviewed = {
  'carolina.jpg': '876a55f4d83010136c91a3eb6a9942cd67790e956240009c109850354dbccafe',
  'Carolina-Klein-CV.pdf': 'd53e04c12dbeb3539ea6d337edbf37823a9f51433494ab8fddecb6dcdc4bfaa0',
  'Carolina-Klein-Portfolio.pdf': 'eb0980762a77638e61ac99b0537595530aeeb43afbc46f33845adc6f1c8ac0a4'
};
const photos = 'aves bolsa estrellas gro interior open papel pendulo rhizoma riva rostros tekne tela'.split(' ').map(n => n+'.jpg');
const files = new Map();
for (const name of ['index.html','404.html','marca.svg','flor.svg','estilo.css','fuentes.css','portfolio.js','LICENCIAS-FUENTES.txt','_headers',...photos,...Object.keys(reviewed)]) {
  assert(lstatSync(name).isFile(), name);
  const data = readFileSync(name);
  if (reviewed[name]) {
    assert.equal(createHash('sha256').update(data).digest('hex'), reviewed[name], 'Archivo pendiente de revisión para web: '+name);
  }
  files.set(name,data);
}

// La portada y las fichas ya están en HTML. El script local solo agrega interacción.
const html = files.get('index.html').toString();
assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi), ['<script src="portfolio.js" defer></script>']);
new Script(files.get('portfolio.js').toString(), {filename:'portfolio.js'});
assert(html.includes('action="/api/ticket"'));
assert.equal((html.match(/class="work"/g) || []).length, 9);
assert.equal((html.match(/<template>/g) || []).length, 9);
assert.equal((html.match(/class="frame f/g) || []).length, 5);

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
