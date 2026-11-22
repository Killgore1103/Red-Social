import { Model } from 'mongoose';
import { type PublicacionDocument } from './publicacion.schema.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
export declare class EstadisticasService {
    private readonly publicaciones;
    private readonly usuarios;
    constructor(publicaciones: Model<PublicacionDocument>, usuarios: UsuariosService);
    publicacionesPorUsuario(desde: string, hasta: string): Promise<{
        usuarioId: any;
        nombreUsuario: any;
        cantidad: number;
    }[]>;
    private periodo;
    comentariosPorDia(desde: string, hasta: string): Promise<{
        fecha: string;
        cantidad: number;
    }[]>;
    comentariosPorPublicacion(desde: string, hasta: string): Promise<{
        publicacionId: string;
        titulo: string;
        cantidad: number;
    }[]>;
}
