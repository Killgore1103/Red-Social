import { BadRequestException } from '@nestjs/common';
import { memoryStorage } from 'multer';
const extensiones = {
    'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};
export const multerConfig = {
    storage: memoryStorage(),
    fileFilter: (_req, file, callback) => {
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
//# sourceMappingURL=multer.config.js.map