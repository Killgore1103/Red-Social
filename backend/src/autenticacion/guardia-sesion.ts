import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';

@Injectable()
export class GuardiaSesion implements CanActivate {
  constructor(private readonly sesionesService: SesionesService) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const solicitud = contexto.switchToHttp().getRequest();
    solicitud.usuario = await this.sesionesService.obtenerUsuario(solicitud);
    return true;
  }
}
