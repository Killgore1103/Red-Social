import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UsuarioDocument = HydratedDocument<Usuario>;

@Schema({ collection: 'usuarios' })
export class Usuario {
  @Prop({ required: true, trim: true })
  nombre!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true })
  contrasena!: string;

  @Prop({ required: true, enum: ['usuario', 'administrador'], default: 'usuario' })
  rol!: 'usuario' | 'administrador';

  @Prop({ required: true, default: () => new Date() })
  creadoEn!: Date;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);
