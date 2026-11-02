var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { ConflictException, Injectable, NotFoundException, UnauthorizedException, } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
let AutenticacionService = class AutenticacionService {
    jwtService;
    usuarios = new Map();
    constructor(jwtService) {
        this.jwtService = jwtService;
    }
    async registrar(dto) {
        const emailNormalizado = dto.email.trim().toLowerCase();
        const usuarioExistente = [...this.usuarios.values()].find((usuario) => usuario.email.toLowerCase() === emailNormalizado);
        if (usuarioExistente) {
            throw new ConflictException('Ya existe un usuario con ese email.');
        }
        const contrasenaEncriptada = await bcrypt.hash(dto.contrasena, 10);
        const usuario = {
            id: randomUUID(),
            nombre: dto.nombre.trim(),
            email: emailNormalizado,
            contrasena: contrasenaEncriptada,
            rol: 'usuario',
            creadoEn: new Date().toISOString(),
        };
        this.usuarios.set(usuario.id, usuario);
        const token = await this.jwtService.signAsync({
            sub: usuario.id,
            email: usuario.email,
            rol: usuario.rol,
        });
        return {
            mensaje: 'Usuario registrado correctamente.',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                creadoEn: usuario.creadoEn,
            },
        };
    }
    async iniciarSesion(dto) {
        const emailNormalizado = dto.email.trim().toLowerCase();
        const usuario = [...this.usuarios.values()].find((registro) => registro.email.toLowerCase() === emailNormalizado);
        if (!usuario) {
            throw new UnauthorizedException('Credenciales inválidas.');
        }
        const contrasenaValida = await bcrypt.compare(dto.contrasena, usuario.contrasena);
        if (!contrasenaValida) {
            throw new UnauthorizedException('Credenciales inválidas.');
        }
        const token = await this.jwtService.signAsync({
            sub: usuario.id,
            email: usuario.email,
            rol: usuario.rol,
        });
        return {
            mensaje: 'Inicio de sesión correcto.',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol,
                creadoEn: usuario.creadoEn,
            },
        };
    }
    async obtenerPerfil(idUsuario) {
        const usuario = this.usuarios.get(idUsuario);
        if (!usuario) {
            throw new NotFoundException('No se encontró el usuario.');
        }
        return {
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol,
            creadoEn: usuario.creadoEn,
        };
    }
};
AutenticacionService = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [JwtService])
], AutenticacionService);
export { AutenticacionService };
//# sourceMappingURL=autenticacion.service.js.map