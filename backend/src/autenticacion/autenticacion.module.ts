import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { SesionesService } from './sesiones.service.js';
import { Usuario, UsuarioSchema } from './usuario.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]),
  ],
  controllers: [AutenticacionController],
  providers: [AutenticacionService, GuardiaSesion, SesionesService],
  exports: [AutenticacionService, GuardiaSesion, SesionesService],
})
export class AutenticacionModule {}
