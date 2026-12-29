export const services = [
  'Diseño editorial y maquetación',
  'Diseño de tapas de libros',
  'Ilustración y retratos',
  'Identidad visual y logotipos',
  'Diseño para redes y campañas digitales',
  'Packaging y papelería',
  'Otro proyecto de diseño'
];

const json = (status, data = {}) => Response.json(data, {status, headers:{'Cache-Control':'no-store'}});
const clean = v => typeof v === 'string' ? v.trim() : '';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/ticket') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json(405);
    if (request.headers.get('Origin') !== url.origin) return json(403);
    if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return json(415);
    if (Number(request.headers.get('Content-Length')) > 16000) return json(413);
    const {success} = await env.TICKET_LIMIT.limit({key:request.headers.get('CF-Connecting-IP') || 'local'});
    if (!success) return json(429);
    const body = await request.json().catch(() => null);
    if (!body || body.website) return json(400);
    const name = clean(body.nombre), email = clean(body.email), service = clean(body.servicio), details = clean(body.proyecto);
    if (name.length < 2 || name.length > 80 || /[\x00-\x1F]/.test(name) ||
        email.length > 180 || !/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/u.test(email) ||
        !services.includes(service) || details.length < 10 || details.length > 2000) return json(400);

    const ticket = 'CK-' + crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
    const fmt = new Intl.DateTimeFormat('es-AR',{timeZone:'America/Argentina/Cordoba', dateStyle:'medium',timeStyle:'short'});
    const now = Date.now();
    const text = [
      'Ticket de presupuesto · ' + ticket,
      'Servicio: ' + service, 'Nombre: ' + name, 'Correo: ' + email,
      'Recibido: ' + fmt.format(now), 'Responder antes de: ' + fmt.format(now + 48*3600000) + ' (hora argentina)',
      '', 'Proyecto', details
    ].join('\n');
    try {
      await env.EMAIL.send({
        from:'tickets@carolinaa-klein.workers.dev',
        to:'carolinaa.klein@gmail.com',
        replyTo:email,
        subject:'[' + ticket + '] Presupuesto · ' + service,
        text
      });
      return json(201,{ticket});
    } catch {
      return json(503);
    }
  }
};
