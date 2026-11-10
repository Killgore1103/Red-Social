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
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sesion } from './sesion.schema.js';
let SesionesService = class SesionesService {
    sesiones;
    constructor(sesiones) {
        this.sesiones = sesiones;
    }
    duracionMinutos = 10;
    duracion = this.duracionMinutos * 60 * 1000;
    nombreCookie = 'sesionRedSocial';
    leerCookie(solicitud) {
        return solicitud.headers.cookie?.split(';')
            .map((cookie) => cookie.trim())
            .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
            ?.slice(this.nombreCookie.length + 1);
    }
    resumir(id) {
        return createHash('sha256').update(id).digest('hex');
    }
    async crear(solicitud, respuesta, usuario) {
        const anterior = this.leerCookie(solicitud);
        const id = randomBytes(32).toString('hex');
        await this.sesiones.create({
            identificador: this.resumir(id), usuarioId: usuario.id, email: usuario.email,
            venceEn: new Date(Date.now() + this.duracion),
        });
        if (anterior)
            await this.sesiones.deleteOne({ identificador: this.resumir(anterior) }).exec();
        respuesta.cookie(this.nombreCookie, id, {
            httpOnly: true,
            sameSite: 'lax',
            secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: this.duracion,
        });
    }
    async obtenerUsuario(solicitud) {
        const id = this.leerCookie(solicitud);
        if (!id || !/^[a-f0-9]{64}$/.test(id))
            throw new UnauthorizedException('Debés iniciar sesión.');
        const sesion = await this.sesiones.findOne({
            identificador: this.resumir(id), venceEn: { $gt: new Date(Date.now()) },
        }).lean().exec();
        if (!sesion)
            throw new UnauthorizedException('Debés iniciar sesión.');
        return { sub: sesion.usuarioId, email: sesion.email };
    }
};
SesionesService = __decorate([
    Injectable(),
    __param(0, InjectModel(Sesion.name)),
    __metadata("design:paramtypes", [Model])
], SesionesService);
export { SesionesService };
//# sourceMappingURL=sesiones.service.js.map