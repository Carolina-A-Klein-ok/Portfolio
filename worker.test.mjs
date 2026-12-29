import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import worker, { services } from './worker.mjs';

const fields = {nombre:'Cliente de prueba',email:'test@example.com',servicio:services[0],proyecto:'Necesito ilustraciones para un libro.'};
const makeRequest = data => new Request('https://example.com/api/ticket',{
  method:'POST', headers:{'Content-Type':'application/json',Origin:'https://example.com'},body:JSON.stringify(data)
});
const env={TICKET_LIMIT:{limit:async()=>({success:true})}};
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
