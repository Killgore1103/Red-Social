import { BadRequestException, CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { readFile, unlink } from 'node:fs/promises';
import { catchError } from 'rxjs';

@Injectable()
export class ImagenInterceptor implements NestInterceptor {
  async intercept(contexto: ExecutionContext, siguiente: CallHandler) {
    const archivo = contexto.switchToHttp().getRequest().file as Express.Multer.File | undefined;
    const limpiar = async () => {
      if (archivo) await unlink(archivo.path).catch(() => undefined);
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
        if (!valido) throw new BadRequestException('El archivo no corresponde a una imagen válida del tipo indicado.');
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
