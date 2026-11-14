import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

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
        autorId: { type: String },
        texto: { type: String, required: true },
        creadoEn: { type: Date, default: () => new Date() },
        modificado: { type: Boolean, default: false },
      },
    ],
    default: [],
  })
  comentarios!: Array<{ _id?: Types.ObjectId; autorId?: string; autor: string; texto: string; creadoEn: Date; modificado?: boolean }>;

  @Prop({ required: true, default: () => new Date() })
  creadoEn!: Date;

  @Prop({ required: true, default: () => new Date() })
  actualizadoEn!: Date;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
