import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';
import { AutenticacionService } from './autenticacion.service.js';

@Injectable()
export class GuardiaSesion implements CanActivate {
  constructor(private readonly sesionesService: SesionesService, private readonly autenticacion: AutenticacionService) {}

  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const solicitud = contexto.switchToHttp().getRequest();
    solicitud.usuario = await this.sesionesService.obtenerUsuario(solicitud);
    await this.autenticacion.validarUsuarioHabilitado(solicitud.usuario.sub);
    return true;
  }
}
