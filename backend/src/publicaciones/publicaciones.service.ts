import {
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

@Injectable()
export class PublicacionesService {
  constructor(
    @InjectModel(Publicacion.name)
    private readonly publicacionModel: Model<PublicacionDocument>,
  ) {}

  private serializarPublicacion(publicacion: PublicacionDocument | Record<string, any>) {
    const doc = publicacion as Record<string, any>;
    const cuerpo = doc.cuerpo ?? doc.contenido ?? doc.mensaje ?? '';
    const autor = doc.autorNombre ?? doc.autor ?? 'Usuario';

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
      autorNombre: autor,
      autorEmail: doc.autorEmail,
      fecha: doc.creadoEn,
      datetime: doc.creadoEn,
      cantidadLikes: doc.cantidadLikes ?? 0,
      meGusta: false,
      comentarios: doc.comentarios ?? [],
      creadoEn: doc.creadoEn,
      actualizadoEn: doc.actualizadoEn,
    };
  }

  async listarPublicaciones() {
    const publicaciones = await this.publicacionModel
      .find()
      .sort({ creadoEn: -1 })
      .lean()
      .exec();

    return publicaciones.map((publicacion) => this.serializarPublicacion(publicacion));
  }

  async crearPublicacion(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado) {
    const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? '').trim();

    const nuevaPublicacion = await this.publicacionModel.create({
      titulo: dto.titulo.trim(),
      cuerpo,
      imagenUrl: dto.imagenUrl?.trim() ?? dto.imagen?.trim() ?? null,
      autorId: usuario.sub,
      autorNombre: usuario.email.split('@')[0],
      autorEmail: usuario.email,
      cantidadLikes: 0,
      comentarios: [],
      creadoEn: new Date(),
      actualizadoEn: new Date(),
    } as any);

    return this.serializarPublicacion(nuevaPublicacion.toObject());
  }

  async obtenerPublicacion(id: string) {
    const publicacion = await this.publicacionModel.findById(id).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return this.serializarPublicacion(publicacion.toObject());
  }

  async actualizarPublicacion(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado) {
    const publicacion = await this.publicacionModel.findById(id).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
    }

    const doc = publicacion as Record<string, any>;
    const cuerpo = (dto.cuerpo ?? dto.contenido ?? dto.mensaje ?? doc.cuerpo ?? doc.contenido ?? '').trim();

    const publicacionActualizada = await this.publicacionModel
      .findByIdAndUpdate(
        id,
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
    const publicacion = await this.publicacionModel.findById(id).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
    }

    await this.publicacionModel.findByIdAndDelete(id).exec();

    return {
      mensaje: 'Publicación eliminada correctamente.',
      id,
    };
  }

  async actualizarImagen(id: string, usuario: SolicitanteAutenticado, imagenUrl: string) {
    const publicacion = await this.publicacionModel.findById(id).exec();

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés actualizar una publicación que no te pertenece.');
    }

    const publicacionActualizada = await this.publicacionModel
      .findByIdAndUpdate(
        id,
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
