var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AutenticacionController } from './autenticacion.controller.js';
import { AutenticacionService } from './autenticacion.service.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { SesionesService } from './sesiones.service.js';
import { Usuario, UsuarioSchema } from './usuario.schema.js';
import { JwtModule } from '@nestjs/jwt';
let AutenticacionModule = class AutenticacionModule {
};
AutenticacionModule = __decorate([
    Module({
        imports: [
            MongooseModule.forFeature([{ name: Usuario.name, schema: UsuarioSchema }]),
            JwtModule.registerAsync({
                useFactory: () => {
                    const secret = process.env.JWT_SECRET;
                    if (!secret)
                        throw new Error('Configurá JWT_SECRET para iniciar el backend.');
                    return { secret, signOptions: { expiresIn: '15m', algorithm: 'HS256' }, verifyOptions: { algorithms: ['HS256'] } };
                },
            }),
        ],
        controllers: [AutenticacionController],
        providers: [AutenticacionService, GuardiaSesion, SesionesService],
        exports: [AutenticacionService, GuardiaSesion, SesionesService],
    })
], AutenticacionModule);
export { AutenticacionModule };
//# sourceMappingURL=autenticacion.module.js.map