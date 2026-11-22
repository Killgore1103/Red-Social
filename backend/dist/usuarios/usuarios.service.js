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
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Usuario } from '../autenticacion/usuario.schema.js';
let UsuariosService = class UsuariosService {
    usuarioModel;
    constructor(usuarioModel) {
        this.usuarioModel = usuarioModel;
    }
    serializarUsuario(usuario) {
        const id = usuario._id ? usuario._id.toString() : usuario.id;
        return {
            id,
            nombre: usuario.nombre,
            apellido: usuario.apellido ?? '',
            fechaNacimiento: usuario.fechaNacimiento ?? null,
            biografia: usuario.biografia ?? '',
            nombreUsuario: usuario.nombreUsuario,
            email: usuario.email,
            perfil: usuario.perfil ?? 'usuario',
            habilitado: usuario.habilitado !== false,
            imagenPerfil: usuario.imagenPerfil ?? null,
            creadoEn: usuario.creadoEn,
        };
    }
    async actualizarImagenPerfil(idUsuario, imagenPerfil) {
        const usuario = await this.usuarioModel.findByIdAndUpdate(idUsuario, { imagenPerfil }, { new: true }).exec();
        if (!usuario) {
            throw new NotFoundException('No se encontró el usuario.');
        }
        return this.serializarUsuario(usuario.toObject());
    }
    async actualizarPerfil(idUsuario, dto) {
        try {
            const usuario = await this.usuarioModel.findByIdAndUpdate(idUsuario, { $set: {
                    nombre: dto.nombre, apellido: dto.apellido, nombreUsuario: dto.nombreUsuario,
                    email: dto.email, fechaNacimiento: dto.fechaNacimiento, biografia: dto.biografia,
                } }, { new: true, runValidators: true }).exec();
            if (!usuario)
                throw new NotFoundException('No se encontró el usuario.');
            return this.serializarUsuario(usuario.toObject());
        }
        catch (error) {
            if (error.code === 11000) {
                throw new ConflictException('El correo o el nombre de usuario ya está en uso.');
            }
            throw error;
        }
    }
    async obtenerPorId(idUsuario) {
        const usuario = await this.usuarioModel.findById(idUsuario).exec();
        if (!usuario) {
            throw new NotFoundException('No se encontró el usuario.');
        }
        return this.serializarUsuario(usuario.toObject());
    }
    async obtenerNombresUsuario(ids) {
        const unicos = [...new Set(ids)];
        if (!unicos.length)
            return new Map();
        const usuarios = await this.usuarioModel.find({ _id: { $in: unicos } })
            .select('nombreUsuario').lean().exec();
        return new Map(usuarios.map((usuario) => [usuario._id.toString(), usuario.nombreUsuario]));
    }
    async listarUsuarios() {
        const usuarios = await this.usuarioModel.find().select('-contrasena')
            .sort({ nombreUsuario: 1, _id: 1 }).lean().exec();
        return usuarios.map((usuario) => this.serializarUsuario(usuario));
    }
    async cambiarHabilitacion(id, habilitado) {
        if (!isValidObjectId(id))
            throw new BadRequestException('El ID del usuario no es válido.');
        const usuario = await this.usuarioModel.findByIdAndUpdate(id, { $set: { habilitado } }, { new: true }).exec();
        if (!usuario)
            throw new NotFoundException('No se encontró el usuario.');
        return this.serializarUsuario(usuario.toObject());
    }
};
UsuariosService = __decorate([
    Injectable(),
    __param(0, InjectModel(Usuario.name)),
    __metadata("design:paramtypes", [Model])
], UsuariosService);
export { UsuariosService };
//# sourceMappingURL=usuarios.service.js.map