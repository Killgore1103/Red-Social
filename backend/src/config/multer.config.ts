import type { Request } from 'express';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';

const destino = join(process.cwd(), 'uploads');
mkdirSync(destino, { recursive: true });

export const multerConfig = {
  storage: diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, callback) => callback(null, destino),
    filename: (_req: Request, file: Express.Multer.File, callback) => {
      const sufijo = `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
      callback(null, `${sufijo}${extname(file.originalname)}`);
    },
  }),
  fileFilter: (_req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
    if (file.mimetype.startsWith('image/')) {
      callback(null, true);
      return;
    }

    callback(new Error('Solo se permiten imágenes.'), false);
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
};
