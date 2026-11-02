import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

interface UsuarioRegistrado {
  id: string;
  nombre: string;
  email: string;
  contrasena: string;
  rol: 'usuario' | 'administrador';
  creadoEn: string;
}

@Injectable()
export class AutenticacionService {
  private readonly usuarios = new Map<string, UsuarioRegistrado>();

  constructor(private readonly jwtService: JwtService) {}

  async registrar(dto: RegistroDto) {
    const emailNormalizado = dto.email.trim().toLowerCase();
    const usuarioExistente = [...this.usuarios.values()].find(
      (usuario) => usuario.email.toLowerCase() === emailNormalizado,
    );

    if (usuarioExistente) {
      throw new ConflictException('Ya existe un usuario con ese email.');
    }

    const contrasenaEncriptada = await bcrypt.hash(dto.contrasena, 10);
    const usuario: UsuarioRegistrado = {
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
    } satisfies SolicitanteAutenticado);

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

  async iniciarSesion(dto: InicioSesionDto) {
    const emailNormalizado = dto.email.trim().toLowerCase();
    const usuario = [...this.usuarios.values()].find(
      (registro) => registro.email.toLowerCase() === emailNormalizado,
    );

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
    } satisfies SolicitanteAutenticado);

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

  async obtenerPerfil(idUsuario: string) {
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
}
