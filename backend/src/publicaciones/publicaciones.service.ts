import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { SolicitanteAutenticado } from '../autenticacion/solicitante.interface.js';
import type { CrearPublicacionDto } from './dto/crear-publicacion.dto.js';
import type { EditarPublicacionDto } from './dto/editar-publicacion.dto.js';

export interface Publicacion {
  id: string;
  titulo: string;
  contenido: string;
  imagenUrl?: string;
  autorId: string;
  autorNombre: string;
  autorEmail: string;
  creadoEn: string;
  actualizadoEn: string;
}

@Injectable()
export class PublicacionesService {
  private readonly publicaciones = new Map<string, Publicacion>();

  listarPublicaciones() {
    return [...this.publicaciones.values()].sort(
      (a, b) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime(),
    );
  }

  crearPublicacion(dto: CrearPublicacionDto, usuario: SolicitanteAutenticado) {
    const nuevaPublicacion: Publicacion = {
      id: randomUUID(),
      titulo: dto.titulo.trim(),
      contenido: dto.contenido.trim(),
      imagenUrl: dto.imagenUrl?.trim(),
      autorId: usuario.sub,
      autorNombre: usuario.email.split('@')[0],
      autorEmail: usuario.email,
      creadoEn: new Date().toISOString(),
      actualizadoEn: new Date().toISOString(),
    };

    this.publicaciones.set(nuevaPublicacion.id, nuevaPublicacion);
    return nuevaPublicacion;
  }

  obtenerPublicacion(id: string) {
    const publicacion = this.publicaciones.get(id);

    if (!publicacion) {
      throw new NotFoundException('No se encontró la publicación.');
    }

    return publicacion;
  }

  actualizarPublicacion(id: string, dto: EditarPublicacionDto, usuario: SolicitanteAutenticado) {
    const publicacion = this.obtenerPublicacion(id);

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés editar una publicación que no te pertenece.');
    }

    const publicacionActualizada: Publicacion = {
      ...publicacion,
      titulo: dto.titulo?.trim() ?? publicacion.titulo,
      contenido: dto.contenido?.trim() ?? publicacion.contenido,
      imagenUrl: dto.imagenUrl?.trim() ?? publicacion.imagenUrl,
      actualizadoEn: new Date().toISOString(),
    };

    this.publicaciones.set(id, publicacionActualizada);
    return publicacionActualizada;
  }

  eliminarPublicacion(id: string, usuario: SolicitanteAutenticado) {
    const publicacion = this.obtenerPublicacion(id);

    if (publicacion.autorId !== usuario.sub) {
      throw new ForbiddenException('No podés eliminar una publicación que no te pertenece.');
    }

    this.publicaciones.delete(id);

    return {
      mensaje: 'Publicación eliminada correctamente.',
      id,
    };
  }
}
