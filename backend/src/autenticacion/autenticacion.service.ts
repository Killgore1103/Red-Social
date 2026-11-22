import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
import { Usuario, UsuarioDocument } from './usuario.schema.js';

@Injectable()
export class AutenticacionService {
  constructor(
    @InjectModel(Usuario.name) private readonly usuarioModel: Model<UsuarioDocument>,
  ) {}

  private serializarUsuario(usuario: UsuarioDocument | Record<string, any>) {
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

  async registrar(dto: RegistroDto) {
    const emailNormalizado = dto.email.trim().toLowerCase();
    const nombreUsuarioNormalizado = dto.nombreUsuario.trim().toLowerCase();
    const usuarioExistente = await this.usuarioModel
      .findOne({
        $or: [{ email: emailNormalizado }, { nombreUsuario: nombreUsuarioNormalizado }],
      })
      .exec();

    if (usuarioExistente) {
      if (usuarioExistente.email === emailNormalizado) {
        throw new ConflictException('Ya existe un usuario con ese email.');
      }

      throw new ConflictException('Ya existe un usuario con ese nombre de usuario.');
    }

    const contrasenaEncriptada = await bcrypt.hash(dto.contrasena, 10);
    const usuario = await this.usuarioModel.create({
      nombre: dto.nombre.trim(),
      apellido: dto.apellido.trim(),
      fechaNacimiento: dto.fechaNacimiento,
      biografia: dto.biografia.trim(),
      nombreUsuario: nombreUsuarioNormalizado,
      email: emailNormalizado,
      perfil: dto.perfil ?? 'usuario',
      contrasena: contrasenaEncriptada,
      imagenPerfil: dto.imagenPerfil ?? null,
      creadoEn: new Date(),
    });

    const usuarioGuardado = usuario.toObject();

    return {
      mensaje: 'Usuario registrado correctamente.',
      usuario: this.serializarUsuario(usuarioGuardado),
    };
  }

  async iniciarSesion(dto: InicioSesionDto) {
    const emailNormalizado = dto.email?.trim().toLowerCase();
    const nombreUsuarioNormalizado = dto.nombreUsuario?.trim().toLowerCase();

    const usuario = emailNormalizado
      ? await this.usuarioModel.findOne({ email: emailNormalizado }).exec()
      : await this.usuarioModel.findOne({ nombreUsuario: nombreUsuarioNormalizado }).exec();

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const contrasenaValida = await bcrypt.compare(dto.contrasena, usuario.contrasena);

    if (!contrasenaValida) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    if (usuario.habilitado === false) {
      throw new ForbiddenException('Tu cuenta está deshabilitada. Contactá a un administrador.');
    }

    const usuarioGuardado = usuario.toObject();

    return {
      mensaje: 'Inicio de sesión correcto.',
      usuario: this.serializarUsuario(usuarioGuardado),
    };
  }

  async obtenerPerfil(idUsuario: string) {
    const usuario = await this.usuarioModel.findById(idUsuario).exec();

    if (!usuario) {
      throw new NotFoundException('No se encontró el usuario.');
    }

    return this.serializarUsuario(usuario.toObject());
  }

  async validarUsuarioHabilitado(idUsuario: string): Promise<void> {
    const usuario = await this.usuarioModel.exists({ _id: idUsuario, habilitado: { $ne: false } });
    if (!usuario) throw new UnauthorizedException('Tu cuenta está deshabilitada o ya no está disponible.');
  }
}
