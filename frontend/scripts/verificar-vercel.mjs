import { readFileSync } from 'node:fs';

if (process.env.VERCEL) {
  const configuracion = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  if (configuracion.rewrites[0].destination.includes('CAMBIAR-BACKEND')) {
    throw new Error('Antes de desplegar, ejecutá: npm run configurar:vercel -- https://TU-BACKEND.vercel.app y subí el vercel.json actualizado.');
  }
}
