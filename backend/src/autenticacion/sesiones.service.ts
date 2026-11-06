import { Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Injectable()
export class SesionesService {
  private readonly sesiones = new Map<string, { usuario: SolicitanteAutenticado; venceEn: number }>();
  private readonly duracion = 60 * 60 * 1000;
  private readonly nombreCookie = 'sesionRedSocial';

  private leerCookie(solicitud: Request): string | undefined {
    return solicitud.headers.cookie?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
      ?.slice(this.nombreCookie.length + 1);
  }

  crear(solicitud: Request, respuesta: Response, usuario: { id: string; email: string }): void {
    const anterior = this.leerCookie(solicitud);
    if (anterior) this.sesiones.delete(anterior);

    for (const [id, sesion] of this.sesiones) {
      if (sesion.venceEn <= Date.now()) this.sesiones.delete(id);
    }

    const id = randomBytes(32).toString('hex');
    this.sesiones.set(id, {
      usuario: { sub: usuario.id, email: usuario.email },
      venceEn: Date.now() + this.duracion,
    });
    respuesta.cookie(this.nombreCookie, id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: this.duracion,
    });
  }

  obtenerUsuario(solicitud: Request): SolicitanteAutenticado {
    const id = this.leerCookie(solicitud);
    const sesion = id ? this.sesiones.get(id) : undefined;
    if (!sesion || sesion.venceEn <= Date.now()) {
      if (id) this.sesiones.delete(id);
      throw new UnauthorizedException('Debés iniciar sesión.');
    }
    return sesion.usuario;
  }
}
