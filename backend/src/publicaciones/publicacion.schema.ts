import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PublicacionDocument = HydratedDocument<Publicacion>;

@Schema({ collection: 'publicaciones' })
export class Publicacion {
  @Prop({ required: true, trim: true })
  titulo!: string;

  @Prop({ required: true, trim: true })
  contenido!: string;

  @Prop({ type: String, default: null })
  imagenUrl?: string | null;

  @Prop({ required: true })
  autorId!: string;

  @Prop({ required: true })
  autorNombre!: string;

  @Prop({ required: true, lowercase: true })
  autorEmail!: string;

  @Prop({ required: true, default: () => new Date() })
  creadoEn!: Date;

  @Prop({ required: true, default: () => new Date() })
  actualizadoEn!: Date;
}

export const PublicacionSchema = SchemaFactory.createForClass(Publicacion);
