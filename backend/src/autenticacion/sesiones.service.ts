import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Injectable()
export class SesionesService {
  constructor(private readonly jwt: JwtService) {}
  private readonly duracionMinutos = 15;
  private readonly duracion = this.duracionMinutos * 60 * 1000;
  private readonly nombreCookie = 'sesionRedSocial';

  private leerCookie(solicitud: Request): string | undefined {
    return solicitud.headers.cookie?.split(';')
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${this.nombreCookie}=`))
      ?.slice(this.nombreCookie.length + 1);
  }

  async crear(respuesta: Response, usuario: { id: string; email: string; perfil: string }): Promise<number> {
    return this.refrescar(respuesta, { sub: usuario.id, email: usuario.email, perfil: usuario.perfil });
  }

  async refrescar(respuesta: Response, usuario: SolicitanteAutenticado): Promise<number> {
    const token = await this.jwt.signAsync(
      { sub: usuario.sub, email: usuario.email, perfil: usuario.perfil },
      { expiresIn: this.duracion / 1000 },
    );
    respuesta.cookie(this.nombreCookie, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: this.duracion,
    });
    return this.jwt.decode<{ exp: number }>(token).exp * 1000;
  }

  async obtenerUsuario(solicitud: Request): Promise<SolicitanteAutenticado> {
    const token = this.leerCookie(solicitud);
    if (!token) throw new UnauthorizedException('Debés iniciar sesión.');
    try {
      const usuario = await this.jwt.verifyAsync<SolicitanteAutenticado>(token);
      if (!usuario.sub || !usuario.email || typeof usuario.exp !== 'number' || !['usuario', 'administrador'].includes(usuario.perfil ?? '')) {
        throw new Error('Datos del token inválidos.');
      }
      return { sub: usuario.sub, email: usuario.email, perfil: usuario.perfil, exp: usuario.exp };
    } catch {
      throw new UnauthorizedException('La sesión es inválida o venció. Iniciá sesión nuevamente.');
    }
  }

  cerrar(respuesta: Response): void {
    respuesta.clearCookie(this.nombreCookie, {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(process.env.VERCEL) || process.env.NODE_ENV === 'production',
      path: '/',
    });
  }
}
