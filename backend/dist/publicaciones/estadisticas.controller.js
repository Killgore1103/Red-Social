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
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { GuardiaAdministrador } from '../autenticacion/guardia-administrador.js';
import { PeriodoEstadisticasDto } from './dto/periodo-estadisticas.dto.js';
import { EstadisticasService } from './estadisticas.service.js';
let EstadisticasController = class EstadisticasController {
    estadisticas;
    constructor(estadisticas) {
        this.estadisticas = estadisticas;
    }
    publicacionesPorUsuario(periodo) {
        return this.estadisticas.publicacionesPorUsuario(periodo.desde, periodo.hasta);
    }
    comentariosPorDia(periodo) {
        return this.estadisticas.comentariosPorDia(periodo.desde, periodo.hasta);
    }
    comentariosPorPublicacion(periodo) {
        return this.estadisticas.comentariosPorPublicacion(periodo.desde, periodo.hasta);
    }
};
__decorate([
    Get('publicaciones-por-usuario'),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PeriodoEstadisticasDto]),
    __metadata("design:returntype", void 0)
], EstadisticasController.prototype, "publicacionesPorUsuario", null);
__decorate([
    Get('comentarios-por-dia'),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PeriodoEstadisticasDto]),
    __metadata("design:returntype", void 0)
], EstadisticasController.prototype, "comentariosPorDia", null);
__decorate([
    Get('comentarios-por-publicacion'),
    __param(0, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [PeriodoEstadisticasDto]),
    __metadata("design:returntype", void 0)
], EstadisticasController.prototype, "comentariosPorPublicacion", null);
EstadisticasController = __decorate([
    Controller('estadisticas'),
    UseGuards(GuardiaSesion, GuardiaAdministrador),
    __metadata("design:paramtypes", [EstadisticasService])
], EstadisticasController);
export { EstadisticasController };
//# sourceMappingURL=estadisticas.controller.js.map