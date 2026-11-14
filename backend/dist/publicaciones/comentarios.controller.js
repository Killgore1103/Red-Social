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
import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { GuardiaSesion } from '../autenticacion/guardia-sesion.js';
import { Solicitante } from '../autenticacion/decorador-solicitante.js';
import { ComentarioDto, ListarComentariosDto } from './dto/comentario.dto.js';
import { ComentariosService } from './comentarios.service.js';
let ComentariosController = class ComentariosController {
    comentarios;
    constructor(comentarios) {
        this.comentarios = comentarios;
    }
    listar(id, consulta) {
        return this.comentarios.listar(id, consulta.offset, consulta.limit);
    }
    crear(id, dto, usuario) {
        return this.comentarios.crear(id, dto.texto, usuario.sub);
    }
    editar(id, comentarioId, dto, usuario) {
        return this.comentarios.editar(id, comentarioId, dto.texto, usuario.sub);
    }
};
__decorate([
    Get(),
    __param(0, Param('publicacionId')),
    __param(1, Query()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ListarComentariosDto]),
    __metadata("design:returntype", void 0)
], ComentariosController.prototype, "listar", null);
__decorate([
    Post(),
    __param(0, Param('publicacionId')),
    __param(1, Body()),
    __param(2, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, ComentarioDto, Object]),
    __metadata("design:returntype", void 0)
], ComentariosController.prototype, "crear", null);
__decorate([
    Put(':comentarioId'),
    __param(0, Param('publicacionId')),
    __param(1, Param('comentarioId')),
    __param(2, Body()),
    __param(3, Solicitante()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, ComentarioDto, Object]),
    __metadata("design:returntype", void 0)
], ComentariosController.prototype, "editar", null);
ComentariosController = __decorate([
    Controller('publicaciones/:publicacionId/comentarios'),
    UseGuards(GuardiaSesion),
    __metadata("design:paramtypes", [ComentariosService])
], ComentariosController);
export { ComentariosController };
//# sourceMappingURL=comentarios.controller.js.map