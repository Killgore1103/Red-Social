import 'dotenv/config';
import { readdir, readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import mongoose from 'mongoose';

if (!process.env.MONGODB_URI) throw new Error('Configurá MONGODB_URI antes de importar las imágenes locales.');
const tipos = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };
await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
try {
  const carpeta = join(process.cwd(), 'uploads');
  const nombres = await readdir(carpeta).catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  let importadas = 0;
  for (const nombre of nombres) {
    const tipo = tipos[extname(nombre).toLowerCase()];
    if (!tipo) continue;
    const datos = await readFile(join(carpeta, nombre));
    if (datos.length > 3 * 1024 * 1024) {
      console.log(`Omitida por superar 3 MB: ${nombre}. Se conserva el archivo original.`);
      continue;
    }
    const resultado = await mongoose.connection.collection('imagenes').updateOne(
      { nombre }, { $setOnInsert: { nombre, tipo, datos } }, { upsert: true },
    );
    importadas += resultado.upsertedCount;
  }
  console.log(`Imágenes importadas: ${importadas}. Las rutas existentes se conservan y no se borran archivos locales.`);
} finally {
  await mongoose.disconnect();
}
