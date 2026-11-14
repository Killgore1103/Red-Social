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
import { Body, Controller, Get, HttpCode, Post, Res, UseGuards, } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { Solicitante } from './decorador-solicitante.js';
import { GuardiaSesion } from './guardia-sesion.js';
import { AutenticacionService } from './autenticacion.service.js';
let AutenticacionController = class AutenticacionController {
    autenticacionService;
    sesionesService;
    constructor(autenticacionService, sesionesService) {
        this.autenticacionService = autenticacionService;
        this.sesionesService = sesionesService;
    }
    async registrar(dto, respuesta) {
        const resultado = await this.autenticacionService.registrar(dto);
        const venceEn = await this.sesionesService.crear(respuesta, resultado.usuario);
        return { ...resultado, venceEn };
    }
    async iniciarSesion(dto, respuesta) {
        const resultado = await this.autenticacionService.iniciarSesion(dto);
        const venceEn = await this.sesionesService.crear(respuesta, resultado.usuario);
        return { ...resultado, venceEn };
    }
    async obtenerMiPerfil(solicitante) {
        const perfil = await this.autenticacionService.obtenerPerfil(solicitante.sub);
        return { ...perfil, venceEn: solicitante.exp * 1000 };
    }
    cerrarSesion(respuesta) {
        this.sesionesService.cerrar(respuesta);
        return { mensaje: 'Sesión cerrada.' };
    }
    async autorizar(usuario) {
        const perfil = await this.autenticacionService.obtenerPerfil(usuario.sub);
        return { ...perfil, venceEn: usuario.exp * 1000 };
    }
    async refrescar(usuario, respuesta) {
        const venceEn = await this.sesionesService.refrescar(respuesta, usuario);
        return { mensaje: 'Sesión extendida por 15 minutos.', venceEn };
    }
};
__decorate([
    Post('registro'),
    __param(0, Body()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegistroDto, Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "registrar", null);
__decorate([
    Post('iniciar-sesion'),
    __param(0, Body()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [InicioSesionDto, Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "iniciarSesion", null);
__decorate([
    Get('mi-perfil'),
    UseGuards(GuardiaSesion),
    __param(0, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "obtenerMiPerfil", null);
__decorate([
    Post('cerrar-sesion'),
    HttpCode(200),
    __param(0, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AutenticacionController.prototype, "cerrarSesion", null);
__decorate([
    Post('autorizar'),
    HttpCode(200),
    UseGuards(GuardiaSesion),
    __param(0, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "autorizar", null);
__decorate([
    Post('refrescar'),
    HttpCode(200),
    UseGuards(GuardiaSesion),
    __param(0, Solicitante()),
    __param(1, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "refrescar", null);
AutenticacionController = __decorate([
    Controller('autenticacion'),
    __metadata("design:paramtypes", [AutenticacionService,
        SesionesService])
], AutenticacionController);
export { AutenticacionController };
//# sourceMappingURL=autenticacion.controller.js.map