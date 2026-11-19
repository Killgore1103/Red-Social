var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
let SesionesService = class SesionesService {
    jwt;
    constructor(jwt) {
        this.jwt = jwt;
    }
    duracionMinutos = 2;
    duracion = this.duracionMinutos * 60 * 1000;
    nombreCookie = 'sesionRedSocial';
    leerCookie(solicitud) {
        return solicitud.headers.cookie?.split(';')
            .map((cookie) => cookie.trim())
            .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
            ?.slice(this.nombreCookie.length + 1);
    }
    async crear(respuesta, usuario) {
        return this.refrescar(respuesta, { sub: usuario.id, email: usuario.email, perfil: usuario.perfil });
    }
    async refrescar(respuesta, usuario) {
        const token = await this.jwt.signAsync({ sub: usuario.sub, email: usuario.email, perfil: usuario.perfil }, { expiresIn: this.duracion / 1000 });
        respuesta.cookie(this.nombreCookie, token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
            path: '/',
            maxAge: this.duracion,
        });
        return this.jwt.decode(token).exp * 1000;
    }
    async obtenerUsuario(solicitud) {
        const token = this.leerCookie(solicitud);
        if (!token)
            throw new UnauthorizedException('Debés iniciar sesión.');
        try {
            const usuario = await this.jwt.verifyAsync(token);
            if (!usuario.sub || !usuario.email || typeof usuario.exp !== 'number' || !['usuario', 'administrador'].includes(usuario.perfil ?? '')) {
                throw new Error('Datos del token inválidos.');
            }
            return { sub: usuario.sub, email: usuario.email, perfil: usuario.perfil, exp: usuario.exp };
        }
        catch {
            throw new UnauthorizedException('La sesión es inválida o venció. Iniciá sesión nuevamente.');
        }
    }
    cerrar(respuesta) {
        respuesta.clearCookie(this.nombreCookie, {
            httpOnly: true,
            sameSite: 'lax',
            secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
            path: '/',
        });
    }
};
SesionesService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService])
], SesionesService);
export { SesionesService };
//# sourceMappingURL=sesiones.service.js.map