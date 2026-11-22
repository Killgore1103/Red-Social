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
import { Controller, Delete, HttpCode, BadRequestException, Body, Get, Param, Post, Put, Res, UploadedFile, UseGuards, UseInterceptors, } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { GuardiaAdministrador } from '../autenticacion/guardia-administrador.js';
import { multerConfig } from '../config/multer.config.js';
import { ImagenInterceptor } from '../config/imagen.interceptor.js';
import { UsuariosService } from './usuarios.service.js';
import { EditarPerfilDto } from './dto/editar-perfil.dto.js';
import { SesionesService } from '../autenticacion/sesiones.service.js';
import { AutenticacionService } from '../autenticacion/autenticacion.service.js';
import { RegistroDto } from '../autenticacion/dto/registro.dto.js';
let UsuariosController = class UsuariosController {
    usuariosService;
    sesionesService;
    autenticacion;
    constructor(usuariosService, sesionesService, autenticacion) {
        this.usuariosService = usuariosService;
        this.sesionesService = sesionesService;
        this.autenticacion = autenticacion;
    }
    crearUsuario(dto, archivo) {
        return this.autenticacion.registrar({ ...dto, imagenPerfil: archivo?.path ?? dto.imagenPerfil });
    }
    listarUsuarios() {
        return this.usuariosService.listarUsuarios();
    }
    deshabilitar(id) {
        return this.usuariosService.cambiarHabilitacion(id, false);
    }
    habilitar(id) {
        return this.usuariosService.cambiarHabilitacion(id, true);
    }
    async editarMiPerfil(solicitante, dto, respuesta) {
        const usuario = await this.usuariosService.actualizarPerfil(solicitante.sub, dto);
        const venceEn = await this.sesionesService.crear(respuesta, usuario);
        return { ...usuario, venceEn };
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
        const imagenPerfil = archivo.path;
        return this.usuariosService.actualizarImagenPerfil(solicitante.sub, imagenPerfil);
    }
};
__decorate([
    Post(),
    UseGuards(GuardiaSesion, GuardiaAdministrador),
    UseInterceptors(FileInterceptor('imagen', multerConfig), ImagenInterceptor),
    __param(0, Body()),
    __param(1, UploadedFile()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegistroDto, Object]),
    __metadata("design:returntype", void 0)
], UsuariosController.prototype, "crearUsuario", null);
__decorate([
    Get(),
    UseGuards(GuardiaSesion, GuardiaAdministrador),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], UsuariosController.prototype, "listarUsuarios", null);
__decorate([
    Delete(':id'),
    UseGuards(GuardiaSesion, GuardiaAdministrador),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsuariosController.prototype, "deshabilitar", null);
__decorate([
    Post(':id/habilitar'),
    HttpCode(200),
    UseGuards(GuardiaSesion, GuardiaAdministrador),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], UsuariosController.prototype, "habilitar", null);
__decorate([
    Put('mi-perfil'),
    UseGuards(GuardiaSesion),
    __param(0, Solicitante()),
    __param(1, Body()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, EditarPerfilDto, Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "editarMiPerfil", null);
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
    __metadata("design:paramtypes", [UsuariosService, SesionesService,
        AutenticacionService])
], UsuariosController);
export { UsuariosController };
//# sourceMappingURL=usuarios.controller.js.map