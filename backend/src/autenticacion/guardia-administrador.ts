import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import type { SolicitanteAutenticado } from './solicitante.interface.js';

@Injectable()
export class GuardiaAdministrador implements CanActivate {
  canActivate(contexto: ExecutionContext): boolean {
    const usuario = contexto.switchToHttp().getRequest().usuario as SolicitanteAutenticado;
    if (usuario?.perfil !== 'administrador') {
      throw new ForbiddenException('Solo los administradores pueden acceder a esta sección.');
    }
    return true;
  }
}
