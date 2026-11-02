import { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
export declare class GuardiaJwt implements CanActivate {
    private readonly jwtService;
    constructor(jwtService: JwtService);
    canActivate(contexto: ExecutionContext): Promise<boolean>;
}
