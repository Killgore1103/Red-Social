var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BadRequestException, Injectable } from '@nestjs/common';
import { ImagenesService } from '../imagenes/imagenes.module.js';
import { catchError } from 'rxjs';
let ImagenInterceptor = class ImagenInterceptor {
    imagenes;
    constructor(imagenes) {
        this.imagenes = imagenes;
    }
    async intercept(contexto, siguiente) {
        const archivo = contexto.switchToHttp().getRequest().file;
        const limpiar = async () => {
            if (archivo?.filename)
                await this.imagenes.eliminar(archivo.filename);
        };
        if (archivo) {
            try {
                const bytes = archivo.buffer;
                const valido = {
                    'image/png': bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
                    'image/jpeg': bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
                    'image/gif': ['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString()),
                    'image/webp': bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP',
                }[archivo.mimetype];
                if (!valido)
                    throw new BadRequestException('El archivo no corresponde a una imagen válida del tipo indicado.');
                const imagen = await this.imagenes.guardar(archivo);
                archivo.filename = imagen.id;
                archivo.path = imagen.url;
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
    Injectable(),
    __metadata("design:paramtypes", [ImagenesService])
], ImagenInterceptor);
export { ImagenInterceptor };
//# sourceMappingURL=imagen.interceptor.js.map