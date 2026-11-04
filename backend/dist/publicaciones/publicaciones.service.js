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
import { ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from './publicacion.schema.js';
let PublicacionesService = class PublicacionesService {
    publicacionModel;
    constructor(publicacionModel) {
        this.publicacionModel = publicacionModel;
    }
    serializarPublicacion(publicacion) {
        return {
            id: publicacion._id ? publicacion._id.toString() : publicacion.id,
            titulo: publicacion.titulo,
            contenido: publicacion.contenido,
            imagenUrl: publicacion.imagenUrl,
            autorId: publicacion.autorId,
            autorNombre: publicacion.autorNombre,
            autorEmail: publicacion.autorEmail,
            creadoEn: publicacion.creadoEn,
            actualizadoEn: publicacion.actualizadoEn,
        };
    }
    async listarPublicaciones() {
        const publicaciones = await this.publicacionModel
            .find()
            .sort({ creadoEn: -1 })
            .lean()
            .exec();
        return publicaciones.map((publicacion) => this.serializarPublicacion(publicacion));
    }
    async crearPublicacion(dto, usuario) {
        const nuevaPublicacion = await this.publicacionModel.create({
            titulo: dto.titulo.trim(),
            contenido: dto.contenido.trim(),
            imagenUrl: dto.imagenUrl?.trim(),
            autorId: usuario.sub,
            autorNombre: usuario.email.split('@')[0],
            autorEmail: usuario.email,
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
        return this.serializarPublicacion(nuevaPublicacion.toObject());
    }
    async obtenerPublicacion(id) {
        const publicacion = await this.publicacionModel.findById(id).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return this.serializarPublicacion(publicacion.toObject());
    }
    async actualizarPublicacion(id, dto, usuario) {
        const publicacion = await this.publicacionModel.findById(id).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
        }
        const publicacionActualizada = await this.publicacionModel
            .findByIdAndUpdate(id, {
            titulo: dto.titulo?.trim() ?? publicacion.titulo,
            contenido: dto.contenido?.trim() ?? publicacion.contenido,
            imagenUrl: dto.imagenUrl?.trim() ?? publicacion.imagenUrl,
            actualizadoEn: new Date(),
        }, { new: true })
            .exec();
        if (!publicacionActualizada) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return this.serializarPublicacion(publicacionActualizada.toObject());
    }
    async eliminarPublicacion(id, usuario) {
        const publicacion = await this.publicacionModel.findById(id).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
        }
        await this.publicacionModel.findByIdAndDelete(id).exec();
        return {
            mensaje: 'Publicación eliminada correctamente.',
            id,
        };
    }
    async actualizarImagen(id, usuario, imagenUrl) {
        const publicacion = await this.publicacionModel.findById(id).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés actualizar una publicación que no te pertenece.');
        }
        const publicacionActualizada = await this.publicacionModel
            .findByIdAndUpdate(id, {
            imagenUrl,
            actualizadoEn: new Date(),
        }, { new: true })
            .exec();
        if (!publicacionActualizada) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return this.serializarPublicacion(publicacionActualizada.toObject());
    }
};
PublicacionesService = __decorate([
    Injectable(),
    __param(0, InjectModel(Publicacion.name)),
    __metadata("design:paramtypes", [Model])
], PublicacionesService);
export { PublicacionesService };
//# sourceMappingURL=publicaciones.service.js.map