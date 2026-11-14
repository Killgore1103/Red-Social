import { JwtService } from '@nestjs/jwt';
import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
export declare class SesionesService {
    private readonly jwt;
    constructor(jwt: JwtService);
    private readonly duracionMinutos;
    private readonly duracion;
    private readonly nombreCookie;
    private leerCookie;
    crear(respuesta: Response, usuario: {
        id: string;
        email: string;
        perfil: string;
    }): Promise<void>;
    refrescar(respuesta: Response, usuario: SolicitanteAutenticado): Promise<void>;
    obtenerUsuario(solicitud: Request): Promise<SolicitanteAutenticado>;
}
