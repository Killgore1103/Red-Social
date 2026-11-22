var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { MongooseModule } from '@nestjs/mongoose';
import { AutenticacionModule } from '../autenticacion/autenticacion.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { multerConfig } from '../config/multer.config.js';
import { Publicacion, PublicacionSchema } from './publicacion.schema.js';
import { PublicacionesController } from './publicaciones.controller.js';
import { PublicacionesService } from './publicaciones.service.js';
import { ComentariosController } from './comentarios.controller.js';
import { ComentariosService } from './comentarios.service.js';
import { EstadisticasController } from './estadisticas.controller.js';
import { EstadisticasService } from './estadisticas.service.js';
let PublicacionesModule = class PublicacionesModule {
};
PublicacionesModule = __decorate([
    Module({
        imports: [
            AutenticacionModule,
            UsuariosModule,
            MulterModule.register(multerConfig),
            MongooseModule.forFeature([{ name: Publicacion.name, schema: PublicacionSchema }]),
        ],
        controllers: [PublicacionesController, ComentariosController, EstadisticasController],
        providers: [PublicacionesService, ComentariosService, EstadisticasService],
    })
], PublicacionesModule);
export { PublicacionesModule };
//# sourceMappingURL=publicaciones.module.js.map