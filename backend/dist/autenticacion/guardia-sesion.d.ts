import { CanActivate, ExecutionContext } from '@nestjs/common';
import { SesionesService } from './sesiones.service.js';
export declare class GuardiaSesion implements CanActivate {
    private readonly sesionesService;
    constructor(sesionesService: SesionesService);
    canActivate(contexto: ExecutionContext): Promise<boolean>;
}
