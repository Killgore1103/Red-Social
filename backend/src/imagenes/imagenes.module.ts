import { Controller, Get, Global, Injectable, Module, NotFoundException, Param, Res, ServiceUnavailableException } from '@nestjs/common';
import { InjectModel, MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';

@Schema({ collection: 'imagenes' })
export class Imagen {
  @Prop({ required: true, unique: true }) nombre!: string;
  @Prop({ required: true }) tipo!: string;
  @Prop({ required: true, type: Buffer }) datos!: Buffer;
}
export const ImagenSchema = SchemaFactory.createForClass(Imagen);

@Injectable()
export class ImagenesService {
  constructor(@InjectModel(Imagen.name) private readonly imagenes: Model<Imagen>) {}

  async guardar(archivo: Express.Multer.File) {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new ServiceUnavailableException('Falta configurar Cloudinary en el backend.');
    }
    cloudinary.config({ cloud_name: CLOUDINARY_CLOUD_NAME, api_key: CLOUDINARY_API_KEY, api_secret: CLOUDINARY_API_SECRET });
    return new Promise<{ id: string; url: string }>((resolve, reject) => {
      const subida = cloudinary.uploader.upload_stream(
        { folder: 'red-social', resource_type: 'image' },
        (error, resultado) => {
          if (error || !resultado) {
            reject(new ServiceUnavailableException('No se pudo subir la imagen a Cloudinary.'));
            return;
          }
          resolve({ id: resultado.public_id, url: resultado.secure_url });
        },
      );
      subida.end(archivo.buffer);
    });
  }

  async eliminar(id: string) {
    await cloudinary.uploader.destroy(id);
  }

  async obtener(nombre: string) {
    const imagen = await this.imagenes.findOne({ nombre }).exec();
    if (!imagen) throw new NotFoundException('No se encontró la imagen.');
    return imagen;
  }
}

@Controller('uploads')
export class ImagenesController {
  constructor(private readonly imagenes: ImagenesService) {}

  @Get(':nombre')
  async obtener(@Param('nombre') nombre: string, @Res() respuesta: Response) {
    const imagen = await this.imagenes.obtener(nombre);
    respuesta.set({ 'Content-Type': imagen.tipo, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=86400' });
    respuesta.send(imagen.datos);
  }
}

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: Imagen.name, schema: ImagenSchema }])],
  controllers: [ImagenesController], providers: [ImagenesService], exports: [ImagenesService],
})
export class ImagenesModule {}
