import { BadRequestException } from '@nestjs/common';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { diskStorage } from 'multer';
const destino = join(process.cwd(), 'uploads');
mkdirSync(destino, { recursive: true });
const extensiones = {
    'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};
export const multerConfig = {
    storage: diskStorage({
        destination: (_req, _file, callback) => callback(null, destino),
        filename: (_req, file, callback) => {
            const sufijo = `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
            callback(null, `${sufijo}${extensiones[file.mimetype]}`);
        },
    }),
    fileFilter: (_req, file, callback) => {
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
//# sourceMappingURL=multer.config.js.map