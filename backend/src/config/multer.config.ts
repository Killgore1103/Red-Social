import type { Request } from 'express';
import { BadRequestException } from '@nestjs/common';
import { memoryStorage } from 'multer';

const extensiones: Record<string, string> = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};

export const multerConfig = {
  storage: memoryStorage(),
  fileFilter: (_req: Request, file: Express.Multer.File, callback: (error: Error | null, acceptFile: boolean) => void) => {
    if (extensiones[file.mimetype]) {
      callback(null, true);
      return;
    }

    callback(new BadRequestException('Solo se permiten imágenes PNG, JPEG, GIF o WebP.'), false);
  },
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
};
