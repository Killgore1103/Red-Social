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
}
