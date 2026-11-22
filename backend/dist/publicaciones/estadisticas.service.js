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
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
let EstadisticasService = class EstadisticasService {
    publicaciones;
    usuarios;
    constructor(publicaciones, usuarios) {
        this.publicaciones = publicaciones;
        this.usuarios = usuarios;
    }
    async publicacionesPorUsuario(desde, hasta) {
        const { inicio, fin } = this.periodo(desde, hasta);
        const publicaciones = await this.publicaciones.find({ creadoEn: { $gte: inicio, $lt: fin } })
            .select('autorId').lean().exec();
        const cantidades = new Map();
        for (const publicacion of publicaciones) {
            cantidades.set(publicacion.autorId, (cantidades.get(publicacion.autorId) ?? 0) + 1);
        }
        const usuarios = await this.usuarios.listarUsuarios();
        return usuarios.map(usuario => ({
            usuarioId: usuario.id, nombreUsuario: usuario.nombreUsuario, cantidad: cantidades.get(usuario.id) ?? 0,
        }));
    }
    periodo(desde, hasta) {
        if (desde > hasta)
            throw new BadRequestException('La fecha desde no puede ser posterior a hasta.');
        const inicio = new Date(`${desde}T00:00:00.000Z`);
        const fin = new Date(`${hasta}T00:00:00.000Z`);
        fin.setUTCDate(fin.getUTCDate() + 1);
        return { inicio, fin };
    }
    async comentariosPorDia(desde, hasta) {
        const { inicio, fin } = this.periodo(desde, hasta);
        const publicaciones = await this.publicaciones.find({ 'comentarios.creadoEn': { $gte: inicio, $lt: fin } })
            .select('comentarios').lean().exec();
        const dias = new Map();
        for (const dia = new Date(inicio); dia < fin; dia.setUTCDate(dia.getUTCDate() + 1)) {
            dias.set(dia.toISOString().slice(0, 10), 0);
        }
        for (const publicacion of publicaciones) {
            for (const comentario of publicacion.comentarios) {
                const fecha = comentario.creadoEn.toISOString().slice(0, 10);
                if (dias.has(fecha))
                    dias.set(fecha, dias.get(fecha) + 1);
            }
        }
        return [...dias].map(([fecha, cantidad]) => ({ fecha, cantidad }));
    }
    async comentariosPorPublicacion(desde, hasta) {
        const { inicio, fin } = this.periodo(desde, hasta);
        const publicaciones = await this.publicaciones.find({ 'comentarios.creadoEn': { $gte: inicio, $lt: fin } })
            .select('titulo comentarios').sort({ creadoEn: 1, _id: 1 }).lean().exec();
        return publicaciones.map(publicacion => ({
            publicacionId: publicacion._id.toString(), titulo: publicacion.titulo,
            cantidad: publicacion.comentarios.filter(comentario => comentario.creadoEn >= inicio && comentario.creadoEn < fin).length,
        })).filter(publicacion => publicacion.cantidad > 0);
    }
};
EstadisticasService = __decorate([
    Injectable(),
    __param(0, InjectModel(Publicacion.name)),
    __metadata("design:paramtypes", [Model,
        UsuariosService])
], EstadisticasService);
export { EstadisticasService };
//# sourceMappingURL=estadisticas.service.js.map