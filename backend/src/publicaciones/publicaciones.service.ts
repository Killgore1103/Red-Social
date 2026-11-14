import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import type { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import type { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';
import { Publicacion, PublicacionDocument } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
    private readonly usuariosService: UsuariosService,
  ) {}

  private async serializarPublicacion(publicacion: PublicacionDocument | Record<string, any>, usuarioId?: string, nombres?: Map<string, string>) {
    const doc = publicacion as Record<string, any>;
    const cuerpo = doc.cuerpo ?? doc.contenido ?? doc.mensaje ?? '';
    const autores = nombres ?? await this.usuariosService.obtenerNombresUsuario([doc.autorId]);
    const autor = autores.get(doc.autorId) ?? 'Usuario';

    return {
      id: doc._id ? doc._id.toString() : doc.id,
      titulo: doc.titulo,
      cuerpo,
      contenido: cuerpo,
      mensaje: cuerpo,
      imagen: doc.imagenUrl ?? doc.imagen,
      imagenUrl: doc.imagenUrl ?? doc.imagen,
      autor: autor,
      autorId: doc.autorId,
      autorEmail: doc.autorEmail,
      fecha: doc.creadoEn,
      datetime: doc.creadoEn,
      cantidadLikes: doc.cantidadLikes ?? 0,
      meGusta: usuarioId ? (doc.likes ?? []).includes(usuarioId) : false,
      comentarios: doc.comentarios ?? [],
      creadoEn: doc.creadoEn,
      actualizadoEn: doc.actualizadoEn,
    };
  }

  private filtroListado(autorId?: string) {
    return { eliminada: { $ne: true }, ...(autorId ? { autorId } : {}) };
  }

  async contarPublicaciones(autorId?: string) {
    return this.publicacionModel.countDocuments(this.filtroListado(autorId)).exec();
  }

  async listarPublicaciones(
    usuarioId?: string,
    orden: 'fecha' | 'likes' = 'fecha',
    opciones: { offset?: number; limit?: number; autorId?: string } = {},
  ) {
    const ordenamiento: Record<string, 1 | -1> = orden === 'likes'
      ? { cantidadLikes: -1, creadoEn: -1, _id: -1 }
      : { creadoEn: -1, _id: -1 };
    const publicaciones = await this.publicacionModel
      .find(this.filtroListado(opciones.autorId))
      .sort(ordenamiento)
      .skip(opciones.offset ?? 0)
      .limit(opciones.limit ?? 10)
      .lean()
      .exec();

    const nombres = await this.usuariosService.obtenerNombresUsuario(publicaciones.map((publicacion) => publicacion.autorId));
    return Promise.all(publicaciones.map((publicacion) => this.serializarPublicacion(publicacion, usuarioId, nombres)));
  }

  async crearPublicacion(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado, imagenSubida?: string) {
    const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? '').trim();

    const nuevaPublicacion = await this.publicacionModel.create({
      titulo: dto.titulo.trim(),
      cuerpo,
      imagenUrl: imagenSubida ?? dto.imagenUrl?.trim() ?? dto.imagen?.trim() ?? null,
      autorId: usuario.sub,
      autorEmail: usuario.email,
      cantidadLikes: 0,
      comentarios: [],
      creadoEn: new Date(),
      actualizadoEn: new Date(),
    } as any);

    return this.serializarPublicacion(nuevaPublicacion.toObject());
  }

  async obtenerPublicacion(id: string, usuarioId?: string) {
    const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return this.serializarPublicacion(publicacion.toObject(), usuarioId);
  }

  async cambiarLike(id: string, usuarioId: string, darLike: boolean) {
    const publicacion = await this.publicacionModel.findOneAndUpdate(
      {
        _id: id,
        eliminada: { $ne: true },
        likes: darLike ? { $ne: usuarioId } : usuarioId,
      },
      [
        { $set: { likes: {
          [darLike ? '$setUnion' : '$setDifference']: [{ $ifNull: ['$likes', []] }, [usuarioId]],
        } } },
        { $set: { cantidadLikes: { $size: '$likes' } } },
      ],
      { new: true, updatePipeline: true },
    ).exec();

    if (!publicacion) {
      await this.obtenerPublicacion(id, usuarioId);
      throw new ConflictException(darLike
        ? 'Ya le diste me gusta a esta publicación.'
        : 'No le habías dado me gusta a esta publicación.');
    }

    return this.serializarPublicacion(publicacion.toObject(), usuarioId);
  }

  async actualizarPublicacion(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado) {
    const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
    }

    const doc = publicacion as Record<string, any>;
    const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? doc.cuerpo ?? doc.contenido ?? '').trim();

    const publicacionActualizada = await this.publicacionModel
      .findOneAndUpdate(
        { _id: id, eliminada: { $ne: true } },
        {
          titulo: dto.titulo?.trim() ?? doc.titulo,
          cuerpo,
          imagenUrl: dto.imagenUrl?.trim() ?? dto.imagen?.trim() ?? doc.imagenUrl,
          actualizadoEn: new Date(),
        },
        { new: true },
      )
      .exec();

    if (!publicacionActualizada) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return this.serializarPublicacion(publicacionActualizada.toObject());
  }

  async eliminarPublicacion(id: string, usuario: SolicitanteAutenticado) {
    const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      const solicitante = await this.usuariosService.obtenerPorId(usuario.sub);
      if (solicitante.perfil !== 'administrador') {
        throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
      }
    }

    const eliminada = await this.publicacionModel.findOneAndUpdate(
      { _id: id, eliminada: { $ne: true } },
      { $set: { eliminada: true, actualizadoEn: new Date() } },
      { new: true },
    ).exec();

    if (!eliminada) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return {
      mensaje: 'Publicación eliminada correctamente.',
      id,
    };
  }

  async actualizarImagen(id: string, usuario: SolicitanteAutenticado, imagenUrl: string) {
    const publicacion = await this.publicacionModel.findOne({ _id: id, eliminada: { $ne: true } }).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés actualizar una publicación que no te pertenece.');
    }

    const publicacionActualizada = await this.publicacionModel
      .findOneAndUpdate(
        { _id: id, eliminada: { $ne: true } },
        {
          imagenUrl,
          actualizadoEn: new Date(),
        },
        { new: true },
      )
      .exec();

    if (!publicacionActualizada) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return this.serializarPublicacion(publicacionActualizada.toObject());
  }
}
