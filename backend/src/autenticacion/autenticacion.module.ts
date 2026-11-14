import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { SesionesService } from './sesiones.service.js';
import { Usuario, UsuarioSchema } from './usuario.schema.js';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]),
    JwtModule.registerAsync({
      useFactory: () => {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('Configurá JWT_SECRET para iniciar el backend.');
        return { secret, signOptions: { expiresIn: '15m', algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } };
      },
    }),
  ],
  controllers: [AutenticacionController],
  providers: [AutenticacionService, GuardiaSesion, SesionesService],
  exports: [AutenticacionService, GuardiaSesion, SesionesService],
})
export class AutenticacionModule {}
