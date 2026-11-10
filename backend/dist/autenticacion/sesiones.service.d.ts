import { Model } from 'mongoose';
import { type SesionDocument } from './sesion.schema.js';
import type { Request, Response } from 'express';
import type { SolicitanteAutenticado } from './solicitante.interface.js';
export declare class SesionesService {
    private readonly sesiones;
    constructor(sesiones: Model<SesionDocument>);
    private readonly duracionMinutos;
    private readonly duracion;
    private readonly nombreCookie;
    private leerCookie;
    private resumir;
    crear(solicitud: Request, respuesta: Response, usuario: {
        id: string;
        email: string;
    }): Promise<void>;
    obtenerUsuario(solicitud: Request): Promise<SolicitanteAutenticado>;
}
