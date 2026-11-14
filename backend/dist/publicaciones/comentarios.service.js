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
import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { Publicacion } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
let ComentariosService = class ComentariosService {
    publicaciones;
    usuarios;
    constructor(publicaciones, usuarios) {
        this.publicaciones = publicaciones;
        this.usuarios = usuarios;
    }
    async buscar(id) {
        if (!isValidObjectId(id))
            throw new BadRequestException('El ID de la publicación no es válido.');
        const publicacion = await this.publicaciones.findOne({ _id: id, eliminada: { $ne: true } }).exec();
        if (!publicacion)
            throw new NotFoundException('No se encontró la publicación.');
        return publicacion;
    }
    async listar(id, offset, limit) {
        const publicacion = await this.buscar(id);
        const ordenados = [...publicacion.comentarios].sort((a, b) => b.creadoEn.getTime() - a.creadoEn.getTime() || String(b._id).localeCompare(String(a._id)));
        return { comentarios: ordenados.slice(offset, offset + limit), total: ordenados.length, offset, limit };
    }
    async crear(id, texto, usuarioId) {
        await this.buscar(id);
        const usuario = await this.usuarios.obtenerPorId(usuarioId);
        const comentario = {
            _id: new Types.ObjectId(), autorId: usuarioId, autor: usuario.nombreUsuario,
            texto, creadoEn: new Date(), modificado: false,
        };
        const resultado = await this.publicaciones.updateOne({ _id: id, eliminada: { $ne: true } }, { $push: { comentarios: comentario } }).exec();
        if (!resultado.matchedCount)
            throw new NotFoundException('No se encontró la publicación.');
        return comentario;
    }
    async editar(id, comentarioId, texto, usuarioId) {
        if (!isValidObjectId(comentarioId))
            throw new BadRequestException('El ID del comentario no es válido.');
        const publicacion = await this.buscar(id);
        const comentario = publicacion.comentarios.find((item) => String(item._id) === comentarioId);
        if (!comentario)
            throw new NotFoundException('No se encontró el comentario.');
        if (comentario.autorId !== usuarioId)
            throw new ForbiddenException('Solo podés editar tus comentarios.');
        const resultado = await this.publicaciones.updateOne({ _id: id, eliminada: { $ne: true }, 'comentarios._id': comentarioId }, { $set: { 'comentarios.$.texto': texto, 'comentarios.$.modificado': true } }).exec();
        if (!resultado.matchedCount)
            throw new NotFoundException('No se encontró la publicación o el comentario.');
        return { _id: comentarioId, texto, modificado: true };
    }
};
ComentariosService = __decorate([
    Injectable(),
    __param(0, InjectModel(Publicacion.name)),
    __metadata("design:paramtypes", [Model,
        UsuariosService])
], ComentariosService);
export { ComentariosService };
//# sourceMappingURL=comentarios.service.js.map