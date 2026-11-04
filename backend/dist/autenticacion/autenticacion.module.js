var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaJwt } from './guardia-jwt.js';
import { Usuario, UsuarioSchema } from './usuario.schema.js';
let AutenticacionModule = class AutenticacionModule {
};
AutenticacionModule = __decorate([
    Module({
        imports: [
            JwtModule.register({
                secret: process.env.JWT_SECRET ?? 'red-social-secreto-local',
                signOptions: {
                    expiresIn: '1h',
                },
            }),
            MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]),
        ],
        controllers: [AutenticacionController],
        providers: [AutenticacionService, GuardiaJwt],
        exports: [AutenticacionService, GuardiaJwt, JwtModule],
    })
], AutenticacionModule);
export { AutenticacionModule };
//# sourceMappingURL=autenticacion.module.js.map