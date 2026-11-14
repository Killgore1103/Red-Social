import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Usuario, UsuarioDocument } from '../autenticacion/usuario.schema.js';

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
}
