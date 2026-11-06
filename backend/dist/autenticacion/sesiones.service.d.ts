import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
export declare class SesionesService {
    private readonly sesiones;
    private readonly duracion;
    private readonly nombreCookie;
    private leerCookie;
    crear(solicitud: Request, respuesta: Response, usuario: {
        id: string;
        email: string;
    }): void;
    obtenerUsuario(solicitud: Request): SolicitanteAutenticado;
}
