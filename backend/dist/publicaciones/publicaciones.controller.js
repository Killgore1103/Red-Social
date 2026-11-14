var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { Body, BadRequestException, Controller, Delete, Get, Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { multerConfig } from '../config/multer.config.js';
import { ImagenInterceptor } from '../config/imagen.interceptor.js';
import { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { ListarPublicacionesDto } from './dto/listar-publicaciones.dto.js';
import { PublicacionesService } from './publicaciones.service.js';
let PublicacionesController = class PublicacionesController {
    publicacionesService;
    constructor(publicacionesService) {
        this.publicacionesService = publicacionesService;
    }
    async listar(usuario, consulta) {
        const [publicaciones, total] = await Promise.all([
            this.publicacionesService.listarPublicaciones(usuario.sub, consulta.orden, consulta),
            this.publicacionesService.contarPublicaciones(consulta.autorId),
        ]);
        return { publicaciones, total, offset: consulta.offset, limit: consulta.limit };
    }
    async obtenerUna(id, usuario) {
        const { comentarios, ...publicacion } = await this.publicacionesService.obtenerPublicacion(id, usuario.sub);
        return publicacion;
    }
    darLike(id, usuario) {
        return this.publicacionesService.cambiarLike(id, usuario.sub, true);
    }
    quitarLike(id, usuario) {
        return this.publicacionesService.cambiarLike(id, usuario.sub, false);
    }
    crear(dto, usuario, archivo) {
        return this.publicacionesService.crearPublicacion(dto, usuario, archivo ? `/uploads/${archivo.filename}` : undefined);
    }
    async subirImagen(id, usuario, archivo) {
        if (!archivo)
            throw new BadRequestException('Debés adjuntar una imagen.');
        const imagenUrl = `/uploads/${archivo.filename}`;
        return this.publicacionesService.actualizarImagen(id, usuario, imagenUrl);
    }
    actualizar(id, dto, usuario) {
        return this.publicacionesService.actualizarPublicacion(id, dto, usuario);
    }
    eliminar(id, usuario) {
        return this.publicacionesService.eliminarPublicacion(id, usuario);
    }
};
__decorate([
    Get(),
    __param(0, Solicitante()),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ListarPublicacionesDto]),
    __metadata("design:returntype", Promise)
], PublicacionesController.prototype, "listar", null);
__decorate([
    Get(':id'),
    __param(0, Param('id')),
    __param(1, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], PublicacionesController.prototype, "obtenerUna", null);
__decorate([
    Post(':id/likes'),
    __param(0, Param('id')),
    __param(1, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PublicacionesController.prototype, "darLike", null);
__decorate([
    Delete(':id/likes'),
    __param(0, Param('id')),
    __param(1, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PublicacionesController.prototype, "quitarLike", null);
__decorate([
    Post(),
    UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor),
    __param(0, Body()),
    __param(1, Solicitante()),
    __param(2, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CrearPublicacionDto, Object, Object]),
    __metadata("design:returntype", void 0)
], PublicacionesController.prototype, "crear", null);
__decorate([
    Post(':id/imagen'),
    UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor),
    __param(0, Param('id')),
    __param(1, Solicitante()),
    __param(2, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], PublicacionesController.prototype, "subirImagen", null);
__decorate([
    Put(':id'),
    __param(0, Param('id')),
    __param(1, Body()),
    __param(2, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, EditarPublicacionDto, Object]),
    __metadata("design:returntype", void 0)
], PublicacionesController.prototype, "actualizar", null);
__decorate([
    Delete(':id'),
    __param(0, Param('id')),
    __param(1, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PublicacionesController.prototype, "eliminar", null);
PublicacionesController = __decorate([
    Controller('publicaciones'),
    UseGuards(GuardiaSesion),
    __metadata("design:paramtypes", [PublicacionesService])
], PublicacionesController);
export { PublicacionesController };
//# sourceMappingURL=publicaciones.controller.js.map