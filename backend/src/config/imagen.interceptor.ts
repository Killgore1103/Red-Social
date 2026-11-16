import { BadRequestException, CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { ImagenesService } from '../imagenes/imagenes.module.js';
import { catchError } from 'rxjs';

@Injectable()
export class ImagenInterceptor implements NestInterceptor {
  constructor(private readonly imagenes: ImagenesService) {}

  async intercept(contexto: ExecutionContext, siguiente: CallHandler) {
    const archivo = contexto.switchToHttp().getRequest().file as Express.Multer.File | undefined;
    const limpiar = async () => {
      if (archivo?.filename) await this.imagenes.eliminar(archivo.filename);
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
        if (!valido) throw new BadRequestException('El archivo no corresponde a una imagen válida del tipo indicado.');
        const imagen = await this.imagenes.guardar(archivo);
        archivo.filename = imagen.id;
        archivo.path = imagen.url;
      } catch (error) {
        await limpiar();
        throw error;
      }
    }

    return siguiente.handle().pipe(catchError(async (error) => {
      await limpiar();
      throw error;
    }));
  }
}
