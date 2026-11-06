var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
let SesionesService = class SesionesService {
    sesiones = new Map();
    duracion = 60 * 60 * 1000;
    nombreCookie = 'sesionRedSocial';
    leerCookie(solicitud) {
        return solicitud.headers.cookie?.split(';')
            .map((cookie) => cookie.trim())
            .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
            ?.slice(this.nombreCookie.length + 1);
    }
    crear(solicitud, respuesta, usuario) {
        const anterior = this.leerCookie(solicitud);
        if (anterior)
            this.sesiones.delete(anterior);
        for (const [id, sesion] of this.sesiones) {
            if (sesion.venceEn <= Date.now())
                this.sesiones.delete(id);
        }
        const id = randomBytes(32).toString('hex');
        this.sesiones.set(id, {
            usuario: { sub: usuario.id, email: usuario.email },
            venceEn: Date.now() + this.duracion,
        });
        respuesta.cookie(this.nombreCookie, id, {
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: this.duracion,
        });
    }
    obtenerUsuario(solicitud) {
        const id = this.leerCookie(solicitud);
        const sesion = id ? this.sesiones.get(id) : undefined;
        if (!sesion || sesion.venceEn <= Date.now()) {
            if (id)
                this.sesiones.delete(id);
            throw new UnauthorizedException('Debés iniciar sesión.');
        }
        return sesion.usuario;
    }
};
SesionesService = __decorate([
    Injectable()
], SesionesService);
export { SesionesService };
//# sourceMappingURL=sesiones.service.js.map