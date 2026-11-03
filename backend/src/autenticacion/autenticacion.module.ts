import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaJwt } from './guardia-jwt.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'red-social-secreto-local',
      signOptions: {
        expiresIn: '1h',
      },
    }),
  ],
  controllers: [AutenticacionController],
  providers: [AutenticacionService, GuardiaJwt],
  exports: [AutenticacionService, GuardiaJwt, JwtModule],
})
export class AutenticacionModule {}
