import { readFileSync, writeFileSync } from 'node:fs';

const ruta = new URL('../vercel.json', import.meta.url);
const url = new URL(process.argv[2] ?? '');
if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
  throw new Error('Indicá solo el origen HTTPS del backend, por ejemplo https://mi-backend.vercel.app');
}
const configuracion = JSON.parse(readFileSync(ruta, 'utf8'));
configuracion.rewrites[0].destination = `${url.origin}/:path*`;
writeFileSync(ruta, `${JSON.stringify(configuracion, null, 2)}\n`);
console.log(`Proxy /api configurado hacia ${url.origin}. Subí este cambio antes de desplegar el frontend.`);
