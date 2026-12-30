# Portfolio de Carolina Klein

Sitio con galería, descargas, ticket de presupuesto y muestras gratuitas de Laboratorio Klein. Se ejecuta en Cloudflare Workers con recursos estáticos y el servicio de correo de Cloudflare.

## Muestras gratuitas

La portada lleva al regalo y a `/laboratorio/`. Solo se incluyen las tres primeras clases, sus fichas, los talleres de marca y el Gabinete. No hay cuentas, inscripciones ni pagos. Las prácticas se ejecutan en el navegador. El pasaporte guarda el avance y los dibujos en el perfil del navegador. Se puede borrar con **Reiniciar pasaporte** en el Gabinete. Los archivos que descargó la persona quedan en su dispositivo.

El control **Efectos** recuerda la preferencia en la pestaña. De manera predeterminada respeta el movimiento reducido del sistema. El sonido del papel se genera al elegir un ticket.

## Verificación local

Con Node.js 22 o posterior, ejecutar `node build.mjs` y `node --test worker.test.mjs`. Para probar también el formulario, ejecutar `npx wrangler@4.177.0 dev --local`. El simulador local no entrega correo real.

## Publicación

La rama de trabajo es `main`. Reservar `produccion` para despliegues autorizados y mantener desactivadas las vistas previas automáticas. Compilar con `node build.mjs && node --test worker.test.mjs`. Wrangler usa `wrangler.jsonc` para desplegar el Worker y servir únicamente `dist`. La carga estática de Pages por sí sola no procesa tickets.

El ZIP de entrega contiene `dist/`, `worker.mjs` y `wrangler.jsonc`. Para regenerarlo, comprimir esos tres elementos desde la raíz del proyecto respetando la estructura de directorios y dejar el ZIP fuera del repositorio.

## Mantenimiento

Revisar el contenido, los enlaces y los metadatos de los PDF y el retrato antes de actualizar sus huellas SHA-256 en `build.mjs`. Incorporar cada recurso nuevo de forma individual a la lista de publicación y comprobar sus enlaces en el simulador. No incorporar originales privados ni respaldos.

El endpoint `/api/ticket` valida cada solicitud y solo envía a la dirección verificada en Cloudflare. El remitente corresponde al subdominio de Workers. No se guarda una base de clientes en el sitio. Una respuesta exitosa indica que el servicio de correo aceptó el envío. Los presupuestos se preparan y responden personalmente dentro de las 48 horas.
