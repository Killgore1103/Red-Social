import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PublicacionDocument = HydratedDocument<Publicacion>;

@Schema({ collection: 'publicaciones' })
export class Publicacion {
  @Prop({ required: true, default: false })
  eliminada!: boolean;

  @Prop({ required: true, trim: true })
  titulo!: string;

  @Prop({ required: true, trim: true })
  cuerpo!: string;

  @Prop({ type: String, default: null })
  imagenUrl?: string | null;

  @Prop({ required: true })
  autorId!: string;

  @Prop({ required: true })
  autorNombre!: string;

  @Prop({ required: true, lowercase: true })
  autorEmail!: string;

  @Prop({ required: true, default: 0 })
  cantidadLikes!: number;

  @Prop({ type: [String], default: [] })
  likes!: string[];

  @Prop({
    type: [
      {
        autor: { type: String, required: true },
        texto: { type: String, required: true },
        creadoEn: { type: Date, default: () => new Date() },
      },
    ],
    default: [],
  })
  comentarios!: Array<{ autor: string; texto: string; creadoEn: Date }>;

  @Prop({ required: true, default: () => new Date() })
  creadoEn!: Date;

  @Prop({ required: true, default: () => new Date() })
  actualizadoEn!: Date;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
