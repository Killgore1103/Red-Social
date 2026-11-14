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
import { ConflictException, ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
let PublicacionesService = class PublicacionesService {
    publicacionModel;
    usuariosService;
    constructor(publicacionModel, usuariosService) {
        this.publicacionModel = publicacionModel;
        this.usuariosService = usuariosService;
    }
    async serializarPublicacion(publicacion, usuarioId, nombres) {
        const doc = publicacion;
        const cuerpo = doc.cuerpo ?? doc.contenido ?? doc.mensaje ?? '';
        const autores = nombres ?? await this.usuariosService.obtenerNombresUsuario([doc.autorId]);
        const autor = autores.get(doc.autorId) ?? 'Usuario';
        return {
            id: doc._id ? doc._id.toString() : doc.id,
            titulo: doc.titulo,
            cuerpo,
            contenido: cuerpo,
            mensaje: cuerpo,
            imagen: doc.imagenUrl ?? doc.imagen,
            imagenUrl: doc.imagenUrl ?? doc.imagen,
            autor: autor,
            autorId: doc.autorId,
            autorEmail: doc.autorEmail,
            fecha: doc.creadoEn,
            datetime: doc.creadoEn,
            cantidadLikes: doc.cantidadLikes ?? 0,
            meGusta: usuarioId ? (doc.likes ?? []).includes(usuarioId) : false,
            comentarios: doc.comentarios ?? [],
            creadoEn: doc.creadoEn,
            actualizadoEn: doc.actualizadoEn,
        };
    }
    filtroListado(autorId) {
        return { eliminada: { $ne: true }, ...(autorId ? { autorId } : {}) };
    }
    async contarPublicaciones(autorId) {
        return this.publicacionModel.countDocuments(this.filtroListado(autorId)).exec();
    }
    async listarPublicaciones(usuarioId, orden = 'fecha', opciones = {}) {
        const ordenamiento = orden === 'likes'
            ? { cantidadLikes: -1, creadoEn: -1, _id: -1 }
            : { creadoEn: -1, _id: -1 };
        const publicaciones = await this.publicacionModel
            .find(this.filtroListado(opciones.autorId))
            .sort(ordenamiento)
            .skip(opciones.offset ?? 0)
            .limit(opciones.limit ?? 10)
            .lean()
            .exec();
        const nombres = await this.usuariosService.obtenerNombresUsuario(publicaciones.map((publicacion) => publicacion.autorId));
        return Promise.all(publicaciones.map((publicacion) => this.serializarPublicacion(publicacion, usuarioId, nombres)));
    }
    async crearPublicacion(dto, usuario, imagenSubida) {
        const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? '').trim();
        const nuevaPublicacion = await this.publicacionModel.create({
            titulo: dto.titulo.trim(),
            cuerpo,
            imagenUrl: imagenSubida ?? dto.imagenUrl?.trim() ?? dto.imagen?.trim() ?? null,
            autorId: usuario.sub,
            autorEmail: usuario.email,
            cantidadLikes: 0,
            comentarios: [],
            creadoEn: new Date(),
            actualizadoEn: new Date(),
        });
        return this.serializarPublicacion(nuevaPublicacion.toObject());
    }
    async obtenerPublicacion(id, usuarioId) {
        const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return this.serializarPublicacion(publicacion.toObject(), usuarioId);
    }
    async cambiarLike(id, usuarioId, darLike) {
        const publicacion = await this.publicacionModel.findOneAndUpdate({
            _id: id,
            eliminada: { $ne: true },
            likes: darLike ? { $ne: usuarioId } : usuarioId,
        }, [
            { $set: { likes: {
                        [darLike ? '$setUnion' : '$setDifference']: [{ $ifNull: ['$likes', []] }, [usuarioId]],
                    } } },
            { $set: { cantidadLikes: { $size: '$likes' } } },
        ], { new: true, updatePipeline: true }).exec();
        if (!publicacion) {
            await this.obtenerPublicacion(id, usuarioId);
            throw new ConflictException(darLike
                ? 'Ya le diste me gusta a esta publicación.'
                : 'No le habías dado me gusta a esta publicación.');
        }
        return this.serializarPublicacion(publicacion.toObject(), usuarioId);
    }
    async actualizarPublicacion(id, dto, usuario) {
        const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
        }
        const doc = publicacion;
        const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? doc.cuerpo ?? doc.contenido ?? '').trim();
        const publicacionActualizada = await this.publicacionModel
            .findOneAndUpdate({ _id: id, eliminada: { $ne: true } }, {
            titulo: dto.titulo?.trim() ?? doc.titulo,
            cuerpo,
            imagenUrl: dto.imagenUrl?.trim() ?? dto.imagen?.trim() ?? doc.imagenUrl,
            actualizadoEn: new Date(),
        }, { new: true })
            .exec();
        if (!publicacionActualizada) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return this.serializarPublicacion(publicacionActualizada.toObject());
    }
    async eliminarPublicacion(id, usuario) {
        const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            const solicitante = await this.usuariosService.obtenerPorId(usuario.sub);
            if (solicitante.perfil !== 'administrador') {
                throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
            }
        }
        const eliminada = await this.publicacionModel.findOneAndUpdate({ _id: id, eliminada: { $ne: true } }, { $set: { eliminada: true, actualizadoEn: new Date() } }, { new: true }).exec();
        if (!eliminada) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return {
            mensaje: 'Publicación eliminada correctamente.',
            id,
        };
    }
    async actualizarImagen(id, usuario, imagenUrl) {
        const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés actualizar una publicación que no te pertenece.');
        }
        const publicacionActualizada = await this.publicacionModel
            .findOneAndUpdate({ _id: id, eliminada: { $ne: true } }, {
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
    __metadata("design:paramtypes", [Model,
        UsuariosService])
], PublicacionesService);
export { PublicacionesService };
//# sourceMappingURL=publicaciones.service.js.map