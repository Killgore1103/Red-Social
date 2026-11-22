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
    if (desde > hasta) throw new BadRequestException('La fecha desde no puede ser posterior a hasta.');
    const inicio = new Date(`${desde}T00:00:00.000Z`);
    const fin = new Date(`${hasta}T00:00:00.000Z`);
    fin.setUTCDate(fin.getUTCDate() + 1);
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
}
