import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
import { Usuario, UsuarioSchema } from '../autenticacion/usuario.schema.js';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'red-social-secreto-local',
      signOptions: { expiresIn: '1h' },
    }),
    MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]),
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService, GuardiaJwt],
  exports: [UsuariosService, JwtModule],
})
export class UsuariosModule {}
