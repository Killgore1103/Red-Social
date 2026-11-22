import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Publicacion, type PublicacionDocument } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';

@Injectable()
export class EstadisticasService {
  constructor(
    @InjectModel(Publicacion.name) private readonly publicaciones: Model<PublicacionDocument>,
    private readonly usuarios: UsuariosService,
  ) {}

  async publicacionesPorUsuario(desde: string, hasta: string) {
    const { inicio, fin } = this.periodo(desde, hasta);
    const publicaciones = await this.publicaciones.find({ creadoEn: { $gte: inicio, $lt: fin } })
      .select('autorId').lean().exec();
    const cantidades = new Map<string, number>();
    for (const publicacion of publicaciones) {
      cantidades.set(publicacion.autorId, (cantidades.get(publicacion.autorId) ?? 0) + 1);
    }
    const usuarios = await this.usuarios.listarUsuarios();
    return usuarios.map(usuario => ({
      usuarioId: usuario.id, nombreUsuario: usuario.nombreUsuario, cantidad: cantidades.get(usuario.id) ?? 0,
    }));
  }

  private periodo(desde: string, hasta: string) {
    if (desde > hasta) throw new BadRequestException('La fecha desde no puede ser posterior a hasta.');
    const inicio = new Date(`${desde}T00:00:00.000Z`);
    const fin = new Date(`${hasta}T00:00:00.000Z`);
    fin.setUTCDate(fin.getUTCDate() + 1);
    return { inicio, fin };
  }

  async comentariosPorDia(desde: string, hasta: string) {
    const { inicio, fin } = this.periodo(desde, hasta);
    const publicaciones = await this.publicaciones.find({ 'comentarios.creadoEn': { $gte: inicio, $lt: fin } })
      .select('comentarios').lean().exec();
    const dias = new Map<string, number>();
    for (const dia = new Date(inicio); dia < fin; dia.setUTCDate(dia.getUTCDate() + 1)) {
      dias.set(dia.toISOString().slice(0, 10), 0);
    }
    for (const publicacion of publicaciones) {
      for (const comentario of publicacion.comentarios) {
        const fecha = comentario.creadoEn.toISOString().slice(0, 10);
        if (dias.has(fecha)) dias.set(fecha, dias.get(fecha)! + 1);
      }
    }
    return [...dias].map(([fecha, cantidad]) => ({ fecha, cantidad }));
  }

  async comentariosPorPublicacion(desde: string, hasta: string) {
    const { inicio, fin } = this.periodo(desde, hasta);
    const publicaciones = await this.publicaciones.find({ 'comentarios.creadoEn': { $gte: inicio, $lt: fin } })
      .select('titulo comentarios').sort({ creadoEn: 1, _id: 1 }).lean().exec();
    return publicaciones.map(publicacion => ({
      publicacionId: publicacion._id.toString(), titulo: publicacion.titulo,
      cantidad: publicacion.comentarios.filter(comentario => comentario.creadoEn >= inicio && comentario.creadoEn < fin).length,
    })).filter(publicacion => publicacion.cantidad > 0);
  }
}
