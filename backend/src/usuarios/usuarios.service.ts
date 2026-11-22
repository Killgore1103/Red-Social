import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Usuario, UsuarioDocument } from '../autenticacion/usuario.schema.js';
import type { EditarPerfilDto } from './dto/editar-perfil.dto.js';

@Injectable()
export class UsuariosService {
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

  async actualizarImagenPerfil(idUsuario: string, imagenPerfil: string) {
    const usuario = await this.usuarioModel.findByIdAndUpdate(
      idUsuario,
      { imagenPerfil },
      { new: true },
    ).exec();

    if (!usuario) {
      throw new NotFoundException('No se encontró el usuario.');
    }

    return this.serializarUsuario(usuario.toObject());
  }

  async actualizarPerfil(idUsuario: string, dto: EditarPerfilDto) {
    try {
      const usuario = await this.usuarioModel.findByIdAndUpdate(idUsuario, { $set: {
        nombre: dto.nombre, apellido: dto.apellido, nombreUsuario: dto.nombreUsuario,
        email: dto.email, fechaNacimiento: dto.fechaNacimiento, biografia: dto.biografia,
      } }, { new: true, runValidators: true }).exec();
      if (!usuario) throw new NotFoundException('No se encontró el usuario.');
      return this.serializarUsuario(usuario.toObject());
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new ConflictException('El correo o el nombre de usuario ya está en uso.');
      }
      throw error;
    }
  }

  async obtenerPorId(idUsuario: string) {
    const usuario = await this.usuarioModel.findById(idUsuario).exec();

    if (!usuario) {
      throw new NotFoundException('No se encontró el usuario.');
    }

    return this.serializarUsuario(usuario.toObject());
  }

  async obtenerNombresUsuario(ids: string[]): Promise<Map<string, string>> {
    const unicos = [...new Set(ids)];
    if (!unicos.length) return new Map();
    const usuarios = await this.usuarioModel.find({ _id: { $in: unicos } })
      .select('nombreUsuario').lean().exec();
    return new Map(usuarios.map((usuario) => [usuario._id.toString(), usuario.nombreUsuario]));
  }

  async listarUsuarios() {
    const usuarios = await this.usuarioModel.find().select('-contrasena')
      .sort({ nombreUsuario: 1, _id: 1 }).lean().exec();
    return usuarios.map((usuario) => this.serializarUsuario(usuario));
  }

  async cambiarHabilitacion(id: string, habilitado: boolean) {
    if (!isValidObjectId(id)) throw new BadRequestException('El ID del usuario no es válido.');
    const usuario = await this.usuarioModel.findByIdAndUpdate(id, { $set: { habilitado } }, { new: true }).exec();
    if (!usuario) throw new NotFoundException('No se encontró el usuario.');
    return this.serializarUsuario(usuario.toObject());
  }
}
