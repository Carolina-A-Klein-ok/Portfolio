import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import worker, { services } from './worker.mjs';
import {nueva, registrar, avances, canje, saldo, instantanea, normalizar, reto, codigo, indice, proxima} from './laboratorio/gabinete/memoria.js';

const fields = {nombre:'Cliente de prueba',email:'test@example.com',servicio:services[0],proyecto:'Necesito ilustraciones para un libro.'};
const makeRequest = data => new Request('https://example.com/api/ticket',{
  method:'POST', headers:{'Content-Type':'application/json',Origin:'https://example.com'},body:JSON.stringify(data)
});
const env={TICKET_LIMIT:{limit:async()=>({success:true})}};
test('El pasaporte conserva una sola recompensa por práctica y un canje por lámina',()=>{
  const v=nueva();
  assert.equal(proxima(v),'/#regalo');
  avances(v,1);
  assert.equal(proxima(v),'/laboratorio/cartas/');
  avances(v,2);
  const pieza={id:'pera',opcion:1};
  assert.equal(canje(v,'luz'),false);
  assert.equal(registrar(v,pieza),true);
  assert.equal(registrar(v,{...pieza,opcion:2}),false);
  assert.equal(v.album.length,1);
  assert.equal(proxima(v),'/laboratorio/pasaporte/#serie');
  assert.equal(instantanea(v,pieza),true);
  assert.equal(instantanea(v,pieza),false);
  assert.equal(saldo(v),1);
  assert.equal(canje(v,'luz'),true);
  assert.equal(canje(v,'luz'),false);
  assert.equal(saldo(normalizar(JSON.parse(JSON.stringify(v)))),0);
  assert.deepEqual(normalizar(null),nueva());
});
test('La máquina combina tres objetos, tres técnicas y tres restricciones',()=>{
  const ideas=new Set();
  for(let i=0;i<27;i++){
    const hojas=codigo(i);
    assert.equal(indice(hojas),i);
    ideas.add(reto(hojas));
  }
  assert.equal(ideas.size,27);
  assert(ideas.has('Creá una pera con recortes de solo dos colores.'));
});
test('El Estudio conserva el formulario real y el taller funciona sin registro',()=>{
  const text=path=>readFileSync(new URL(path,import.meta.url),'utf8');
  const portada=text('index.html');
  assert(portada.includes('id="caminos"')&&portada.includes('href="#regalo"'));
  assert.equal((portada.match(/action="\/api\/ticket"/g)||[]).length,1);
  assert.match(text('portfolio.js'),/fetch\(quote\.action/);
  assert.doesNotMatch(text('laboratorio/gabinete/inicio.js'),/stopImmediatePropagation|addEventListener\(['"]submit/);
  for(const slug of ['pera','marca','libro']){
    const page=text('laboratorio/clases/'+slug+'/index.html');
    assert(page.includes('download>')&&page.includes('id="guion"')&&page.includes("connect-src 'none'"));
  }
});

test('El formulario y el correo admiten los mismos servicios', async()=>{
  const options=[...readFileSync(new URL('./index.html',import.meta.url),'utf8').matchAll(/<option(?: data-servicio="[a-z]+")?>(.*?)<\/option>/g)].map(m=>m[1]);
  assert.deepEqual(options,services);
  for(const servicio of services){
    let message;
    const result=await worker.fetch(makeRequest({...fields,servicio}),{...env,EMAIL:{send:async m=>message=m}});
    assert.equal(result.status,201);
    const {ticket}=await result.json();
    assert.match(ticket,/^CK-[A-F0-9]{10}$/);
    assert(message.subject.includes(ticket) && message.text.includes(servicio));
    assert(message.text.includes(fields.proyecto) && message.text.includes('Responder antes de'));
    assert.equal(message.replyTo,fields.email);
    assert.equal(message.to,'carolinaa.klein@gmail.com');
  }
});
test('Validación y fallos sin confirmaciones falsas',async()=>{
  for(const data of [{nombre:' '},{servicio:'No válido'},{email:'inválido'},{proyecto:' '},{website:'relleno'}]){
    assert.equal((await worker.fetch(makeRequest({...fields,...data}),env)).status,400);
  }
  assert.equal((await worker.fetch(makeRequest(fields),env)).status,503);
  assert.equal((await worker.fetch(makeRequest(fields),{TICKET_LIMIT:{limit:async()=>({success:false})}})).status,429);
});
