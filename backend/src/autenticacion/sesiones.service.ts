import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Sesion, type SesionDocument } from './sesion.schema.js';
import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Injectable()
export class SesionesService {
  constructor(@InjectModel(Sesion.name) private readonly sesiones: Model<SesionDocument>) {}
  private readonly duracionMinutos = 10;
  private readonly duracion = this.duracionMinutos * 60 * 1000;
  private readonly nombreCookie = 'sesionRedSocial';

  private leerCookie(solicitud: Request): string | undefined {
    return solicitud.headers.cookie?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
      ?.slice(this.nombreCookie.length + 1);
  }

  private resumir(id: string): string {
    return createHash('sha256').update(id).digest('hex');
  }

  async crear(solicitud: Request, respuesta: Response, usuario: { id: string; email: string }): Promise<void> {
    const anterior = this.leerCookie(solicitud);
    const id = randomBytes(32).toString('hex');
    await this.sesiones.create({
      identificador: this.resumir(id), usuarioId: usuario.id, email: usuario.email,
      venceEn: new Date(Date.now() + this.duracion),
    });
    if (anterior) await this.sesiones.deleteOne({ identificador: this.resumir(anterior) }).exec();
    respuesta.cookie(this.nombreCookie, id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: this.duracion,
    });
  }

  async obtenerUsuario(solicitud: Request): Promise<SolicitanteAutenticado> {
    const id = this.leerCookie(solicitud);
    if (!id || !/^[a-f0-9]{64}$/.test(id)) throw new UnauthorizedException('Debés iniciar sesión.');
    const sesion = await this.sesiones.findOne({
      identificador: this.resumir(id), venceEn: { $gt: new Date(Date.now()) },
    }).lean().exec();
    if (!sesion) throw new UnauthorizedException('Debés iniciar sesión.');
    return { sub: sesion.usuarioId, email: sesion.email };
  }
}
