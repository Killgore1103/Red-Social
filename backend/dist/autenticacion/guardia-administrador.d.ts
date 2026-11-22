import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class GuardiaAdministrador implements CanActivate {
    canActivate(contexto: ExecutionContext): boolean;
}
