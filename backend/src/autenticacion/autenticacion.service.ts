import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
import { Usuario, UsuarioDocument } from './usuario.schema.js';

@Injectable()
export class AutenticacionService {
  constructor(
    private readonly jwtService: JwtService,
    @InjectModel(Usuario.name) private readonly usuarioModel: Model<UsuarioDocument>,
  ) {}

  private serializarUsuario(usuario: UsuarioDocument | Record<string, any>) {
    const id = usuario._id ? usuario._id.toString() : usuario.id;

    return {
      id,
      nombre: usuario.nombre,
      nombreUsuario: usuario.nombreUsuario,
      email: usuario.email,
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
      nombreUsuario: nombreUsuarioNormalizado,
      email: emailNormalizado,
      contrasena: contrasenaEncriptada,
      imagenPerfil: dto.imagenPerfil ?? null,
      creadoEn: new Date(),
    });

    const usuarioGuardado = usuario.toObject();
    const token = await this.jwtService.signAsync({
      sub: usuarioGuardado._id.toString(),
      email: usuarioGuardado.email,
    } satisfies SolicitanteAutenticado);

    return {
      mensaje: 'Usuario registrado correctamente.',
      token,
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

    const usuarioGuardado = usuario.toObject();
    const token = await this.jwtService.signAsync({
      sub: usuarioGuardado._id.toString(),
      email: usuarioGuardado.email,
    } satisfies SolicitanteAutenticado);

    return {
      mensaje: 'Inicio de sesión correcto.',
      token,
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
}
