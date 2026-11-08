import { Controller, Get, Global, Injectable, Module, NotFoundException, Param, Res } from '@nestjs/common';
import { InjectModel, MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';

const extensiones: Record<string, string> = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp',
};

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
    const nombre = `${randomUUID()}${extensiones[archivo.mimetype]}`;
    await this.imagenes.create({ nombre, tipo: archivo.mimetype, datos: archivo.buffer });
    return nombre;
  }

  async eliminar(nombre: string) {
    await this.imagenes.deleteOne({ nombre }).exec();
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
