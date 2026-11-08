var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { BadRequestException, Injectable } from '@nestjs/common';
import { readFile, unlink } from 'node:fs/promises';
import { catchError } from 'rxjs';
let ImagenInterceptor = class ImagenInterceptor {
    async intercept(contexto, siguiente) {
        const archivo = contexto.switchToHttp().getRequest().file;
        const limpiar = async () => {
            if (archivo)
                await unlink(archivo.path).catch(() => undefined);
        };
        if (archivo) {
            try {
                const bytes = await readFile(archivo.path);
                const valido = {
                    'image/png': bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
                    'image/jpeg': bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
                    'image/gif': ['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString()),
                    'image/webp': bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP',
                }[archivo.mimetype];
                if (!valido)
                    throw new BadRequestException('El archivo no corresponde a una imagen válida del tipo indicado.');
            }
            catch (error) {
                await limpiar();
                throw error;
            }
        }
        return siguiente.handle().pipe(catchError(async (error) => {
            await limpiar();
            throw error;
        }));
    }
};
ImagenInterceptor = __decorate([
    Injectable()
], ImagenInterceptor);
export { ImagenInterceptor };
//# sourceMappingURL=imagen.interceptor.js.map