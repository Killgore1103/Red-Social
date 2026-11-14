import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, Types } from 'mongoose';
import { Publicacion, type PublicacionDocument } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class ComentariosService {
  constructor(
    @InjectModel(Publicacion.name) private readonly publicaciones: Model<PublicacionDocument>,
    private readonly usuarios: UsuariosService,
  ) {}

  private async buscar(id: string) {
    if (!isValidObjectId(id)) throw new BadRequestException('El ID de la publicación no es válido.');
    const publicacion = await this.publicaciones.findOne({ _id: id, eliminada: { $ne: true } }).exec();
    if (!publicacion) throw new NotFoundException('No se encontró la publicación.');
    return publicacion;
  }

  async listar(id: string, offset: number, limit: number) {
    const publicacion = await this.buscar(id);
    const ordenados = [...publicacion.comentarios].sort((a, b) =>
      b.creadoEn.getTime() - a.creadoEn.getTime() || String(b._id).localeCompare(String(a._id)),
    );
    return { comentarios: ordenados.slice(offset, offset + limit), total: ordenados.length, offset, limit };
  }

  async crear(id: string, texto: string, usuarioId: string) {
    await this.buscar(id);
    const usuario = await this.usuarios.obtenerPorId(usuarioId);
    const comentario = {
      _id: new Types.ObjectId(), autorId: usuarioId, autor: usuario.nombreUsuario,
      texto, creadoEn: new Date(), modificado: false,
    };
    const resultado = await this.publicaciones.updateOne(
      { _id: id, eliminada: { $ne: true } }, { $push: { comentarios: comentario } },
    ).exec();
    if (!resultado.matchedCount) throw new NotFoundException('No se encontró la publicación.');
    return comentario;
  }

  async editar(id: string, comentarioId: string, texto: string, usuarioId: string) {
    if (!isValidObjectId(comentarioId)) throw new BadRequestException('El ID del comentario no es válido.');
    const publicacion = await this.buscar(id);
    const comentario = publicacion.comentarios.find((item) => String(item._id) === comentarioId);
    if (!comentario) throw new NotFoundException('No se encontró el comentario.');
    if (comentario.autorId !== usuarioId) throw new ForbiddenException('Solo podés editar tus comentarios.');
    const resultado = await this.publicaciones.updateOne(
      { _id: id, eliminada: { $ne: true }, 'comentarios._id': comentarioId },
      { $set: { 'comentarios.$.texto': texto, 'comentarios.$.modificado': true } },
    ).exec();
    if (!resultado.matchedCount) throw new NotFoundException('No se encontró la publicación o el comentario.');
    return { _id: comentarioId, texto, modificado: true };
  }
}
