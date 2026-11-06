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
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { GuardiaJwt } from '../autenticacion/guardia-jwt.js';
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
};
__decorate([
    Get('mi-perfil'),
    UseGuards(GuardiaJwt),
    __param(0, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "obtenerMiPerfil", null);
__decorate([
    Get('perfil/:id'),
    UseGuards(GuardiaJwt),
    __param(0, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UsuariosController.prototype, "obtenerPerfilPorId", null);
UsuariosController = __decorate([
    Controller('usuarios'),
    __metadata("design:paramtypes", [UsuariosService])
], UsuariosController);
export { UsuariosController };
//# sourceMappingURL=usuarios.controller.js.map