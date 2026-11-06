import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';

@Injectable()
export class GuardiaSesion implements CanActivate {
  constructor(private readonly sesionesService: SesionesService) {}

  canActivate(contexto: ExecutionContext): boolean {
    const solicitud = contexto.switchToHttp().getRequest();
    solicitud.usuario = this.sesionesService.obtenerUsuario(solicitud);
    return true;
  }
}
