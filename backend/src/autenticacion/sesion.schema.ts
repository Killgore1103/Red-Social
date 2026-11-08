import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type SesionDocument = HydratedDocument<Sesion>;

@Schema({ collection: 'sesiones' })
export class Sesion {
  @Prop({ required: true, unique: true }) identificador!: string;
  @Prop({ required: true }) usuarioId!: string;
  @Prop({ required: true }) email!: string;
  @Prop({ required: true, expires: 0 }) venceEn!: Date;
}

export const SesionSchema = SchemaFactory.createForClass(Sesion);
