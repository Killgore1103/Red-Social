import type { Request } from 'express';
import { BadRequestException } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { diskStorage } from 'multer';

const destino = join(process.cwd(), 'uploads');
mkdirSync(destino, { recursive: true });
const extensiones: Record<string, string> = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};

export const multerConfig = {
  storage: diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, callback) => callback(null, destino),
    filename: (_req: Request, file: Express.Multer.File, callback) => {
      const sufijo = `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
      callback(null, `${sufijo}${extensiones[file.mimetype]}`);
    },
  }),
  fileFilter: (_req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
    if (extensiones[file.mimetype]) {
      callback(null, true);
      return;
    }

    callback(new BadRequestException('Solo se permiten imágenes PNG, JPEG, GIF o WebP.'), false);
  },
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
};
