import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UsuarioDocument = HydratedDocument<Usuario>;

@Schema({ collection: 'usuarios' })
export class Usuario {
  @Prop({ required: true, trim: true })
  nombre!: string;

  @Prop({ required: true, trim: true })
  apellido!: string;

  @Prop({ required: true })
  fechaNacimiento!: string;

  @Prop({ required: true, trim: true, maxlength: 160 })
  biografia!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  nombreUsuario!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ required: true, enum: ['usuario', 'administrador'], default: 'usuario' })
  perfil!: 'usuario' | 'administrador';

  @Prop({ default: true })
  habilitado!: boolean;

  @Prop({ required: true })
  contrasena!: string;

  @Prop({ type: String, default: null })
  imagenPerfil?: string | null;

  @Prop({ required: true, default: () => new Date() })
  creadoEn!: Date;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);
