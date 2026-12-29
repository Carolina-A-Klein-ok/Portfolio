# Portfolio de Carolina Klein

## Preparación local para Cloudflare Pages

Desde esta carpeta, ejecutar `node build.mjs` con Node.js 22 o posterior. El comando crea `dist` sin conectarse a Cloudflare ni publicar archivos. No requiere paquetes externos.

Para una futura integración con GitHub, usar la rama que contenga la versión revisada. La configuración prevista es la siguiente.

- Framework: None
- Directorio raíz: raíz del repositorio
- Comando de compilación: `node build.mjs`
- Directorio de salida: `dist`
- Sin secretos ni variables de entorno.

La única carpeta de publicación es `dist`. No subir la carpeta de trabajo, versiones anteriores ni respaldos. Antes de autorizar un despliegue, verificar que el código remoto coincida con la versión revisada. El ZIP para carga manual es una alternativa independiente.

## Actualizaciones

Usar un retrato sin metadatos personales y revisar su huella SHA-256 si se reemplaza. Mantener los PDF públicos revisados en la raíz del proyecto. Verificar contenido, enlaces, metadatos e imágenes antes de actualizar sus huellas SHA-256 en `build.mjs`. Regenerar la carpeta de salida y el ZIP tras cada cambio. En Windows, desde la raíz del proyecto, usar `Compress-Archive -Path ./dist/* -DestinationPath ../Portfolio-Cloudflare.zip -Force` para empaquetar los archivos con index.html en la raíz del ZIP.

La actualización del repositorio y la publicación en Cloudflare son pasos separados. Este proyecto no incluye flujos automáticos de despliegue.
