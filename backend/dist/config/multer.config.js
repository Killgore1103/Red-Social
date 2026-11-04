import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';
const destino = join(process.cwd(), 'uploads');
mkdirSync(destino, { recursive: true });
export const multerConfig = {
    storage: diskStorage({
        destination: (_req, _file, callback) => callback(null, destino),
        filename: (_req, file, callback) => {
            const sufijo = `${Date.now()}-${Math.round(Math.random() * 1_000_000)}`;
            callback(null, `${sufijo}${extname(file.originalname)}`);
        },
    }),
    fileFilter: (_req, file, callback) => {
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
//# sourceMappingURL=multer.config.js.map