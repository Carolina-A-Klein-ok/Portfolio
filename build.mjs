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
  'Carolina-Klein-CV.pdf': '4d225c0a5ffcbfd3d2d54de1de63a84ef67bdfb7e2d6a8c1739f9113eb278773',
  'Carolina-Klein-Portfolio.pdf': 'bc10c78f114f4ab9a089bd77a4d04b52e639c79a1ceeddedf87b2b8b74ed0e05'
};
const photos = 'aves bolsa estrellas gro interior open papel pendulo rhizoma riva rostros tekne tela'.split(' ').map(n => n+'.jpg');
const files = new Map();
for (const name of ['index.html','404.html','flor.svg','estilo.css','fuentes.css','LICENCIAS-FUENTES.txt','_headers',...photos,...Object.keys(reviewed)]) {
  assert(lstatSync(name).isFile(), name);
  const data = readFileSync(name);
  if (reviewed[name]) {
    assert.equal(createHash('sha256').update(data).digest('hex'), reviewed[name], 'Archivo pendiente de revisión para web: '+name);
  }
  files.set(name,data);
}

// Separar el script para que la política del sitio permita solo scripts propios.
const html = files.get('index.html').toString();
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
new Script(scripts[0][1]);
files.set('portfolio.js', Buffer.from(scripts[0][1]));
files.set('index.html', Buffer.from(html.replace(scripts[0][0], '<script src="portfolio.js" defer></script>')));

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
  const ids = new Set([...text.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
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
