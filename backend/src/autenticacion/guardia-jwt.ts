import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Injectable()
export class GuardiaJwt implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const solicitud = contexto.switchToHttp().getRequest();
    const cabecera = solicitud.headers.authorization;

    if (!cabecera || typeof cabecera !== 'string' || !cabecera.startsWith('Bearer ')) {
      throw new UnauthorizedException('Falta el token de autenticación.');
    }

    const token = cabecera.replace('Bearer ', '').trim();

    try {
      const payload = await this.jwtService.verifyAsync<SolicitanteAutenticado>(token);
      solicitud.usuario = payload;
      return true;
    } catch {
      throw new UnauthorizedException('El token es inválido o expiró.');
    }
  }
}
