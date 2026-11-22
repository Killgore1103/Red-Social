import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';
import { AutenticacionService } from './autenticacion.service.js';
export declare class GuardiaSesion implements CanActivate {
    private readonly sesionesService;
    private readonly autenticacion;
    constructor(sesionesService: SesionesService, autenticacion: AutenticacionService);
    canActivate(contexto: ExecutionContext): Promise<boolean>;
}
