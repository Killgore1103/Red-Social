var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
import { Usuario, UsuarioSchema } from '../autenticacion/usuario.schema.js';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';
let UsuariosModule = class UsuariosModule {
};
UsuariosModule = __decorate([
    Module({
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
], UsuariosModule);
export { UsuariosModule };
//# sourceMappingURL=usuarios.module.js.map