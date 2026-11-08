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
import { Controller, BadRequestException, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { multerConfig } from '../config/multer.config.js';
import { ImagenInterceptor } from '../config/imagen.interceptor.js';
import { UsuariosService } from './usuarios.service.js';
let UsuariosController = class UsuariosController {
    usuariosService;
    constructor(usuariosService) {
        this.usuariosService = usuariosService;
    }
    async obtenerMiPerfil(solicitante) {
        return this.usuariosService.obtenerPorId(solicitante.sub);
    }
    async obtenerPerfilPorId(idUsuario) {
        return this.usuariosService.obtenerPorId(idUsuario);
    }
    async actualizarImagenPerfil(solicitante, archivo) {
        if (!archivo)
            throw new BadRequestException('Debés adjuntar una imagen.');
        const imagenPerfil = `/uploads/${archivo.filename}`;
        return this.usuariosService.actualizarImagenPerfil(solicitante.sub, imagenPerfil);
    }
};
__decorate([
    Get('mi-perfil'),
    UseGuards(GuardiaSesion),
    __param(0, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "obtenerMiPerfil", null);
__decorate([
    Get('perfil/:id'),
    UseGuards(GuardiaSesion),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "obtenerPerfilPorId", null);
__decorate([
    Post('mi-perfil/imagen'),
    UseGuards(GuardiaSesion),
    UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor),
    __param(0, Solicitante()),
    __param(1, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "actualizarImagenPerfil", null);
UsuariosController = __decorate([
    Controller('usuarios'),
    __metadata("design:paramtypes", [UsuariosService])
], UsuariosController);
export { UsuariosController };
//# sourceMappingURL=usuarios.controller.js.map