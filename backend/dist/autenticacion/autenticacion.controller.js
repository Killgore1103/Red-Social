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
import { Body, Controller, Get, Post, Req, Res, UseGuards, } from '@nestjs/common';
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
    async registrar(dto, solicitud, respuesta) {
        const resultado = await this.autenticacionService.registrar(dto);
        await this.sesionesService.crear(solicitud, respuesta, resultado.usuario);
        return resultado;
    }
    async iniciarSesion(dto, solicitud, respuesta) {
        const resultado = await this.autenticacionService.iniciarSesion(dto);
        await this.sesionesService.crear(solicitud, respuesta, resultado.usuario);
        return resultado;
    }
    async obtenerMiPerfil(solicitante) {
        return this.autenticacionService.obtenerPerfil(solicitante.sub);
    }
};
__decorate([
    Post('registro'),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegistroDto, Object, Object]),
    __metadata("design:returntype", Promise)
], AutenticacionController.prototype, "registrar", null);
__decorate([
    Post('iniciar-sesion'),
    __param(0, Body()),
    __param(1, Req()),
    __param(2, Res({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [InicioSesionDto, Object, Object]),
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
AutenticacionController = __decorate([
    Controller('autenticacion'),
    __metadata("design:paramtypes", [AutenticacionService,
        SesionesService])
], AutenticacionController);
export { AutenticacionController };
//# sourceMappingURL=autenticacion.controller.js.map