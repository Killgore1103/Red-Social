var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
let GuardiaJwt = class GuardiaJwt {
    jwtService;
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    async canActivate(contexto) {
        const solicitud = contexto.switchToHttp().getRequest();
        const cabecera = solicitud.headers.authorization;
        if (!cabecera || typeof cabecera !== 'string' || !cabecera.startsWith('Bearer ')) {
            throw new UnauthorizedException('Falta el token de autenticación.');
        }
        const token = cabecera.replace('Bearer ', '').trim();
        try {
            const payload = await this.jwtService.verifyAsync(token);
            solicitud.usuario = payload;
            return true;
        }
        catch {
            throw new UnauthorizedException('El token es inválido o expiró.');
        }
    }
};
GuardiaJwt = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService])
], GuardiaJwt);
export { GuardiaJwt };
//# sourceMappingURL=guardia-jwt.js.map