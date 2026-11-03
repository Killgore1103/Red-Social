var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { ForbiddenException, Injectable, NotFoundException, } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
let PublicacionesService = class PublicacionesService {
    publicaciones = new Map();
    listarPublicaciones() {
        return [...this.publicaciones.values()].sort((a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime());
    }
    crearPublicacion(dto, usuario) {
        const nuevaPublicacion = {
            id: randomUUID(),
            titulo: dto.titulo.trim(),
            contenido: dto.contenido.trim(),
            imagenUrl: dto.imagenUrl?.trim(),
            autorId: usuario.sub,
            autorNombre: usuario.email.split('@')[0],
            autorEmail: usuario.email,
            creadoEn: new Date().toISOString(),
            actualizadoEn: new Date().toISOString(),
        };
        this.publicaciones.set(nuevaPublicacion.id, nuevaPublicacion);
        return nuevaPublicacion;
    }
    obtenerPublicacion(id) {
        const publicacion = this.publicaciones.get(id);
        if (!publicacion) {
            throw new NotFoundException('No se encontró la publicación.');
        }
        return publicacion;
    }
    actualizarPublicacion(id, dto, usuario) {
        const publicacion = this.obtenerPublicacion(id);
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
        }
        const publicacionActualizada = {
            ...publicacion,
            titulo: dto.titulo?.trim() ?? publicacion.titulo,
            contenido: dto.contenido?.trim() ?? publicacion.contenido,
            imagenUrl: dto.imagenUrl?.trim() ?? publicacion.imagenUrl,
            actualizadoEn: new Date().toISOString(),
        };
        this.publicaciones.set(id, publicacionActualizada);
        return publicacionActualizada;
    }
    eliminarPublicacion(id, usuario) {
        const publicacion = this.obtenerPublicacion(id);
        if (publicacion.autorId !== usuario.sub) {
            throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
        }
        this.publicaciones.delete(id);
        return {
            mensaje: 'Publicación eliminada correctamente.',
            id,
        };
    }
};
PublicacionesService = __decorate([
    Injectable()
], PublicacionesService);
export { PublicacionesService };
//# sourceMappingURL=publicaciones.service.js.map